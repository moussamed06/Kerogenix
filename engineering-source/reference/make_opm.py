#!/usr/bin/env python3
"""Runs OPM Flow on a small waterflood and keeps the results the tests compare with.
Usage: python make_opm.py <empty work folder>   (opm and opm-simulators 2026.10, GPL: used as a tool, never shipped)
The Python build of Flow is three-phase, so gas is declared but none is present (SGAS 0, dead oil).
Steps of 2 days, so that the time error of the implicit method is small; every 15th report is kept.
Writes opm.json (rates, pressures, final maps) and fixtures/OPM.SMSPEC, fixtures/OPM.UNSMRY."""
import json, math, pathlib, shutil, sys
import numpy as np, resfo
from opm.simulators import BlackOilSimulator
here = pathlib.Path(__file__).parent; work = pathlib.Path(sys.argv[1]); work.mkdir(parents=True, exist_ok=True)
NX = NY = 20; DX = 25.0; H = 10.0
perm = [200 * math.exp(0.9 * math.sin(0.55 * i) * math.cos(0.4 * j)) for j in range(NY) for i in range(NX)]
swc, sor, krw0, kro0, nw, no = .2, .25, .4, .9, 2., 2.
sw = np.linspace(swc, 1 - sor, 111)
swof = "\n".join(f"{s:.8f} {krw0*((s-swc)/(1-swc-sor))**nw:.10f} {kro0*max(0,(1-sor-s)/(1-swc-sor))**no:.10f} 0" for s in sw)
n = NX * NY
def deck(ctrl):
    return f"""RUNSPEC
TITLE
 Kerogenix check
DIMENS
 {NX} {NY} 1 /
OIL
WATER
GAS
METRIC
START
 1 'JAN' 2025 /
WELLDIMS
 2 1 1 2 /
TABDIMS
 1 1 200 20 /
UNIFOUT
GRID
INIT
DX
 {n}*{DX} /
DY
 {n}*{DX} /
DZ
 {n}*{H} /
TOPS
 {n}*2500 /
PORO
 {n}*0.22 /
PERMX
 {' '.join(f'{p:.6f}' for p in perm)} /
COPY
 PERMX PERMY /
 PERMX PERMZ /
/
PROPS
SWOF
{swof} /
PVTW
 250 1.02 4.5E-5 0.5 0 /
PVCDO
 250 1.25 1.2E-4 2.0 0 /
ROCK
 250 5E-5 /
SGOF
 0 0 {kro0} 0
 0.79 1 0 0 /
PVDG
 100 0.01 0.015
 400 0.0025 0.03 /
DENSITY
 850 1000 1 /
SOLUTION
PRESSURE
 {n}*250 /
SWAT
 {n}*{swc} /
SGAS
 {n}*0 /
SUMMARY
FOPR
FWPR
FWIR
FOPT
FWPT
FPR
WBHP
/
SCHEDULE
WELSPECS
 'INJ' 'G' 1 1 1* WATER /
 'PROD' 'G' {NX} {NY} 1* OIL /
/
COMPDAT
 'INJ' 1 1 1 1 OPEN 1* 1* 0.2 1* 0 /
 'PROD' {NX} {NY} 1 1 OPEN 1* 1* 0.2 1* 0 /
/
WCONINJE
 'INJ' WATER OPEN RATE 120 1* 400 /
/
WCONPROD
 'PROD' OPEN {ctrl} /
/
TSTEP
 899*2 /
RPTRST
 BASIC=2 /
TSTEP
 2 /
END
"""
out = {"nx": NX, "ny": NY, "dx": DX, "h": H, "perm": perm, "cases": {}}
for name, ctrl in (("bhp", "BHP 5* 200"), ("lrat", "LRAT 3* 110 1* 100")):
    d = work / name; d.mkdir(exist_ok=True); f = d / "OPM.DATA"; f.write_text(deck(ctrl))
    BlackOilSimulator(str(f)).run()
    spec = {k.strip(): v for k, v in resfo.read(str(d / "OPM.SMSPEC"))}
    kw = [k.decode().strip() for k in spec["KEYWORDS"]]; wn = [k.decode().strip() for k in spec.get("WGNAMES", spec.get("NAMES"))]
    P = np.array([v for k, v in resfo.read(str(d / "OPM.UNSMRY")) if k.strip() == "PARAMS"])
    lab = [f"{k}:{w}" if k[0] == "W" else k for k, w in zip(kw, wn)]
    rst = [(k.strip(), v) for k, v in resfo.read(str(d / "OPM.UNRST"))]
    last = lambda key: [v for k, v in rst if k == key][-1]
    out["cases"][name] = {"labels": lab, "params": [[float(f"{x:.7g}") for x in r] for r in P if round(r[0]) % 30 == 0], "swat": [round(float(x), 5) for x in last("SWAT")], "pressure": [round(float(x), 3) for x in last("PRESSURE")]}
    if name == "bhp":
        for e in ("SMSPEC", "UNSMRY"): shutil.copy(d / f"OPM.{e}", here / "fixtures" / f"OPM.{e}")
(here / "opm.json").write_text(json.dumps(out))
for c, v in out["cases"].items():
    print(c, v["labels"], v["params"][0], v["params"][-1], len(v["params"]))
