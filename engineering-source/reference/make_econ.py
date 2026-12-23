#!/usr/bin/env python3
"""Independent cash-flow calculation for the tests of src/econ, written from the description on the method card.
numpy-financial has whole periods only, so everything is put on a quarter-year grid. The last year may be half a year. Usage: python make_econ.py"""
import json, pathlib
import numpy as np
import numpy_financial as nf
BBL = 1 / 0.158987294928
def case(price, per_oil, per_water, per_inj, fixed, well, plant, end, royalty, tax, disc, dep, oil, water, inj, wells, last=1.0):
    n = len(oil); oil, water, inj = (np.array(a, float) * BBL / 1e6 for a in (oil, water, inj))
    capex = np.zeros(n); capex[0] += plant
    for w in wells: capex[int(w)] += well
    d = np.zeros(n + dep)
    for y in range(n): d[y:y + dep] += capex[y] / dep
    d[n - 1] += d[n:].sum()  # the rest is written off when the field closes
    share = np.ones(n); share[-1] = last
    before = oil * price * (1 - royalty) - oil * per_oil - water * per_water - inj * per_inj - fixed * share
    loss, taxes = 0.0, []
    for y in range(n):
        profit = before[y] - d[y] - loss
        loss = max(0.0, -profit); taxes.append(max(0.0, profit) * tax)
    q = np.zeros(4 * n + 1)
    for y in range(n): q[4 * y] -= capex[y]; q[4 * y + (2 if share[y] == 1 else 1)] += before[y] - taxes[y]
    q[4 * (n - 1) + (4 if last == 1 else 2)] -= end
    return {"npv": nf.npv((1 + disc) ** 0.25 - 1, q), "irr": (1 + nf.irr(q)) ** 4 - 1, "sum": q.sum()}
base = dict(price=70, per_oil=6, per_water=1, per_inj=0.5, fixed=4, well=12, plant=40, end=10, royalty=0.1, tax=0.3, disc=0.1, dep=8)
vols = dict(oil=[1.2e5, 1.1e5, 9e4, 6e4, 4e4, 3e4, 2.5e4, 2e4, 1.6e4, 1.4e4], water=[0, 1e3, 2e4, 5e4, 7e4, 8e4, 9e4, 9.5e4, 1e5, 1e5], inj=[1.5e5] * 10)
out = []
for ch, wells, last in [(c + (1.0,)) if len(c) == 2 else c for c in [({}, [0, 0], 0.5), ({"dep": 20}, [0, 0]), ({}, [0, 0]), ({"price": 45}, [0, 0, 2]), ({"disc": 0.0, "tax": 0.6, "dep": 5}, [0, 1, 3, 3]), ({"royalty": 0.0, "tax": 0.0, "end": 0}, [0])]]:
    a = {**base, **ch}; out.append({"in": a, "vol": vols, "wells": wells, "last": last, "out": {k: None if np.isnan(v) else float(v) for k, v in case(**a, **vols, wells=wells, last=last).items()}})
(pathlib.Path(__file__).parent / "econ.json").write_text(json.dumps(out)); print(json.dumps([o["out"] for o in out]))
