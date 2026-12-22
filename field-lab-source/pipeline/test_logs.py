"""G4.5c tests: well logs (VC-1 to VC-11).
Run: VOLVE_LAS=<folder holding Well_logs/> python3 -m pytest -q pipeline/   (from field-lab-source/)

Tests marked "las" need the 31 approved LAS files and the six DLIS files of M2d; set VOLVE_LAS to the folder that holds Well_logs/. Without it they skip
(CI has none). The rest use the synthetic fixtures in pipeline/fixtures/, the committed G1 sample and the committed exports.
"""
import gzip
import hashlib
import json
import os
import re
import sys
from pathlib import Path

import numpy as np
import pytest

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_logs as bl

ROOT = HERE.parent
DATA = ROOT / "data"
FIX = HERE / "fixtures"
G2_WELLS = ROOT.parent / "docs" / "field-lab" / "g2" / "g2_wells.json"
LAS = os.environ.get("VOLVE_LAS", "")
needs_las = pytest.mark.skipif(not (LAS and Path(LAS, "Well_logs").is_dir()),
                               reason="raw LAS files not available: set VOLVE_LAS to the folder that holds Well_logs/ (CI has none)")


def committed_checks():
    p = DATA / "logs-checks.json"
    assert p.exists(), "run pipeline/build_logs.py first"
    return json.loads(p.read_text())


SCENE_JSON = DATA / "scene.json"
SEVEN = {"15/9-F-12", "15/9-F-14", "15/9-F-11 B", "15/9-F-15 D", "15/9-F-1 C", "15/9-F-4", "15/9-F-5"}   # the lab's wells, all exported since M2d
FULL = {"15/9-F-12", "15/9-F-11 B", "15/9-F-15 D", "15/9-F-1 C"}   # measured curves from LAS files
DLIS_WELLS = {"15/9-F-14", "15/9-F-4", "15/9-F-5"}   # measured and interpreted curves from DLIS files (M2d-D1), KLOGH_NEW from LAS
LAS_DIR = "05.PETROPHYSICAL INTERPRETATION"


def las_text(depths, curves, well="15/9-F-12", edf=54.9, extra=""):
    """A small LAS 2.0 file (metres, NULL -999.25). curves: {mnemonic: (unit, values)}; NaN is written as the null."""
    d = np.asarray(depths, dtype=float)
    head = ["~Version Information", " VERS.                  2.0 : CWLS LOG ASCII STANDARD", " WRAP.                  NO : One line per depth step",
            "~Well Information", f" STRT.M      {d[0]} : START", f" STOP.M      {d[-1]} : STOP", " STEP.M      0.1 : STEP", " NULL.          -999.25 : NULL VALUE",
            f" WELL.          {well} : WELL"]
    if edf is not None:
        head.append(f" EDF .M       {edf} : ELEVATION DF")
    head += [extra] if extra else []
    head += ["~Curve Information", " DEPT    .M         : DEPT"] + [f" {m:<8}.{u:<6} : {m}" for m, (u, _) in curves.items()]
    head += ["~Parameter Information", "~Other", " Synthetic test file; not Volve data.", "~A  DEPT " + " ".join(curves)]
    rows = []
    for i, z in enumerate(d):
        vals = [("-999.25" if np.isnan(v[i]) else repr(float(v[i]))) for _, v in curves.values()]
        rows.append(f" {float(z)!r} " + " ".join(vals))
    return "\n".join(head + rows) + "\n"


def put_las(tmp_path, folder, name, text, sub=""):
    d = tmp_path / "las" / "Well_logs" / LAS_DIR / folder / sub
    d.mkdir(parents=True, exist_ok=True)
    (d / name).write_text(text)
    return d / name


def build_one(tmp_path):
    c = bl.build(tmp_path / "las", tmp_path / "out" / "logs")
    return c, {w["wellbore"]: w for w in c["wellbores"]}


@pytest.fixture(scope="module")
def las_files():
    return {p.relative_to(LAS).as_posix(): bl.read_las(p) for p in bl.list_las(LAS)}


@pytest.fixture(scope="module")
def dlis_files():
    return {p.relative_to(LAS).as_posix(): bl.read_dlis_file(p) for p in bl.list_dlis(LAS)}


# ---- VC-1 reader ---------------------------------------------------------------------------------------------------
def test_vc1_lasio_pinned_and_mit():
    req = (HERE / "requirements.txt").read_text()
    assert re.search(r"^lasio==0\.34$", req, re.M)
    assert "MIT" in req
    import lasio
    assert lasio.__version__ == "0.34"


# ---- VC-2 datum gate -----------------------------------------------------------------------------------------------
def test_vc2_datum_54_9_passes_and_54_0_fails():
    ok = bl.datum_gate(bl.read_las(FIX / "datum_54_9.las"))
    bad = bl.datum_gate(bl.read_las(FIX / "datum_54_0.las"))
    assert ok["status"] == "header" and ok["pass"] and ok["header_key"] == "EDF" and abs(ok["value_m"] - 54.9) < 1e-9
    assert bad["status"] == "header" and not bad["pass"] and "54.000" in bad["reason"]


def test_vc2_no_datum_is_recorded_as_inferred():
    g = bl.datum_gate(bl.read_las(FIX / "datum_none.las"))
    assert g["status"] == "inferred" and g["pass"] and g["datum"] == "inferred: Equinor 54.9 m (G2)"


def test_vc2_failed_gate_excludes_file(tmp_path):
    root = tmp_path / "las" / "Well_logs" / "05.PETROPHYSICAL INTERPRETATION" / "15_9-F-4"
    root.mkdir(parents=True)
    (root / "WLC_PETRO_COMPUTED_INPUT_1.LAS").write_bytes((FIX / "datum_54_0.las").read_bytes())
    ok = tmp_path / "las" / "Well_logs" / "05.PETROPHYSICAL INTERPRETATION" / "15_9-F-12"
    ok.mkdir(parents=True)
    (ok / "WLC_PETRO_COMPUTED_INPUT_1.LAS").write_bytes((FIX / "datum_54_9.las").read_bytes())
    c = bl.build(tmp_path / "las", tmp_path / "out" / "logs")
    by = {w["wellbore"]: w for w in c["wellbores"]}
    # F-4 carries the 54.0 m header: excluded with its reason; F-12 (54.9 m, has a survey) is exported
    assert by["15/9-F-4"]["n_curves"] == 0 and by["15/9-F-4"]["meta"] is None and "54.000" in by["15/9-F-4"]["excluded_files"][0]["reason"]
    assert by["15/9-F-12"]["n_curves"] == 1 and by["15/9-F-12"]["meta"]
    assert c["summary"]["datum_gate_failed"] == 1 and c["summary"]["datum_unknown"] == 0
    assert c["summary"]["exported_wellbores"] == ["15/9-F-12"]


def _tie(first=None, last=None):
    mk = lambda d: {"depth_m": 1.0, "pick": "Hugin Fm. VOLVE Top", "pick_md_rkb_m": 1.0 - d, "delta_md_m": d}
    return {"status": "tied", "source": "G1 sample well_picks.json", **({"first": mk(first)} if first is not None else {}), **({"last": mk(last)} if last is not None else {})}


def _inferred():
    g = bl.datum_gate(bl.read_las(FIX / "datum_none.las"))
    assert g["status"] == "inferred"
    return g


def test_vc2_datum_support_keeps_inferred_with_a_tie_within_0_45_m():
    for tie in (_tie(first=0.40), _tie(last=-0.45), _tie(first=12.0, last=0.2), _tie(first=-0.45)):   # either end; the bound itself is inside
        g = bl.datum_support(_inferred(), tie, 3000.0)
        assert g["status"] == "inferred" and g["pass"] and g["value_m"] == 54.9 and g["reason"] is None, tie
        assert "from Hugin Fm. VOLVE Top" in g["evidence"] and "sample" in g["evidence"]


def test_vc2_datum_support_keeps_inferred_with_a_first_sample_at_the_seabed():
    for first in (145.9, 145.76, 146.04):
        g = bl.datum_support(_inferred(), {"status": "no pick to tie", "source": None}, first)
        assert g["status"] == "inferred" and g["pass"] and "seabed" in g["evidence"], first
    g = bl.datum_support(_inferred(), _tie(first=30.0, last=-40.0), 145.9)   # no pick near, but the seabed sample supports it
    assert g["status"] == "inferred" and "seabed" in g["evidence"] and "from Hugin" not in g["evidence"]


