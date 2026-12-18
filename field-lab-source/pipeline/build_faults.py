"""G4.5b: fault traces on Top and Base Hugin (ADR-001 method, extended to Base). numpy only.

Usage (from field-lab-source/): python3 -I pipeline/build_faults.py <folder holding Geophysical_Interpretations/> data/ [--archive raw.zip]
Writes data/faults.<sha16>.json (then npm run manifest).

Method (docs/field-lab/g2/scripts/fault_traces.py, unchanged): each two-way-time fault stick segment is intersected with the horizon's
TWT grid (same seismic interpretation, a pure time-domain operation); the crossing XY then reads depth from the horizon's depth grid.
No velocity model. Nearest-node searches use a 30 m cut-off, as in G2.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from horizons import BLOCK, E0, EQ, N0, find_inputs, read_grid, sha256_file

CUTOFF = 30.0
LABEL = "Not all faults are mapped"
METHOD = ("Equinor fault sticks (two-way time) intersected by Kerogenix with the {h} TWT horizon in the time domain; depth read from the {h} depth "
          "horizon at the crossing XY. No velocity model (ADR-001). Points outside the scene block are dropped, with no interpolation at its edge.")


class Nearest:
    """Nearest node of an (E, N) point set within CUTOFF metres, found with a 30 m bucket hash (equals a KD-tree query cut at 30 m)."""

    def __init__(self, xy):
        self.xy = xy
        self.b = {}
        for i, (x, y) in enumerate(xy):
            self.b.setdefault((int(x // CUTOFF), int(y // CUTOFF)), []).append(i)

    def query(self, x, y):
        cx, cy = int(x // CUTOFF), int(y // CUTOFF)
        best, bi = np.inf, -1
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                for i in self.b.get((cx + a, cy + b), ()):
                    d = np.hypot(self.xy[i, 0] - x, self.xy[i, 1] - y)
                    if d < best or (d == best and i < bi):
                        best, bi = d, i
        return (best, bi) if best < CUTOFF else (np.inf, -1)


def read_sticks(path):
    sticks, cur, prev_pt, prev_name = [], [], None, None
    for l in open(path, errors="replace"):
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
    return sticks


def traces(sticks, twt, depth):
    """dict fault name -> list of [E, N, depth_m] (rounded as in G2), field-wide."""
    nt, nd = Nearest(twt[:, 2:4]), Nearest(depth[:, 2:4])
    out = {}
    for name, s in sticks:
        q = [nt.query(p[0], p[1]) for p in s]
        ok = np.array([d < CUTOFF for d, _ in q])
        if ok.sum() < 2:
            continue
        diff = np.array([s[k, 2] - twt[q[k][1], 4] if ok[k] else np.nan for k in range(len(s))])
        for k in range(len(s) - 1):
            a, b = diff[k], diff[k + 1]
            if np.isnan(a) or np.isnan(b) or a * b > 0:
                continue
            f = a / (a - b) if a != b else 0.0
            xy = s[k, :2] + f * (s[k + 1, :2] - s[k, :2])
            dd, j = nd.query(xy[0], xy[1])
            if dd < CUTOFF:
                out.setdefault(name, []).append([round(float(xy[0]), 1), round(float(xy[1]), 1), round(float(depth[j, 4]), 1)])
    return out


def to_scene(p):
    return [round(p[0] - E0, 2), round(-p[2], 2), round(-(p[1] - N0), 2)]  # x, y = -TVDSS, z


def clip(points):
    """Scene-frame points inside BLOCK, split into segments where the sequence leaves the block."""
    segs, cur = [], []
    for p in points:
        s = to_scene(p)
        if BLOCK["x0"] <= s[0] <= BLOCK["x1"] and BLOCK["z0"] <= s[2] <= BLOCK["z1"]:
            cur.append(s)
        elif cur:
            segs.append(cur); cur = []
    if cur:
        segs.append(cur)
    return segs


def horizon_block(label, tr):
    out = []
    for name, pts in tr.items():
        segs = clip(pts)
        if segs:
            out.append({"fault": name, "class": "reconstructed (intersection by Kerogenix of interpreted sticks and horizons)",
                        "method": METHOD.format(h=label), "label": LABEL, "points": sum(len(s) for s in segs), "segments": segs})
    return {"horizon": label, "field_wide": {"faults": len(tr), "points": sum(len(v) for v in tr.values())},
            "in_block": {"traces": len(out), "points": sum(t["points"] for t in out), "segments": sum(len(t["segments"]) for t in out)}, "traces": out}


def main(raw_dir, out_dir, archive=None):
    I = find_inputs(raw_dir)
    G = {k: read_grid(I[k])[1] for k in ("top_depth", "base_depth", "top_twt", "base_twt")}
    sticks = read_sticks(I["faults"])
    tt = traces(sticks, G["top_twt"], G["top_depth"])
    tb = traces(sticks, G["base_twt"], G["base_depth"])
    doc = {"version": 1, "id": "fault_traces", "label": LABEL, "class": "Computed by Kerogenix (geometry); inputs interpreted by Equinor", **EQ,
           "frame": {"E0": E0, "N0": N0, "mapping": "points are [x = E - E0, y = -TVDSS, z = -(N - N0)] in metres"}, "block": BLOCK,
           "inputs": [{"role": k, "path": str(I[k].relative_to(raw_dir)), "sha256": sha256_file(I[k])} for k in ("faults", "top_twt", "top_depth", "base_twt", "base_depth")],
           **({"archive": archive} if archive else {}),
           "sticks": len(sticks), "stick_fault_names": len({n for n, _ in sticks}),
           "script": "field-lab-source/pipeline/build_faults.py",
           "horizons": {"top_hugin": horizon_block("Top Hugin", tt), "base_hugin": horizon_block("Base Hugin", tb)}}
    txt = json.dumps(doc, separators=(",", ":")) + "\n"
    out = Path(out_dir)
    for old in out.glob("faults.*.json"):
        old.unlink()
    name = f"faults.{hashlib.sha256(txt.encode()).hexdigest()[:16]}.json"
    (out / name).write_text(txt)
    print("wrote", name, len(txt), "bytes")
    for k, v in doc["horizons"].items():
        print(k, "field-wide", v["field_wide"], "in block", v["in_block"])


if __name__ == "__main__":
    a = sys.argv[1:]
    arch = None
    if "--archive" in a:
        i = a.index("--archive"); p = a[i + 1]; del a[i:i + 2]
        arch = {"file": Path(p).name, "sha256": sha256_file(p)}
    main(Path(a[0]), Path(a[1]), arch)
