"""G4.5b tests: thickness (VB-1, 2, 4, 5, 6, 10, 11) and fault traces (ADR-001).
Run: python3 -I -m pytest -q pipeline/   (from field-lab-source/)

Tests marked "raw" need the Volve horizon and fault files; set VOLVE_RAW to the folder that holds Geophysical_Interpretations/.
Without it they skip (CI has no raw data). The rest check the committed exports in data/.
"""
import glob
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
import build_faults as bf
import build_thickness as bt
from horizons import BLOCK, E0, N0, WINDOW_A, common_tvt, find_inputs, header_crs, read_grid, tvt_stats

ROOT = HERE.parent
DATA = ROOT / "data"
G2_FAULTS = ROOT.parent / "docs" / "field-lab" / "g2" / "fault_traces_top_hugin.json"
RAW = os.environ.get("VOLVE_RAW", "")
needs_raw = pytest.mark.skipif(not (RAW and Path(RAW, "Geophysical_Interpretations").is_dir()),
                               reason="raw Volve files not available: set VOLVE_RAW to the folder that holds Geophysical_Interpretations/ (CI has none)")


@pytest.fixture(scope="module")
def raw():
    I = find_inputs(RAW)
    H, G = {}, {}
    for k in ("top_depth", "base_depth", "top_twt", "base_twt"):
        H[k], G[k] = read_grid(I[k])
    return {"I": I, "H": H, "G": G}


def committed(pattern):
    m = glob.glob(str(DATA / pattern))
    assert len(m) == 1, f"expected exactly one {pattern} in data/, found {len(m)}"
    return Path(m[0])


# ---- VB-1, VB-2 -----------------------------------------------------------------------------------------
@needs_raw
def test_vb1_grids_share_lattice_and_spacing(raw):
    for k, g in raw["G"].items():
        ils, xls = np.unique(g[:, 0]), np.unique(g[:, 1])
        assert set(np.diff(ils)) == {1} and set(np.diff(xls)) == {1}, k
        keys = {(int(a), int(b)): i for i, (a, b) in enumerate(g[:, :2])}
        d = [np.hypot(*(g[keys[(a + 1, b)], 2:4] - g[i, 2:4])) for (a, b), i in list(keys.items())[:3000] if (a + 1, b) in keys]
        d += [np.hypot(*(g[keys[(a, b + 1)], 2:4] - g[i, 2:4])) for (a, b), i in list(keys.items())[:3000] if (a, b + 1) in keys]
        assert max(abs(x - 12.5) for x in d) < 0.01, k
    for a, b in (("top_depth", "base_depth"), ("top_twt", "base_twt")):
        assert common_tvt(raw["G"][a], raw["G"][b])["xy_mismatch"] == 0.0


@needs_raw
def test_vb2_crs_from_header(raw):
    for k, h in raw["H"].items():
        assert header_crs(h) == ("ST_ED50_UTM31N_P23031_T1133", "EPSG:23031"), k


# ---- VB-4: exact regression on reference window A, and the scene BLOCK figures -----------------------------
@needs_raw
def test_vb4_reference_window_A_exact(raw):
    c = common_tvt(raw["G"]["top_depth"], raw["G"]["base_depth"], WINDOW_A)
    s = tvt_stats(c["tvt"])
    assert len(c["it"]) == 36880 and c["top_only"] == 0 and c["base_only"] == 0
    assert (round(s["min"], 1), round(s["median"], 1), round(s["max"], 1)) == (-68.5, 54.2, 151.8)
    assert s["negative"] == 1297


@needs_raw
def test_scene_block_figures_pinned(raw):
    c = common_tvt(raw["G"]["top_depth"], raw["G"]["base_depth"], BLOCK)
    s = tvt_stats(c["tvt"])
    assert len(c["it"]) == 36875 and c["top_only"] == 0 and c["base_only"] == 0
    assert (round(s["min"], 1), round(s["median"], 1), round(s["max"], 1)) == (-68.5, 57.7, 151.8)
    assert s["negative"] == 1301


# ---- VB-6 ---------------------------------------------------------------------------------------------------
@needs_raw
def test_vb6_depth_negative_nodes_also_negative_in_twt(raw):
    """Basis of the 99.3% review figure: field-wide, among depth-negative nodes that have a TWT node (5,832 of 5,872)."""
    G = raw["G"]
    d = common_tvt(G["top_depth"], G["base_depth"]); t = common_tvt(G["top_twt"], G["base_twt"])
    twt = {tuple(k): v for k, v in zip(t["keys"].tolist(), t["tvt"])}
    neg = [tuple(k) for k, v in zip(d["keys"].tolist(), d["tvt"]) if v < 0]
    have = [k for k in neg if k in twt]
    share = sum(twt[k] < 0 for k in have) / len(have)
    assert (len(neg), len(have)) == (6303, 5872)
    assert share >= 0.99, share


