#!/usr/bin/env python3
"""Reference values for gas and pressure tests: scipy and CoolProp, sharing no code with the workspace.
Usage: python make_res.py   (scipy 1.18.1, CoolProp 8.1.0)"""
import json, pathlib, math
import numpy as np
from scipy.optimize import brentq
from scipy.special import exp1
from CoolProp.CoolProp import PropsSI
A = [0.3265, -1.07, -0.5339, 0.01569, -0.05165, 0.5475, -0.7361, 0.1844, 0.1056, 0.6134, 0.721]
def z_dak(ppr, tpr):  # Dranchuk and Abou-Kassem 1975, solved for z directly
    def f(z):
        r = 0.27 * ppr / (z * tpr)
        return (1 + (A[0] + A[1]/tpr + A[2]/tpr**3 + A[3]/tpr**4 + A[4]/tpr**5) * r + (A[5] + A[6]/tpr + A[7]/tpr**2) * r**2
                - A[8] * (A[6]/tpr + A[7]/tpr**2) * r**5 + A[9] * (1 + A[10]*r**2) * r**2/tpr**3 * math.exp(-A[10]*r**2)) - z
    return brentq(f, 0.15, 3)
out = {"z": [{"ppr": p, "tpr": t, "z": z_dak(p, t)} for p in (0.5, 1, 2, 4, 8, 12) for t in (1.3, 1.5, 2, 2.8)],
       "methane": [{"p": p, "t": t, "z": PropsSI("Z", "P", p*1e5, "T", t+273.15, "Methane")} for p in (20, 100, 200, 350, 500) for t in (40, 80, 120, 160)],
       "e1": [{"x": x, "v": float(exp1(x))} for x in (0.01, 0.05, 0.1, 0.3, 1, 2, 3)]}
(pathlib.Path(__file__).parent / "res.json").write_text(json.dumps(out))
