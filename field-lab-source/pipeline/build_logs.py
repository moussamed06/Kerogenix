"""G4.5c well-log pipeline: LAS -> per-wellbore exports (header, unit and null audit, mnemonic table, datum gate,
interval ties, MD -> TVDSS through the G2 minimum-curvature module, export with provenance).

Usage (from field-lab-source/):  python3 -I pipeline/build_logs.py $VOLVE_LAS data/logs
    VOLVE_LAS is the folder that holds Well_logs/ (the 31 approved LAS files of G4.5a and the six DLIS files of M2d-D1).
Also writes data/logs-checks.json (next to the output folder): the per-file audit.

Rules (decided at G4.5c start; the validation-matrix check each one serves is in brackets)
  * Reader: lasio (MIT) [VC-1], engine='normal' so wrapped files read correctly.
  * Datum gate [VC-2]: a header that states a kelly-bushing / drill-floor elevation must say 54.9 +/- 0.05 m (Equinor datum,
    G2 report). Other value: the file is excluded with the reason. A file whose header states no such elevation is
    "inferred: Equinor 54.9 m (G2)" only when (a) no other header field states a different reference (ELZ, APD, EPD) and
    (b) its own data support 54.9 m: an end within DATUM_TIE_M (0.45 m, half the 0.9 m between 54.0 and 54.9 m) of a pick
    of the same wellbore, or a first sample at the seabed MD (145.9 m). Otherwise it is "unknown" and not exported.
  * Depth unit [VC-3]: header must say M; F / FT is converted with the international foot (0.3048); anything else is refused.
  * Nulls [VC-4]: the header NULL becomes NaN (Float32). Never 0, no interpolation, no resampling.
    Fill: a trailing run of >= FILL_MIN_SAMPLES identical values in a measured curve (bit size BS excepted, which is constant
    by nature) is padding, not a measurement: it is set to NaN and recorded (value, depth range, count) in the meta and checks.
  * Sampling [VC-5]: the export keeps every source depth; the header STEP and the observed steps are both recorded.
  * Mnemonics [VC-6]: pipeline/log_mnemonics.json; the source mnemonic and unit are kept in every export.
  * MD -> TVDSS [VC-7]: wellpath.minimum_curvature at the survey stations (linear in MD between them, as G2 tied the picks), and
    only for the seven wells of the lab: F-12 and F-4 from the G1 sample, the other five from data/field.json (M2d). No per-sample trajectory is exported: the browser
    interpolates the scene.json well points (the same stations, linear in MD); each file's meta carries check points
    (MD, TVDSS, scene x, scene z) from this pipeline so the front end can test its interpolation against them.
  * Classes [VC-9]: CPI / OUTPUT / KLOGH_NEW curves, flags and parameter curves are 'interpreted' (Equinor); inputs 'measured'.
  * VC-10: nothing is computed from the logs (no porosity, saturation or permeability); values are copied and cast only.
  * Export [VC-11]: budget 400,000 B (decimal) per wellbore for each default load state (panel default tracks, 3D layer, both),
    counted as served: the .bin.gz files plus the meta JSON at gzip level 9. The all-curves state is reported, not budgeted.
    Float32 little-endian, one .bin.gz per curve, one Float32 depth array per source file (shared by its curves),
    deterministic gzip (level 9, mtime 0), named logs/<well>.<curve>.<hash16>.bin.gz, hash16 = first 16 hex of the SHA-256 of the
    served .gz (as build_thickness.py). The raw SHA-256 is in the meta.
  * DLIS (M2d-D1): the measured and the interpreted file of F-14, F-4 and F-5 (six files) exist only as DLIS. They are read by dlis_reader.py
    (this repository's own reader) and exported with M2D_CURVES. Their headers state no drill-floor elevation (ELZ 0.0, PDAT MSL),
    which alone would exclude them. They pass only when their KLOGH lies at the same depths as the accepted KLOGH_NEW of the same
    well: best agreement within DLIS_SHIFT_M, and clearly worse 0.9 m away (dlis_datum). They hold padding inside the curves too,
    so flat_runs replaces trailing_fill for them. They are audited in checks["dlis_files"], apart from the 31 LAS files.
"""
import csv
import gzip
import hashlib
import json
import math
import re
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from dlis_reader import read_dlis  # noqa: E402
from wellpath import minimum_curvature, rotate_to_grid  # noqa: E402  (the tested G2 module)

REPO = HERE.parent.parent
FOOT = 0.3048                      # international foot, m
EQUINOR_DATUM_M = 54.9             # RKB above MSL, G2 report section 2
DATUM_TOL_M = 0.05
TIE_TOL_M = 1.5
BUDGET_BYTES = 400_000          # "400 KB" (matrix VC-11), decimal
DATUM_TIE_M = 0.45             # datum evidence: half the 0.9 m between the 54.0 m and 54.9 m datums
FILL_MIN_SAMPLES = 100         # about 15 m at 0.1524 m
FILL_EXEMPT = ("BS",)          # bit size: constant by nature
N_CHECK_POINTS = 25
GZIP_LEVEL = 9
CONV = -0.948                      # grid convergence, ED50 / UTM 31N (G2)
E0, N0 = 435049.98, 6478563.52     # scene origin (build_scene_data.py)
MNEMONICS = HERE / "log_mnemonics.json"
FIELD = HERE.parent / "data" / "field.json"   # M2d: paths of the other five wells (build_field.py, EDM surveys checked at G5)
SURVEYS = REPO / "docs" / "field-lab" / "g1" / "sample" / "surveys.json"
SAMPLE_PICKS = REPO / "docs" / "field-lab" / "g1" / "sample" / "well_picks.json"
EXT_PICKS = HERE / "hugin_picks_md.json"
HASHES = REPO / "docs" / "field-lab" / "g4.5a" / "hashes.csv"
DLIS_HASHES = REPO / "docs" / "field-lab" / "m2" / "dlis_hashes.csv"
DLIS_SHIFT_M = 0.15            # one sample of the DLIS files is 0.1524 m
FLAT_EDGE_SAMPLES = 20         # DLIS: a flat run at either end of a curve, about 3 m
FLAT_CURVES = ("GR", "CALI", "RHOB", "NPHI", "RT", "RD", "VSH")   # VSH comes from GR, so it repeats its padding
CEILINGS = {"RT": 5000.0, "RD": 200.0}   # largest value the DLIS files can hold: a limit, not padding
NO_SURVEY = "no survey in the G1 sample"
# M2d: for the wells added in Milestone 2 only the curves that a track draws are exported; the rest stay audited in logs-checks.json.
M2D_CURVES = ("GR", "CALI", "BS", "RHOB", "NPHI", "RT", "RD", "ROP", "PHIF", "SW", "VSH", "KLOGH", "KLOGH_NEW")
INTERPRETER = "Equinor"
INTERPRETED_FILE_KINDS = ("cpi", "output", "klogh")
PRIORITY_INTERPRETED = ("PHIF", "VSH", "SW", "KLOGH", "KLOGH_NEW", "KLOGV")


