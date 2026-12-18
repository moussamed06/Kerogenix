"""G4.5c well-log pipeline: LAS -> per-wellbore exports (header, unit and null audit, mnemonic table, datum gate,
interval ties, MD -> TVDSS through the G2 minimum-curvature module, export with provenance).

Usage (from field-lab-source/):  python3 -I pipeline/build_logs.py $VOLVE_LAS data/logs
    VOLVE_LAS is the folder that holds Well_logs/ (the 31 approved LAS files of G4.5a).
Also writes data/logs-checks.json (next to the output folder): the per-file audit.

Rules (decided at G4.5c start; the validation-matrix check each one serves is in brackets)
  * Reader: lasio (MIT) [VC-1], engine='normal' so wrapped files read correctly.
  * Datum gate [VC-2]: a header that states a kelly-bushing / drill-floor elevation must say 54.9 +/- 0.05 m (Equinor datum,
    G2 report). Other value: the file is excluded with the reason. A file whose header states nothing is recorded as
    "inferred: Equinor 54.9 m (G2)"; the evidence is the interval tie to the picks (reported, never hidden).
  * Depth unit [VC-3]: header must say M; F / FT is converted with the international foot (0.3048); anything else is refused.
  * Nulls [VC-4]: the header NULL becomes NaN (Float32). Never 0, no interpolation, no resampling.
  * Sampling [VC-5]: the export keeps every source depth; the header STEP and the observed steps are both recorded.
  * Mnemonics [VC-6]: pipeline/log_mnemonics.json; the source mnemonic and unit are kept in every export.
  * MD -> TVDSS [VC-7]: wellpath.minimum_curvature at the survey stations (linear in MD between them, as G2 tied the picks), and
    only for wellbores that have a survey in the G1 sample (F-12, F-4).
  * Classes [VC-9]: CPI / OUTPUT / KLOGH_NEW curves, flags and parameter curves are 'interpreted' (Equinor); inputs 'measured'.
  * VC-10: nothing is computed from the logs (no porosity, saturation or permeability); values are copied and cast only.
  * Export [VC-11]: Float32 little-endian, one .bin.gz per curve, one Float32 depth array per source file (shared by its curves),
    deterministic gzip (level 9, mtime 0), named logs/<well>.<curve>.<hash16>.bin.gz, hash16 = first 16 hex of the SHA-256 of the
    served .gz (as build_thickness.py). The raw SHA-256 is in the meta.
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
from wellpath import minimum_curvature, rotate_to_grid  # noqa: E402  (the tested G2 module)

REPO = HERE.parent.parent
FOOT = 0.3048                      # international foot, m
EQUINOR_DATUM_M = 54.9             # RKB above MSL, G2 report section 2
DATUM_TOL_M = 0.05
TIE_TOL_M = 1.5
BUDGET_BYTES = 400 * 1024
GZIP_LEVEL = 9
CONV = -0.948                      # grid convergence, ED50 / UTM 31N (G2)
E0, N0 = 435049.98, 6478563.52     # scene origin (build_scene_data.py)
MNEMONICS = HERE / "log_mnemonics.json"
SURVEYS = REPO / "docs" / "field-lab" / "g1" / "sample" / "surveys.json"
SAMPLE_PICKS = REPO / "docs" / "field-lab" / "g1" / "sample" / "well_picks.json"
EXT_PICKS = HERE / "hugin_picks_md.json"
HASHES = REPO / "docs" / "field-lab" / "g4.5a" / "hashes.csv"
NO_SURVEY = "no survey in the G1 sample"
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


# ---- datum gate (VC-2) -------------------------------------------------------------------------------------------
EXPLORATION_PREFIX = "15/9-19"   # exploration wells drilled before the F template, from another rig: the 54.9 m datum does not apply
SEABED_MD_M = 91.0 + EQUINOR_DATUM_M   # 91.0 m water depth at the F template (G1) + 54.9 m datum = 145.9 m MD RKB
NOT_EXPORTED = "audited only: no survey in the G1 sample, so not drawn in the scene; export deferred to G5"


def datum_gate(rec, tol=DATUM_TOL_M, expected=EQUINOR_DATUM_M, wellbore=""):
    """Return the datum record for one file. status 'header' when the header states a KB / drill-floor elevation,
    'inferred' when it states nothing, 'unknown' for the 15/9-19 exploration wells (another rig; not exported).
    A stated value outside expected +/- tol fails the gate."""
    h = rec["header"]
    if wellbore.startswith(EXPLORATION_PREFIX):
        return {"status": "unknown", "datum": "unknown: exploration well drilled from another rig before the F template", "value_m": None,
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
    for key in ("ELZ", "PD", "PDAT"):
        if key in h:
            extra[key] = str(h[key].value).strip() if _num(h[key]) is None else _num(h[key])
    if found is None:
        return {"status": "inferred", "datum": "inferred: Equinor 54.9 m (G2)", "value_m": expected, "header_key": None,
                "pass": True, "reason": None, "other_header": extra,
                "evidence": "no kelly-bushing / drill-floor elevation in the header; see the interval ties"}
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
    """Survey stations of the G1 sample (F-12 and F-4 only), with the path at the stations from wellpath.minimum_curvature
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
    out_dir.mkdir(parents=True, exist_ok=True)
    for p in list(out_dir.glob("*.bin.gz")) + list(out_dir.glob("*.meta.*.json")):
        p.unlink()

    files = list_las(root)
    per_well = {}
    for p in files:
        rel = p.relative_to(root).as_posix()
        rec = read_las(p)
        kind = file_kind(p)
        wb = folder_wellbore(p)
        per_well.setdefault(wb, []).append((p, rel, rec, kind))

    served = {}   # name -> bytes (for the output list)
    files_audit, wells_out, unmapped = [], [], {}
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
        counts = {}
        for _, _, rec, kind in entries:
            for c in rec["curves"]:
                counts[c["mnemonic"]] = counts.get(c["mnemonic"], 0) + 1
        for p, rel, rec, kind in entries:
            sha = sha256_file(p)
            gate = datum_gate(rec, wellbore=wb)
            au = audit_file(rec, mn, kind)
            interval = kind in INTERPRETED_FILE_KINDS
            tie = tie_for(wb, au["first_nonnull_depth_m"], au["last_nonnull_depth_m"], picks, interval) if au["first_nonnull_depth_m"] is not None else {"status": "no data", "pass": None, "applies": False}
            las_wb = normalise_wellbore(rec["well"])
            fa = {"path": rel, "wellbore": wb, "kind": kind, "sha256": sha, "bytes": p.stat().st_size,
                  "sha256_matches_g4_5a": (approved.get(rel) == sha) if approved else None,
                  "las_version": rec["vers"], "wrap": rec["wrap"], "las_well": rec["well"], "las_well_normalised": las_wb,
                  "las_well_matches_folder": las_wb == wb, "null_header": rec["null"], "depth_unit_header": rec["depth_unit"],
                  "depth_converted_from_feet": rec["depth_unit"] == "FT", "n_curves": len(rec["curves"]),
                  "datum_gate": gate, "tie": tie, **au}
            if gate["status"] == "inferred" and au["first_nonnull_depth_m"] is not None and abs(au["first_nonnull_depth_m"] - SEABED_MD_M) <= 0.15:
                gate["evidence"] += f"; first sample at {au['first_nonnull_depth_m']:.2f} m MD, the seabed for a 54.9 m datum (91.0 m water + 54.9 m)"
            nulls = {c["mnemonic"]: int(np.isnan(c["values"]).sum()) for c in rec["curves"]}
            fa["null_counts"] = nulls
            if not gate["pass"]:
                fa["excluded"] = gate["reason"]
                excluded.append({"path": rel, "reason": gate["reason"]})
                files_audit.append(fa)
                continue
            if st is None:
                fa["excluded"] = NOT_EXPORTED
                excluded.append({"path": rel, "reason": NOT_EXPORTED})
                files_audit.append(fa)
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
                mf["trajectory"] = {"status": "minimum curvature (wellpath.py) from the G1-sample survey",
                                    "tvdss": emit(wid, f"TVDSS-{tag}", tv), "scene_x": emit(wid, f"SCENE_X-{tag}", px),
                                    "scene_z": emit(wid, f"SCENE_Z-{tag}", pz),
                                    "note": "TVDSS in metres below MSL, positive down; scene_x = east and scene_z = south in metres from the scene origin; NaN outside the surveyed MD range"}
                fa["trajectory_nonnull_samples"] = int((~np.isnan(tv)).sum())
            else:
                mf["trajectory"] = {"status": NO_SURVEY if st is None else "no data"}
            meta_files.append(mf)
            fa["depth_array"] = {"gz_bytes": dep["gz_bytes"], "file": dep["file"]}
            curve_sizes = {}
            for c in rec["curves"]:
                m = c["mnemonic"]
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
                                    "depth_range_m": dr, "file": tag, "data": data})
                curve_sizes[m] = data["gz_bytes"]
            fa["curve_gz_bytes"] = curve_sizes
            files_audit.append(fa)

        if not meta_files:   # nothing exported for this wellbore (audited only)
            wells_out.append({"wellbore": wb, "well_id": wid, "meta": None, "n_files": 0, "n_curves": 0, "survey": st is not None,
                              "default_layer": None, "excluded_files": excluded})
            continue
        # default layer (VC-11): GR + its depth array, plus one interpreted curve (with its depth array) if present
        arrays = {}
        dl = {"curves": []}
        gr = next((c for c in meta_curves if c["alias"] == "GR" and c["class"] == "measured"), None)
        ip = None
        for want in PRIORITY_INTERPRETED:
            ip = next((c for c in meta_curves if c["class"] == "interpreted" and c["source_mnemonic"] == want), None)
            if ip:
                break
        if ip is None:
            ip = next((c for c in meta_curves if c["class"] == "interpreted" and c["alias"] != "unmapped"), None)
        by_tag = {f["tag"]: f for f in meta_files}
        for c in (gr, ip):
            if c:
                dl["curves"].append(c["id"])
                arrays[c["data"]["file"]] = c["data"]["gz_bytes"]
                dep = by_tag[c["file"]]["depth"]
                arrays[dep["file"]] = dep["gz_bytes"]
        dl["gz_bytes"] = sum(arrays.values())
        dl["budget_bytes"] = BUDGET_BYTES
        dl["pass"] = dl["gz_bytes"] <= BUDGET_BYTES
        dl["files"] = sorted(arrays)
        traj = 0
        for c in (gr, ip):
            if c:
                t = by_tag[c["file"]]["trajectory"]
                if "tvdss" in t and f"{c['file']}" not in dl.get("_t", []):
                    dl.setdefault("_t", []).append(c["file"])
                    traj += t["tvdss"]["gz_bytes"] + t["scene_x"]["gz_bytes"] + t["scene_z"]["gz_bytes"]
        dl.pop("_t", None)
        dl["trajectory_gz_bytes_on_top"] = traj
        dl["gz_bytes_with_trajectory"] = dl["gz_bytes"] + traj
        dl["pass_with_trajectory"] = dl["gz_bytes_with_trajectory"] <= BUDGET_BYTES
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
        mtxt = json.dumps(meta, indent=1, sort_keys=True) + "\n"
        mname = f"{wid}.meta.{sha256_bytes(mtxt.encode())[:16]}.json"
        served[mname] = mtxt.encode()
        wells_out.append({"wellbore": wb, "well_id": wid, "meta": f"logs/{mname}", "n_files": len(meta_files), "n_curves": len(meta_curves),
                          "survey": meta["survey"] is None, "default_layer": {k: v for k, v in dl.items() if k != "files"},
                          "excluded_files": excluded})

    for fname, blob in sorted(served.items()):
        (out_dir / fname).write_bytes(blob)

    outputs = [{"file": f"logs/{n}", "bytes": len(b), "sha256": sha256_bytes(b)} for n, b in sorted(served.items())]
    over = [w["wellbore"] for w in wells_out if w["default_layer"] and not w["default_layer"]["pass"]]
    over_t = [w["wellbore"] for w in wells_out if w["default_layer"] and not w["default_layer"].get("pass_with_trajectory", True)]
    checks = {
        "id": "logs_checks", "schema": 1, "stage": "G4.5c",
        "reader": "lasio 0.34 (MIT), engine='normal'", "mnemonic_table": "pipeline/log_mnemonics.json",
        "datum_rule": f"header KB/DF elevation must be {EQUINOR_DATUM_M} +/- {DATUM_TOL_M} m; otherwise recorded as inferred (Equinor 54.9 m, G2), with the interval ties and the seabed MD as evidence; 15/9-19 exploration wells: unknown, not exported",
        "export_rule": "only wellbores with a survey in the G1 sample (F-12, F-4) are exported; the rest are audited only",
        "tie_rule": f"first and last non-null depth of each file against the nearest unflagged pick of the same wellbore (MD RKB); pass when |delta| <= {TIE_TOL_M} m at one end at least, applied to CPI/OUTPUT/KLOGH_NEW files with G1-sample picks (F-12, F-4)",
        "summary": {
            "files": len(files_audit), "wellbores": len(wells_out),
            "datum_header": sum(1 for f in files_audit if f["datum_gate"]["status"] == "header"),
            "datum_inferred": sum(1 for f in files_audit if f["datum_gate"]["status"] == "inferred"),
            "datum_unknown": sum(1 for f in files_audit if f["datum_gate"]["status"] == "unknown"),
            "datum_gate_failed": sum(1 for f in files_audit if not f["datum_gate"]["pass"] and f["datum_gate"]["status"] != "unknown"),
            "exported_wellbores": sorted(w["wellbore"] for w in wells_out if w["meta"]),
            "unmapped_mnemonics": sorted(unmapped), "mnemonics_missing_from_table": sorted(mnemonic_missing),
            "wells_over_budget": over, "wells_over_budget_with_trajectory": over_t,
            "files_written": len(outputs), "total_bytes": sum(o["bytes"] for o in outputs),
            "tie_pass_applicable": sum(1 for f in files_audit if f["tie"].get("applies")),
            "tie_pass_ok": sum(1 for f in files_audit if f["tie"].get("applies") and f["tie"]["pass"]),
            "all_depth_units_M": all(f["depth_unit_header"] == "M" for f in files_audit),
            "all_null_header_minus_999_25": all(f["null_header"] == -999.25 for f in files_audit),
            "all_sha256_match_g4_5a": all(f["sha256_matches_g4_5a"] for f in files_audit) if approved else None},
        "files": files_audit, "wellbores": wells_out, "outputs": outputs}
    cp = Path(checks_path) if checks_path else out_dir.parent / "logs-checks.json"
    cp.write_text(json.dumps(checks, indent=1, sort_keys=True) + "\n")
    return checks


def main(root, out_dir):
    c = build(root, out_dir)
    s = c["summary"]
    print("wrote", s["files_written"], "files,", s["total_bytes"], "bytes;", s["files"], "LAS files,", s["wellbores"], "wellbores;",
          "datum header/inferred/failed", s["datum_header"], s["datum_inferred"], s["datum_gate_failed"],
          "; unmapped", s["unmapped_mnemonics"], "; over budget", s["wells_over_budget"])


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("usage: python3 -I pipeline/build_logs.py <VOLVE_LAS root holding Well_logs/> <out dir, e.g. data/logs>")
    main(sys.argv[1], sys.argv[2])
