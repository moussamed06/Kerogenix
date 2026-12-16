import sys, json, re, numpy as np
S = np.array([[float(x) for x in l.split(",")] for l in open(sys.argv[1], errors="replace") if re.match(r"^\d+(\.\d+)?,", l) and l.count(",") == 4])
W = {r["well"]: r for r in json.load(open(sys.argv[2]))}
picks_txt = open(sys.argv[3], errors="replace").read()
faults = [l for l in open(sys.argv[4], errors="replace") if re.match(r"^\s+\d", l)]
F = np.array([[float(l[2:12]), float(l[13:24]), float(l[25:36])] for l in faults if l[2:12].strip()])
for w in ("F-1 C", "F-14", "F-12"):
    for line in picks_txt.splitlines():
        if line.startswith(f"  NO 15/9-{w} ") and "Hugin Fm. VOLVE Top" in line: print(line.rstrip())
    p = re.search(rf"  NO 15/9-{w}\s+Hugin Fm. VOLVE Top.*?(\d{{6}}\.\d)\s+(\d{{7}}\.\d)", picks_txt)
    e, n = float(p.group(1)), float(p.group(2))
    d = np.hypot(S[:, 2] - e, S[:, 3] - n)
    for rad in (25, 50, 100, 200):
        z = S[d < rad, 4]; print(f"  {w} r<{rad}m: n={len(z)} min={z.min():.1f} max={z.max():.1f}" if len(z) else f"  {w} r<{rad}: none")
    fd = np.hypot(F[:, 0] - e, F[:, 1] - n); print(f"  nearest fault-stick point {fd.min():.0f} m; within 150 m: {(fd < 150).sum()} pts")
    print("  pick tvdss", W[w]["picks"]["hugin_top"])