def test_vc2_datum_support_without_evidence_is_unknown_not_exported():
    for tie, first in ((_tie(first=0.46, last=-3.0), 3000.0), (_tie(first=0.451), 3000.0), ({"status": "no pick to tie", "source": None}, 3000.0),
                       ({"status": "no data", "pass": None, "applies": False}, None), (_tie(first=9.0), 146.06), (_tie(first=9.0), 145.74)):
        g = bl.datum_support(_inferred(), tie, first)
        assert g["status"] == "unknown" and g["pass"] is False and g["value_m"] is None and "datum unknown" in g["reason"] and g["evidence"] == "none", (tie, first)


def test_vc2_datum_support_passes_header_and_unknown_gates_through():
    hdr = bl.datum_gate(bl.read_las(FIX / "datum_54_9.las"))
    assert bl.datum_support(hdr, _tie(first=40.0), 3000.0) is hdr
    bad = bl.datum_gate(bl.read_las(FIX / "datum_54_0.las"))
    assert bl.datum_support(bad, _tie(first=0.1), 3000.0) is bad and not bad["pass"]
    unk = bl.datum_gate(bl.read_las(FIX / "datum_54_9.las"), wellbore="15/9-19 A")
    assert bl.datum_support(unk, _tie(first=0.1), 145.9) is unk


def test_vc2_conflicting_header_reference_is_unknown_not_inferred(tmp_path):
    g = bl.datum_gate(bl.read_las(FIX / "datum_elz0.las"), wellbore="15/9-F-12")   # ELZ 0.0 m, PD MSL, no EDF
    assert g["status"] == "unknown" and g["pass"] is False and g["value_m"] is None
    assert "ELZ 0 m" in g["reason"] and "PD MSL" in g["reason"] and g["other_header"] == {"ELZ": 0.0, "PD": "MSL"}
    txt = (FIX / "datum_elz0.las").read_text()
    for field, val, status in (("ELZ .M         0.0", "ELZ .M         54.9", "inferred"), ("ELZ .M         0.0", "APD .M         25.0", "unknown"),
                               ("ELZ .M         0.0", "EPD .M         0.0", "unknown"), ("ELZ .M         0.0", "ELZ .M         54.93", "inferred")):
        p = tmp_path / "v.las"
        p.write_text(txt.replace(field, val))
        assert bl.datum_gate(bl.read_las(p))["status"] == status, val
    # a stated drill-floor elevation wins over the other fields
    p = tmp_path / "w.las"
    p.write_text(txt.replace(" PD  .", " EDF .M       54.9 : ELEVATION DF\n PD  ."))
    assert bl.datum_gate(bl.read_las(p))["status"] == "header"


def test_vc2_build_unknown_files_are_audited_and_not_exported(tmp_path):
    n = 30
    z = 3125.8 + 0.1 * np.arange(n)                                        # first sample 0.2 m above the F-12 Hugin Top pick (3126.0 m)
    put_las(tmp_path, "15_9-F-12", "NO_15_9-F-12_KLOGH_NEW.las", las_text(z, {"KLOGH_NEW": ("UNKNOWN", np.linspace(1, 2, n))}, edf=None), "geomod09")
    put_las(tmp_path, "15_9-F-14", "NO_15_9-F-14_KLOGH_NEW.las", las_text(1000 + 0.1 * np.arange(n), {"KLOGH_NEW": ("UNKNOWN", np.ones(n))}, "15/9-F-14", None), "geomod09")
    put_las(tmp_path, "15_9-F-4", "WLC_PETRO_COMPUTED_INPUT_1.LAS", (FIX / "datum_elz0.las").read_text().replace("15/9-F-98", "15/9-F-4"))
    c, by = build_one(tmp_path)
    f = {x["wellbore"]: x for x in c["files"]}
    assert f["15/9-F-12"]["datum_gate"]["status"] == "inferred" and "excluded" not in f["15/9-F-12"] and by["15/9-F-12"]["n_curves"] == 1   # tie support
    assert f["15/9-F-14"]["datum_gate"]["status"] == "unknown" and "datum unknown" in f["15/9-F-14"]["excluded"]                               # nothing supports it
    assert f["15/9-F-4"]["datum_gate"]["status"] == "unknown" and "ELZ 0 m" in f["15/9-F-4"]["excluded"] and by["15/9-F-4"]["meta"] is None  # conflicting ELZ
    s = c["summary"]
    assert (s["datum_inferred"], s["datum_unknown"], s["datum_gate_failed"], s["datum_header"]) == (1, 2, 0, 0)
    assert s["exported_wellbores"] == ["15/9-F-12"]


def test_vc2_build_first_sample_at_the_seabed_keeps_an_inferred_file(tmp_path):
    n = 20
    put_las(tmp_path, "15_9-F-12", "NO_15_9-F-12_KLOGH_NEW.las", las_text(145.9 + 0.1 * np.arange(n), {"KLOGH_NEW": ("UNKNOWN", np.ones(n))}, edf=None), "geomod09")
    c, by = build_one(tmp_path)
    g = c["files"][0]["datum_gate"]
    assert g["status"] == "inferred" and "seabed" in g["evidence"] and by["15/9-F-12"]["n_curves"] == 1


def test_vc2_committed_datum_counts_and_reasons():
    c = committed_checks()
    s = c["summary"]
    assert (s["datum_header"], s["datum_inferred"], s["datum_unknown"], s["datum_gate_failed"]) == (13, 7, 11, 0)
    by = {}
    for f in c["files"]:
        by.setdefault(f["datum_gate"]["status"], []).append(f)
    assert [len(by[k]) for k in ("header", "inferred", "unknown")] == [13, 7, 11]
    assert all(f["kind"] == "klogh" and "KLOGH_NEW" in f["path"] for f in by["inferred"]), "the inferred files are all KLOGH_NEW files"
    assert {f["wellbore"] for f in by["inferred"]} == {"15/9-F-12", "15/9-F-14", "15/9-F-15 A", "15/9-F-15 B", "15/9-F-15 C", "15/9-F-4", "15/9-F-5"}
    f1 = [f for f in by["unknown"] if f["wellbore"] in ("15/9-F-1", "15/9-F-1 A", "15/9-F-1 B")]
    assert len(f1) == 6 and {f["kind"] for f in f1} == {"input", "output"}
    for f in f1:
        g = f["datum_gate"]
        assert g["pass"] is False and g["other_header"]["ELZ"] == 0.0 and g["other_header"]["PD"] == "MSL" and "ELZ 0 m" in g["reason"] and "ELZ 0 m" in f["excluded"], f["path"]
    assert len([f for f in by["unknown"] if f["wellbore"].startswith("15/9-19")]) == 5
    assert all(f["datum_gate"]["status"] == "header" and f["datum_gate"]["pass"] for f in c["files"] if f["wellbore"] in ("15/9-F-1 C", "15/9-F-12") and f["kind"] != "klogh")
    for f in c["files"]:   # nothing unknown or failed is exported
        assert ("excluded" in f) == (not f["datum_gate"]["pass"] or f["wellbore"] not in SEVEN), f["path"]
    assert "ELZ" in c["datum_rule"] and "0.45" in c["datum_rule"] and "145.9" in c["datum_rule"]


def test_vc2_exploration_wells_15_9_19_are_unknown_not_failed_and_not_exported():
    r = bl.read_las(FIX / "datum_54_9.las")  # even with a 54.9 m header the exploration well datum is not assumed
    for wb in ("15/9-19 A", "15/9-19 BT2", "15/9-19 SR"):
        g = bl.datum_gate(r, wellbore=wb)
        assert g["status"] == "unknown" and g["pass"] is False and g["value_m"] is None and g["reason"]
    assert bl.datum_gate(r, wellbore="15/9-F-12")["status"] == "header"
    c = committed_checks()
    f19 = [f for f in c["files"] if f["wellbore"].startswith("15/9-19")]
    assert len(f19) == 5 and all(f["datum_gate"]["status"] == "unknown" and "excluded" in f for f in f19)
    s = c["summary"]
    assert s["datum_unknown"] == 11 and s["datum_gate_failed"] == 0   # 5 x 15/9-19 + 6 x F-1 / F-1 A / F-1 B (ELZ 0.0)
    for w in c["wellbores"]:
        if w["wellbore"].startswith("15/9-19"):
            assert w["meta"] is None and w["default_layer"] is None and w["n_curves"] == 0


