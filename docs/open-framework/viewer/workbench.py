"""The Python side of the viewer. The same file runs inside the browser (Pyodide) and on a computer (app.py).
It reads the open model, holds the framework's tools, and runs the code typed in the editor. Needs only numpy;
two tools need lasio or scipy, which are loaded when they are first used."""
import ast, base64, contextlib, inspect, io, json, math, os, sys, traceback
from datetime import datetime, timedelta
import numpy as np

OUT = []      # what the current run wants to show: text, tables, charts, pictures, cell values
TOOLS = {}    # name -> title, group, help, fields, packages
BBL = 1 / 0.158987294928; FT = 0.3048; YEAR = 365.25

# ---- the open model --------------------------------------------------------------------------------------------------
_T = {"INTE": (">i4", 1000), "REAL": (">f4", 1000), "DOUB": (">f8", 1000), "LOGI": (">i4", 1000), "CHAR": ("S8", 105), "MESS": ("S1", 1)}
class _File:
    """Finds every keyword of an unformatted Eclipse file; loads one only when it is asked for."""
    def __init__(self, path):
        self.path, self.items, size = path, [], os.path.getsize(path)
        with open(path, "rb") as f:
            at = 0
            while at + 24 <= size:
                f.seek(at); h = f.read(24)
                if h[:4] != b"\0\0\0\x10" or h[20:] != b"\0\0\0\x10": raise ValueError("This is not an unformatted Eclipse file, or it is damaged.")
                t, n = h[16:20].decode(), int.from_bytes(h[12:16], "big"); d, per = _T.get(t) or (f"S{int(t[1:])}", 105); s = np.dtype(d).itemsize
                end = at + 24 + (n * s + 8 * -(-n // per) if t != "MESS" and n else 0)
                if end > size: break
                self.items.append((h[4:12].decode().strip(), n, d, per, at + 24)); at = end
    def load(self, item):
        _, n, d, per, at = item; d = np.dtype(d); k = -(-n // per)
        if not n: return np.array([], d)
        raw = np.fromfile(self.path, "u1", n * d.itemsize + 8 * k, offset=at); keep = np.ones(len(raw), bool); edge = np.arange(k) * (per * d.itemsize + 8)
        last = np.minimum(edge + per * d.itemsize + 4, len(raw) - 4)
        for b in range(4): keep[edge + b] = False; keep[last + b] = False
        v = np.frombuffer(raw[keep].tobytes(), d); return v if d.kind == "S" else v.astype(d.newbyteorder("="))
    def find(self, name): return next((q for q in self.items if q[0] == name), None)
    def get(self, name): q = self.find(name); return None if q is None else self.load(q)

class Model:
    """The model on the screen. Arrays hold one value per active cell, in the order of the files."""
    def __init__(self, files, name="model"):
        self.name, self.files, self.date, self.visible, self._keep = name, files, -1, None, {}
        g = _File(files["EGRID"]); self.shape = tuple(int(v) for v in g.get("GRIDHEAD")[1:4]); n = math.prod(self.shape); act = g.get("ACTNUM"); act = np.ones(n, "i4") if act is None else act[:n]
        self._grid, self._init, self._rst = g, _File(files["INIT"]) if "INIT" in files else None, _File(files["UNRST"]) if "UNRST" in files else None
        if self._init and self._init.find("PORV") and self._init.find("PORO") and self._init.find("PORO")[1] not in (n, int((act > 0).sum())): act = act * (self._init.get("PORV") > 0)
        self.cells = np.flatnonzero(act); self.n = len(self.cells); self.steps = []
        for q in self._rst.items if self._rst else []:
            if q[0] == "SEQNUM": self.steps.append({})
            if self.steps: self.steps[-1].setdefault(q[0], q)
        head = self._init.get("INTEHEAD") if self._init else self._rst.load(self.steps[0]["INTEHEAD"]) if self.steps else None
        self.field_units = head is not None and int(head[2]) == 2; self.dates = []
        for s in self.steps: h = self._rst.load(s["INTEHEAD"]); self.dates.append(datetime(int(h[66]), int(h[65]), int(h[64])))
        self._sm = None
    @property
    def names(self):
        """Every property that get() can return."""
        ok = lambda q: q[1] in (self.n, math.prod(self.shape)) and q[2][1] in "fi"
        a = [q[0] for q in (self._init.items if self._init else []) if ok(q)] + [k for k, q in (self.steps[-1] if self.steps else {}).items() if ok(q)]
        return sorted(set(a + (["SOIL"] if "SWAT" in a else [])))
    def get(self, name, date=None):
        """Values of one property, one per active cell. date: position in model.dates; left out, the date on the screen."""
        name = name.upper(); q = self._init.find(name) if self._init else None; f = self._init
        if q is None:
            if not self.steps: raise KeyError(f"The model holds no {name}.")
            s = self.steps[self.date if date is None else date]; q, f = s.get(name), self._rst
            if q is None and name == "SOIL" and "SWAT" in s: return 1 - self.get("SWAT", date) - (self.get("SGAS", date) if "SGAS" in s else 0)
            if q is None: raise KeyError(f"The model holds no {name}. It has: {', '.join(self.names)}")
        v = f.load(q); return v if len(v) == self.n else v[self.cells]
    @property
    def ijk(self):
        """Three arrays I, J, K, counted from 1."""
        nx, ny, _ = self.shape; c = self.cells; return c % nx + 1, c // nx % ny + 1, c // (nx * ny) + 1
    @property
    def corners(self):
        """Depth of the eight corners of each cell: shape (cells, 8), the top four first."""
        nx, ny, _ = self.shape; i, j, k = (v - 1 for v in self.ijk); z = self._grid.get("ZCORN")
        return np.stack([z[(2 * k + (c >> 2)) * 4 * nx * ny + (2 * j + (c >> 1 & 1)) * 2 * nx + 2 * i + (c & 1)] for c in range(8)], 1).astype(float)
    @property
    def centre(self):
        """Three arrays x, y, depth of the middle of each cell, in the units of the grid."""
        if "centre" not in self._keep:
            nx = self.shape[0]; i, j, _ = (v - 1 for v in self.ijk); z = self.corners; p = self._grid.get("COORD").astype(float).reshape(-1, 6); x = y = 0
            for c in range(8):
                a = p[(j + (c >> 1 & 1)) * (nx + 1) + i + (c & 1)]; d = a[:, 5] - a[:, 2]; t = np.where(d != 0, (z[:, c] - a[:, 2]) / np.where(d != 0, d, 1), 0)
                x, y = x + (a[:, 0] + t * (a[:, 3] - a[:, 0])) / 8, y + (a[:, 1] + t * (a[:, 4] - a[:, 1])) / 8
            m = self._grid.get("MAPAXES")
            if m is not None:
                m = m.astype(float); u, w = m[4:6] - m[2:4], m[0:2] - m[2:4]; lu, lw = np.hypot(*u), np.hypot(*w)
                if lu and lw: x, y = m[2] + x * u[0] / lu + y * w[0] / lw, m[3] + x * u[1] / lu + y * w[1] / lw
            self._keep["centre"] = (x, y, z.mean(1))
        return self._keep["centre"]
    def _summary(self):
        if self._sm is None:
            if "SMSPEC" not in self.files or "UNSMRY" not in self.files: raise ValueError("This needs the .SMSPEC and .UNSMRY files. Open them together with the model.")
            s = _File(self.files["SMSPEC"]); t = lambda k: [v.decode().strip() for v in s.get(k)]; f = _File(self.files["UNSMRY"])
            self._sm = t("KEYWORDS"), t("WGNAMES" if s.find("WGNAMES") else "NAMES"), t("UNITS"), np.array([f.load(q) for q in f.items if q[0] == "PARAMS"], float)
        return self._sm
    @property
    def wells(self): k, w, _, _ = self._summary(); return sorted({b for a, b in zip(k, w) if a[:1] == "W" and b and b[0] != ":"})
    def curve(self, key, well=None, default=None):
        """A field or well curve: days since the start, values. Example: model.curve("WOPR", "B-1H")."""
        k, w, u, v = self._summary()
        for i, a in enumerate(k):
            if a == key and (well is None or w[i] == well): return v[:, k.index("TIME")] / (24 if u[k.index("TIME")] == "HOURS" else 1), v[:, i]
        if default is not None: return v[:, k.index("TIME")], np.full(len(v), float(default))
        raise KeyError(f"There is no curve {key}{' for well ' + well if well else ''}. Available: {', '.join(sorted({a for a, b in zip(k, w) if well is None or b == well}))}")
model = None
def _need():
    if model is None: raise ValueError("Open a model first.")
    return model

# ---- showing results -------------------------------------------------------------------------------------------------
def _num(v): v = float(v); return v if math.isfinite(v) else None
def show(values, name="Result", unit=""):
    """Colours the 3D model by your own values: one number per active cell."""
    v = np.asarray(values, "<f4").ravel()
    if len(v) != _need().n: raise ValueError(f"show() needs one value for each of the {model.n:,} active cells, but got {len(v):,}.")
    OUT.append({"kind": "cells", "name": str(name), "unit": str(unit), "data": base64.b64encode(v.tobytes()).decode()})
def plot(x, ys, xlabel="", ylabel="", points=(), logy=False, down=False):
    """Line chart. ys: one array, or a dictionary of name -> array. Names in points are drawn as dots."""
    ys = ys if isinstance(ys, dict) else {ylabel or "value": ys}; x = np.asarray(x, float)
    OUT.append({"kind": "plot", "x": [_num(v) for v in x], "ys": [{"name": str(k), "y": [_num(q) for q in np.broadcast_to(np.asarray(v, float), x.shape)], "dots": k in points} for k, v in ys.items()], "xlabel": xlabel, "ylabel": ylabel, "logy": bool(logy)})
def table(rows, columns):
    """Table. rows: a list of lists."""
    OUT.append({"kind": "table", "columns": list(columns), "rows": [[_num(v) if isinstance(v, (float, np.floating)) else int(v) if isinstance(v, np.integer) else v for v in r] for r in rows]})
def note(text): OUT.append({"kind": "note", "text": str(text)})

# ---- tools: each is a plain function, so the editor can call it too ----------------------------------------------------
def tool(title, group, needs=(), **fields):
    """fields: name = (label, choices or None for a number, 'file' for a file or 'text')."""
    def add(f):
        sig = inspect.signature(f).parameters
        TOOLS[f.__name__] = {"title": title, "group": group, "help": inspect.getdoc(f), "needs": list(needs), "fields": [{"name": k, "label": q[0], "kind": q[1] if isinstance(q[1], str) else "choice" if q[1] else "number", "choices": q[1] if isinstance(q[1], (list, tuple)) else None, "value": sig[k].default} for k, q in fields.items()]}
        return f
    return add
def lin(x, y):
    m = np.isfinite(x) & np.isfinite(y); return np.polyfit(np.asarray(x)[m], np.asarray(y)[m], 1)

# Logs. The same equations and rules as the Kerogenix engineering workspace (engineering-source/src/petro).
def vshale(gr, clean, shale, how="linear"):
    i = np.clip((gr - clean) / (shale - clean), 0, 1)
    return {"linear": lambda: i, "larionov_tertiary": lambda: np.clip(0.083 * (2 ** (3.7 * i) - 1), 0, 1), "larionov_older": lambda: np.clip(0.33 * (2 ** (2 * i) - 1), 0, 1), "clavier": lambda: np.clip(1.7 - np.sqrt(3.38 - (i + 0.7) ** 2), 0, 1), "steiber": lambda: i / (3 - 2 * i)}[how]()
def water_saturation(rt, phi, rw=0.05, a=1, m=2, n=2, vsh=0, rsh=3, how="archie"):
    with np.errstate(all="ignore"):
        ok = (rt > 0) & (phi > 0); C = np.where(ok, phi, np.nan) ** m / (a * rw); rt = np.where(ok, rt, np.nan)
        if how == "archie": return (1 / (C * rt)) ** (1 / n)
        if how == "indonesia": return (1 / np.sqrt(rt) / (vsh ** (1 - vsh / 2) / math.sqrt(rsh) + np.sqrt(C))) ** (2 / n)
        s, g = vsh / rsh, 1 / rt
        if n == 2: return (-s + np.sqrt(s * s + 4 * C * g)) / (2 * C)
        lo, hi = np.zeros_like(C), np.full_like(C, 1e6)
        for _ in range(90): q = (lo + hi) / 2; up = C * q ** n + s * q < g; lo, hi = np.where(up, q, lo), np.where(up, hi, q)
        return np.where(np.isfinite(C * g), (lo + hi) / 2, np.nan)
def permeability(phi, sw, vsh=0, how="timur"):
    with np.errstate(all="ignore"):
        if how == "volve": return 10 ** (-0.7 + 17.3 * phi - 5 * vsh)
        s = np.where(sw > 0, sw, np.nan); return {"timur": lambda: 0.136 * (100 * phi) ** 4.4 / (100 * s) ** 2, "tixier": lambda: (250 * phi ** 3 / s) ** 2, "coates": lambda: (100 * phi ** 2 * (1 - s) / s) ** 2}[how]()
def thickness(x, top, base):
    """Thickness each sample stands for: half the way to each neighbour, never across a gap of more than 3 steps."""
    s = float(np.median(np.diff(x))); d = np.diff(x); mid = (x[1:] + x[:-1]) / 2; near = d <= 3 * s
    a = np.r_[x[0] - s / 2, np.where(near, mid, x[1:] - s / 2)]; b = np.r_[np.where(near, mid, x[:-1] + s / 2), x[-1] + s / 2]; return np.maximum(0, np.minimum(b, base) - np.maximum(a, top))
def net_pay(depth, gr, rhob, nphi, rt, top, base, gr_clean=20, gr_shale=120, shale="linear", porosity="dn_mean", rho_matrix=2.65, rho_fluid=1.0, saturation="archie", rw=0.05, a=1, m=2, n=2, rsh=3, perm="timur", cut_vsh=0.5, cut_phi=0.1, cut_sw=0.5):
    """Shale, porosity, water saturation, permeability and net pay from arrays. Returns curves and totals."""
    if not base > top: raise ValueError("The base must be deeper than the top.")
    if not gr_shale > gr_clean: raise ValueError("The shale line must read higher than the clean line.")
    if not (rho_matrix > rho_fluid > 0 and rw > 0 and a > 0 and rsh > 0): raise ValueError("Densities, resistivities and a must be above 0, with the matrix denser than the fluid.")
    if not np.all(np.diff(depth) > 0): raise ValueError("The depths must increase from row to row.")
    ok = lambda v, lo, hi: np.where((v >= lo) & (v <= hi), v, np.nan)
    with np.errstate(all="ignore"):
        h = thickness(depth, top, base); inside = h > 0; v = vshale(ok(gr, 0, 3000), gr_clean, gr_shale, shale); d = (rho_matrix - ok(rhob, 1, 3.3)) / (rho_matrix - rho_fluid); e = ok(nphi, -0.15, 1); r = ok(rt, 1e-3, 1e6)
        p = {"density": lambda: d, "neutron": lambda: e, "dn_mean": lambda: (d + e) / 2, "dn_rms": lambda: np.sqrt((np.maximum(0, d) ** 2 + np.maximum(0, e) ** 2) / 2), "volve": lambda: d + 0.4 * (e - d) + 0.01}[porosity]()
        p = ok(np.where(p < 0, 0, p), 0, 0.6); s = np.where((p == 0) & (r > 0), 1, water_saturation(r, p, rw, a, m, n, v, rsh, saturation)); s = np.clip(s, 0, 1); k = permeability(p, s, v, perm)
        v, p, s, k = (np.where(inside, q, np.nan) for q in (v, p, s, k)); net = (v <= cut_vsh) & (p >= cut_phi); pay = net & (s <= cut_sw)
    H = h[pay].sum(); P = (h * p)[pay].sum(); q = lambda x, y: float(x / y) if y > 0 else math.nan
    return {"VSH": v, "PHI": p, "SW": s, "K": k, "pay": pay}, {"gross": float(h.sum()), "net": float(h[net].sum()), "pay": float(H), "phi": q(P, H), "sw": q((h * p * s)[pay].sum(), P), "k": q((h * k)[pay].sum(), H), "vsh": q((h * v)[pay].sum(), H), "missing": float(h[inside & ~(np.isfinite(v) & np.isfinite(p) & np.isfinite(s))].sum()), "hydrocarbon": float(P - (h * p * s)[pay].sum())}
def read_las(path):
    """A LAS file as a dictionary of curves in metres, with DEPTH increasing."""
    import lasio
    l = lasio.read(path); c = {k: np.asarray(l[k], float) for k in l.keys()}; first = next(iter(c)); x = c.pop(first); u = (l.curves[0].unit or "").strip().upper()
    if u in ("F", "FT", "FEET"): x = x * FT
    elif u not in ("M", "METER", "METERS", "METRE", "METRES"): raise ValueError(f"The depth unit '{u}' is not known. Metres or feet are needed.")
    o = np.argsort(x, kind="stable"); return {"DEPTH": x[o], **{k: v[o] for k, v in c.items()}}, {q.mnemonic: q.unit for q in l.curves}
_PICK = {"gr": ("GR", "GRC", "SGR", "CGR", "GRD"), "rhob": ("RHOB", "RHOZ", "DEN", "ZDEN", "RHOB_COMP"), "nphi": ("NPHI", "TNPH", "NEU", "NPOR", "CNC"), "rt": ("RT", "ILD", "LLD", "AT90", "RDEP", "RDEEP", "RES", "HRLT")}
@tool("Net pay from logs", "Wells and logs", ["lasio"], file=("LAS file", "file"), gr=("Gamma-ray curve", "text"), rhob=("Density curve", "text"), nphi=("Neutron curve", "text"), rt=("Deep resistivity curve", "text"), top=("Top, m (0: start of log)", None), base=("Base, m (0: end of log)", None), gr_clean=("Gamma ray in clean sand", None), gr_shale=("Gamma ray in shale", None), porosity=("Porosity from", ["dn_mean", "density", "neutron", "dn_rms", "volve"]), rho_matrix=("Matrix density, g/cm³", None), saturation=("Water saturation", ["archie", "simandoux", "indonesia"]), rw=("Water resistivity, ohm.m", None), cut_vsh=("Most shale", None), cut_phi=("Least porosity", None), cut_sw=("Most water", None))
def logs(file="", gr="", rhob="", nphi="", rt="", top=0, base=0, gr_clean=20, gr_shale=120, porosity="dn_mean", rho_matrix=2.65, saturation="archie", rw=0.05, cut_vsh=0.5, cut_phi=0.1, cut_sw=0.5):
    """Shale, porosity, water saturation and net pay of one well. Leave a curve name empty to find it by its usual name."""
    if not file: raise ValueError("Choose a LAS file first.")
    c, unit = read_las(file); x = c["DEPTH"]; use = {}
    for k, want in (("gr", gr), ("rhob", rhob), ("nphi", nphi), ("rt", rt)):
        name = want or next((q for q in _PICK[k] if q in c), "")
        if want and want not in c: raise ValueError(f"The file has no curve {want}. It has: {', '.join(c)}")
        use[k] = (name, c[name] if name else np.full(len(x), np.nan))
    if not use["gr"][0]: raise ValueError(f"No gamma-ray curve was found. The file has: {', '.join(c)}")
    name, v = use["rhob"]
    if name and np.nanmedian(v) > 100: use["rhob"] = name, v / 1000; note(f"{name} was in kg/m³ and is used in g/cm³.")
    name, v = use["nphi"]
    if name and np.nanmedian(v) > 1: use["nphi"] = name, v / 100; note(f"{name} was in percent and is used as a fraction.")
    if not use["nphi"][0] and porosity != "density": porosity = "density"; note("There is no neutron curve, so porosity comes from density alone.")
    q, t = net_pay(x, *(use[k][1] for k in ("gr", "rhob", "nphi", "rt")), top or x[0], base or x[-1], gr_clean, gr_shale, "linear", porosity, rho_matrix, 1.0, saturation, rw, cut_vsh=cut_vsh, cut_phi=cut_phi, cut_sw=cut_sw)
    T = lambda n, lo, hi, *cs, log=False: {"name": n, "lo": lo, "hi": hi, "log": log, "curves": [{"name": a, "v": [_num(z) for z in b[pick]]} for a, b in cs]}
    pick = np.unique(np.linspace(0, len(x) - 1, min(len(x), 1500)).astype(int)); r = use["rt"]
    OUT.append({"kind": "tracks", "depth": x[pick].tolist(), "pay": q["pay"][pick].astype(int).tolist(), "tracks": [T("Gamma ray", 0, 150, (use["gr"][0], use["gr"][1])), T("Resistivity", 0.2, 2000, (r[0] or "none", r[1]), log=True), T("Porosity", 0, 0.4, ("PHI", q["PHI"])), T("Water", 0, 1, ("SW", q["SW"]))]})
    table([["Interval", round(t["gross"], 2), "m"], ["Net sand", round(t["net"], 2), "m"], ["Net pay", round(t["pay"], 2), "m"], ["Porosity in pay", t["phi"], ""], ["Water saturation in pay", t["sw"], ""], ["Permeability in pay", t["k"], "mD, estimate"], ["No answer for", round(t["missing"], 2), "m"]], ["Result", "Value", "Unit"])
    note(f"Curves used: {', '.join(v[0] or 'none' for v in use.values())}. Permeability from logs can be wrong by ten times.")

@tool("Oil and gas in place", "Reservoir", by=("Split by", ["FIPNUM", "EQLNUM", "SATNUM", "K"]), bo=("Oil volume factor Bo", None), only=("Cells", ["visible", "all"]))
def in_place(by="FIPNUM", bo=1.3, only="visible"):
    """Adds up pore volume and oil on the date on the screen. Slices and filters apply when Cells is 'visible'."""
    m = _need(); use = m.visible if only == "visible" and m.visible is not None else np.ones(m.n, bool)
    if not bo > 0: raise ValueError("Bo must be above 0.")
    pv, so = m.get("PORV").astype(float), m.get("SOIL"); sg = m.get("SGAS") if "SGAS" in m.names else np.zeros(m.n)
    if by != "K" and by not in m.names: raise ValueError(f"The model holds no {by}.")
    r = m.ijk[2] if by == "K" else m.get(by).astype(int); rows = []
    for q in [*np.unique(r[use]), None]:
        w = use if q is None else use & (r == q); rows.append(["All" if q is None else int(q), int(w.sum()), pv[w].sum() / 1e6, (pv * so)[w].sum() / 1e6, (pv * sg)[w].sum() / 1e6, (pv * so)[w].sum() / bo / 1e6])
    u, s = ("rb", "stb") if m.field_units else ("rm³", "Sm³"); table(rows, [by, "Cells", f"Pores, M {u}", f"Oil, M {u}", f"Free gas, M {u}", f"Oil at surface, M {s}"])
    note("M means million. One Bo is used for all cells."); return None

@tool("Match with history", "Reservoir", what=("Compare", ["Oil", "Water", "Gas"]))
def match(what="Oil"):
    """Compares simulated and recorded totals of each well on the last date, the worst first."""
    m = _need(); c = what[0]; rows = []
    for w in m.wells:
        try: a, h = m.curve(f"W{c}PT", w)[1][-1], m.curve(f"W{c}PTH", w)[1][-1]
        except KeyError: continue
        if a or h: rows.append([w, a / 1e6, h / 1e6, (a - h) / 1e6, 100 * (a / h - 1) if h else math.nan])
    if not rows: raise ValueError(f"The files hold no recorded {what.lower()} totals for the wells (W{c}PTH).")
    rows.sort(key=lambda r: -abs(r[3])); T = np.array([[r[1], r[2]] for r in rows]).sum(0); u = "Mscf" if m.field_units and c == "G" else "stb" if m.field_units else "Sm³"
    table([["All wells", T[0], T[1], T[0] - T[1], 100 * (T[0] / T[1] - 1) if T[1] else math.nan], *rows], ["Well", f"Simulated, M {u}", f"History, M {u}", "Difference", "Difference, %"])

def arps(t, qi, di, b): return qi * np.exp(-di * t) if b < 1e-6 else qi / (1 + b * di * t) ** (1 / b)
@tool("Decline and forecast", "Reservoir", ["scipy"], well=("Well name (empty: whole field)", "text"), start=("Fit from day", None), end=("Fit to day (0: last)", None), years=("Forecast, years", None), limit=("Stop at rate, per day", None))
def decline(well="", start=0, end=0, years=10, limit=0):
    """Fits Arps' decline to the oil rate and carries it forward."""
    from scipy.optimize import curve_fit
    m = _need(); t, q = m.curve("WOPR", well) if well else m.curve("FOPR"); end = end or t[-1]; w = (t >= start) & (t <= end) & (q > 0)
    if w.sum() < 6: raise ValueError("Fewer than six rates above zero lie between these days.")
    x, y = t[w] - t[w][0], q[w]; p, _ = curve_fit(lambda x, a, d, b: np.log(np.maximum(arps(x, a, d, b), 1e-30)), x, np.log(y), [y[0], 1 / (x[-1] + 1), 0.5], bounds=([y.max() * 1e-3, 1e-9, 0], [y.max() * 100, 1, 1]), max_nfev=5000)
    f = np.linspace(t[w][0], end + years * YEAR, 400); g = arps(f - t[w][0], *p); g = np.where(g >= limit, g, np.nan); late = f >= end; r = np.where(np.isfinite(g), g, 0)[late]; add = float(np.sum((r[1:] + r[:-1]) / 2 * np.diff(f[late])))
    X = np.r_[t, f]; o = np.argsort(X, kind="stable"); line = arps(np.maximum(X[o] - t[w][0], 0), *p); line = np.where((X[o] >= t[w][0]) & (line >= limit), line, np.nan); u = "stb" if m.field_units else "Sm³"; plot(X[o], {"Rate": np.r_[q, np.full(400, np.nan)][o], "Fit and forecast": line}, "Days", f"Oil, {u}/day", points=("Rate",))
    table([["Starting rate", p[0], f"{u}/day"], ["Decline at the start", 100 * (1 - math.exp(-p[1] * YEAR)) if p[1] * YEAR < 700 else 100.0, "% a year"], ["Exponent b", p[2], ""], [f"Oil in the next {years:g} years", add / 1e6, f"M {u}"]], ["Result", "Value", "Unit"])
    note("A decline curve holds only while the wells run as they did in the fitted period."); return None

def npv(flows, r): return sum(v * (1 + r) ** -t for t, v in flows)
def irr(flows):
    """The rate nearest to zero at which the present value falls through zero."""
    best, r0, a = math.nan, -0.9, npv(flows, -0.9)
    for i in range(1, 601):
        r1 = 0.1 * 110 ** (i / 600) - 1; b = npv(flows, r1)
        if a > 0 >= b:
            lo, hi = r0, r1
            for _ in range(60):
                q = (lo + hi) / 2; lo, hi = (q, hi) if npv(flows, q) > 0 else (lo, q)
            if not abs(lo) > abs(best): best = lo
        r0, a = r1, b
    return best
def cash_flow(oil, water, inj, frac, wells=(), price=70, per_oil=6, per_water=1, per_inj=0.5, fixed=4, well=12, plant=40, end=10, royalty=0.1, tax=0.3, disc=0.1, dep=8, stop=True):
    """Discounted cash flow in million US dollars. Yearly volumes in m³; wells: the year in which each one starts."""
    oil, water, inj, frac = (np.asarray(v, float) for v in (oil, water, inj, frac)); N, B, dep = len(oil), BBL / 1e6, round(dep)
    capex = np.array([well * sum(int(w) == y for w in wells) + (plant if y == 0 else 0) for y in range(N)], float); rev = oil * B * price; opex = oil * B * per_oil + water * B * per_water + inj * B * per_inj + fixed * frac; left = rev * (1 - royalty) - opex; last = N - 1
    while stop and last > 0 and left[last] <= 0 and not (capex[last:] > 0).any(): last -= 1
    flows, rows, carry, cum = [], [], 0.0, 0.0
    for y in range(last + 1):
        d = sum(capex[z] / dep * (dep - (y - z) if y == last else 1) for z in range(y + 1) if y - z < dep); base = left[y] - d + carry; paid = max(0, base) * tax; carry = min(0, base); income = left[y] - paid; f = frac[y]; new = [(y, -capex[y]), (y + f / 2, income)] + ([(y + f, -end)] if y == last else [])
        flows += new; cum += npv(new, disc); rows.append([y + 1, oil[y] / 1e6, rev[y], opex[y] + rev[y] * royalty, paid, capex[y] + (end if y == last else 0), sum(v for _, v in new), cum])
    return {"npv": cum, "irr": irr(flows), "sum": sum(v for _, v in flows), "rows": rows}
def yearly(t, total):
    n = math.ceil(t[-1] / YEAR - 1e-9); e = np.minimum(np.arange(n + 1) * YEAR, t[-1]); return np.diff(np.interp(e, np.r_[0, t], np.r_[0, total])), np.minimum(1, t[-1] / YEAR - np.arange(n))
@tool("Value of the plan", "Economics", price=("Oil price, $/barrel", None), wells=("Wells to pay for (0: all in the model)", None), well=("Cost of one well, M$", None), plant=("Plant and pipes, M$", None), per_oil=("Running cost, $/barrel oil", None), per_water=("Water cost, $/barrel", None), fixed=("Fixed cost, M$ a year", None), end=("Closing cost, M$", None), royalty=("Royalty, share", None), tax=("Tax, share", None), disc=("Discount rate, share", None))
def value(price=70, wells=0, well=12, plant=400, per_oil=6, per_water=1, fixed=40, end=100, royalty=0.1, tax=0.3, disc=0.1):
    """Net present value of the production in the open model. All costs are invented starting values: put in your own."""
    m = _need(); k = 1 / BBL if m.field_units else 1.0; t, o = m.curve("FOPT"); (oil, frac), (water, _), (inj, _) = yearly(t, o * k), yearly(t, m.curve("FWPT", default=0)[1] * k), yearly(t, m.curve("FWIT", default=0)[1] * k)
    lost = [n for q, n in (("FWPT", "produced water"), ("FWIT", "injected water")) if q not in m._summary()[0]]
    if lost: note(f"The files hold no totals for {' and '.join(lost)}, so that cost is left out and the value is too high.")
    r = cash_flow(oil, water, inj, frac, [0] * (int(wells) or len(m.wells)), price, per_oil, per_water, 0.5, fixed, well, plant, end, royalty, tax, disc)
    table([["Net present value", r["npv"], "M$"], ["Rate of return", 100 * r["irr"] if math.isfinite(r["irr"]) else "none below 1000", "%"], ["Sum without discounting", r["sum"], "M$"]], ["Result", "Value", "Unit"]); plot([q[0] for q in r["rows"]], {"Present value so far": [q[7] for q in r["rows"]], "Cash in the year": [q[6] for q in r["rows"]]}, "Year", "Million $")
    table(r["rows"], ["Year", "Oil, M m³", "Sales", "Costs and royalty", "Tax", "Investment", "Cash", "Present value so far"]); note("Money in million US dollars of today, all wells paid in year 1, one simple tax. Gas is not sold here."); return None

# Fluids and wells: published in field units, converted at the door.
def z_factor(gg, p, t):
    """Gas deviation factor (Dranchuk and Abou-Kassem, Sutton). p in bar, t in °C."""
    T = t * 1.8 + 491.67; return z_reduced(p / 0.0689475729 / (756.8 - 131 * gg - 3.6 * gg * gg), T / (169.2 + 349.5 * gg - 74 * gg * gg))
def z_reduced(ppr, tpr):
    A = [0, 0.3265, -1.07, -0.5339, 0.01569, -0.05165, 0.5475, -0.7361, 0.1844, 0.1056, 0.6134, 0.721]; c1 = A[1] + A[2] / tpr + A[3] / tpr ** 3 + A[4] / tpr ** 4 + A[5] / tpr ** 5; c2 = A[6] + A[7] / tpr + A[8] / tpr ** 2; c3 = A[9] * (A[7] / tpr + A[8] / tpr ** 2)
    f = lambda r: 1 + c1 * r + c2 * r * r - c3 * r ** 5 + A[10] * (1 + A[11] * r * r) * r * r / tpr ** 3 * math.exp(-A[11] * r * r) - 0.27 * ppr / (r * tpr); lo = hi = 1e-9
    while hi < 3 and f(hi) < 0: lo, hi = hi, hi + 0.01
    if hi >= 3: return math.nan
    for _ in range(60): q = (lo + hi) / 2; lo, hi = (q, hi) if f(q) < 0 else (lo, q)
    return 0.27 * ppr / ((lo + hi) / 2 * tpr)
def oil_properties(api, gg, rs, t, p):
    """Bubble point (bar), volume factor and viscosity (mPa.s) from Standing, Vasquez-Beggs and Beggs-Robinson. rs in m³/m³."""
    F, R, P = t * 1.8 + 32, rs / 0.178107607, np.asarray(p, float) / 0.0689475729; pb = max(14.7, 18.2 * ((R / gg) ** 0.83 * 10 ** (0.00091 * F - 0.0125 * api) - 1.4)); bob = 0.9759 + 0.00012 * (R * math.sqrt(gg / (141.5 / (api + 131.5))) + 1.25 * F) ** 1.2
    co = (-1433 + 5 * R + 17.2 * F - 1180 * gg + 12.61 * api) / 1e5; bo = np.where(P <= pb, bob, bob * (pb / P) ** co); dead = 10 ** (10 ** (3.0324 - 0.02023 * api) * F ** -1.163) - 1; live = 10.715 * (R + 100) ** -0.515 * dead ** (5.44 * (R + 150) ** -0.338)
    return pb * 0.0689475729, bo, np.where(P <= pb, live, live * (P / pb) ** (2.6 * P ** 1.187 * np.exp(-11.513 - 8.98e-5 * P)))
@tool("Fluid properties", "Wells and logs", api=("Oil gravity, API", None), gas=("Gas gravity, air = 1", None), rs=("Dissolved gas, m³/m³", None), temp=("Temperature, °C", None), pmax=("Highest pressure, bar", None))
def fluid(api=35, gas=0.75, rs=100, temp=90, pmax=400):
    """Bubble point, oil volume factor, oil viscosity and gas deviation factor from published correlations."""
    pb = oil_properties(api, gas, rs, temp, 1)[0]
    if not pmax > pb: raise ValueError(f"The highest pressure must be above the bubble point, {pb:.0f} bar.")
    p = np.linspace(pb, pmax, 80); _, bo, mu = oil_properties(api, gas, rs, temp, p); g = np.linspace(5, pmax, 80); z = [z_factor(gas, q, temp) for q in g]
    table([["Bubble point", pb, "bar"], ["Oil volume factor there", float(bo[0]), ""], ["Oil viscosity there", float(mu[0]), "mPa.s"], [f"Gas factor z at {pmax:g} bar", z[-1], ""]], ["Result", "Value", "Unit"])
    plot(p, {"Oil volume factor": bo}, "Pressure above the bubble point, bar", "Bo"); plot(g, {"Gas factor z": z}, "Pressure, bar", "z"); note("Correlations, not measurements. Use laboratory values where they exist."); return None
DARCY = 9.869233e-16 * 1e5 * 86400 / 1e-3
def inflow(J, pr, pb, pwf):
    vogel = lambda q, a, b: q * (1 - 0.2 * b / a - 0.8 * (b / a) ** 2)
    if pwf >= pr: return 0.0
    if pr <= pb: return vogel(J * pr / 1.8, pr, pwf)
    return J * (pr - pwf) if pwf >= pb else J * (pr - pb) + vogel(J * pb / 1.8, pb, pwf)
def tubing(q, depth, length, d, rho, mu, whp, rough=0.045):
    """Pressure at the bottom of the tubing, bar, for one liquid. d and rough in mm, rho in g/cm³."""
    D = d / 1000; v = 4 * q / 86400 / (math.pi * D * D); re = rho * 1000 * v * D / (mu / 1000); f = 0 if re <= 0 else 64 / re if re < 2300 else (-1.8 * math.log10((rough / 1000 / D / 3.7) ** 1.11 + 6.9 / re)) ** -2
    return whp + rho * 1000 * (9.80665 * depth + f * length * v * v / (2 * D)) / 1e5
@tool("Well rate", "Wells and logs", pr=("Reservoir pressure, bar", None), pb=("Bubble point, bar", None), k=("Permeability, mD", None), h=("Net thickness, m", None), mu=("Oil viscosity, mPa.s", None), bo=("Oil volume factor", None), skin=("Skin", None), depth=("Depth, m", None), d=("Tubing inside, mm", None), rho=("Liquid density, g/cm³", None), whp=("Wellhead pressure, bar", None))
def well_rate(pr=280, pb=150, k=100, h=20, mu=1, bo=1.3, skin=0, depth=2500, d=100, rho=0.75, whp=20):
    """Where the inflow of the reservoir meets the tubing: the rate at which the well flows."""
    J = 2 * math.pi * DARCY * k * h / (mu * bo * (math.log(500 / 0.1) - 0.75 + skin))
    if not (J > 0 and pr > 0 and d > 0): raise ValueError("These inputs give no inflow. Check permeability, thickness, viscosity and skin.")
    top = inflow(J, pr, pb, 0); q = np.linspace(0, top, 80); P = np.linspace(pr, 0, 400); Q = [inflow(J, pr, pb, x) for x in P]; ipr = np.interp(q, Q, P); vlp = [tubing(x * bo, depth, depth, d, rho, mu, whp) for x in q]; plot(q, {"Reservoir": ipr, "Tubing": vlp}, "Oil rate, Sm³/day", "Pressure at the bottom, bar"); g = lambda p: tubing(inflow(J, pr, pb, p) * bo, depth, depth, d, rho, mu, whp) - p
    if g(pr) >= 0: note("The well cannot flow by itself: the pressure is too low to lift the liquid."); return None
    lo, hi = 0.0, float(pr)
    for _ in range(60 if g(0) > 0 else 0): x = (lo + hi) / 2; lo, hi = (x, hi) if g(x) > 0 else (lo, x)
    x = (lo + hi) / 2 if g(0) > 0 else 0.0; table([["Oil rate", inflow(J, pr, pb, x), "Sm³/day"], ["Pressure at the bottom", x, "bar"], ["Productivity", J, "Sm³/day/bar"], ["Most the reservoir can give", top, "Sm³/day"]], ["Result", "Value", "Unit"]); note("Drainage radius 500 m, well radius 0.1 m, one liquid in the tubing without free gas."); return None
@tool("Water flood of one layer", "Reservoir", swc=("Water that stays, share", None), sor=("Oil that stays, share", None), krw=("Water permeability at the end", None), kro=("Oil permeability at the start", None), nw=("Water exponent", None), no=("Oil exponent", None), muw=("Water viscosity, mPa.s", None), muo=("Oil viscosity, mPa.s", None))
def flood(swc=0.2, sor=0.25, krw=0.4, kro=0.9, nw=2, no=2, muw=0.5, muo=2):
    """Buckley-Leverett displacement with Welge's construction: when water arrives and how much oil comes out."""
    if not (0 <= swc and 0 <= sor and swc + sor < 1 and min(krw, kro, muw, muo) > 0 and min(nw, no) >= 1): raise ValueError("Shares must leave room for moving oil, exponents must be 1 or more, and the rest above 0.")
    s = np.linspace(swc, 1 - sor, 40001)[1:]; x = (s - swc) / (1 - swc - sor); w, o = krw * x ** nw / muw, kro * (1 - x) ** no / muo; f = w / (w + o); i = int(np.argmax(f / (s - swc))); t = (s[i] - swc) / f[i]
    d = np.gradient(f, s); late = d[i:] > 1e-3; pv = np.r_[0, t, np.maximum.accumulate(1 / d[i:][late])]; out = np.r_[0, t, s[i:][late] + pv[2:] * (1 - f[i:][late]) - swc]; g = np.linspace(0, 3, 121); rf = np.interp(g, pv, out) / (1 - swc)
    table([["Water arrives after", t, "pore volumes"], ["Oil recovered then", 100 * t / (1 - swc), "% of the oil"], ["Oil recovered after 1 pore volume", 100 * float(np.interp(1, g, rf)), "% of the oil"], ["Mobility ratio", krw / muw / (kro / muo), ""]], ["Result", "Value", "Unit"]); plot(g, {"Oil recovered": 100 * rf}, "Pore volumes of water injected", "% of the oil"); note("One layer, no gravity, no capillary forces, water reaches every part."); return None

# ---- running -----------------------------------------------------------------------------------------------------------
SPACE = {}
def _fresh(): SPACE.clear(); SPACE.update({"__name__": "__main__", "np": np, "show": show, "plot": plot, "table": table, "note": note, **{k: globals()[k] for k in TOOLS}})
def handle(text):
    """One request as JSON: {code} or {tool, args}, with the state of the screen. Answers {ok, out}."""
    global model
    q = json.loads(text); OUT.clear(); s = q.get("screen") or {}; said = io.StringIO(); ok = True
    if not SPACE: _fresh()
    class Tell(io.TextIOBase):
        def write(self, t):
            if OUT and OUT[-1]["kind"] == "text": OUT[-1]["text"] = (OUT[-1]["text"] + t)[:200000]
            elif t: OUT.append({"kind": "text", "text": t[:200000]})
            return len(t)
    with contextlib.redirect_stdout(Tell()), contextlib.redirect_stderr(Tell()):
        try:
            if s.get("files"):
                if model is None or model.files != s["files"] or model._id != s["id"]: model = Model(s["files"], s["name"]); model._id = s["id"]
                model.date = s["date"]; model.visible = np.unpackbits(np.frombuffer(base64.b64decode(s["visible"]), "u1"), count=model.n, bitorder="little").astype(bool) if s.get("visible") else None
            else: model = None
            SPACE["model"] = model
            if q.get("tool"): globals()[q["tool"]](**q["args"]) if q["tool"] in TOOLS else (_ for _ in ()).throw(ValueError("Unknown tool."))
            else:
                tree = ast.parse(q["code"], "your code"); last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None; exec(compile(tree, "your code", "exec"), SPACE)
                if last is not None:
                    v = eval(compile(ast.Expression(last.value), "your code", "eval"), SPACE)
                    if v is not None and not type(v).__module__.startswith("matplotlib"): print(repr(v))
        except SyntaxError as e: ok = False; OUT.append({"kind": "error", "text": f"{type(e).__name__}: {e.msg}", "line": e.lineno})
        except (Exception, SystemExit) as e:
            ok = False; line = next((f.lineno for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename == "your code"), None); m = str(e.args[0]) if isinstance(e, KeyError) and e.args else str(e)
            OUT.append({"kind": "error", "text": m if q.get("tool") and isinstance(e, (ValueError, KeyError)) else f"{type(e).__name__}: {m}", "line": line})
        p = sys.modules.get("matplotlib.pyplot")
        if p:
            for n in p.get_fignums(): b = io.BytesIO(); p.figure(n).savefig(b, format="png", dpi=130, bbox_inches="tight"); OUT.append({"kind": "picture", "data": base64.b64encode(b.getvalue()).decode()})
            p.close("all")
    return json.dumps({"ok": ok, "out": OUT})
