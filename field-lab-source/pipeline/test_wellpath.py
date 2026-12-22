"""Regression tests for wellpath.py. Run: python3 -I -m pytest test_wellpath.py  (or python3 -I test_wellpath.py)."""
import json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import numpy as np
from wellpath import minimum_curvature, rotate_to_grid

SAMPLE = HERE.parent.parent / "docs" / "field-lab" / "g1" / "sample" / "surveys.json"
CONV = -0.948  # grid convergence, ED50 / UTM 31N at Volve (G2 report)


def test_vertical_well():
    tvd, n, e = minimum_curvature([0, 100, 250], [0, 0, 0], [0, 0, 0], tvd0=10)
    assert np.allclose(tvd, [10, 110, 260]) and np.allclose(n, 0) and np.allclose(e, 0)


def test_straight_inclined_hole():
    inc, azi, L = 30.0, 60.0, 1000.0
    tvd, n, e = minimum_curvature([0, 400, 1000], [inc] * 3, [azi] * 3)
    assert abs(tvd[-1] - L * math.cos(math.radians(inc))) < 1e-9
    assert abs(n[-1] - L * math.sin(math.radians(inc)) * math.cos(math.radians(azi))) < 1e-9
    assert abs(e[-1] - L * math.sin(math.radians(inc)) * math.sin(math.radians(azi))) < 1e-9


def test_circular_arc_build_section():
    # Build from vertical to 90 deg inclination, azimuth north, radius R: one MC step is exact for a circular arc.
    R = 500.0; L = R * math.pi / 2
    tvd, n, e = minimum_curvature([0, L], [0, 90], [0, 0])
    assert abs(tvd[-1] - R) < 1e-9 and abs(n[-1] - R) < 1e-9 and abs(e[-1]) < 1e-9
    # same arc split in 10 equal steps must give the same end point (MC is exact on arcs)
    k = np.arange(11)
    tvd, n, e = minimum_curvature(k * L / 10, k * 9.0, np.zeros(11))
    assert abs(tvd[-1] - R) < 1e-9 and abs(n[-1] - R) < 1e-9
    # azimuth 90 deg puts the displacement east instead
    tvd, n, e = minimum_curvature([0, L], [0, 90], [90, 90])
    assert abs(e[-1] - R) < 1e-9 and abs(n[-1]) < 1e-9


def test_zero_dogleg_ratio_factor_limit():
    # identical stations: dogleg 0 -> RF 1 (no division by zero), result equals tangential
    tvd, n, e = minimum_curvature([0, 50], [45, 45], [120, 120])
    assert abs(tvd[-1] - 50 * math.cos(math.radians(45))) < 1e-12
    # near-zero dogleg (below 1e-9 rad threshold) is continuous with the RF=1 branch
    t1, n1, _ = minimum_curvature([0, 50], [45, 45 + 1e-7], [0, 0])
    t0, n0, _ = minimum_curvature([0, 50], [45, 45], [0, 0])
    assert abs(t1[-1] - t0[-1]) < 1e-5 and abs(n1[-1] - n0[-1]) < 1e-5


def test_start_offsets_and_single_station():
    tvd, n, e = minimum_curvature([5], [0], [0], tvd0=1, north0=2, east0=3)
    assert (tvd[0], n[0], e[0]) == (1, 2, 3)


def test_grid_rotation():
    de, dn = rotate_to_grid([100.0], [0.0], 0.0)
    assert abs(de[0] - 100) < 1e-12 and abs(dn[0]) < 1e-12
    de, dn = rotate_to_grid([0.0], [1000.0], CONV)  # north offset 1 km -> east shift -1000*sin(0.948 deg)
    assert abs(de[0] - (-1000 * math.sin(math.radians(CONV)))) < 1e-9
    assert abs(math.hypot(de[0], dn[0]) - 1000) < 1e-9


def test_regression_committed_surveys():
    """surveys.json stores per-station MD, inc, azi, TVDSS and grid E/N (EDM offsets rotated by convergence).
    Recompute from first station via minimum curvature and compare; tolerance 1 cm at TD. G2 verified <1 mm on
    the full-precision EDM data; the committed sample is rounded (angles 0.001 deg, MD/coords 0.01 m), which
    alone costs a few mm over ~200 stations, so 1 mm is not attainable from this file."""
    recs = json.loads(SAMPLE.read_text())["records"]
    for well, rec in recs.items():
        st = rec["stations"]
        md, inc, azi, tvd_s, E, N = (np.array(c, dtype=float) for c in zip(*st))
        # grid -> true-north offsets relative to first station (inverse rotation), recompute, rotate forward again
        tvd, n, e = minimum_curvature(md, inc, azi, tvd0=tvd_s[0])
        de, dn = rotate_to_grid(e, n, CONV)
        dtvd = np.abs(tvd - tvd_s)[-1]; dh = math.hypot(E[0] + de[-1] - E[-1], N[0] + dn[-1] - N[-1])
        print(f"{well}: stations={len(st)} TD dTVD={dtvd*1000:.2f} mm, dHoriz={dh*1000:.2f} mm; "
              f"max dTVD={np.abs(tvd - tvd_s).max()*1000:.2f} mm")
        assert dtvd < 1e-2 and dh < 1e-2, (well, dtvd, dh)


if __name__ == "__main__":
    for k, f in list(globals().items()):
        if k.startswith("test_"):
            f(); print("ok", k)