def test_vc2_seabed_constant_and_committed_inferred_evidence():
    assert abs(bl.SEABED_MD_M - 145.9) < 1e-9 and bl.DATUM_TIE_M == 0.45
    c = committed_checks()
    inferred = [f for f in c["files"] if f["datum_gate"]["status"] == "inferred"]
    assert len(inferred) == 7
    for f in inferred:
        ev = f["datum_gate"]["evidence"]
        assert f["datum_gate"]["pass"] and ev != "none", f["path"]
        # every kept file has an end within DATUM_TIE_M of a pick of its own wellbore (none of them starts at the seabed)
        ends = [f["tie"][e]["delta_md_m"] for e in ("first", "last") if f["tie"].get(e)]
        assert min(abs(d) for d in ends) <= bl.DATUM_TIE_M, f["path"]
        assert "sample" in ev and "from Hugin Fm. VOLVE" in ev, f["path"]
        assert ("seabed" in ev) == (abs(f["first_nonnull_depth_m"] - bl.SEABED_MD_M) <= 0.15), f["path"]


def test_not_exported_wellbores_are_audited_with_a_reason():
    c = committed_checks()
    assert set(c["summary"]["exported_wellbores"]) == SEVEN
    assert len(c["files"]) == 31
    for f in c["files"]:
        if f["wellbore"] in SEVEN:
            assert "excluded" not in f
        else:
            assert f["excluded"], f["path"]
    for w in c["wellbores"]:
        assert (w["meta"] is not None) == (w["wellbore"] in c["summary"]["exported_wellbores"])


def test_vc2_wellbore_names_normalise():
    n = bl.normalise_wellbore
    assert n("NO_15/9-F-15_C") == "15/9-F-15 C" and n("15/9-F-15 D") == "15/9-F-15 D" and n("NO_15/9-F-12") == "15/9-F-12"
    assert n("15_9-F-1 A") == "15/9-F-1 A" and n("NO 15/9-F-4") == "15/9-F-4" and n("NO_15/9-19_BT2") == "15/9-19 BT2"
    assert bl.g2_label("15/9-F-15 C") == "F-15 C" and bl.well_id("15/9-F-1 A") == "15_9-F-1_A"


@needs_las
def test_vc2_no_file_fails_the_gate_and_sources_are_recorded(las_files):
    assert len(las_files) == 31
    n = {"header": 0, "inferred": 0, "unknown": 0}
    for rel, rec in las_files.items():
        g = bl.datum_gate(rec, wellbore=bl.folder_wellbore(Path(LAS, rel)))
        assert g["pass"] or g["status"] == "unknown", rel   # no file fails; 15/9-19 files are unknown
        n[g["status"]] += 1
    assert n == {"header": 13, "inferred": 7, "unknown": 11}   # the F-1 / F-1 A / F-1 B files state ELZ 0.0 m: unknown, not inferred


@needs_las
def test_vc2_ties_for_interpreted_interval_files_with_sample_picks(tmp_path):
    c = bl.build(LAS, tmp_path / "logs")
    app = [f for f in c["files"] if f["tie"].get("applies")]
    assert {f["wellbore"] for f in app} == {"15/9-F-12", "15/9-F-4"} and len(app) == 3
    for f in app:
        t = f["tie"]
        assert t["pass"], (f["path"], t)
        assert min(abs(t["first"]["delta_md_m"]), abs(t["last"]["delta_md_m"])) <= 1.5


def test_vc2_committed_ties_reported_for_every_file():
    c = committed_checks()
    assert len(c["files"]) == 31
    for f in c["files"]:
        assert f["tie"]["status"] in ("tied", "not tied", "no pick to tie"), f["path"]
        if f["tie"]["status"] != "no pick to tie":
            assert "delta_md_m" in f["tie"]["first"] and "delta_md_m" in f["tie"]["last"]
    assert c["summary"]["tie_pass_ok"] == c["summary"]["tie_pass_applicable"] == 3


def test_vc8_delta_tvdss_on_tie_ends_where_a_survey_exists():
    c = committed_checks()
    sv = bl.load_surveys()
    n = 0
    for f in c["files"]:
        t = f["tie"]
        if t["status"] == "no pick to tie":
            continue
        for end in ("first", "last"):
            if f["wellbore"] in SEVEN:
                d = t[end]["delta_tvdss_m"]
                a, b = bl.path_at(sv[bl.g2_label(f["wellbore"])], t[end]["depth_m"])[0], bl.path_at(sv[bl.g2_label(f["wellbore"])], t[end]["pick_md_rkb_m"])[0]
                if t[end]["depth_m"] > sv[bl.g2_label(f["wellbore"])]["md"][-1]:   # the log runs past the last survey point: no true depth there
                    assert d is None and t[end]["depth_m"] - sv[bl.g2_label(f["wellbore"])]["md"][-1] < 700, f["path"]
                    n += 1
                    continue
                assert d is not None and abs(d - round(a - b, 3)) < 1e-9, (f["path"], end)
                assert abs(d) <= abs(t[end]["delta_md_m"]) + 0.002   # the path never gains more TVDSS than MD
                n += 1
            else:
                assert "delta_tvdss_m" not in t[end], (f["path"], end)   # no path here for the other wellbores
    assert n == 2 * sum(1 for f in c["files"] if f["wellbore"] in SEVEN and f["tie"]["status"] != "no pick to tie")
    for w in c["wellbores"]:   # the same numbers sit in the exported meta
        if w["meta"]:
            for mf in json.loads((DATA / w["meta"]).read_text())["files"]:
                assert mf["tie"]["status"] == "no pick to tie" or mf["tie"]["status"].startswith("not used") or all(isinstance(mf["tie"][e]["delta_tvdss_m"], float) or mf["tie"][e]["depth_m"] > mf["trajectory"]["surveyed_md_range_m"][1] for e in ("first", "last")), mf["las_path"]
    assert "delta TVDSS" in c["tie_rule"]


# ---- VC-3 depth unit -------------------------------------------------------------------------------------------
def test_vc3_feet_converted_with_international_foot():
    r = bl.read_las(FIX / "feet.las")
    assert r["depth_unit"] == "FT"
    assert np.allclose(r["depth"], np.array([1000.0, 1000.5, 1001.0, 1001.5]) * 0.3048, atol=1e-9)
    assert abs(r["step"] - 0.5 * 0.3048) < 1e-12
    g = bl.datum_gate(r)  # 180.1181 ft is 54.9 m
    assert g["pass"] and abs(g["value_m"] - 54.9) < 0.001


def test_vc3_unknown_depth_unit_refused(tmp_path):
    p = tmp_path / "bad.las"
    p.write_text((FIX / "datum_none.las").read_text().replace("DEPT    .M", "DEPT    .CM").replace("DEPT   .M", "DEPT   .CM"))
    txt = p.read_text()
    assert ".CM" in txt
    with pytest.raises(ValueError):
        bl.read_las(p)


@needs_las
def test_vc3_all_headers_say_metres_and_null_is_minus_999_25(las_files):
    for rel, r in las_files.items():
        assert r["depth_unit"] == "M" and r["depth_factor"] == 1.0, rel
        assert r["null"] == -999.25, rel


# ---- VC-4 nulls ------------------------------------------------------------------------------------------------
def test_vc4_nulls_stay_nan_zero_stays_zero_no_interpolation():
    r = bl.read_las(FIX / "nulls_gap.las")
    gr, rho = (c["values"] for c in r["curves"])
    assert np.array_equal(np.isnan(gr), [False, True, True, False, False, False])
    assert gr[3] == 0.0 and not np.isnan(gr[3])           # a genuine zero is not a null
    assert np.array_equal(np.isnan(rho), [False, False, True, False, True, False])
    assert np.array_equal(r["depth"], [1000.0, 1000.5, 1001.0, 1001.5, 1002.0, 1002.5])  # no resampling
    f32 = np.frombuffer(bl.f32le(gr), "<f4")
    assert np.isnan(f32[1]) and np.isnan(f32[2]) and f32[3] == 0.0 and f32[0] == 50.0


