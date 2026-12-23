#!/usr/bin/env python3
"""Reference values for the tests, made with lasio, numpy and scipy: tools that share no code with the workspace.
Usage: python make_petro.py  (writes las.json, stats.json and the LAS fixtures next to it)
Packages: lasio 0.34, numpy 2.5.5, scipy 1.18.1. Offline only."""
import json, pathlib
import lasio, numpy as np
from scipy import stats
here = pathlib.Path(__file__).parent; fx = here / "fixtures"; fx.mkdir(exist_ok=True)

V2 = """~Version Information
 VERS.   2.0 : CWLS log ASCII standard - version 2.0
 WRAP.   {wrap} : one line per depth step
~Well Information
#MNEM.UNIT  Data   Information
 STRT.{u}   {a} : start
 STOP.{u}   {b} : stop
 STEP.{u}   {s} : step
 NULL.   -999.25 : null
 WELL.   Teaching well No. 1 : well
 DATE.   12:30 1 Jan 2020 : a value with a colon
~Curve Information
 DEPT.{u}      : depth
 GR  .GAPI     : gamma ray
 RHOB.G/C3     : bulk density
 RHOB.K/M3     : bulk density again
 ILD .OHMM     : deep resistivity
~Other
 free text. with a dot : and a colon
~A  DEPT GR RHOB RHOB ILD
"""
rows = [[1000 + .5 * i, 40 + 30 * np.sin(i / 3), 2.3 + .1 * np.cos(i / 5), 2300 + 100 * np.cos(i / 5), 10 ** (1 + np.sin(i / 7))] for i in range(40)]
rows[3][1] = -999.25; rows[7][4] = -999.25
fmt = lambda r: " ".join(f"{v:.4f}" for v in r)
(fx / "v2_ft.las").write_text(V2.format(wrap="NO", u="FT", a=1000, b=1019.5, s=.5) + "\n".join(map(fmt, rows)) + "\n")
(fx / "v2_wrap.las").write_text(V2.format(wrap="YES", u="M", a=1000, b=1019.5, s=.5) + "\n".join(f"{r[0]:.4f}\n" + fmt(r[1:4]) + "\n" + fmt(r[4:]) for r in rows) + "\n")
(fx / "v2_up.las").write_text(V2.format(wrap="NO", u="M", a=1019.5, b=1000, s=-.5) + "\n".join(map(fmt, rows[::-1])) + "\n")
v12 = V2.replace("2.0 :", "1.2 :").replace("WELL.   Teaching well No. 1 : well", "WELL.   WELL : Teaching well No. 1").replace("DATE.   12:30 1 Jan 2020 : a value with a colon\n", "DATE.   LOG DATE : 1 Jan 2020\n")
(fx / "v12.las").write_text(v12.format(wrap="NO", u="M", a=1000, b=1019.5, s=.5) + "\n".join(map(fmt, rows)) + "\n")
out = {}
for f in sorted(fx.glob("*.las")):
    l = lasio.read(str(f)); scale = .3048 if f.name == "v2_ft.las" else 1
    x = l.data.copy(); x[:, 0] *= scale
    if x[0, 0] > x[-1, 0]: x = x[::-1]
    out[f.name] = {"well": l.well.WELL.value, "units": [c.unit for c in l.curves], "data": [[None if np.isnan(v) else float(v) for v in r] for r in x]}
(here / "las.json").write_text(json.dumps(out))

g = np.random.default_rng(1); a = g.lognormal(1, .8, 201); b = 2 * a + g.normal(0, 1, 201)
lr = stats.linregress(a, b)
(here / "stats.json").write_text(json.dumps({"a": a.tolist(), "b": b.tolist(), "mean": a.mean(), "sd": a.std(ddof=1), "p10": np.percentile(a, 10), "p50": np.percentile(a, 50), "p90": np.percentile(a, 90), "slope": lr.slope, "intercept": lr.intercept, "r": lr.rvalue}))
