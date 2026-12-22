"""Well-path geometry: minimum curvature and grid convergence (pure functions, numpy only).

Extracted unchanged (numerically identical) from docs/field-lab/g2/scripts/g2_verify.py (G4.5-0 item 5).
G2 verified this reproduces Equinor's EDM survey TVD/position at total depth to under 1 mm on 8 wellbores.

Conventions
-----------
* md      measured depth, metres (any datum; only differences are used).
* inc_deg inclination from vertical, degrees (0 = straight down).
* azi_deg azimuth, degrees clockwise from TRUE north (not grid north).
* Outputs are TVD (positive down, same datum as ``tvd0``), north and east offsets in metres,
  measured from the first station's (tvd0, north0, east0). Offsets are true-north based:
  call ``rotate_to_grid`` to obtain UTM grid offsets.
* EDM (Volve) MD/TVD are referenced to mean sea level, so TVD from EDM stations is TVDSS;
  MD RKB = EDM MD + 54.9 m (see docs/field-lab/g2/G2-gate-report.md).
"""
import math
import numpy as np

RAD = math.pi / 180.0


def minimum_curvature(md, inc_deg, azi_deg, tvd0=0.0, north0=0.0, east0=0.0):
    """Minimum-curvature survey calculation.

    md, inc_deg, azi_deg: equal-length sequences of station values (degrees for angles).
    tvd0, north0, east0: coordinates of the first station.
    Returns (tvd, north, east) as numpy arrays, one value per station.
    For each interval the ratio factor is RF = 2/b * tan(b/2), b = dogleg angle (RF = 1 when b ~ 0).
    """
    md = np.asarray(md, dtype=float)
    inc = np.radians(np.asarray(inc_deg, dtype=float))
    az = np.radians(np.asarray(azi_deg, dtype=float))
    if not (len(md) == len(inc) == len(az)) or len(md) < 1:
        raise ValueError("md, inc_deg and azi_deg must be non-empty and of equal length")
    tvd, e, n = [tvd0], [east0], [north0]
    for i in range(1, len(md)):
        dmd = md[i] - md[i - 1]
        cosb = math.cos(inc[i] - inc[i - 1]) - math.sin(inc[i - 1]) * math.sin(inc[i]) * (1 - math.cos(az[i] - az[i - 1]))
        b = math.acos(max(-1, min(1, cosb)))
        rf = 1 if b < 1e-9 else 2 / b * math.tan(b / 2)
        n.append(n[-1] + dmd / 2 * (math.sin(inc[i - 1]) * math.cos(az[i - 1]) + math.sin(inc[i]) * math.cos(az[i])) * rf)
        e.append(e[-1] + dmd / 2 * (math.sin(inc[i - 1]) * math.sin(az[i - 1]) + math.sin(inc[i]) * math.sin(az[i])) * rf)
        tvd.append(tvd[-1] + dmd / 2 * (math.cos(inc[i - 1]) + math.cos(inc[i])) * rf)
    return np.array(tvd), np.array(n), np.array(e)


def rotate_to_grid(east, north, convergence_deg):
    """Rotate true-north (east, north) offsets to grid offsets by the grid convergence angle.

    Volve (ED50 / UTM 31N) convergence is -0.948 deg. Returns (d_east_grid, d_north_grid);
    add the wellhead grid coordinates to get absolute easting/northing:
        E = E_wh + east*cos(c) - north*sin(c);  N = N_wh + east*sin(c) + north*cos(c)
    """
    c, s = math.cos(math.radians(convergence_deg)), math.sin(math.radians(convergence_deg))
    east = np.asarray(east, dtype=float); north = np.asarray(north, dtype=float)
    return east * c - north * s, east * s + north * c