def test_vb6_in_block_shares_are_disclosed():
    """The in-block share is 97.2%, below the field-wide 99.3%: reported in the checks file, never hidden (VB-6 is a report check)."""
    v = json.loads(committed("thickness-checks.json").read_text())["vb6_negative_depth_nodes_also_negative_in_twt"]
    assert set(v) == {"field_wide", "reference_window_A", "scene_block"}
    assert v["field_wide"]["share_of_those_with_twt_node"] >= 0.99
    assert 0 < v["scene_block"]["share_of_those_with_twt_node"] < 1


# ---- VB-11 --------------------------------------------------------------------------------------------------
@needs_raw
def test_vb11_quantisation_error_from_raw(raw):
    c = common_tvt(raw["G"]["top_depth"], raw["G"]["base_depth"], BLOCK)
    for v in (c["top_z"], c["base_z"], c["tvt"]):
        code, lo, scale = bt.quantise(v)
        assert code.min() >= 1 and code.max() <= 65535
        assert np.max(np.abs(bt.dequantise(code, lo, scale) - v)) <= 0.005


def test_vb11_committed_export_decodes_within_5mm_and_keeps_negatives():
    meta = json.loads(committed("thickness-meta.*.json").read_text())
    L = meta["layout"]
    gzfile = committed("thickness.*.bin.gz")
    gz = gzfile.read_bytes()
    # served file: named by its own SHA-256, deterministic (mtime 0, level 9, no file name), described in the meta
    assert gzfile.name == f"thickness.{hashlib.sha256(gz).hexdigest()[:16]}.bin.gz"
    assert L["served"]["file"] == gzfile.name and L["served"]["sha256"] == hashlib.sha256(gz).hexdigest() and L["served"]["bytes"] == len(gz)
    assert gz[4:8] == b"\0\0\0\0" and gz == bt.gzip_bytes(gzip.decompress(gz))
    assert not glob.glob(str(DATA / "thickness.*.bin"))
    assert len(gz) < 300 * 1024
    blob = gzip.decompress(gz)
    assert hashlib.sha256(blob).hexdigest() == L["sha256"] and len(blob) == L["bytes"] == 3 * L["rows"] * L["cols"] * 2
    assert L["sha256"].startswith("f540a14bf0793da2") and L["file"] == f"thickness.{L['sha256'][:16]}.bin"
    n = L["rows"] * L["cols"]
    dec = {}
    for i, name in enumerate(("top", "base", "tvt")):
        a = L["arrays"][name]
        code = np.frombuffer(blob, dtype="<u2", count=n, offset=a["byte_offset"]).reshape(L["rows"], L["cols"])
        assert a["max_error_m"] <= 0.005
        dec[name] = np.where(code > 0, a["offset"] + (code.astype(float) - 1) * a["scale"], np.nan)
    have = ~np.isnan(dec["tvt"])
    assert (have == ~np.isnan(dec["top"])).all() and (have == ~np.isnan(dec["base"])).all()
    assert have.sum() == 36875
    # the TVT array is Base - Top (each array quantised on its own, so they agree within the sum of the three errors)
    tol = sum(L["arrays"][n]["max_error_m"] for n in ("top", "base", "tvt")) + 1e-9
    assert np.max(np.abs((dec["base"] - dec["top"] - dec["tvt"])[have])) <= tol
    t = dec["tvt"][have]
    assert (round(t.min(), 1), round(float(np.median(t)), 1), round(t.max(), 1)) == (-68.5, 57.7, 151.8)
    assert int((t < 0).sum()) == 1301


@needs_raw
def test_committed_export_equals_a_rebuild_from_raw(raw, tmp_path):
    bt.main(Path(RAW), tmp_path)
    mine = glob.glob(str(tmp_path / "thickness.*.bin.gz"))
    assert len(mine) == 1 and Path(mine[0]).name == committed("thickness.*.bin.gz").name
    assert Path(mine[0]).read_bytes() == committed("thickness.*.bin.gz").read_bytes()


# ---- VB-10 and provenance -------------------------------------------------------------------------------------
def test_vb10_label_class_and_provenance():
    m = json.loads(committed("thickness-meta.*.json").read_text())
    assert m["label"] == "true vertical thickness (TVT), gross; not stratigraphic thickness"
    assert m["class"] == "Interpreted" and "computed by Kerogenix" in m["processing"]
    assert m["z"]["unit_status"] == "inferred: metres TVDSS positive down"
    assert m["crs"]["header"] == "ST_ED50_UTM31N_P23031_T1133" and m["crs"]["epsg"] == "EPSG:23031"
    assert m["licence"] == "Equinor Open Data Licence (Volve)" and m["attribution"].startswith("Equinor")
    assert len(m["inputs"]) == 4 and all(re.fullmatch(r"[0-9a-f]{64}", i["sha256"]) for i in m["inputs"])
    assert m["archive"]["sha256"] == "808fe228dd28c4b174a11c103016712e0f2944631ab9e26373d1923a5f9c5ba0"