# ---- small helpers -----------------------------------------------------------------------------------------------
def sha256_bytes(b):
    return hashlib.sha256(b).hexdigest()


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def gzip_bytes(blob):
    """Deterministic gzip: fixed level, mtime 0, no embedded file name."""
    return gzip.compress(blob, compresslevel=GZIP_LEVEL, mtime=0)


def f32le(a):
    return np.asarray(a, dtype="<f4").tobytes()


def load_mnemonics():
    return json.loads(MNEMONICS.read_text())


# ---- names -------------------------------------------------------------------------------------------------------
def normalise_wellbore(name):
    """'NO_15/9-F-15_C' -> '15/9-F-15 C'; 'NO 15/9-F-12' -> '15/9-F-12'; '15_9-F-1 A' -> '15/9-F-1 A'."""
    s = str(name).strip()
    s = re.sub(r"^NO[ _]", "", s)
    s = s.replace("_", " ")
    s = re.sub(r"^(\d+) (\d+-)", r"\1/\2", s)  # folder style '15 9-F-1' (from '15_9-F-1')
    return re.sub(r"\s+", " ", s).strip()


def g2_label(wellbore):
    """'15/9-F-15 C' -> 'F-15 C' (the key used in surveys.json and g2_wells.json)."""
    return re.sub(r"^\d+/\d+-", "", wellbore)


def well_id(wellbore):
    """File-name-safe id: '15/9-F-1 A' -> '15_9-F-1_A'."""
    return wellbore.replace("/", "_").replace(" ", "_")


def file_kind(path):
    n = Path(path).name.upper()
    if "KLOGH_NEW" in n:
        return "klogh"
    if "COMPUTED_OUTPUT" in n:
        return "output"
    if "COMPUTED_INPUT" in n:
        return "input"
    if "COMPOSITE" in n:
        return "composite"
    if "CPI" in n:
        return "cpi"
    raise ValueError(f"cannot classify LAS file name: {path}")


# ---- reading -----------------------------------------------------------------------------------------------------
def _num(item):
    try:
        return float(item.value)
    except (TypeError, ValueError):
        return None


def read_las(path):
    """Read one LAS file with lasio (engine='normal'; wrapped files handled). Returns a plain dict.
    Depths come back in metres (converted with the international foot if the header says F / FT);
    every value equal to the header NULL becomes NaN."""
    import lasio
    las = lasio.read(str(path), engine="normal", null_policy="none")
    null = _num(las.well["NULL"]) if "NULL" in las.well else None
    if null is None:
        raise ValueError("no NULL in header")
    unit = str(las.curves[0].unit).strip().upper()
    if unit in ("M", "METRES", "METERS"):
        factor, unit_norm = 1.0, "M"
    elif unit in ("F", "FT", "FEET"):
        factor, unit_norm = FOOT, "FT"
    else:
        raise ValueError(f"depth unit {unit!r} is not M or FT")
    data = np.asarray(las.data, dtype=float)
    if data.ndim != 2 or data.shape[1] != len(las.curves):
        raise ValueError("data block does not match the curve count")
    data = np.where(np.isclose(data, null, rtol=0, atol=1e-9), np.nan, data)
    depth = data[:, 0] * factor
    curves = []
    for k, c in enumerate(las.curves[1:], 1):
        curves.append({"mnemonic": c.mnemonic, "unit": str(c.unit), "descr": str(c.descr), "values": data[:, k]})
    hdr = {}
    for sec in (las.well, las.params):
        for it in sec:
            hdr[it.mnemonic.upper()] = it
    step_hdr = _num(las.well["STEP"]) if "STEP" in las.well else None
    return {
        "wrap": str(las.version.WRAP.value).strip() if "WRAP" in las.version else None,
        "vers": str(las.version.VERS.value).strip() if "VERS" in las.version else None,
        "null": null, "depth_unit": unit_norm, "depth_factor": factor,
        "well": str(las.well["WELL"].value).strip() if "WELL" in las.well else "",
        "strt": _num(las.well["STRT"]) * factor if "STRT" in las.well else None,
        "stop": _num(las.well["STOP"]) * factor if "STOP" in las.well else None,
        "step": None if step_hdr is None else step_hdr * factor,
        "header": hdr, "depth": depth, "curves": curves,
    }


def read_dlis_file(path):
    """One DLIS file in the same form as read_las. The index is in 0.1 inch; -999.25 becomes NaN."""
    d = read_dlis(path)
    ix, null = d["channels"][0], -999.25
    if ix["name"] != "DEPTH" or ix["units"] != "0.1 in":
        raise ValueError(f"index {ix['name']} in {ix['units']!r} is not DEPTH in 0.1 in")
    depth = ix["values"] * 0.00254
    curves = [{"mnemonic": c["name"], "unit": c["units"], "descr": c["long_name"], "values": np.where(c["values"] == null, np.nan, c["values"])} for c in d["channels"][1:]]
    return {"wrap": None, "vers": "RP 66 V1", "null": null, "depth_unit": "0.1 in", "depth_factor": 0.00254, "well": d["origin"]["WELL-NAME"],
            "strt": float(depth[0]), "stop": float(depth[-1]), "step": round(float(np.median(np.diff(depth))), 6),
            "header": {k: v[0] for k, v in d["parameters"].items()}, "created": d["origin"]["CREATION-TIME"], "producer": d["origin"]["PRODUCER-NAME"],
            "depth": depth, "curves": curves, "dlis": True}


