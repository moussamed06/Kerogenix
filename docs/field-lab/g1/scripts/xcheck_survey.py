"""Cross-check EDM survey vs well picks under two datum hypotheses and two north conventions."""
import sys, math
import pandas as pd, numpy as np
s = pd.read_csv(sys.argv[1]); head_e, head_n = float(sys.argv[2]), float(sys.argv[3])
picks = [tuple(map(float, p.split(":"))) for p in sys.argv[4:]]  # md_rkb:tvd_rkb (pick):tvdss:E:N; survey CSV column tvd_msl_m is MSL-referenced
RKB = 54.9
for md, tvd, tvdss, E, N in picks:
    for label, shift in (("EDM md=RKB", 0.0), ("EDM md=MSL", RKB)):
        m = md - shift
        t = np.interp(m, s.md_m, s.tvd_msl_m); de = np.interp(m, s.md_m, s.offset_east_m); dn = np.interp(m, s.md_m, s.offset_north_m)
        for nl, c in (("as-is", 0.0), ("rot conv", -0.948)):
            r = math.radians(c); e2 = de*math.cos(r) - dn*math.sin(r); n2 = de*math.sin(r) + dn*math.cos(r)
            print(f"MD{md:8.2f} {label:11s} {nl:8s} TVD_edm={t:8.2f} vs pick TVD={tvd:8.2f} TVDSS={-tvdss:8.2f} | dE={head_e+e2-E:+6.2f} dN={head_n+n2-N:+6.2f}")