@needs_las
def test_vc4_exports_match_source_values_and_have_no_sentinels(las_files, dlis_files):
    las_files = {**las_files, **dlis_files}
    c = committed_checks()
    metas = {w["wellbore"]: json.loads((DATA / w["meta"]).read_text()) for w in c["wellbores"] if w["meta"]}
    assert set(metas) == SEVEN
    checked = 0
    for wb, m in metas.items():
        recs = {f["las_path"]: las_files[f["las_path"]] for f in m["files"]}
        by_tag = {f["tag"]: f for f in m["files"]}
        for cv in m["curves"]:
            src = recs[by_tag[cv["file"]]["las_path"]]
            col = next(x for x in src["curves"] if x["mnemonic"] == cv["source_mnemonic"])
            fl = cv["fill_nulled"]
            if isinstance(fl, list):   # DLIS: each listed run is one repeated value in the source, and the only difference from it
                col = {**col, "values": col["values"].copy()}
                for r in fl:
                    k = (src["depth"] >= r["from_md_m"] - 1e-3) & (src["depth"] <= r["to_md_m"] + 1e-3)
                    assert k.sum() == r["n_samples"] and len(set(col["values"][k])) == 1
                    col["values"][k] = np.nan
            elif fl:   # the trailing constant fill is padding: NaN in the export, the only difference from the source
                col = {**col, "values": col["values"].copy()}
                i0 = int(np.flatnonzero(np.isclose(src["depth"], fl["from_md_m"], atol=1e-4))[0])
                assert (~np.isnan(col["values"][i0:])).sum() == fl["n_samples"] and np.all(col["values"][i0:][~np.isnan(col["values"][i0:])] == col["values"][-1])
                col["values"][i0:] = np.nan
            a = np.frombuffer(gzip.decompress((DATA / cv["data"]["file"]).read_bytes()), "<f4")
            assert len(a) == len(col["values"]) == cv["n"]
            assert np.array_equal(np.isnan(a), np.isnan(col["values"])), (wb, cv["id"])
            ok = ~np.isnan(a)
            assert np.array_equal(a[ok], col["values"][ok].astype("<f4")), (wb, cv["id"])
            assert not np.any(a == -999.25), (wb, cv["id"])
            assert cv["null_count"] == int(np.isnan(a).sum())
            checked += 1
    assert checked == sum(len(m["curves"]) for m in metas.values()) > 15


# ---- VC-4 trailing fill ------------------------------------------------------------------------------------------
def test_vc4_trailing_fill_needs_100_identical_values():
    v = np.r_[np.arange(10.0), np.full(99, 7.5)]
    assert bl.trailing_fill(v) is None                       # 99 is not enough
    v = np.r_[np.arange(10.0), np.full(100, 7.5)]
    assert bl.trailing_fill(v) == (10, 100, 7.5, 109)        # 100 is: start index, n, value, end index
    assert bl.trailing_fill(np.r_[np.arange(10.0), np.full(99, 7.5)], min_n=99) == (10, 99, 7.5, 108)
    assert bl.FILL_MIN_SAMPLES == 100


def test_vc4_trailing_fill_ignores_nulls_and_only_looks_at_the_tail():
    v = np.r_[np.arange(5.0), np.full(60, 3.0), np.nan, np.nan, np.full(40, 3.0), np.nan, np.nan]
    i0, n, val, i1 = bl.trailing_fill(v)
    assert (i0, n, val, i1) == (5, 100, 3.0, len(v) - 3)     # nulls inside the run do not break or count; trailing nulls are not part of it
    assert bl.trailing_fill(np.r_[np.full(150, 2.0), np.arange(5.0)]) is None   # a constant run that is not at the end is a real signal
    assert bl.trailing_fill(np.full(99, np.nan)) is None and bl.trailing_fill(np.array([])) is None
    assert bl.trailing_fill(np.full(300, 4.0)) == (0, 300, 4.0, 299)
    assert bl.trailing_fill(np.r_[np.full(300, 4.0), 4.0 + 1e-3]) is None   # a different last value ends the run at one sample


def test_vc4_build_nulls_trailing_fill_in_measured_curves_and_exempts_bs(tmp_path):
    n = 300
    z = 3000.0 + 0.1 * np.arange(n)
    gr = np.r_[50.0 + (np.arange(100) % 7), np.full(200, 100.5)]
    gr[[150, 151, 299]] = np.nan                              # nulls inside the fill (and at its end) are not samples of it
    rhob = np.r_[2.0 + 0.001 * np.arange(201), np.full(99, 2.5)]   # a run of 99 stays
    bs = np.full(n, 8.5)                                     # bit size is constant by nature
    put_las(tmp_path, "15_9-F-12", "WLC_PETRO_COMPUTED_INPUT_1.LAS", las_text(z, {"GR": ("API", gr), "RHOB": ("g/cm3", rhob), "BS": ("inches", bs)}))
    put_las(tmp_path, "15_9-F-12", "WLC_PETRO_COMPUTED_OUTPUT_1.LAS", las_text(z, {"PHIF": ("v/v", np.r_[np.arange(100) / 1000.0, np.full(200, 0.2)])}))
    c, by = build_one(tmp_path)
    m = json.loads((tmp_path / "out" / by["15/9-F-12"]["meta"]).read_text())
    cv = {x["id"]: x for x in m["curves"]}

    def col(i):
        return np.frombuffer(gzip.decompress((tmp_path / "out" / cv[i]["data"]["file"]).read_bytes()), "<f4")
    fl = cv["GR"]["fill_nulled"]
    assert fl["n_samples"] == 197 and fl["value"] == 100.5 and fl["from_md_m"] == round(z[100], 4) and fl["to_md_m"] == round(z[298], 4) and "padding" in fl["rule"]
    g = col("GR")
    assert np.isnan(g[100:]).all() and not np.isnan(g[:100]).any() and cv["GR"]["valid_count"] == 100 and cv["GR"]["null_count"] == 200
    assert cv["RHOB"]["fill_nulled"] is None and not np.isnan(col("RHOB")).any()       # 99 identical samples: kept
    assert cv["BS"]["fill_nulled"] is None and (col("BS") == np.float32(8.5)).all()    # BS exempt
    assert cv["PHIF"]["fill_nulled"] is None and (col("PHIF")[100:] == np.float32(0.2)).all()  # interpreted curves are Equinor's output: not touched
    fa = {f["kind"]: f for f in c["files"]}
    assert list(fa["input"]["fill_nulled"]) == ["GR"] and fa["output"]["fill_nulled"] == {}
    assert c["summary"]["fills_nulled"] == [{"path": fa["input"]["path"], "curve": "GR", **fl}]
    assert fa["input"]["null_counts"]["GR"] == 200


def test_vc4_committed_fills_nulled():
    c = committed_checks()
    fills = {(f["path"].split("/")[-2], m): v for f in c["files"] for m, v in f["fill_nulled"].items()}
    assert set(fills) == {("15_9-F-12", "GR"), ("15_9-19 SR", "CALI")}
    gr = fills[("15_9-F-12", "GR")]
    assert gr["n_samples"] == 4448 and abs(gr["value"] - 100.669) < 1e-3 and gr["from_md_m"] == 3509.01 and gr["to_md_m"] == 4186.7328
    cali = fills[("15_9-19 SR", "CALI")]
    assert cali["n_samples"] == 141 and cali["value"] == 6.0
    assert sorted(x["curve"] for x in c["summary"]["fills_nulled"]) == ["CALI", "GR"]
    assert all("excluded" in f for f in c["files"] if f["wellbore"] == "15/9-19 SR")     # the CALI fill is audited, not exported
    for w in c["wellbores"]:   # in the curves exported from LAS files only F-12 GR carries a fill
        if w["meta"]:
            assert [cv["id"] for cv in json.loads((DATA / w["meta"]).read_text())["curves"] if isinstance(cv["fill_nulled"], dict)] == (["GR"] if w["wellbore"] == "15/9-F-12" else [])


def test_vc4_exported_f12_gr_has_no_value_below_the_fill_start():
    c = committed_checks()
    m = json.loads((DATA / next(w["meta"] for w in c["wellbores"] if w["wellbore"] == "15/9-F-12")).read_text())
    gr = next(x for x in m["curves"] if x["id"] == "GR")
    assert gr["fill_nulled"]["n_samples"] == 4448 and gr["file"] == "input"
    v = np.frombuffer(gzip.decompress((DATA / gr["data"]["file"]).read_bytes()), "<f4")
    dep_ref = next(f["depth"] for f in m["files"] if f["tag"] == "input")
    d = np.frombuffer(gzip.decompress((DATA / dep_ref["file"]).read_bytes()), "<f4")
    assert len(v) == len(d) == gr["n"]
    ok = ~np.isnan(v)
    assert d[ok].max() <= 3509.0, d[ok].max()                  # nothing at or below the start of the padding (3509.01 m)
    assert not np.any(np.isclose(v[ok], 100.669, atol=1e-3) & (d[ok] > 3500))
    assert np.isnan(v[d >= np.float32(3509.01)]).all() and gr["valid_count"] == int(ok.sum()) and gr["valid_count"] == 25899 - gr["null_count"]
    assert gr["depth_range_m"][1] <= 3509.0


