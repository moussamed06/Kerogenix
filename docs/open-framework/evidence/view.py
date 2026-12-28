"""Turns a folder of OPM Flow cases (written by ensemble.py) into one interactive web page that works offline.
Usage: python view.py <work folder> <page.html>   (pip install numpy resfo)"""
import base64, gzip, json, pathlib, sys
import numpy as np, resfo
work, page = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); here = pathlib.Path(__file__).parent
STEP, EVERY = 30, 3  # days between reports; keep one map in three, so a map every 90 days
runs = json.loads((work / "r.json").read_text()); S, sw, pr, perm = [], [], [], []
for r in runs:
    d = work / f"c{r['id']:03d}"; read = lambda e: [(k.strip(), v) for k, v in resfo.read(str(d / f"OPM.{e}"))]
    kw = [k.decode().strip() for k in dict(read("SMSPEC"))["KEYWORDS"]]
    P = np.array([v for k, v in read("UNSMRY") if k == "PARAMS"], float); P = P[P[:, 0] % STEP == 0]
    c = {k: P[:, kw.index(k)] for k in ("FOPT", "FOPR", "FWPR", "FPR")}; days = P[:, 0]
    S.append([c["FOPT"] / 1e3, c["FOPR"], 100 * c["FWPR"] / (c["FWPR"] + c["FOPR"]), c["FPR"]])
    rst = read("UNRST"); sw.append([v for k, v in rst if k == "SWAT"][::EVERY]); pr.append([v for k, v in rst if k == "PRESSURE"][::EVERY])
    init = dict(read("INIT")); perm.append(init["PERMX"]); nx, ny, nz = (int(q) for q in init["INTEHEAD"][8:11])
S, sw, pr, perm = (np.array(q, float) for q in (S, sw, pr, perm))
if nz != 1: sys.exit(f"This viewer draws one layer; the model has {nz}.")
if not np.array_equal(days, STEP * np.arange(1, len(days) + 1)): sys.exit("Report days are not evenly spaced.")
def pack(a, dtype): return base64.b64encode(gzip.compress(a.astype(dtype).tobytes(), 9, mtime=0)).decode()
def scaled(a): lo, hi = float(a.min()), float(a.max()); return {"lo": lo, "hi": hi, "z": pack(np.round((a - lo) / (hi - lo) * 65535), "<u2")}
data = {"nx": nx, "ny": ny, "days": days.tolist(), "mapDays": (np.arange(sw.shape[1]) * STEP * EVERY).tolist(),
        "runs": [{k: r[k] for k in ("id", "mult", "por")} for r in runs], "series": np.round(S, 3).tolist(),
        "sw": scaled(sw), "pr": scaled(pr), "perm": scaled(np.log10(perm))}
page.write_text((here / "view.html").read_text().replace("/*DATA*/", json.dumps(data, separators=(",", ":"))))
print(page, round(page.stat().st_size / 1e6, 2), "MB", S.shape, sw.shape)
