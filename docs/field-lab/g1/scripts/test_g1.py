"""G1 pipeline tests. Run: OUT=<g1/out> python3 -I -m pytest -q test_g1.py"""
import json, os, math
from pathlib import Path
import pytest

OUT = Path(os.environ["OUT"])
S = OUT / "sample_json"
FILES = ["production_monthly.json", "well_picks.json", "perforations.json", "surveys.json", "top_hugin_surface.json"]
load = lambda f: json.loads((S / f).read_text())

def test_sample_under_1mb():
    assert sum((S / f).stat().st_size for f in FILES) < 1_000_000

@pytest.mark.parametrize("f", FILES)
def test_provenance_envelope(f):
    e = load(f)
    for k in ("data_class", "licence", "crs", "sources", "units", "records"):
        assert k in e, k
    assert e["units"]["status"].split()[0] in ("documented", "inferred,", "inferred")
    assert all(len(s["sha256"]) == 64 for s in e["sources"])
    assert "Equinor" in e["licence"]["attribution"]

def test_no_production_outside_operating_window():
    for well, recs in load("production_monthly.json")["records"].items():
        for r in recs:
            if (r["oil_sm3"] or 0) > 0:
                assert "2008-02" <= r["month"] <= "2016-09", (well, r)

def test_injector_has_no_oil():
    assert all(not r["oil_sm3"] for r in load("production_monthly.json")["records"]["F-4"])

def test_survey_monotonic_and_ties_picks():
    sv = load("surveys.json")["records"]; picks = load("well_picks.json")["records"]
    for well, key in (("F-12", "NO 15/9-F-12"), ("F-4", "NO 15/9-F-4")):
        st = sv[well]["stations"]
        mds = [s[0] for s in st]; assert mds == sorted(mds)
        assert all(0 <= s[1] <= 180 and 0 <= s[2] < 360 for s in st)
        for p in picks:
            if p["well"] == key and p["surface"].startswith("Hugin") and p["easting"]:
                i = next(i for i in range(1, len(st)) if st[i][0] >= p["md_rkb_m"])
                a, b = st[i - 1], st[i]; t = (p["md_rkb_m"] - a[0]) / (b[0] - a[0])
                lerp = lambda k: a[k] + t * (b[k] - a[k])
                assert abs(lerp(3) - p["tvdss_m"]) < 0.10
                assert math.hypot(lerp(4) - p["easting"], lerp(5) - p["northing"]) < 0.15

def test_surface_size_and_ties():
    r = load("top_hugin_surface.json")["records"]
    assert len(r["points"]) <= 20000
    assert all(abs(t["misfit_m"]) < 1.0 for t in r["well_ties"])

def test_perforation_defect_flagged():
    bad = [p for p in load("perforations.json")["records"] if p["qc"] != "ok"]
    assert [(p["well"], p["interval"]) for p in bad] == [("NO 15/9-F-4", 2)]

def test_reconciliation_thresholds_recorded():
    txt = (OUT / "reconcile.txt").read_text()
    total = [l for l in txt.splitlines() if l.startswith("| Total")][0].split("|")
    assert abs(float(total[4])) <= 0.5   # total oil within +/-0.5 %