def dlis_datum(rec, output, klogh_new):
    """Datum record of a DLIS file. `output` is the interpreted DLIS file of the well (it has KLOGH; the measured file must share its
    depths), `klogh_new` the KLOGH_NEW LAS file whose own datum gate passed. The two permeability curves are compared as log10 at
    shifts of -3 to +3 m: the depths agree when the best correlation is within DLIS_SHIFT_M of zero and falls by 0.05 or more at
    0.9 m, the distance between the 54.0 and 54.9 m datums."""
    other = {k: rec["header"][k] for k in ("ELZ", "PDAT") if k in rec["header"]}
    no = lambda why: {"status": "unknown", "datum": "unknown: " + why, "value_m": None, "header_key": None, "pass": False,   # noqa: E731
                      "other_header": other, "reason": f"datum unknown: {why}; not exported", "evidence": "none"}
    if output is None or klogh_new is None:
        return no("no accepted KLOGH_NEW file to compare with")
    if not np.array_equal(rec["depth"], output["depth"]):
        return no("the two DLIS files of the well do not share their depths")

    def lg(r, m):   # permeability only, for the comparison: below 0.001 mD counts as 0.001, so that zeros have a logarithm; gaps stay NaN
        v = np.asarray(next(c["values"] for c in r["curves"] if c["mnemonic"] == m), dtype=float)
        return np.log10(np.where(v < 1e-3, 1e-3, v))
    a, b = lg(output, "KLOGH"), lg(klogh_new, "KLOGH_NEW")

    def corr(shift):
        q = np.interp(klogh_new["depth"], output["depth"] + shift, a)
        m = np.isfinite(q) & np.isfinite(b)
        return float(np.corrcoef(q[m], b[m])[0, 1])
    shifts = [round(x * 0.05, 2) for x in range(-60, 61)]
    cc = {x: corr(x) for x in shifts}
    best = max(cc, key=cc.get)
    away = max(cc[0.9], cc[-0.9])
    m = {"best_shift_m": best, "correlation_best": round(cc[best], 3), "correlation_0": round(cc[0.0], 3), "correlation_0_9_m_away": round(away, 3)}
    if abs(best) > DLIS_SHIFT_M or cc[best] - away < 0.05:
        return {**no(f"KLOGH does not lie at the depths of KLOGH_NEW (best shift {best:+.2f} m)"), "match": m}
    return {"status": "matched", "datum": "matched: same depths as the KLOGH_NEW file, Equinor 54.9 m (G2)", "value_m": EQUINOR_DATUM_M, "header_key": None,
            "pass": True, "reason": None, "other_header": other, "match": m,
            "evidence": f"the header gives no drill-floor elevation; KLOGH agrees best with the accepted KLOGH_NEW at a shift of {best:+.2f} m (correlation {cc[best]:.3f}, against {away:.3f} at 0.9 m)"}


def flat_runs(values, mnemonic):
    """[(first index, last index, value)] of the padding in a DLIS curve: >= FILL_MIN_SAMPLES identical values in a row, or
    >= FLAT_EDGE_SAMPLES at either end of the curve. A run at the ceiling of a resistivity curve is a limit, not padding."""
    if mnemonic not in FLAT_CURVES:
        return []
    ok = np.flatnonzero(~np.isnan(values))
    if len(ok) == 0:
        return []
    edge = np.flatnonzero(np.concatenate([[True], values[1:] != values[:-1], [True]]))
    out = []
    for a, b in zip(edge[:-1], edge[1:] - 1):
        need = FLAT_EDGE_SAMPLES if a == ok[0] or b == ok[-1] else FILL_MIN_SAMPLES
        if b - a + 1 >= need and not np.isnan(values[a]) and values[a] != CEILINGS.get(mnemonic):
            out.append((int(a), int(b), float(values[a])))
    return out


# ---- datum gate (VC-2) -------------------------------------------------------------------------------------------
EXPLORATION_PREFIX = "15/9-19"   # exploration wells drilled before the F template: the F template 54.9 m datum is not assumed
SEABED_MD_M = 91.0 + EQUINOR_DATUM_M   # 91.0 m water depth at the F template (G1) + 54.9 m datum = 145.9 m MD RKB
NOT_EXPORTED = "audited only: not one of the seven wells of the lab, so it has no path here"


def datum_support(gate, tie, first_depth):
    """Resolve an 'inferred' gate: keep it only with support from the file's own data (an end within DATUM_TIE_M of a pick of
    the same wellbore, or a first sample at the seabed MD); otherwise 'unknown', not exported. Other statuses pass through."""
    if gate["status"] != "inferred":
        return gate
    ev = []
    for end in ("first", "last"):
        t = tie.get(end)
        if t and abs(t["delta_md_m"]) <= DATUM_TIE_M:
            ev.append(f"{end} sample {t['delta_md_m']:+.3f} m from {t['pick']} ({t['pick_md_rkb_m']} m MD RKB, {tie['source']})")
    if first_depth is not None and abs(first_depth - SEABED_MD_M) <= 0.15:
        ev.append(f"first sample at {first_depth:.2f} m MD, the seabed for a 54.9 m datum (91.0 m water + 54.9 m)")
    if not ev:
        return {**gate, "status": "unknown", "datum": "unknown: nothing in the header or the data supports a datum", "value_m": None,
                "pass": False, "reason": f"datum unknown: no drill-floor elevation in the header, no end within {DATUM_TIE_M} m of a pick and no seabed sample; not exported",
                "evidence": "none"}
    return {**gate, "evidence": gate["evidence"] + "; " + "; ".join(ev)}