@needs_las
def test_vc4_fill_in_the_source_is_what_the_meta_records(las_files):
    rec = next(r for k, r in las_files.items() if k.endswith("15_9-F-12/WLC_PETRO_COMPUTED_INPUT_1.LAS"))
    gr = next(c["values"] for c in rec["curves"] if c["mnemonic"] == "GR")
    i0, n, v, i1 = bl.trailing_fill(gr)
    assert n == 4448 and round(float(rec["depth"][i0]), 4) == 3509.01 and round(float(rec["depth"][i1]), 4) == 4186.7328
    assert bl.trailing_fill(gr[:i0 + 99]) is None            # cut to 99 samples of the run, it is no longer fill


# ---- VC-5 sampling -----------------------------------------------------------------------------------------------
def test_vc5_irregular_step_keeps_exact_depths():
    r = bl.read_las(FIX / "irregular.las")
    a = bl.audit_file(r, bl.load_mnemonics(), "klogh")
    assert a["step_irregular_header_zero"] and a["step_header_m"] == 0.0
    assert r["depth"].tolist() == [1000.0, 1000.13, 1000.5, 1001.3]
    assert np.frombuffer(bl.f32le(r["depth"]), "<f4").tolist() == np.float32(r["depth"]).tolist()


def test_vc5_regular_step_is_preserved_in_the_audit():
    r = bl.read_las(FIX / "nulls_gap.las")
    a = bl.audit_file(r, bl.load_mnemonics(), "input")
    assert a["step_header_m"] == 0.5 and a["step_max_abs_deviation_from_header_m"] < 1e-9 and a["n_samples"] == 6


def test_vc5_committed_regular_files_match_header_step():
    for f in committed_checks()["files"]:
        assert f["depth_monotonic_increasing"], f["path"]
        if not f["step_irregular_header_zero"]:
            assert f["step_max_abs_deviation_from_header_m"] < 1e-3, f["path"]
        else:
            assert f["step_observed_m"]["max"] > 0


def test_wrapped_fixture_reads_with_engine_normal():
    r = bl.read_las(FIX / "wrapped.las")
    assert r["wrap"] == "YES"
    assert r["depth"].tolist() == [2000.0, 2000.5, 2001.0]
    gr, rho = (c["values"] for c in r["curves"])
    assert gr.tolist() == [40.0, 41.0, 42.0]
    assert np.isnan(rho[1]) and rho[0] == 2.2 and rho[2] == 2.22


# ---- VC-6 mnemonic table -----------------------------------------------------------------------------------------
def test_vc6_table_is_well_formed():
    mn = bl.load_mnemonics()
    assert set(mn["map"].values()) - {"unmapped"} <= set(mn["aliases"])
    for k, v in mn["aliases"].items():
        assert v["class"] in ("measured", "interpreted") and v["description"], k
    for k in ("GR", "RHOB", "NPHI", "RT", "RD", "RM", "DT", "DTS", "CALI", "BS", "PEF", "DRHO", "ROP", "PHIF", "SW", "VSH", "BVW", "KLOGH", "KLOGV"):
        assert k in mn["aliases"]
    for k in ("PHIF", "SW", "VSH", "BVW", "KLOGH", "KLOGV", "KLOGH_NEW", "SAND_FLAG", "COAL_FLAG", "CARB_FLAG"):
        assert mn["aliases"][k]["class"] == "interpreted", k
    for k in ("GR", "RHOB", "NPHI", "RT", "RD", "DT", "CALI"):
        assert mn["aliases"][k]["class"] == "measured", k
    # LWD attenuation / phase resistivities are kept apart from RT
    for k in ("RACEHM", "RACELM", "RPCEHM", "RPCELM"):
        assert mn["map"][k] == k and mn["map"][k] != "RT"
    for k, v in mn["map"].items():
        if v == "unmapped":
            assert k in mn["notes"], f"unmapped {k} needs a note"


@needs_las
def test_vc6_every_mnemonic_in_every_file_is_in_the_table(las_files):
    mn = bl.load_mnemonics()["map"]
    seen = set()
    for rel, r in las_files.items():
        for c in r["curves"]:
            assert c["mnemonic"] in mn, f"{rel}: {c['mnemonic']} missing from log_mnemonics.json"
            seen.add(c["mnemonic"])
    assert seen == set(mn), f"table entries never used: {set(mn) - seen}"


def test_vc6_committed_exports_keep_source_mnemonic_and_unit():
    for w in committed_checks()["wellbores"]:
        if not w["meta"]:
            continue
        m = json.loads((DATA / w["meta"]).read_text())
        for c in m["curves"]:
            assert c["source_mnemonic"] and "unit" in c and c["alias"]
    assert committed_checks()["summary"]["mnemonics_missing_from_table"] == []


# ---- VC-7 MD -> TVDSS --------------------------------------------------------------------------------------------
def sample_surveys():
    return bl.load_surveys()


def test_vc7_tvdss_at_sample_picks_matches_within_5_cm():
    sv = sample_surveys()
    picks = json.loads(bl.SAMPLE_PICKS.read_text())["records"]
    n = 0
    for r in picks:
        label = bl.g2_label(bl.normalise_wellbore(r["well"]))
        if label not in sv or r["md_rkb_m"] is None:
            continue
        tv, e, nn = bl.path_at(sv[label], r["md_rkb_m"])
        assert abs(tv - r["tvdss_m"]) <= 0.05, (label, r["surface"], r["md_rkb_m"], tv, r["tvdss_m"])
        n += 1
    assert n >= 28


def test_vc7_tvdss_matches_g2_wells_pick_tvdss_for_hugin():
    sv = sample_surveys()
    picks = {(bl.g2_label(bl.normalise_wellbore(r["well"])), r["surface"]): r for r in json.loads(bl.SAMPLE_PICKS.read_text())["records"]}
    g2 = {x["well"]: x for x in json.loads(G2_WELLS.read_text())}
    n = 0
    for label in ("F-12", "F-4"):
        for key, surf in (("hugin_top", "Hugin Fm. VOLVE Top"), ("hugin_base", "Hugin Fm. VOLVE Base")):
            md = picks[(label, surf)]["md_rkb_m"]
            tv = bl.path_at(sv[label], md)[0]
            g = g2[label]["picks"][key][0]
            assert abs(tv - g["pick_tvdss"]) <= 0.05 and abs(tv - g["traj_tvdss"]) <= 0.05, (label, key)
            n += 1
    assert n == 4


def test_vc7_path_is_continuous_and_uses_the_station_values():
    sv = sample_surveys()["F-12"]
    raw = json.loads(bl.SURVEYS.read_text())["records"]["F-12"]["stations"]
    for row in raw[::25]:  # stored EDM station values vs the module's path (the committed sample is rounded: 1 cm)
        tv, e, n = bl.path_at(sv, row[0])
        assert abs(tv - row[3]) < 0.01 and abs(e - row[4]) < 0.01 and abs(n - row[5]) < 0.01, row[0]
    a = bl.path_at(sv, 3000.0)
    b = bl.path_at(sv, 3000.001)
    assert np.linalg.norm(np.array(a) - np.array(b)) < 0.01
    assert all(np.isnan(bl.path_at(sv, d)).all() for d in (sv["md"][0] - 1, sv["md"][-1] + 1))
    tv, x, z = bl.path_arrays(sv, [raw[10][0], sv["md"][-1] + 5])
    assert abs(tv[0] - raw[10][3]) < 0.01 and np.isnan(tv[1]) and np.isnan(x[1]) and np.isnan(z[1])
    assert abs(x[0] - (raw[10][4] - bl.E0)) < 0.01 and abs(z[0] + (raw[10][5] - bl.N0)) < 0.01


def test_vc7_only_wells_with_a_survey_are_exported_with_a_trajectory():
    c = committed_checks()
    with_traj = {w["wellbore"] for w in c["wellbores"] if w["survey"]}
    assert with_traj == SEVEN
    for w in c["wellbores"]:
        if w["wellbore"] in with_traj:
            m = json.loads((DATA / w["meta"]).read_text())
            assert all(f["trajectory"].get("check_points") for f in m["files"]) and m["survey"] is None
        else:
            # no survey in the G1 sample: audited, not exported (no meta, no curves, no trajectory)
            assert w["meta"] is None and w["default_layer"] is None and w["n_files"] == 0 and not w["survey"]
            assert all(e["reason"] for e in w["excluded_files"])


