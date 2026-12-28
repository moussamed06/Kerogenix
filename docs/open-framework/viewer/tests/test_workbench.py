"""Checks the numbers of the tools against values made with other software: scipy (gas factor, tubing friction, cash flow)
and a separate TypeScript version of the same methods (logs, oil, wells, water flood).   python -m unittest discover tests"""
import json, math, pathlib, shutil, sys, tempfile, unittest
import numpy as np
HERE = pathlib.Path(__file__).parent; sys.path.insert(0, str(HERE.parent)); import app, workbench as w
R = json.loads((HERE / "reference.json").read_text())
class Tools(unittest.TestCase):
    def near(self, a, b, r=1e-9): self.assertTrue(a == b or (b is None and not math.isfinite(a)) or (b is not None and abs(a - b) <= r * max(1e-6, abs(b))), (a, b))
    def ask(self, **q): return json.loads(w.handle(json.dumps(q)))
    def test_gas_factor(self): [self.near(w.z_reduced(q["ppr"], q["tpr"]), q["z"]) for q in R["z"]]
    def test_tubing(self): [self.near(w.tubing(q["q"], 2500, 3000, 100, .75, .8, 20), q["p"], .002) for q in R["tubing"]]   # Haaland against exact Colebrook
    def test_cash_flow(self):
        for q in R["cash"]:
            v = q["vol"]; o = w.cash_flow(v["oil"], v["water"], v["inj"], [1.] * (len(v["oil"]) - 1) + [q["last"]], q["wells"], stop=False, **q["in"])
            for k in ("npv", "irr", "sum"): self.near(o[k], q["out"][k], 1e-7)
    def test_oil(self):
        pb, bo, mu = w.oil_properties(35, .75, 100, 90, [200, 300, 400])
        for a, b in zip([pb, *np.c_[bo, mu].ravel(), w.z_factor(.75, 400, 90)], R["oil"]): self.near(a, b, 1e-7)
    def test_net_pay(self):
        d = {k: np.array(v, float) for k, v in R["logs"].items()}
        for e in R["net_pay"]:
            t = w.net_pay(d["x"], d["g"], d["r"], d["n"], d["t"], 2003, 2058, saturation=e["sw"], porosity=e["phi"], shale=e["vsh"], perm=e["k"], n=e["n"])[1]
            for a, b in (("gross", "gross"), ("net", "netRes"), ("pay", "pay"), ("phi", "phi"), ("sw", "sw"), ("k", "k"), ("hydrocarbon", "hcpt"), ("missing", "missing")): self.near(t[a], e["pay"][b])
    def test_well_and_flood(self):
        rows = lambda **q: next(o["rows"] for o in self.ask(**q)["out"] if o["kind"] == "table")
        a = rows(tool="well_rate", args={}); [self.near(a[i][1], v, 1e-6) for i, v in zip((0, 1, 3), R["well"])]
        a = rows(tool="flood", args={}); self.near(a[0][1], R["flood"][0], 1e-4); self.near(a[2][1] / 100, R["flood"][1], 1e-4)
    def test_decline(self):
        t = np.linspace(0, 3000, 200); keep = w.model
        class Fake: field_units = False; curve = lambda s, *a: (t, w.arps(t, 1000., .002, .6))
        w.model = Fake(); w.OUT.clear(); w.decline(); w.model = keep; a = w.OUT[1]["rows"]; self.near(a[0][1], 1000, 1e-3); self.near(a[2][1], .6, 1e-2)
    def test_code(self):
        self.assertEqual(self.ask(code="x = 20\nx + 1")["out"][0]["text"], "21\n"); self.assertEqual(self.ask(code="x")["out"][0]["text"], "20\n")
        self.assertEqual(self.ask(code="a = 1\nb = 1 / 0")["out"][-1]["line"], 2); self.assertFalse(self.ask(code="a = (")["ok"])
        self.assertIn("Open a model first", self.ask(tool="in_place", args={})["out"][0]["text"])
class Runs(unittest.TestCase):
    def test_mirror_never_links_results(self):
        top = pathlib.Path(tempfile.mkdtemp()); d = top / "deck"; (d / "INC").mkdir(parents=True)
        for n in ("A.DATA", "A.EGRID", "A.UNRST", "A.X0001", "A.GRDECL", "B.INC"): (d / n).write_text(n)
        new = app.mirror(d / "A.DATA", "run").parent; self.assertEqual(sorted(p.name for p in new.iterdir()), ["A.DATA", "A.GRDECL", "B.INC", "INC"]); self.assertFalse((new / "A.DATA").is_symlink()); shutil.rmtree(top)
if __name__ == "__main__": unittest.main()
