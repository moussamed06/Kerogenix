# G4.5b burial scenario: present day reproduces the F-12 picks; layers only deepen with time; decompaction never thins.
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import build_burial as b
PICKS = Path(__file__).parents[2] / "docs/field-lab/g1/sample/well_picks.json"
picks = {p["surface"]: p["tvdss_m"] for p in json.loads(PICKS.read_text())["records"] if p["well"] == "NO 15/9-F-12"}
layers, steps = b.build(picks)

def test_present_day_matches_picks():
    now = {c["name"]: c for c in steps[0]["column"]}
    assert steps[0]["age_ma"] == 0.0
    for u in layers:
        assert abs(now[u["name"]]["top_m"] - u["present_top"]) <= 0.15
        assert abs(now[u["name"]]["base_m"] - u["present_base"]) <= 0.15

def test_hugin_top_only_deepens_towards_present():
    d = [(s["age_ma"], c["top_m"]) for s in steps for c in s["column"] if c["name"] == "Hugin Fm"]
    d.sort()
    assert all(a[1] >= b2[1] for a, b2 in zip(d, d[1:]))

def test_decompacted_thickness_never_below_present():
    for s in steps:
        for c in s["column"]:
            u = next(x for x in layers if x["name"] == c["name"])
            if s["age_ma"] <= u["end_ma"]:
                assert c["base_m"] - c["top_m"] >= (u["present_base"] - u["present_top"]) - 0.15

def test_constants_are_sclater_christie_1980():
    assert b.LITH == {"shale": (0.63, 0.51), "sandstone": (0.49, 0.27), "shaly sand": (0.56, 0.39), "chalk": (0.70, 0.71)}
