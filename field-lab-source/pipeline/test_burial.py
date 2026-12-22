# G4.5b burial scenario: present day reproduces the F-12 picks; layers only deepen with time; decompaction never thins.
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import build_burial as b
PICKS = Path(__file__).parents[2] / "docs/field-lab/g1/sample/well_picks.json"
import pytest
RECS = json.loads(PICKS.read_text())["records"]
WELLS = ["NO 15/9-F-12", "NO 15/9-F-4"]

def run(well):
    return b.build({p["surface"]: p["tvdss_m"] for p in RECS if p["well"] == well})

@pytest.mark.parametrize('well', WELLS)
def test_present_day_matches_picks(well):
    layers, steps = run(well)
    now = {c["name"]: c for c in steps[0]["column"]}
    assert steps[0]["age_ma"] == 0.0
    for u in layers:
        if u["present_base"] - u["present_top"] <= 0:   # absent here (Draupne at F-12)
            assert u["name"] not in now
            continue
        assert abs(now[u["name"]]["top_m"] - u["present_top"]) <= 0.15
        assert abs(now[u["name"]]["base_m"] - u["present_base"]) <= 0.15

@pytest.mark.parametrize('well', WELLS)
def test_hugin_top_only_deepens_towards_present(well):
    layers, steps = run(well)
    d = [(s["age_ma"], c["top_m"]) for s in steps for c in s["column"] if c["name"] == "Hugin Fm"]
    d.sort()
    assert all(a[1] >= b2[1] for a, b2 in zip(d, d[1:]))

@pytest.mark.parametrize('well', WELLS)
def test_decompacted_thickness_never_below_present(well):
    layers, steps = run(well)
    for s in steps:
        for c in s["column"]:
            u = next(x for x in layers if x["name"] == c["name"])
            if s["age_ma"] <= u["end_ma"]:
                assert c["base_m"] - c["top_m"] >= (u["present_base"] - u["present_top"]) - 0.15

def test_constants_are_sclater_christie_1980():
    assert b.LITH == {"shale": (0.63, 0.51), "sandstone": (0.49, 0.27), "shaly sand": (0.56, 0.39), "chalk": (0.70, 0.71)}

def test_ages_inside_cited_ranges():
    ctx = json.loads((Path(__file__).parents[1] / "data/geology_context.json").read_text())
    rng = {a["unit"]: (a["approx_base_ma"], a["approx_top_ma"]) for a in ctx["ages"]["units"]}
    cited = {"Nordland Gp (above Utsira)": ["Nordland Gp"], "Utsira Fm": ["Utsira Fm"],
             "Hordaland Gp with unpicked Lista and Sele Fms": ["Lista Fm", "Hordaland Gp"], "Ty Fm": ["Ty Fm"],
             "Ekofisk and Tor (chalk)": ["Tor Fm", "Ekofisk Fm"], "Hod Fm": ["Hod Fm"], "Draupne Fm": ["Draupne Fm"],
             "Heather Fm": ["Heather Fm"], "Hugin Fm": ["Hugin Fm"], "Sleipner Fm": ["Sleipner Fm"]}
    for name, _, _, _, start, end in b.UNITS:
        oldest, youngest = cited[name][0], cited[name][-1]
        assert rng[oldest][1] <= start <= rng[oldest][0], (name, start)
        assert rng[youngest][1] <= end <= rng[youngest][0], (name, end)