def test_checks_file_has_both_figure_sets():
    c = json.loads(committed("thickness-checks.json").read_text())
    a, b = c["reference_window_A_stats"], c["scene_block_stats"]
    assert (a["common_nodes"], a["negative"]) == (36880, 1297) and (b["common_nodes"], b["negative"]) == (36875, 1301)
    assert c["max_xy_mismatch_m"]["depth_top_vs_base_same_IL_XL_field_wide"] == 0.0
    assert c["crs"]["epsg"] == "EPSG:23031" and max(c["quantisation_max_error_m"].values()) <= 0.005


def test_block_constants_match_scene_ts():
    src = (ROOT / "src" / "data" / "scene.ts").read_text()
    m = re.search(r"export const BLOCK = \{ x0: (-?\d+), x1: (-?\d+), z0: (-?\d+), z1: (-?\d+)", src)
    assert [float(v) for v in m.groups()] == [BLOCK["x0"], BLOCK["x1"], BLOCK["z0"], BLOCK["z1"]]
    f = re.search(r"originE: ([\d.]+), originN: ([\d.]+)", src)
    assert (float(f.group(1)), float(f.group(2))) == (E0, N0)


# ---- VB-5: no clipping of thickness anywhere ----------------------------------------------------------------------
CLIP = re.compile(r"np\.clip|\.clip\(|\bclamp|Math\.max\(\s*0|np\.maximum\(\s*0|np\.fmax|np\.minimum\(\s*0|\bmax\(\s*0\s*,")


def test_no_clipping_or_clamping_of_thickness_in_pipeline_or_src():
    files = [p for p in HERE.glob("*.py") if not p.name.startswith("test_")]
    files += [p for ext in ("ts", "tsx") for p in (ROOT / "src").rglob(f"*.{ext}")]
    seen = 0
    for p in files:
        txt = p.read_text()
        if not re.search(r"thickness|\btvt\b", txt, re.I):
            continue
        seen += 1
        for i, ln in enumerate(txt.splitlines(), 1):
            assert not CLIP.search(ln), f"{p}:{i}: {ln.strip()}"
    assert seen >= 2  # build_thickness.py, horizons.py (and later the layer code)


# ---- fault traces (ADR-001) ----------------------------------------------------------------------------------------
def scene_pts(pts):
    return [bf.to_scene(p) for p in pts]


@needs_raw
def test_faults_parity_with_g2_before_clipping(raw):
    g2 = json.loads(G2_FAULTS.read_text())["faults"]
    I, G = raw["I"], raw["G"]
    tr = bf.traces(bf.read_sticks(I["faults"]), G["top_twt"], G["top_depth"])
    assert len(g2) == 66 and sum(len(v) for v in g2.values()) == 1146
    assert (len(tr), sum(len(v) for v in tr.values())) == (66, 1146)
    assert tr == g2  # every fault, point and rounded coordinate identical


def test_every_g2_top_hugin_fault_crossing_the_block_has_a_trace():
    g2 = json.loads(G2_FAULTS.read_text())["faults"]
    doc = json.loads(committed("faults.*.json").read_text())
    top = {t["fault"]: t for t in doc["horizons"]["top_hugin"]["traces"]}
    crossing = {n for n, pts in g2.items() if bf.clip(pts)}
    assert crossing and crossing == set(top)
    for n in crossing:
        want = [p for s in bf.clip(g2[n]) for p in s]
        got = [p for s in top[n]["segments"] for p in s]
        assert got == want and top[n]["points"] == len(want)


def test_fault_traces_are_labelled_and_inside_the_block():
    doc = json.loads(committed("faults.*.json").read_text())
    assert doc["label"] == "Not all faults are mapped" and doc["licence"] == "Equinor Open Data Licence (Volve)"
    assert set(doc["horizons"]) == {"top_hugin", "base_hugin"}
    for h in doc["horizons"].values():
        assert h["in_block"]["traces"] == len(h["traces"]) > 0
        for t in h["traces"]:
            assert t["fault"] and t["class"].startswith("reconstructed") and "No velocity model" in t["method"] and t["label"] == "Not all faults are mapped"
            for s in t["segments"]:
                for x, y, z in s:
                    assert BLOCK["x0"] <= x <= BLOCK["x1"] and BLOCK["z0"] <= z <= BLOCK["z1"] and 2000 < -y < 4000