def test_vc7_trajectory_is_check_points_only_no_per_sample_arrays():
    names = [p.name for p in (DATA / "logs").iterdir()]
    assert not [n for n in names if re.search(r"TVDSS|SCENE_[XZ]", n)]
    c = committed_checks()
    assert all(not re.search(r"TVDSS|SCENE_[XZ]", o["file"]) for o in c["outputs"])
    sv = bl.load_surveys()
    for w in c["wellbores"]:
        if not w["meta"]:
            continue
        m = json.loads((DATA / w["meta"]).read_text())
        rng = [float(sv[bl.g2_label(w["wellbore"])]["md"][0]), float(sv[bl.g2_label(w["wellbore"])]["md"][-1])]
        for f in m["files"]:
            t = f["trajectory"]
            assert set(t) == {"status", "surveyed_md_range_m", "check_points", "check_columns", "note"}, (w["wellbore"], f["tag"])
            assert t["check_columns"] == ["md_rkb_m", "tvdss_m", "scene_x_m", "scene_z_m"] and t["surveyed_md_range_m"] == rng
            pts = np.array(t["check_points"])
            assert pts.shape == (bl.N_CHECK_POINTS, 4) == (25, 4), (w["wellbore"], f["tag"])
            assert np.all(np.diff(pts[:, 0]) > 0) and pts[0, 0] >= rng[0] and pts[-1, 0] <= rng[1]
            assert "browser interpolates" in t["status"] and ("scene.json" if w["wellbore"] in ("15/9-F-12", "15/9-F-4") else "field.json") in t["status"]
    assert "no per-sample" in bl.__doc__ or "No per-sample" in bl.__doc__


def test_vc7_check_points_match_the_scene_json_well_points_for_f12():
    scene = json.loads(SCENE_JSON.read_text())
    assert scene["well"]["name"] == "15/9-F-12" and scene["well"]["point_columns"] == ["x", "y", "z", "md_rkb_m"] and "F-4" not in json.dumps(scene["well"])
    pts = np.array(scene["well"]["points"], dtype=float)
    md, m = pts[:, 3], json.loads((DATA / next(w["meta"] for w in committed_checks()["wellbores"] if w["wellbore"] == "15/9-F-12")).read_text())
    assert len(m["files"]) == 3
    for f in m["files"]:
        for (cmd, tv, x, z) in f["trajectory"]["check_points"]:
            assert md[0] <= cmd <= md[-1]
            assert abs(np.interp(cmd, md, pts[:, 0]) - x) <= 0.02 and abs(-np.interp(cmd, md, pts[:, 1]) - tv) <= 0.02 and abs(np.interp(cmd, md, pts[:, 2]) - z) <= 0.02, (f["tag"], cmd)


def test_vc7_f4_check_points_match_a_recomputation_with_path_at():
    c = committed_checks()
    w = next(w for w in c["wellbores"] if w["wellbore"] == "15/9-F-4")
    sv = bl.load_surveys()["F-4"]
    m = json.loads((DATA / w["meta"]).read_text())
    assert [f["tag"] for f in m["files"]] == ["input", "output", "klogh"]
    for cmd, tv, x, z in [r for f in m["files"] for r in f["trajectory"]["check_points"]]:
        a, e, n = bl.path_at(sv, cmd)
        assert abs(a - tv) <= 0.0006 and abs((e - bl.E0) - x) <= 0.0006 and abs(-(n - bl.N0) - z) <= 0.0006, cmd   # values are rounded to 1 mm
    # and the points are real samples of the file's depth array
    f = m["files"][0]
    d = np.frombuffer(gzip.decompress((DATA / f["depth"]["file"]).read_bytes()), "<f4")
    for cmd, *_ in f["trajectory"]["check_points"]:
        assert np.isclose(d, cmd, atol=1e-3).any(), cmd
    # (scene.json carries only F-12's well points: there is nothing to compare F-4 with there)
    assert json.loads(SCENE_JSON.read_text())["well"]["name"] == "15/9-F-12"


# ---- VC-9 classes ------------------------------------------------------------------------------------------------
def test_vc9_classes_in_committed_exports():
    mn = bl.load_mnemonics()
    seen = {"interpreted": 0, "measured": 0}
    for w in committed_checks()["wellbores"]:
        if not w["meta"]:
            continue
        m = json.loads((DATA / w["meta"]).read_text())
        kind = {f["tag"]: f["kind"] for f in m["files"]}
        for c in m["curves"]:
            seen[c["class"]] += 1
            if kind[c["file"]] in bl.INTERPRETED_FILE_KINDS or c["alias"] in ("PHIF", "SW", "VSH", "BVW", "KLOGH", "KLOGV", "KLOGH_NEW") \
                    or c["alias"].endswith("_FLAG"):
                assert c["class"] == "interpreted" and c["interpreter"] == "Equinor", (w["wellbore"], c["id"])
            else:
                assert c["class"] == mn["aliases"].get(c["alias"], {"class": "measured"})["class"] and c["interpreter"] is None
    assert seen["interpreted"] > 5 and seen["measured"] > 5


# ---- VC-10 no computed petrophysics ------------------------------------------------------------------------------
PETRO = re.compile(r"archie|\bsw\s*=|\bvsh\s*=|\bphi[a-z]*\s*=\s*\(?\s*\(?\s*(rho|\w*rhom)|rho_?ma\b|\bgr_?(min|max|clean)\b|\bkozeny|\btimur|\bcoates|\bsimandoux|\bindonesia\b|a\s*\*\s*rw\b",
                   re.I)


def test_vc10_no_porosity_saturation_or_permeability_formulas_in_pipeline_or_src():
    files = [p for p in HERE.glob("*.py") if p.name != "test_logs.py"]
    files += [p for ext in ("ts", "tsx") for p in (ROOT / "src").rglob(f"*.{ext}")]
    assert any(p.name == "build_logs.py" for p in files)
    for p in files:
        for i, ln in enumerate(p.read_text().splitlines(), 1):
            assert not PETRO.search(ln), f"{p}:{i}: {ln.strip()}"


def test_vc10_pattern_catches_obvious_formulas():
    for bad in ("sw = (a * rw / (phi**m * rt)) ** (1/n)", "# Archie", "vsh = (gr - grmin) / (grmax - grmin)", "phid = (rhoma - rhob) / (rhoma - rhofl)"):
        assert PETRO.search(bad), bad


# ---- VC-11 export format and budget ------------------------------------------------------------------------------
def test_vc11_committed_files_are_content_hashed_deterministic_gzip_float32():
    c = committed_checks()
    names = {Path(o["file"]).name for o in c["outputs"]}
    on_disk = {p.name for p in (DATA / "logs").iterdir() if p.name != "README.md"}
    assert names == on_disk
    for o in c["outputs"]:
        blob = (DATA / o["file"]).read_bytes()
        assert hashlib.sha256(blob).hexdigest() == o["sha256"] and len(blob) == o["bytes"]
        n = Path(o["file"]).name
        if n.endswith(".bin.gz"):
            assert re.fullmatch(r"[\w.\-]+\.[0-9a-f]{16}\.bin\.gz", n)
            assert n.split(".")[-3] == o["sha256"][:16], n          # hash16 = served .gz
            assert blob[:3] == b"\x1f\x8b\x08" and blob[4:8] == b"\x00\x00\x00\x00"  # gzip, mtime 0
            raw = gzip.decompress(blob)
            assert len(raw) % 4 == 0
            assert gzip.compress(raw, compresslevel=9, mtime=0) == blob
    exported = [w for w in c["wellbores"] if w["meta"]]
    assert [w["wellbore"] for w in exported] == c["summary"]["exported_wellbores"]
    for w in exported:
        m = json.loads((DATA / w["meta"]).read_text())
        for cv in m["curves"]:
            raw = gzip.decompress((DATA / cv["data"]["file"]).read_bytes())
            assert hashlib.sha256(raw).hexdigest() == cv["data"]["raw_sha256"] and len(raw) == cv["data"]["raw_bytes"] == 4 * cv["n"]
        for f in m["files"]:
            raw = gzip.decompress((DATA / f["depth"]["file"]).read_bytes())
            d = np.frombuffer(raw, "<f4")
            assert np.all(np.diff(d) > 0) and not np.isnan(d).any()
            assert f["sha256"] and len(f["sha256"]) == 64


