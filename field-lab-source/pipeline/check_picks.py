"""G4.5b VB-7, VB-8, VB-9: Hugin Top/Base picks against their own depth grid (nearest node <= 12.5 m).
Not an independent check: the grids are tied to the picks. Usage: python3 -I pipeline/check_picks.py <raw_dir> <out.json>"""
import sys, re, json
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
import horizons as hz

def read_picks(path):
    hdr, rows = None, []
    for line in Path(path).read_text(errors="replace").splitlines():
        if line.strip().startswith("Well name"): hdr = line; continue
        if not hdr or not line.startswith("  NO "): continue
        cols = ["MD", "TVD", "TVDSS", "TWT", "Dip", "Azi", "Easting", "Northing", "Intrp"]
        pos = [hdr.index(c) for c in cols] + [len(hdr) + 10]
        g = lambda i: line[pos[i]:pos[i + 1]].strip() if pos[i] < len(line) else ""
        num = lambda s: float(s) if re.fullmatch(r"-?\d+(\.\d+)?", s) else None
        surf = line[27:68].strip()
        if surf in ("Hugin Fm. VOLVE Top", "Hugin Fm. VOLVE Base"):
            rows.append(dict(well=line[2:27].strip(), surface=surf, qlf=line[74:78].strip(), tvdss=num(g(2)), e=num(g(6)), n=num(g(7))))
    return rows

def run(raw):
    raw = Path(raw); inp = hz.find_inputs(raw)
    grids = {}
    for k in ("top_depth", "base_depth"):
        _, g = hz.read_grid(inp[k]); grids[k] = g
    out = []
    for p in read_picks(raw / "Geophysical_Interpretations/Wells/Well_picks_Volve_v1.dat"):
        if p["tvdss"] is None or p["e"] is None: continue
        g = grids["top_depth" if p["surface"].endswith("Top") else "base_depth"]
        d = np.hypot(g[:, 2] - p["e"], g[:, 3] - p["n"]); i = int(d.argmin())
        inblock = bool(hz.in_box(np.array([p["e"]]), np.array([p["n"]]), hz.BLOCK)[0])
        out.append(dict(p, grid=round(float(g[i, 4]), 2), diff=round(float(g[i, 4]) - abs(p["tvdss"]), 2),
                        node_dist=round(float(d[i]), 1), in_block=inblock))
    seen, uniq = set(), []
    for r in out:  # the picks file repeats some rows
        k = (r["well"], r["surface"], r["tvdss"])
        if k not in seen: seen.add(k); uniq.append(r)
    vb7 = [r for r in uniq if r["in_block"] and not r["qlf"] and r["node_dist"] <= 12.5]
    return {"picks": uniq,
            "VB7": {"rule": "unflagged in-block picks, nearest node <= 12.5 m, |diff| <= 7.5 m (not independent)",
                    "n": len(vb7), "max_abs_diff": max(abs(r["diff"]) for r in vb7), "pass": all(abs(r["diff"]) <= 7.5 for r in vb7)},
            "VB8": {"rule": "FP and NR picks listed", "rows": [r for r in uniq if r["qlf"] in ("FP", "NR")]},
            "VB9": {"rule": "outside-block picks excluded from validation", "rows": [r for r in uniq if not r["in_block"]]}}

if __name__ == "__main__":
    res = run(sys.argv[1]); Path(sys.argv[2]).write_text(json.dumps(res, indent=1))
    print(json.dumps(res["VB7"]), "| VB8", len(res["VB8"]["rows"]), "| VB9 outside", sorted({r["well"] for r in res["VB9"]["rows"]}))
