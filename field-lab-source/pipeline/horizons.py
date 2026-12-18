"""Shared readers and constants for the G4.5b thickness and fault-trace pipeline (numpy only).

Raw Volve files are never copied into the repository: scripts take their path as an argument.
Scene frame (same as build_scene_data.py): x = E - E0, z = -(N - N0), y = -TVDSS.
"""
import glob
import hashlib
import re
from pathlib import Path

import numpy as np

E0, N0 = 435049.98, 6478563.52
# Mirror of BLOCK in src/data/scene.ts (a test compares them).
BLOCK = {"x0": -1150.0, "x1": 1250.0, "z0": -900.0, "z1": 1500.0}
# Reference window of the G4.5 review measurements (docs/reviews/evidence/thick.py): E0 +/- 1200, N0 +/- 1200.
WINDOW_A = {"x0": -1200.0, "x1": 1200.0, "z0": -1200.0, "z1": 1200.0}
EQ = {"licence": "Equinor Open Data Licence (Volve)", "attribution": "Equinor and the former Volve licence partners",
      "url": "https://www.equinor.com/energy/volve-data-sharing"}

GEO = "Geophysical_Interpretations"
HORIZON_GLOBS = {
    "top_depth": f"{GEO}/Horizons/Horizons_DEPTH/Official_Horizons/Hugin_Fm_Top*DEPTH.dat",
    "base_depth": f"{GEO}/Horizons/Horizons_DEPTH/Official_Horizons/Hugin_Fm_Base*DEPTH.dat",
    "top_twt": f"{GEO}/Horizons/Horizons_TWT/Official_Horizons/Hugin_Fm_Top*TIME.dat",
    "base_twt": f"{GEO}/Horizons/Horizons_TWT/Official_Horizons/Hugin_Fm_Base*TIME.dat",
    "faults": f"{GEO}/Faults/Volve_Official_Faults.dat",
}


def find_inputs(raw_dir):
    """Map input key -> Path under the folder that holds Geophysical_Interpretations/ (exactly one match each)."""
    out = {}
    for k, pat in HORIZON_GLOBS.items():
        m = sorted(glob.glob(str(Path(raw_dir) / pat)))
        if len(m) != 1:
            raise FileNotFoundError(f"{k}: expected one file for {pat} under {raw_dir}, found {len(m)}")
        out[k] = Path(m[0])
    return out


def sha256_file(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def read_grid(path):
    """Parse a horizon export. Returns (header_lines, array[n,5] of IL, XL, E, N, Z). Header lines start with '#'."""
    hdr, rows = [], []
    with open(path, errors="replace") as f:
        for ln in f:
            if ln.startswith("#"):
                hdr.append(ln.rstrip())
            elif ln.count(",") == 4:
                try:
                    rows.append([float(x) for x in ln.split(",")])
                except ValueError:
                    pass
    return hdr, np.array(rows)


def header_crs(hdr):
    """Source cartographic system name from the header, and the EPSG code its 'P<code>' token names."""
    for h in hdr:
        m = re.match(r"#\s*Source cartographic system name:\s*(\S+)", h)
        if m:
            name = m.group(1)
            e = re.search(r"P(\d{5})", name)
            return name, (f"EPSG:{e.group(1)}" if e else None)
    return None, None


def to_scene_xz(e, n):
    return e - E0, -(n - N0)


def in_box(e, n, box):
    x, z = to_scene_xz(e, n)
    return (x >= box["x0"]) & (x <= box["x1"]) & (z >= box["z0"]) & (z <= box["z1"])


def keyed(g):
    """dict (IL, XL) -> row index."""
    return {(int(a), int(b)): i for i, (a, b) in enumerate(g[:, :2])}


def common_tvt(top, base, box=None):
    """Nodes present in both grids (same IL/XL), optionally inside box. Returns dict of arrays plus missing counts.

    TVT = Base - Top, metres, positive down; negative values are kept as they are.
    """
    kt, kb = keyed(top), keyed(base)
    if box is not None:
        top_in = {k: i for k, i in kt.items() if in_box(top[i, 2], top[i, 3], box)}
        base_in = {k: i for k, i in kb.items() if in_box(base[i, 2], base[i, 3], box)}
    else:
        top_in, base_in = kt, kb
    keys = sorted(top_in.keys() & base_in.keys())
    it = np.array([top_in[k] for k in keys], dtype=int)
    ib = np.array([base_in[k] for k in keys], dtype=int)
    return {"keys": np.array(keys, dtype=int).reshape(-1, 2), "it": it, "ib": ib,
            "top_z": top[it, 4], "base_z": base[ib, 4], "e": top[it, 2], "n": top[it, 3],
            "tvt": base[ib, 4] - top[it, 4],
            "xy_mismatch": float(np.max(np.hypot(top[it, 2] - base[ib, 2], top[it, 3] - base[ib, 3]))) if len(it) else 0.0,
            "top_only": len(top_in.keys() - base_in.keys()), "base_only": len(base_in.keys() - top_in.keys())}


def tvt_stats(tvt):
    return {"min": float(tvt.min()), "median": float(np.median(tvt)), "max": float(tvt.max()), "negative": int((tvt < 0).sum())}
