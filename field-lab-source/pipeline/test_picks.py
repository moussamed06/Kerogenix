# G4.5b VB-7/8/9 on raw data (skips without VOLVE_RAW, as test_thickness.py does).
import os, sys, pytest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
RAW = os.environ.get("VOLVE_RAW")
pytestmark = pytest.mark.skipif(not RAW or not Path(RAW, "Geophysical_Interpretations").exists(), reason="raw Volve files not available: set VOLVE_RAW")

def test_vb7_unflagged_in_block_picks_within_7_5_m():
    import check_picks
    r = check_picks.run(RAW)
    assert r["VB7"]["n"] == 26 and r["VB7"]["pass"] and r["VB7"]["max_abs_diff"] == 6.93
    assert len(r["VB8"]["rows"]) == 17
    assert "NO 15/9-17" in {x["well"] for x in r["VB9"]["rows"]}