def test_vc11_budget_is_400_000_bytes_decimal_and_every_budgeted_state_passes():
    assert bl.BUDGET_BYTES == 400_000
    c = committed_checks()
    assert c["summary"]["wells_over_budget"] == [] and "wells_over_budget_with_trajectory" not in c["summary"]
    seen = 0
    for w in c["wellbores"]:
        if w["meta"] is None:
            assert w["default_layer"] is None   # not exported: no layer, no budget
            continue
        dl = w["default_layer"]
        assert set(dl) <= {"curves", "note", "budget"} and not ({"gz_bytes", "budget_bytes", "pass", "files", "trajectory_gz_bytes_on_top",
                                                                    "gz_bytes_with_trajectory", "pass_with_trajectory"} & set(dl))
        b = dl["budget"]
        assert b["budget_bytes"] == 400_000 and "decimal" in b["unit"] and b["pass"] is True and "meta JSON" in b["counted_as"]
        mblob = (DATA / w["meta"]).read_bytes()
        m = json.loads(mblob)
        assert b["meta_gz_bytes"] == len(bl.gzip_bytes(mblob))
        by_id = {x["id"]: x for x in m["curves"]}
        depth = {f["tag"]: f["depth"]["file"] for f in m["files"]}

        def arrays(ids):   # the served arrays of these curves: their own .bin.gz plus the depth array of their source file; sizes from the files on disk
            files = {by_id[i]["data"]["file"] for i in ids} | {depth[by_id[i]["file"]] for i in ids}
            return {f: (DATA / f).stat().st_size for f in files}
        want = {"panel_default": arrays(dl["curves"])}
        gr = next((x for x in m["curves"] if x["alias"] == "GR" and x["class"] == "measured"), None)
        if gr and next(f for f in m["files"] if f["tag"] == gr["file"])["trajectory"].get("check_points"):
            want["layer_3d_gr"] = arrays([gr["id"]])
            want["panel_default_plus_3d"] = {**want["panel_default"], **want["layer_3d_gr"]}
        want["all_curves_opt_in"] = arrays(list(by_id))
        assert set(b["states"]) == set(want), w["wellbore"]
        for k, arr in want.items():
            st = b["states"][k]
            assert st["bytes"] == b["meta_gz_bytes"] + sum(arr.values()) and st["files"] == len(arr) + 1, (w["wellbore"], k)
            if k == "all_curves_opt_in":
                assert st["budgeted"] is False and st["pass"] is None   # reported, not budgeted
            else:
                assert st["budgeted"] is True and st["pass"] is True and st["bytes"] <= 400_000, (w["wellbore"], k, st["bytes"])
            seen += 1
        assert dl["curves"] == (["GR", "VSH"] if w["wellbore"] == "15/9-F-14" else ["GR", "PHIF"])   # the F-14 file holds no porosity
        assert "note" not in dl
    assert seen == 7 * 4   # panel, 3D, both, all
    f12 = next(w for w in c["wellbores"] if w["wellbore"] == "15/9-F-12")["default_layer"]["budget"]["states"]
    assert f12["all_curves_opt_in"]["bytes"] > 400_000 and f12["layer_3d_gr"]["bytes"] < f12["panel_default"]["bytes"]


def test_vc11_budget_failure_is_reported(tmp_path, monkeypatch):
    n = 50
    z = 3000.0 + 0.1 * np.arange(n)
    put_las(tmp_path, "15_9-F-12", "WLC_PETRO_COMPUTED_INPUT_1.LAS", las_text(z, {"GR": ("API", np.linspace(10, 90, n))}))
    put_las(tmp_path, "15_9-F-12", "WLC_PETRO_COMPUTED_OUTPUT_1.LAS", las_text(z, {"PHIF": ("v/v", np.linspace(0.1, 0.3, n))}))
    c, by = build_one(tmp_path)
    b = by["15/9-F-12"]["default_layer"]["budget"]
    assert b["pass"] and c["summary"]["wells_over_budget"] == [] and b["states"]["panel_default_plus_3d"]["pass"]
    monkeypatch.setattr(bl, "BUDGET_BYTES", 1000)
    c, by = build_one(tmp_path)
    b = by["15/9-F-12"]["default_layer"]["budget"]
    assert not b["pass"] and c["summary"]["wells_over_budget"] == ["15/9-F-12"] and b["budget_bytes"] == 1000
    assert b["states"]["all_curves_opt_in"]["pass"] is None and all(v["pass"] is False for k, v in b["states"].items() if v["budgeted"])


def test_module_docstring_claims_hold():
    doc = bl.__doc__
    assert "400,000 B" in doc and bl.BUDGET_BYTES == 400_000
    assert "0.45 m" in doc and bl.DATUM_TIE_M == 0.45 and "145.9" in doc and abs(bl.SEABED_MD_M - 145.9) < 1e-9
    assert "54.9 +/- 0.05 m" in doc and bl.EQUINOR_DATUM_M == 54.9 and bl.DATUM_TOL_M == 0.05
    assert "FILL_MIN_SAMPLES" in doc and bl.FILL_MIN_SAMPLES == 100 and bl.FILL_EXEMPT == ("BS",) and "BS" in doc
    assert "level 9, mtime 0" in doc and bl.GZIP_LEVEL == 9 and bl.gzip_bytes(b"abc")[4:8] == b"\x00\x00\x00\x00"
    assert "No per-sample trajectory" in doc and "scene.json" in doc and bl.N_CHECK_POINTS == 25
    assert "31 approved LAS files" in doc and len(committed_checks()["files"]) == 31
    for name in ("datum_support", "trailing_fill"):
        assert callable(getattr(bl, name))


def test_readme_claims_hold():
    txt = (DATA / "logs" / "README.md").read_text()
    c = committed_checks()
    assert "Float32" in txt and "400,000 bytes" in txt and bl.BUDGET_BYTES == 400_000
    assert "Nothing here is registered" not in txt and "trajectory arrays (TVDSS" in txt   # the old text said nothing was registered and that arrays were exported
    for w in ("15/9-F-12", "15/9-F-4"):
        assert w in txt
    assert "13 files `header`, 7 `inferred` (all `KLOGH_NEW` files), 11 `unknown`" in txt
    s = c["summary"]
    assert (s["datum_header"], s["datum_inferred"], s["datum_unknown"], s["datum_gate_failed"]) == (13, 7, 11, 0)
    assert "4,448 samples of 100.669 API from 3,509.01 to 4,186.73 m" in txt
    for k in ("fill_nulled", "check_points", "surveyed_md_range_m", "check_columns", "meta_gz_bytes", "panel_default", "layer_3d_gr", "panel_default_plus_3d", "all_curves_opt_in", "fills_nulled"):
        assert k in txt, k
    assert "6.3 mm" in txt and "0.02 m" in txt and "0.45 m" in txt and "145.9 m" in txt and "100 or more" in txt and bl.FILL_MIN_SAMPLES == 100
    # file kinds the README names exist, and the files it says are gone are gone
    names = [p.name for p in (DATA / "logs").iterdir()]
    assert any(".meta." in n for n in names) and any(".DEPTH-" in n for n in names) and not any(re.search(r"TVDSS|SCENE_[XZ]", n) for n in names)
    # registered where it says: the manifest script and meta.ts
    manifest = (ROOT / "scripts" / "manifest.mjs").read_text()
    metats = (ROOT / "src" / "data" / "meta.ts").read_text()
    assert "logs_f12" in manifest and "logs_f4" in manifest and "tvdss" not in manifest
    for k in ("LOGS_F12_VERSION", "LOGS_F4_VERSION", "logs_measured_f12", "logs_interpreted_f12", "logs_interpreted_f4", "gr_well_path_f12"):
        assert k in metats and f"`{k}`" in txt, k


@needs_las
def test_build_is_deterministic(tmp_path):
    a, b = tmp_path / "a" / "logs", tmp_path / "b" / "logs"
    bl.build(LAS, a)
    bl.build(LAS, b)
    fa = sorted(p.name for p in a.iterdir())
    assert fa == sorted(p.name for p in b.iterdir()) and len(fa) == 107
    for n in fa:
        assert (a / n).read_bytes() == (b / n).read_bytes(), n
    assert (a.parent / "logs-checks.json").read_bytes() == (b.parent / "logs-checks.json").read_bytes()
    # and the committed export is what the script produces
    for n in fa:
        assert (DATA / "logs" / n).read_bytes() == (a / n).read_bytes(), n
    assert (DATA / "logs-checks.json").read_bytes() == (a.parent / "logs-checks.json").read_bytes()


@needs_las
def test_las_files_match_the_g4_5a_hashes(las_files):
    c = committed_checks()
    assert c["summary"]["all_sha256_match_g4_5a"] is True
    assert all(f["sha256_matches_g4_5a"] for f in c["files"])
# ---- M2d: the five wells added in Milestone 2 ----------------------------------------------------------------------
def _curve(w, cid):
    """(depth, values) of one committed curve."""
    c = next(x for x in w["curves"] if x["id"] == cid); f = next(x for x in w["files"] if x["tag"] == c["file"])
    rd = lambda r: np.frombuffer(gzip.decompress((DATA / r["file"]).read_bytes()), "<f4")
    return rd(f["depth"]), rd(c["data"])


def _meta(wb):
    return json.loads((DATA / next(w for w in committed_checks()["wellbores"] if w["wellbore"] == wb)["meta"]).read_text())