def trailing_fill(values, min_n=FILL_MIN_SAMPLES):
    """(start index, n, value, end index) of a trailing run of >= min_n identical non-null values, else None."""
    idx = np.flatnonzero(~np.isnan(values))
    if len(idx) < min_n:
        return None
    x = values[idx]
    last = x[-1]
    k = len(x) - 1
    while k > 0 and x[k - 1] == last:
        k -= 1
    n = len(x) - k
    return (int(idx[k]), n, float(last), int(idx[-1])) if n >= min_n else None


def datum_gate(rec, tol=DATUM_TOL_M, expected=EQUINOR_DATUM_M, wellbore=""):
    """Return the datum record for one file. status 'header' when the header states a KB / drill-floor elevation,
    'inferred' when it states nothing (resolved later by datum_support), 'unknown' for the 15/9-19 exploration wells (datum not stated; not exported).
    A stated value outside expected +/- tol fails the gate."""
    h = rec["header"]
    if wellbore.startswith(EXPLORATION_PREFIX):
        return {"status": "unknown", "datum": "unknown: exploration well drilled before the F template; its datum is not stated", "value_m": None,
                "header_key": None, "pass": False, "reason": "datum unknown (15/9-19 exploration well, not the F template's 54.9 m); not exported",
                "other_header": {}, "evidence": "the Equinor 54.9 m datum belongs to the F template wells"}

    def val(it):
        v = _num(it)
        if v is None:
            return None
        u = str(it.unit).strip().upper()
        return v * FOOT if u in ("F", "FT") else v

    found = None
    for key in ("EDF", "EKB", "RKB", "KB", "DREF"):
        if key in h and val(h[key]) is not None:
            found = (key, val(h[key]))
            break
    if found is None and "ELEV" in h and "ELEV_TYPE" in h and val(h["ELEV"]) is not None \
            and str(h["ELEV_TYPE"].value).strip().upper() in ("KB", "RKB", "DF"):
        found = (f"ELEV ({str(h['ELEV_TYPE'].value).strip()})", val(h["ELEV"]))
    extra = {}
    for key in ("ELZ", "APD", "EPD", "PD", "PDAT"):
        if key in h:
            extra[key] = str(h[key].value).strip() if _num(h[key]) is None else _num(h[key])
    if found is None:
        conflict = [f"{k} {extra[k]:g} m" for k in ("ELZ", "APD", "EPD") if isinstance(extra.get(k), (int, float)) and abs(extra[k] - expected) > tol]
        if conflict:
            pd = f" (PD {extra['PD']})" if "PD" in extra else ""
            return {"status": "unknown", "datum": "unknown: the header states another reference", "value_m": None, "header_key": None,
                    "pass": False, "other_header": extra,
                    "reason": f"datum unknown: no drill-floor elevation, and the header states {', '.join(conflict)}{pd}, which does not match 54.9 m; not exported",
                    "evidence": "conflicting header field"}
        return {"status": "inferred", "datum": "inferred: Equinor 54.9 m (G2)", "value_m": expected, "header_key": None,
                "pass": True, "reason": None, "other_header": extra, "evidence": "no kelly-bushing / drill-floor elevation in the header"}
    key, v = found
    ok = abs(v - expected) <= tol
    return {"status": "header", "datum": f"header: {key} {v:.3f} m", "value_m": round(v, 4), "header_key": key, "pass": bool(ok),
            "reason": None if ok else f"header {key} = {v:.3f} m, not {expected} +/- {tol} m",
            "other_header": extra, "evidence": "stated in the file header"}


# ---- picks and ties (VC-2 evidence, VC-8) ------------------------------------------------------------------------
def load_picks():
    """{wellbore: {'source': ..., 'picks': [(surface, md, qlf)]}}; unflagged picks only are used for ties.
    F-12 and F-4: all surfaces of the G1 sample (well_picks.json). Other wellbores: Hugin Top/Base from hugin_picks_md.json."""
    out = {}
    s = json.loads(SAMPLE_PICKS.read_text())
    for r in s["records"]:
        if r["md_rkb_m"] is None:
            continue
        wb = normalise_wellbore(r["well"])
        e = out.setdefault(wb, {"source": "G1 sample well_picks.json", "all": []})
        e["all"].append((r["surface"], float(r["md_rkb_m"]), r["qlf"]))
    if EXT_PICKS.exists():
        x = json.loads(EXT_PICKS.read_text())
        for r in x["records"]:
            if r["md_rkb_m"] is None:
                continue
            wb = normalise_wellbore(r["well"])
            if wb in out:
                continue  # the sample already covers it
            e = out.setdefault(wb, {"source": "Well_picks_Volve_v1.dat (Hugin Top/Base; hugin_picks_md.json)", "all": []})
            e["all"].append((r["surface"], float(r["md_rkb_m"]), r["qlf"]))
    for wb, e in out.items():
        e["picks"] = sorted({(a, b) for a, b, q in e["all"] if not q})
        e["flagged"] = sorted({(a, b, q) for a, b, q in e["all"] if q})
    return out


def tie_for(wellbore, first, last, picks, interval_file):
    e = picks.get(wellbore)
    if e is None or not e["picks"]:
        return {"status": "no pick to tie", "source": None, "pass": None, "applies": False}

    def near(d):
        s, md = min(e["picks"], key=lambda p: abs(p[1] - d))
        return {"depth_m": round(d, 4), "pick": s, "pick_md_rkb_m": md, "delta_md_m": round(d - md, 3)}

    a, b = near(first), near(last)
    ok = min(abs(a["delta_md_m"]), abs(b["delta_md_m"])) <= TIE_TOL_M
    sample = e["source"].startswith("G1 sample")
    return {"status": "tied" if ok else "not tied", "source": e["source"], "n_unflagged_picks": len(e["picks"]),
            "first": a, "last": b, "within_tol_at_one_end": bool(ok), "tol_m": TIE_TOL_M,
            # the pass criterion applies to interpreted-interval files with picks from the G1 sample
            "applies": bool(interval_file and sample), "pass": bool(ok) if (interval_file and sample) else None}


