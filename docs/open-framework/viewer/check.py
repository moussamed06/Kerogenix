"""Independent answers for the viewer's reader and geometry, from resfo and XTGeo, which share no code with it.
Usage: python check.py <case without extension>   then: node check.mjs <case without extension>"""
import json, os, sys
import numpy as np, resfo, xtgeo
case = sys.argv[1]; g = xtgeo.grid_from_file(case + ".EGRID", fformat="egrid"); nx, ny, nz = g.dimensions
act = g.get_actnum().values.filled(0); C = [c.values.filled(np.nan) for c in g.get_xyz_corners()]
rng = np.random.default_rng(1); I, J, K = np.nonzero(act); pick = rng.choice(len(I), 300, replace=False); cells = []
for p in pick:
    i, j, k = int(I[p]), int(J[p]), int(K[p]); cells.append({"cell": i + nx * (j + ny * k), "xyz": [float(c[i, j, k]) for c in C]})
def fault(axis):  # side faces where an active neighbour does not meet the cell, counted from XTGeo's corners
    z = np.stack([C[3 * m + 2] for m in range(8)], -1); hi, lo = ([1, 3, 5, 7], [0, 2, 4, 6]) if axis == 0 else ([2, 3, 6, 7], [0, 1, 4, 5])
    a = np.moveaxis(z, axis, 0); b = np.moveaxis(act, axis, 0).astype(bool); both = b[:-1] & b[1:]; off = (np.abs(a[:-1][..., hi] - a[1:][..., lo]) > 0.05).any(-1)
    A, B = a[:-1], a[1:]; e = ([1, 5], [3, 7], [0, 4], [2, 6]) if axis == 0 else ([2, 6], [3, 7], [0, 4], [1, 5]); flat = lambda q, m, n: (q[..., m[0]] == q[..., m[1]]) & (q[..., n[0]] == q[..., n[1]])
    return int((both & off & ~flat(A, e[0], e[1])).sum() + (both & off & ~flat(B, e[2], e[3])).sum())
R = list(resfo.read(case + ".UNRST")); names = [k.strip() for k, _ in R]; at = [i for i, n in enumerate(names) if n == "SEQNUM"] + [len(R)]; s = len(at) // 2 - 1
stp = dict((names[i], R[i][1]) for i in range(at[s], at[s + 1])); init = {k.strip(): v for k, v in resfo.read(case + ".INIT")}
fopr = []
if os.path.exists(case + ".SMSPEC"):
    spec = {k.strip(): v for k, v in resfo.read(case + ".SMSPEC")}; col = [k.strip() for k in spec["KEYWORDS"]].index(b"FOPR"); fopr = [float(v[col]) for k, v in resfo.read(case + ".UNSMRY") if k.strip() == "PARAMS"]
json.dump({"dims": [nx, ny, nz], "active": int(act.sum()), "cells": cells, "faults": fault(0) + fault(1), "step": s, "pressure": stp["PRESSURE"][::997].tolist(), "perm": init["PERMX"][::997].tolist(),
           "wells": len({w.strip() for w in stp["ZWEL"] if w.strip()}), "fopr": fopr}, open(case + ".ref.json", "w"))