def test_m2d_paths_give_the_true_depth_that_equinor_lists_for_every_top():
    sv, n = bl.load_surveys(), 0
    for w in json.loads((DATA / "field.json").read_text())["wells"]:
        for t in w["tops"]:
            if t["md_rkb_m"] is None or t["tvdss_m"] is None or t["md_rkb_m"] > sv[w["id"]]["md"][-1]:
                continue
            assert abs(bl.path_at(sv[w["id"]], t["md_rkb_m"])[0] - t["tvdss_m"]) <= 1.0, (w["id"], t["name"], t["md_rkb_m"])
            n += 1
    assert n > 90


def test_m2d_bit_size_changes_match_the_hole_depths_of_the_daily_reports():
    """The hole depths of casing.json come from the daily drilling reports, not from the log files."""
    cas = {w["id"]: w for w in json.loads((DATA / "casing.json").read_text())["wells"]}
    n = 0
    for wb in ("15/9-F-11 B", "15/9-F-15 D", "15/9-F-1 C"):
        d, bs = _curve(_meta(wb), "BS")
        change = [float(d[i]) for i in np.flatnonzero(np.diff(bs) != 0)]
        change = [c for k, c in enumerate(change) if not k or c - change[k - 1] > 0.15]   # one in-between sample at each change
        holes = [s["hole_base"] for s in cas[bl.g2_label(wb)]["strings"]]
        for c in change:
            if wb == "15/9-F-11 B" and 2573 < c < 2586:   # the log has an 8.5 in stretch from 2,573.9 to 2,585.0 m that the casing data does not list
                continue
            assert min(abs(c - h) for h in holes) <= 2.0, (wb, c, holes)
            n += 1
    assert n == 11


def test_m2d_says_which_curves_were_left_out():
    for wb in SEVEN:
        m = _meta(wb)
        assert ("curves_not_exported" in m) == (wb != "15/9-F-12")
        assert not set(m.get("curves_not_exported", {}).get("curves", [])) & {c["id"] for c in m["curves"]}




# ---- M2d-D1: the DLIS files of F-14, F-4 and F-5 --------------------------------------------------------------------
def test_dlis_requirements_and_the_reader_use_no_lgpl_code():
    for p in HERE.glob("*.py"):
        assert not re.search(r"^\s*(import|from)\s+dlisio", p.read_text(), re.M), p


def _segment(body, attr, typ):
    pad = max(0, 16 - 4 - len(body)) + (len(body) + max(0, 12 - len(body))) % 2
    if pad:
        body, attr = body + bytes(pad - 1) + bytes([pad]), attr | 1
    return (len(body) + 4).to_bytes(2, "big") + bytes([attr, typ]) + body


def _small_dlis(tmp_path, split=False, values=(1.5, -999.25, 3.5), numbers=(1, 2, 3)):
    """A DLIS file of three depths and one curve, written from the standard."""
    import struct
    i = lambda s: bytes([len(s)]) + s.encode()
    ob = lambda s: b"\x01\x00" + i(s)
    st = lambda t, labels, objs: b"\xf0" + i(t) + b"".join(b"\x30" + i(x) for x in labels) + b"".join(b"\x70" + ob(n) + b"".join(a) for n, a in objs)
    val = lambda code, *v: b"\x2d" + bytes([len(v), code]) + b"".join(v)
    eflr = [(st("ORIGIN", ["WELL-NAME"], [("O", [val(20, i("15/9-F-4"))])]), 1),
            (st("CHANNEL", ["LONG-NAME", "REPRESENTATION-CODE", "UNITS", "DIMENSION"], [("DEPTH", [val(20, i("Depth")), val(15, b"\x0e"), val(27, i("0.1 in")), val(18, b"\x01")]),
                                                                                    ("GR", [b"\x00", val(15, b"\x02"), val(27, i("API")), val(18, b"\x01")])]), 3),
            (st("FRAME", ["CHANNELS"], [("0", [val(23, ob("DEPTH"), ob("GR"))])]), 4)]
    segs = []
    for body, typ in eflr:
        segs += [_segment(body[:20], 0x80 | 0x20, typ), _segment(body[20:], 0x80 | 0x40, typ)] if split else [_segment(body, 0x80, typ)]
    segs += [_segment(ob("0") + bytes([k]) + struct.pack(">if", 60000 * k, v), 0, 0) for k, v in zip(numbers, values)]
    blob = b"   1V1.00RECORD 8192" + b" " * 60 + b"".join((len(s) + 4).to_bytes(2, "big") + b"\xff\x01" + s if len(s) >= 16 else s for s in segs)
    p = tmp_path / "small.DLIS"
    p.write_bytes(blob)
    return p


@pytest.mark.parametrize("split", [False, True])
def test_dlis_reader_on_a_small_file(tmp_path, split):
    r = bl.read_dlis_file(_small_dlis(tmp_path, split))
    assert r["well"] == "15/9-F-4" and r["depth"].tolist() == pytest.approx([152.4, 304.8, 457.2])
    c, = r["curves"]
    assert (c["mnemonic"], c["unit"], c["descr"]) == ("GR", "API", "") and c["values"][0] == 1.5 and np.isnan(c["values"][1]) and c["values"][2] == 3.5


def test_dlis_reader_refuses_what_it_does_not_know(tmp_path):
    p = _small_dlis(tmp_path, numbers=(1, 3, 4))
    with pytest.raises(ValueError, match="frame numbers"):
        bl.read_dlis_file(p)
    b = _small_dlis(tmp_path).read_bytes()
    for bad, why in ((b[:-3], "visible record"), (b"x" * 200, "not a DLIS"), (b[:86] + bytes([b[86] | 0x10]) + b[87:], "encrypted")):
        p.write_bytes(bad)
        with pytest.raises(ValueError, match=why):
            bl.read_dlis_file(p)


def test_dlis_flat_runs():
    v = np.sin(np.arange(1000.0)); v[:20] = 5; v[300:400] = 7; v[500:599] = 8; v[-19:] = 9
    assert bl.flat_runs(v, "GR") == [(0, 19, 5.0), (300, 399, 7.0)]      # 99 inside and 19 at the end are kept
    v[300:400] = 5000
    assert bl.flat_runs(v, "RT") == [(0, 19, 5.0)] and bl.flat_runs(v, "SW") == []   # the ceiling of RT is a limit; SW = 1 is a result


def test_dlis_datum_needs_the_same_depths_as_klogh_new():
    d = 3000 + 0.1524 * np.arange(1500); k = 10 ** np.interp(d, np.arange(3000, 3230, 0.7), np.random.default_rng(1).uniform(-2, 3, 329))
    f = lambda depth, m, v: {"header": {"ELZ": 0.0, "PDAT": "MSL"}, "depth": depth, "curves": [{"mnemonic": m, "values": v}]}
    out, new = f(d, "KLOGH", k), f(d[300:1200], "KLOGH_NEW", k[300:1200] * 3)
    g = bl.dlis_datum(out, out, new)
    assert g["status"] == "matched" and g["pass"] and g["match"]["best_shift_m"] == 0.0
    moved = bl.dlis_datum(f(d - 0.9, "KLOGH", k), f(d - 0.9, "KLOGH", k), new)
    assert moved["status"] == "unknown" and not moved["pass"] and moved["match"]["best_shift_m"] == 0.9
    assert not bl.dlis_datum(out, out, None)["pass"] and not bl.dlis_datum(f(d + 1, "GR", k), out, new)["pass"]


def test_dlis_files_are_the_six_approved_ones_and_all_passed():
    import csv
    rows = {r["path"]: r["sha256"] for r in csv.DictReader(open(bl.DLIS_HASHES, newline=""))}
    fs = committed_checks()["dlis_files"]
    assert {f["path"]: f["sha256"] for f in fs} == rows and len(rows) == 6 and {f["wellbore"] for f in fs} == DLIS_WELLS
    for f in fs:
        m = f["datum_gate"]["match"]
        assert f["datum_gate"]["status"] == "matched" and "excluded" not in f and f["las_well_matches_folder"]
        assert abs(m["best_shift_m"]) <= 0.15 and m["correlation_best"] - m["correlation_0_9_m_away"] >= 0.05


def test_dlis_build_stops_at_another_file(tmp_path):
    d = tmp_path / "las" / "Well_logs" / LAS_DIR / "15_9-F-4"
    d.mkdir(parents=True)
    _small_dlis(tmp_path).rename(d / "WLC_PETRO_COMPUTED_INPUT_1.DLIS")
    with pytest.raises(SystemExit, match="not the approved file"):
        bl.build(tmp_path / "las", tmp_path / "out" / "logs")