# ---- MD -> TVDSS (VC-7) ------------------------------------------------------------------------------------------
def load_surveys():
    """Survey stations of the G1 sample (F-12 and F-4), and the paths of the other five wells from data/field.json (M2d). For the first two, with the path at the stations from wellpath.minimum_curvature
    (started at the first station, as G2 did) and rotated to grid by the G2 convergence. Returns
    {label: {'md': md_rkb, 'tvdss': ..., 'e': grid easting, 'n': grid northing}}."""
    s = json.loads(SURVEYS.read_text())["records"]
    out = {}
    for label, rec in s.items():
        st = np.array(rec["stations"], dtype=float)  # md_rkb, inc, azi_true, tvdss, easting, northing
        keep = np.concatenate([[True], np.diff(st[:, 0]) > 0])
        st = st[keep]
        tvd, n, e = minimum_curvature(st[:, 0], st[:, 1], st[:, 2], tvd0=st[0, 3])
        de, dn = rotate_to_grid(e, n, CONV)
        out[label] = {"md": st[:, 0], "tvdss": tvd, "e": st[0, 4] + de, "n": st[0, 5] + dn}
    for w in json.loads(FIELD.read_text())["wells"]:   # points: scene x, y (= -TVDSS), scene z, MD RKB
        if w["id"] not in out:
            q = np.array(w["points"], dtype=float)
            out[w["id"]] = {"md": q[:, 3], "tvdss": -q[:, 1], "e": E0 + q[:, 0], "n": N0 - q[:, 2], "m2d": True}
    return out


def path_at(sv, md):
    """TVDSS, grid easting and northing at one MD: the minimum-curvature path at the survey stations (wellpath module),
    interpolated linearly in MD between stations, which is how G2 tied the picks (g2_verify.py). NaN outside the surveyed range.
    A true arc through the same stations differs from the linear value by at most about 0.07 m (F-12 pick at 2690.33 m)."""
    m = sv["md"]
    if not (m[0] <= md <= m[-1]):
        return (math.nan, math.nan, math.nan)
    return (float(np.interp(md, m, sv["tvdss"])), float(np.interp(md, m, sv["e"])), float(np.interp(md, m, sv["n"])))


def path_arrays(sv, depths):
    d = np.asarray(depths, dtype=float)
    inside = (d >= sv["md"][0]) & (d <= sv["md"][-1])
    out = np.full((3, len(d)), np.nan)
    for k, key in enumerate(("tvdss", "e", "n")):
        out[k, inside] = np.interp(d[inside], sv["md"], sv[key])
    return out[0], out[1] - E0, -(out[2] - N0)


# ---- per-file audit ----------------------------------------------------------------------------------------------
def audit_file(rec, mn, kind):
    d = rec["depth"]
    ok_mono = bool(np.all(np.diff(d) > 0)) if len(d) > 1 else True
    diffs = np.diff(d)
    step = rec["step"]
    irregular = step is None or step == 0
    obs = {"min": float(diffs.min()), "median": float(np.median(diffs)), "max": float(diffs.max())} if len(diffs) else None
    dev = None if (irregular or obs is None) else float(np.abs(diffs - step).max())
    any_valid = np.zeros(len(d), bool)
    for c in rec["curves"]:
        any_valid |= ~np.isnan(c["values"])
    first = float(d[any_valid][0]) if any_valid.any() else None
    last = float(d[any_valid][-1]) if any_valid.any() else None
    return {"n_samples": int(len(d)), "depth_monotonic_increasing": ok_mono,
            "step_header_m": None if step is None else round(step, 6), "step_irregular_header_zero": bool(irregular),
            "step_observed_m": None if obs is None else {k: round(v, 6) for k, v in obs.items()},
            "step_max_abs_deviation_from_header_m": None if dev is None else round(dev, 6),
            "step_preserved": True,  # every source depth is exported; no resampling
            "first_nonnull_depth_m": first, "last_nonnull_depth_m": last}


def class_of(alias, kind, mn):
    if kind in INTERPRETED_FILE_KINDS:
        return "interpreted"
    return mn["aliases"].get(alias, {}).get("class", "measured")


# ---- main --------------------------------------------------------------------------------------------------------
def list_las(root):
    base = Path(root) / "Well_logs"
    fs = [p for p in base.rglob("*") if p.is_file() and p.suffix.lower() == ".las"]
    return sorted(fs, key=lambda p: p.relative_to(root).as_posix())


def list_dlis(root):
    """The six approved DLIS files that are present, by the paths of dlis_hashes.csv; nothing else is opened."""
    with open(DLIS_HASHES, newline="") as f:
        return [Path(root) / r["path"] for r in csv.DictReader(f) if (Path(root) / r["path"]).is_file()]


def folder_wellbore(p):
    return normalise_wellbore(p.parent.name if p.parent.name not in ("CPI", "geomod09") else p.parent.parent.name)


