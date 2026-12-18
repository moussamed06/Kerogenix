"""G4.5c tests: well logs (VC-1 to VC-11).
Run: VOLVE_LAS=<folder holding Well_logs/> python3 -I -m pytest -q pipeline/   (from field-lab-source/)

Tests marked "las" need the 31 approved LAS files; set VOLVE_LAS to the folder that holds Well_logs/. Without it they skip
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


@pytest.fixture(scope="module")
def las_files():
    return {p.relative_to(LAS).as_posix(): bl.read_las(p) for p in bl.list_las(LAS)}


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
    assert s["datum_unknown"] == 5 and s["datum_gate_failed"] == 0
    for w in c["wellbores"]:
        if w["wellbore"].startswith("15/9-19"):
            assert w["meta"] is None and w["default_layer"] is None and w["n_curves"] == 0


def test_vc2_seabed_evidence_added_when_first_sample_is_at_145_9_m():
    assert abs(bl.SEABED_MD_M - 145.9) < 1e-9
    c = committed_checks()
    inferred = [f for f in c["files"] if f["datum_gate"]["status"] == "inferred"]
    assert inferred
    for f in inferred:
        near = abs(f["first_nonnull_depth_m"] - 145.9) <= 0.15
        assert near == ("seabed" in f["datum_gate"]["evidence"]), f["path"]
    assert any("seabed" in f["datum_gate"]["evidence"] for f in inferred)


def test_not_exported_wellbores_are_audited_with_a_reason():
    c = committed_checks()
    assert c["summary"]["exported_wellbores"] == ["15/9-F-12", "15/9-F-4"]
    assert len(c["files"]) == 31
    for f in c["files"]:
        if f["wellbore"] in ("15/9-F-12", "15/9-F-4"):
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
    assert n == {"header": 13, "inferred": 13, "unknown": 5}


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
def test_vc4_exports_match_source_values_and_have_no_sentinels(las_files):
    c = committed_checks()
    metas = {w["wellbore"]: json.loads((DATA / w["meta"]).read_text()) for w in c["wellbores"] if w["meta"]}
    assert set(metas) == {"15/9-F-12", "15/9-F-4"}
    checked = 0
    for wb, m in metas.items():
        recs = {f["las_path"]: las_files[f["las_path"]] for f in m["files"]}
        by_tag = {f["tag"]: f for f in m["files"]}
        for cv in m["curves"]:
            src = recs[by_tag[cv["file"]]["las_path"]]
            col = next(x for x in src["curves"] if x["mnemonic"] == cv["source_mnemonic"])
            a = np.frombuffer(gzip.decompress((DATA / cv["data"]["file"]).read_bytes()), "<f4")
            assert len(a) == len(col["values"]) == cv["n"]
            assert np.array_equal(np.isnan(a), np.isnan(col["values"])), (wb, cv["id"])
            ok = ~np.isnan(a)
            assert np.array_equal(a[ok], col["values"][ok].astype("<f4")), (wb, cv["id"])
            assert not np.any(a == -999.25), (wb, cv["id"])
            assert cv["null_count"] == int(np.isnan(a).sum())
            checked += 1
    assert checked == sum(len(m["curves"]) for m in metas.values()) > 15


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
    for label in sv:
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
    assert with_traj == {"15/9-F-12", "15/9-F-4"}
    for w in c["wellbores"]:
        if w["wellbore"] in with_traj:
            m = json.loads((DATA / w["meta"]).read_text())
            assert all("tvdss" in f["trajectory"] for f in m["files"]) and m["survey"] is None
        else:
            # no survey in the G1 sample: audited, not exported (no meta, no curves, no trajectory)
            assert w["meta"] is None and w["default_layer"] is None and w["n_files"] == 0 and not w["survey"]
            assert all(e["reason"] for e in w["excluded_files"])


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


def test_vc11_default_layer_budget():
    c = committed_checks()
    assert c["summary"]["wells_over_budget"] == []
    for w in c["wellbores"]:
        if w["meta"] is None:
            assert w["default_layer"] is None   # not exported: no layer, no budget
            continue
        assert w["default_layer"]["gz_bytes"] <= 400 * 1024, w["wellbore"]
        assert w["default_layer"]["pass"]


def test_vc11_readme_present():
    assert "Float32" in (DATA / "logs" / "README.md").read_text()


@needs_las
def test_build_is_deterministic(tmp_path):
    a, b = tmp_path / "a" / "logs", tmp_path / "b" / "logs"
    bl.build(LAS, a)
    bl.build(LAS, b)
    fa = sorted(p.name for p in a.iterdir())
    assert fa == sorted(p.name for p in b.iterdir()) and len(fa) == 36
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
