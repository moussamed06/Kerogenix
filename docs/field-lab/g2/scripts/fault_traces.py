"""G2 ADR feasibility: fault traces on Top Hugin without velocity model.
Intersect TWT fault sticks with the Top Hugin TWT horizon (same seismic interpretation, time domain),
then read depth at the crossing XY from the Top Hugin depth horizon.
Usage: python3 -I fault_traces.py <faults.dat> <top_twt.dat> <top_depth.dat> <out.json>
"""
import sys, re, json
import numpy as np
from scipy.spatial import cKDTree

ff, twtf, depf, out = sys.argv[1:5]
grid = lambda f: np.array([[float(x) for x in l.split(",")] for l in open(f, errors="replace")
                           if re.match(r"^\d+(\.\d+)?,", l) and l.count(",") == 4])
T, D = grid(twtf), grid(depf)
tT, tD = cKDTree(T[:, 2:4]), cKDTree(D[:, 2:4])

sticks, cur, prev_pt, prev_name = [], [], None, None
for l in open(ff, errors="replace"):
    if not re.match(r"^\s+\d+\.\d+\s+\d+\.\d+", l):
        continue
    x, y, t = float(l[2:12]), float(l[13:24]), float(l[25:36])
    m = re.match(r"\s*(\d)(\S.*?)\s{2,}", l[50:]) or re.match(r"\s*(\d)(\S+)", l[50:])
    pt, name = int(m.group(1)), m.group(2).strip()
    if cur and (pt <= prev_pt or name != prev_name):
        sticks.append((prev_name, np.array(cur))); cur = []
    cur.append((x, y, t)); prev_pt, prev_name = pt, name
if cur:
    sticks.append((prev_name, np.array(cur)))

trace = {}
for name, s in sticks:
    d, i = tT.query(s[:, :2])
    ok = d < 30
    if ok.sum() < 2:
        continue
    diff = np.where(ok, s[:, 2] - T[i, 4], np.nan)
    for k in range(len(s) - 1):
        a, b = diff[k], diff[k + 1]
        if np.isnan(a) or np.isnan(b) or a * b > 0:
            continue
        f = a / (a - b) if a != b else 0.0
        xy = s[k, :2] + f * (s[k + 1, :2] - s[k, :2])
        dd, j = tD.query(xy)
        if dd < 30:
            trace.setdefault(name, []).append([round(float(xy[0]), 1), round(float(xy[1]), 1), round(float(D[j, 4]), 1)])
json.dump({"method": "TWT stick ∩ Top Hugin TWT horizon; depth read from Top Hugin depth horizon at crossing XY; "
                     "no velocity model; class: interpreted (sticks, horizons) + reconstructed (intersection)",
           "faults": trace}, open(out, "w"))
pts = sum(len(v) for v in trace.values())
print(f"sticks={len(sticks)} fault names={len({n for n, _ in sticks})} faults with trace={len(trace)} trace points={pts}")
print("TWT range sticks", round(min(s[:, 2].min() for _, s in sticks)), round(max(s[:, 2].max() for _, s in sticks)),
      "| horizon TWT", round(T[:, 4].min()), round(T[:, 4].max()))