def build(root, out_dir, checks_path=None):
    root, out_dir = Path(root), Path(out_dir)
    mn = load_mnemonics()
    surveys = load_surveys()
    picks = load_picks()
    approved = {}
    if HASHES.exists():
        for r in csv.DictReader(open(HASHES, newline="")):
            if r["stage"] == "G4.5c":
                approved[r["path"]] = r["sha256_read1"]
    dlis_approved = {r["path"]: r["sha256"] for r in csv.DictReader(open(DLIS_HASHES, newline=""))}
    out_dir.mkdir(parents=True, exist_ok=True)
    for p in list(out_dir.glob("*.bin.gz")) + list(out_dir.glob("*.meta.*.json")):
        p.unlink()

    files = list_las(root) + list_dlis(root)
    per_well = {}
    for p in files:
        rel = p.relative_to(root).as_posix()
        rec = read_dlis_file(p) if p.suffix == ".DLIS" else read_las(p)
        kind = file_kind(p)
        wb = folder_wellbore(p)
        per_well.setdefault(wb, []).append((p, rel, rec, kind))

    served = {}   # name -> bytes (for the output list)
    files_audit, dlis_audit, wells_out, unmapped = [], [], [], {}
    mnemonic_missing = set()

    def emit(wid, name, arr):
        raw = f32le(arr)
        gz = gzip_bytes(raw)
        gh = sha256_bytes(gz)
        fname = f"{wid}.{name}.{gh[:16]}.bin.gz"
        served[fname] = gz
        return {"file": f"logs/{fname}", "encoding": "gzip", "dtype": "float32-le", "n": int(len(arr)), "raw_bytes": len(raw),
                "raw_sha256": sha256_bytes(raw), "gz_bytes": len(gz), "gz_sha256": gh}

    for wb in sorted(per_well):
        wid = well_id(wb)
        entries = sorted(per_well[wb], key=lambda e: e[1])
        meta_files, meta_curves, excluded = [], [], []
        st = surveys.get(g2_label(wb))
        m2d, left_out = bool(st and st.get("m2d")), []
        counts = {}
        for _, _, rec, kind in entries:
            for c in rec["curves"]:
                counts[c["mnemonic"]] = counts.get(c["mnemonic"], 0) + 1
        def klogh_new_of():   # the KLOGH_NEW file of this well, if its own datum gate passes
            for p, rel, rec, kind in entries:
                if kind == "klogh":
                    a = audit_file(rec, mn, kind)
                    if datum_support(datum_gate(rec, wellbore=wb), tie_for(wb, a["first_nonnull_depth_m"], a["last_nonnull_depth_m"], picks, True), a["first_nonnull_depth_m"])["pass"]:
                        return rec
            return None
        for p, rel, rec, kind in entries:
            sha = sha256_file(p)
            dl_file, audits = bool(rec.get("dlis")), dlis_audit if rec.get("dlis") else files_audit
            if dl_file and dlis_approved.get(rel) != sha:
                raise SystemExit(f"{rel}: not the approved file (SHA-256 differs from dlis_hashes.csv)")
            fills = {}
            for c in rec["curves"] if dl_file else []:
                runs = flat_runs(c["values"], c["mnemonic"])
                if runs:
                    c["values"] = c["values"].copy()
                    for i0, i1, v in runs:
                        c["values"][i0:i1 + 1] = np.nan
                        fills.setdefault(c["mnemonic"], []).append({"value": round(v, 6), "n_samples": i1 - i0 + 1, "from_md_m": round(float(rec["depth"][i0]), 4), "to_md_m": round(float(rec["depth"][i1]), 4),
                                                                    "rule": f"{FILL_MIN_SAMPLES} or more identical values in a row, or {FLAT_EDGE_SAMPLES} or more at an end of the curve: padding, set to NaN"})
            for c in [] if dl_file else rec["curves"]:   # trailing constant fill in measured curves (VC-4): NaN, recorded
                al = mn["map"].get(c["mnemonic"]) or "unmapped"
                if c["mnemonic"] in FILL_EXEMPT or class_of(al, kind, mn) != "measured":
                    continue
                f = trailing_fill(c["values"])
                if f:
                    i0, n, v, i1 = f
                    c["values"] = c["values"].copy()
                    c["values"][i0:i1 + 1] = np.nan
                    fills[c["mnemonic"]] = {"value": round(v, 6), "n_samples": n, "from_md_m": round(float(rec["depth"][i0]), 4),
                                            "to_md_m": round(float(rec["depth"][i1]), 4),
                                            "rule": f"trailing run of >= {FILL_MIN_SAMPLES} identical values in a measured curve: padding, set to NaN"}
            gate = dlis_datum(rec, next((e[2] for e in entries if e[2].get("dlis") and e[3] == "output"), None), klogh_new_of()) if dl_file else datum_gate(rec, wellbore=wb)
            au = audit_file(rec, mn, kind)
            interval = kind in INTERPRETED_FILE_KINDS
            tie = tie_for(wb, au["first_nonnull_depth_m"], au["last_nonnull_depth_m"], picks, interval) if au["first_nonnull_depth_m"] is not None else {"status": "no data", "pass": None, "applies": False}
            if dl_file:   # these files run far past the picks: an end of theirs is not a formation boundary
                tie = {"status": "not used: the depths are checked against KLOGH_NEW", "source": None, "pass": None, "applies": False}
            gate = datum_support(gate, tie, au["first_nonnull_depth_m"])
            if st is not None:   # VC-8: the TVDSS difference at each tied end, where a survey exists
                for end in ("first", "last"):
                    t = tie.get(end)
                    if t:
                        a, b = path_at(st, t["depth_m"])[0], path_at(st, t["pick_md_rkb_m"])[0]
                        t["delta_tvdss_m"] = None if (math.isnan(a) or math.isnan(b)) else round(a - b, 3)
            las_wb = normalise_wellbore(rec["well"])
            fa = {"path": rel, "wellbore": wb, "kind": kind, "sha256": sha, "bytes": p.stat().st_size,
                  "sha256_matches_g4_5a": (approved.get(rel) == sha) if approved and not dl_file else None,
                  "las_version": rec["vers"], "wrap": rec["wrap"], "las_well": rec["well"], "las_well_normalised": las_wb,
                  "las_well_matches_folder": las_wb == wb, "null_header": rec["null"], "depth_unit_header": rec["depth_unit"],
                  "depth_converted_from_feet": rec["depth_unit"] == "FT", "n_curves": len(rec["curves"]),
                  "datum_gate": gate, "tie": tie, "fill_nulled": fills, **au}
            if dl_file:
                del fa["sha256_matches_g4_5a"]
                fa.update(sha256_approved=True, created=rec["created"], producer=rec["producer"])
            nulls = {c["mnemonic"]: int(np.isnan(c["values"]).sum()) for c in rec["curves"]}
            fa["null_counts"] = nulls
            if not gate["pass"]:
                fa["excluded"] = gate["reason"]
                excluded.append({"path": rel, "reason": gate["reason"]})
                audits.append(fa)
                continue
            if st is None:
                fa["excluded"] = NOT_EXPORTED
                excluded.append({"path": rel, "reason": NOT_EXPORTED})
                audits.append(fa)
                continue
            tag = kind
            dep = emit(wid, f"DEPTH-{tag}", rec["depth"])
            dep["role"] = "depth (MD RKB, metres) shared by the curves of this file"
            mf = {"las_path": rel, "tag": tag, "kind": kind, "sha256": sha, "bytes": p.stat().st_size, "las_well": rec["well"],
                  "datum": {k: gate[k] for k in ("status", "datum", "value_m", "header_key", "evidence")},
                  "tie": tie, "depth": dep, "depth_unit_source": rec["depth_unit"], "step_header_m": au["step_header_m"],
                  "step_irregular": au["step_irregular_header_zero"], "step_observed_m": au["step_observed_m"],
                  "first_nonnull_depth_m": au["first_nonnull_depth_m"], "last_nonnull_depth_m": au["last_nonnull_depth_m"]}
            if st is not None and au["first_nonnull_depth_m"] is not None:
                tv, px, pz = path_arrays(st, rec["depth"])
                inside = np.flatnonzero(~np.isnan(tv))
                pick = inside[np.linspace(0, len(inside) - 1, N_CHECK_POINTS).round().astype(int)] if len(inside) else []
                mf["trajectory"] = {"status": "not exported per sample: the browser interpolates the scene.json well points (same survey stations, linear in MD)",
                                    "surveyed_md_range_m": [float(st["md"][0]), float(st["md"][-1])],
                                    "check_points": [[round(float(rec["depth"][i]), 4), round(float(tv[i]), 3), round(float(px[i]), 3), round(float(pz[i]), 3)] for i in pick],
                                    "check_columns": ["md_rkb_m", "tvdss_m", "scene_x_m", "scene_z_m"],
                                    "note": "minimum curvature (wellpath.py) from the G1-sample survey; TVDSS positive down; scene_x east, scene_z south from the scene origin"}
                if m2d:
                    mf["trajectory"]["status"] = "not exported per sample: the browser interpolates the well points of field.json, linear in MD"
                    mf["trajectory"]["note"] = "path of data/field.json (EDM definitive survey, checked at G5); TVDSS positive down; scene_x east, scene_z south from the scene origin"
                fa["trajectory_nonnull_samples"] = int(len(inside))
            else:
                mf["trajectory"] = {"status": NO_SURVEY if st is None else "no data"}
            meta_files.append(mf)
            fa["depth_array"] = {"gz_bytes": dep["gz_bytes"], "file": dep["file"]}
            curve_sizes = {}
            for c in rec["curves"]:
                m = c["mnemonic"]
                if (m2d or dl_file) and (m not in M2D_CURVES or np.isnan(c["values"]).all()):
                    left_out.append(m)
                    continue
                alias = mn["map"].get(m)
                if alias is None:
                    mnemonic_missing.add(m)
                    alias = "unmapped"
                if alias == "unmapped":
                    unmapped.setdefault(m, []).append(rel)
                cid = m if counts[m] == 1 else f"{m}.{tag}"
                v = c["values"]
                valid = ~np.isnan(v)
                dr = [float(rec["depth"][valid][0]), float(rec["depth"][valid][-1])] if valid.any() else None
                data = emit(wid, cid, v)
                cls = class_of(alias, kind, mn)
                meta_curves.append({"id": cid, "source_mnemonic": m, "alias": alias, "unit": c["unit"], "source_description": c["descr"],
                                    "class": cls, "interpreter": INTERPRETER if cls == "interpreted" else None,
                                    "step_header_m": au["step_header_m"], "step_irregular": au["step_irregular_header_zero"],
                                    "n": int(len(v)), "null_count": int((~valid).sum()), "valid_count": int(valid.sum()),
                                    "fill_nulled": fills.get(m),
                                    "depth_range_m": dr, "file": tag, "data": data})
                curve_sizes[m] = data["gz_bytes"]
            fa["curve_gz_bytes"] = curve_sizes
            audits.append(fa)

        if not meta_files:   # nothing exported for this wellbore (audited only)
            wells_out.append({"wellbore": wb, "well_id": wid, "meta": None, "n_files": 0, "n_curves": 0, "survey": st is not None,
                              "default_layer": None, "excluded_files": excluded})
            continue
        # default layer (VC-11): GR + its depth array, plus one interpreted curve (with its depth array) if present
        gr = next((c for c in meta_curves if c["alias"] == "GR" and c["class"] == "measured"), None)
        ip = None
        for want in PRIORITY_INTERPRETED:
            ip = next((c for c in meta_curves if c["class"] == "interpreted" and c["source_mnemonic"] == want), None)
            if ip:
                break
        if ip is None:
            ip = next((c for c in meta_curves if c["class"] == "interpreted" and c["alias"] != "unmapped"), None)
        by_tag = {f["tag"]: f for f in meta_files}

        def arrays_of(curves):
            out = {}
            for c in curves:
                out[c["data"]["file"]] = c["data"]["gz_bytes"]
                dep = by_tag[c["file"]]["depth"]
                out[dep["file"]] = dep["gz_bytes"]
            return out
        dl = {"curves": [c["id"] for c in (gr, ip) if c]}
        if not gr:
            dl["note"] = "no GR in this wellbore's files; default layer is the interpreted curve only"
        if not ip:
            dl["note"] = (dl.get("note", "") + " no interpreted curve").strip()
        meta = {"id": f"logs_{wid}", "wellbore": wb, "well_id": wid, "schema": 1,
                "licence": "Equinor Open Data Licence (Volve)", "url": "https://www.equinor.com/energy/volve-data-sharing",
                "attribution": "Contains data from the Volve field data set, made available by Equinor and the former Volve licence partners",
                "depth": "MD in metres, RKB (Equinor datum 54.9 m above MSL)",
                "survey": None if st is not None else NO_SURVEY,
                "files": meta_files, "curves": meta_curves, "excluded_files": excluded, "default_layer": dl}
        if left_out:
            meta["curves_not_exported"] = {"curves": sorted(set(left_out)), "reason": "no track draws them; audited in logs-checks.json"}
        mtxt = json.dumps(meta, indent=1, sort_keys=True) + "\n"
        mname = f"{wid}.meta.{sha256_bytes(mtxt.encode())[:16]}.json"
        served[mname] = mtxt.encode()
        meta_gz = len(gzip_bytes(mtxt.encode()))
        states = {"panel_default": arrays_of([c for c in (gr, ip) if c])}
        if gr and by_tag[gr["file"]]["trajectory"].get("check_points"):
            states["layer_3d_gr"] = arrays_of([gr])
            states["panel_default_plus_3d"] = {**states["panel_default"], **states["layer_3d_gr"]}
        states["all_curves_opt_in"] = arrays_of(meta_curves)
        budget = {"budget_bytes": BUDGET_BYTES, "unit": "bytes, decimal (400 KB)", "meta_gz_bytes": meta_gz,
                  "counted_as": "served .bin.gz arrays + the meta JSON at gzip level 9", "states": {}}
        for k, arr in states.items():
            tot = meta_gz + sum(arr.values())
            budget["states"][k] = {"bytes": tot, "files": len(arr) + 1, "budgeted": k != "all_curves_opt_in",
                                   "pass": tot <= BUDGET_BYTES if k != "all_curves_opt_in" else None}
        budget["pass"] = all(v["pass"] for v in budget["states"].values() if v["budgeted"])
        dl["budget"] = budget
        wells_out.append({"wellbore": wb, "well_id": wid, "meta": f"logs/{mname}", "n_files": len(meta_files), "n_curves": len(meta_curves),
                          "survey": meta["survey"] is None, "default_layer": dl,
                          "excluded_files": excluded})

    for fname, blob in sorted(served.items()):
        (out_dir / fname).write_bytes(blob)

    outputs = [{"file": f"logs/{n}", "bytes": len(b), "sha256": sha256_bytes(b)} for n, b in sorted(served.items())]
    over = [w["wellbore"] for w in wells_out if w["default_layer"] and not w["default_layer"]["budget"]["pass"]]
    checks = {
        "id": "logs_checks", "schema": 1, "stage": "G4.5c, extended at M2d",
        "reader": "lasio 0.34 (MIT), engine='normal'", "mnemonic_table": "pipeline/log_mnemonics.json",
        "datum_rule": f"header KB/DF elevation must be {EQUINOR_DATUM_M} +/- {DATUM_TOL_M} m; with none stated, inferred (Equinor 54.9 m, G2) only if no ELZ/APD/EPD states another value and the file's own data support it (an end within {DATUM_TIE_M} m of a pick of the same wellbore, or a first sample at the seabed MD {SEABED_MD_M} m); otherwise unknown, not exported; 15/9-19 exploration wells: unknown, not exported",
        "export_rule": "the seven wells of the lab are exported (F-12 and F-4 with every curve; the five added at M2d with the curves a track draws); other wellbores are audited only",
        "tie_rule": f"first and last non-null depth of each file against the nearest unflagged pick of the same wellbore (MD RKB); pass when |delta MD| <= {TIE_TOL_M} m at one end at least, applied to CPI/OUTPUT/KLOGH_NEW files with G1-sample picks (F-12, F-4); delta TVDSS reported where a survey exists",
        "summary": {
            "files": len(files_audit), "wellbores": len(wells_out),
            "datum_header": sum(1 for f in files_audit if f["datum_gate"]["status"] == "header"),
            "datum_inferred": sum(1 for f in files_audit if f["datum_gate"]["status"] == "inferred"),
            "datum_unknown": sum(1 for f in files_audit if f["datum_gate"]["status"] == "unknown"),
            "datum_gate_failed": sum(1 for f in files_audit if not f["datum_gate"]["pass"] and f["datum_gate"]["status"] != "unknown"),
            "exported_wellbores": sorted(w["wellbore"] for w in wells_out if w["meta"]),
            "unmapped_mnemonics": sorted(unmapped), "mnemonics_missing_from_table": sorted(mnemonic_missing),
            "wells_over_budget": over,
            "fills_nulled": [{"path": f["path"], **{"curve": m, **v}} for f in files_audit for m, v in f["fill_nulled"].items()],
            "files_written": len(outputs), "total_bytes": sum(o["bytes"] for o in outputs),
            "tie_pass_applicable": sum(1 for f in files_audit if f["tie"].get("applies")),
            "tie_pass_ok": sum(1 for f in files_audit if f["tie"].get("applies") and f["tie"]["pass"]),
            "dlis_files": len(dlis_audit), "dlis_datum_matched": sum(1 for f in dlis_audit if f["datum_gate"]["status"] == "matched"),
            "dlis_flat_runs_nulled": sum(len(v) for f in dlis_audit for v in f["fill_nulled"].values()),
            "all_depth_units_M": all(f["depth_unit_header"] == "M" for f in files_audit),
            "all_null_header_minus_999_25": all(f["null_header"] == -999.25 for f in files_audit),
            "all_sha256_match_g4_5a": all(f["sha256_matches_g4_5a"] for f in files_audit) if approved else None},
        "dlis_files": dlis_audit, "files": files_audit, "wellbores": wells_out, "outputs": outputs}
    cp = Path(checks_path) if checks_path else out_dir.parent / "logs-checks.json"
    cp.write_text(json.dumps(checks, indent=1, sort_keys=True) + "\n")
    return checks


def main(root, out_dir):
    missing = [r["path"] for r in csv.DictReader(open(DLIS_HASHES, newline="")) if not (Path(root) / r["path"]).is_file()]
    if missing:   # without them the tracks of F-14, F-4 and F-5 would vanish silently
        sys.exit("missing DLIS files: " + ", ".join(missing))
    c = build(root, out_dir)
    s = c["summary"]
    print("wrote", s["files_written"], "files,", s["total_bytes"], "bytes;", s["files"], "LAS files,", s["wellbores"], "wellbores;",
          "datum header/inferred/failed", s["datum_header"], s["datum_inferred"], s["datum_gate_failed"],
          "; unmapped", s["unmapped_mnemonics"], "; over budget", s["wells_over_budget"])


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: python3 -I pipeline/build_logs.py <VOLVE_LAS root holding Well_logs/> <out dir, e.g. data/logs>")
    main(sys.argv[1], sys.argv[2])
