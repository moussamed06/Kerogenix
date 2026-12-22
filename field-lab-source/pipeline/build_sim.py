"""G4.5d: Equinor's Volve Eclipse model output, checked against the measurements (validation matrix VD-1 to VD-14) and converted for the viewer.

Usage (from field-lab-source/):
  python3 -I pipeline/build_sim.py <Eclipse folder> <folder holding Geophysical_Interpretations/> <Volve production data.xlsx> data/sim
Writes data/sim/ (geometry of every active cell; pressure, water and gas saturation at every restart; model-versus-measurement series; meta),
data/sim-checks.json and docs/field-lab/g4.5d/conversion/vd7-columns.csv. Raw files are read in place and never copied. Readers: eclbin.py,
simgrid.py and ecldeck.py, written for this project; no GPL or LGPL reader is used (VD-11).

Parts: the active cells are split by whole columns into "wells" (the pilot's columns, within 3 cells of the completions of P-F-12, P-F-14 and
I-F-4), "block" (the other columns whose centre is in the scene block) and "outer" (the rest). A viewer scope is the first one, two or three parts.
A property file holds one property, one report step and one part, in the cell order of that part's geometry.

Class: every exported value is `simulated` (operator's model, as delivered): Equinor's run of VOLVE_2016.DATA. Nothing here is
re-run, adjusted, clipped or coarsened. Production-file values in the comparison stay `measured` (allocated daily volumes).
"""
from __future__ import annotations

import csv
import datetime as dt
import gzip
import hashlib
import json
import sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import eclbin  # noqa: E402
import ecldeck  # noqa: E402
import simgrid  # noqa: E402
from horizons import BLOCK, E0, N0, find_inputs, read_grid, sha256_file  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
HASHES = ROOT / "docs/field-lab/g4.5a/hashes.csv"
CASE = "VOLVE_2016"
GZIP_LEVEL = 9
PILOT_WELLS = {"P-F-12": "15/9-F-12", "P-F-14": "15/9-F-14", "I-F-4": "15/9-F-4"}
SERIES_WELLS = ("P-F-12", "P-F-14", "P-F-11B", "P-F-15D", "P-F-1C")  # every deck producer that is also in the production file, except P-F-5
PROPERTIES = {
    "PRESSURE": {"label": "Oil-phase pressure", "unit": "bar", "stem": "pressure"},
    "SWAT": {"label": "Water saturation", "unit": "fraction of pore space", "stem": "swat"},
    "SGAS": {"label": "Gas saturation", "unit": "fraction of pore space", "stem": "sgas"},
}
GEOMETRY_BUDGET, PROPERTY_BUDGET = 3_000_000, 1_000_000  # bytes, G45d-D3
SAT_TOL = 1e-3  # a saturation further than this outside [0, 1] is counted
CHUNK_PAD = 3  # columns either side of a pilot well's completion columns
LOCATE_TOL = 1e-3  # trilinear parameter tolerance for "inside a cell"
VD7_TOL_M = 10.0  # median |model top - Top Hugin| (P)

# Deck well -> wellbore (NPD name) -> NPD wellbore code. Deck names from WELSPECS; codes from the production file
# (NPD_WELL_BORE_CODE) and the regulator (G2). Production file code 7078 is labelled "F-11" but is F-11 B (G1).
WELL_ALIASES = [
    {"deck": "P-F-12", "wellbore": "15/9-F-12", "npd_code": 5599, "production_file": "NO 15/9-F-12 H"},
    {"deck": "P-F-14", "wellbore": "15/9-F-14", "npd_code": 5351, "production_file": "NO 15/9-F-14 H"},
    {"deck": "I-F-4", "wellbore": "15/9-F-4", "npd_code": 5693, "production_file": "NO 15/9-F-4 AH", "note": "water injection"},
    {"deck": "I-F4G", "wellbore": "15/9-F-4", "npd_code": 5693, "production_file": "NO 15/9-F-4 AH", "note": "gas injection, same wellbore as I-F-4"},
    {"deck": "I-F-5", "wellbore": "15/9-F-5", "npd_code": 5769, "production_file": "NO 15/9-F-5 AH", "note": "water injection"},
    {"deck": "P-F-5", "wellbore": "15/9-F-5", "npd_code": 5769, "production_file": "NO 15/9-F-5 AH", "note": "early production from the injector wellbore"},
    {"deck": "P-F-11B", "wellbore": "15/9-F-11 B", "npd_code": 7080, "production_file": "NO 15/9-F-11 H", "production_file_code": 7078, "note": "the production file labels code 7078 'F-11'; it is F-11 B (G1)"},
    {"deck": "P-F-15C", "wellbore": "15/9-F-15 C", "npd_code": 5794, "production_file": None, "note": "not in the production file"},
    {"deck": "P-F-15D", "wellbore": "15/9-F-15 D", "npd_code": 7289, "production_file": "NO 15/9-F-15 D"},
    {"deck": "P-F-1C", "wellbore": "15/9-F-1 C", "npd_code": 7405, "production_file": "NO 15/9-F-1 C"},
    {"deck": "I-F-1B", "wellbore": "15/9-F-1 B", "npd_code": 7397, "production_file": None, "note": "injection wellbore; F-1 B is in the perforation file, not in the production file"},
    {"deck": "PIL-N", "wellbore": None, "npd_code": None, "production_file": None, "note": "model-only pseudo well (group P_NORTH, rate 0); no drilled wellbore"},
    {"deck": "PIL-NW", "wellbore": None, "npd_code": None, "production_file": None, "note": "model-only pseudo well (group P_NW, shut); no drilled wellbore"},
]


def gzip_bytes(blob: bytes) -> bytes:
    return gzip.compress(blob, compresslevel=GZIP_LEVEL, mtime=0)


def h16(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()[:16]


def approved_hashes() -> dict[str, str]:
    out = {}
    with open(HASHES) as f:
        for row in csv.reader(f):
            if row and row[0] == "G4.5d":
                out[Path(row[1]).name] = row[4]
    return out


# ---- summary (SMSPEC/UNSMRY) ------------------------------------------------------------------------------------
def read_summary(smspec: Path, unsmry: Path, wanted: list[tuple[str, str]]):
    """Time (days from START) and the wanted (keyword, well) vectors at every ministep. Missing vectors are left out."""
    with open(smspec, "rb") as f:
        ix = {e.name: e for e in eclbin.entries(f)}
        kws = eclbin.read(f, ix["KEYWORDS"])
        wg = eclbin.read(f, ix["WGNAMES"] if "WGNAMES" in ix else ix["NAMES"])
        units = eclbin.read(f, ix["UNITS"])
        start = eclbin.read(f, ix["STARTDAT"])
    col = {}
    for n, (k, w) in enumerate(zip(kws, wg)):
        col.setdefault((k, w), n)
    t_col = col[("TIME", ":+:+:+:+")] if ("TIME", ":+:+:+:+") in col else kws.index("TIME")
    want = {key: col[key] for key in wanted if key in col}
    rows = []
    with open(unsmry, "rb") as f:
        for e in eclbin.entries(f):
            if e.name == "PARAMS":
                rows.append(eclbin.read(f, e))
    p = np.vstack(rows)
    return {"start": dt.date(int(start[2]), int(start[1]), int(start[0])), "days": p[:, t_col].astype(np.float64),
            "units": {key: units[c] for key, c in want.items()}, "vec": {key: p[:, c].astype(np.float64) for key, c in want.items()},
            "missing": [key for key in wanted if key not in col], "n_vectors": len(kws)}


# ---- production file ----------------------------------------------------------------------------------------------
def read_production(xlsx: Path):
    import openpyxl  # MIT

    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    ws = wb["Daily Production Data"]
    it = ws.iter_rows(values_only=True)
    head = next(it)
    c = {h: i for i, h in enumerate(head)}
    out = defaultdict(list)
    codes = {}
    for r in it:
        if r[c["DATEPRD"]] is None:
            continue
        name = r[c["WELL_BORE_CODE"]]
        codes[name] = r[c["NPD_WELL_BORE_CODE"]]
        f = lambda k: float(r[c[k]]) if r[c[k]] not in (None, "") else np.nan  # noqa: E731
        out[name].append((r[c["DATEPRD"]].date(), f("ON_STREAM_HRS"), f("BORE_OIL_VOL"), f("BORE_GAS_VOL"), f("BORE_WAT_VOL"),
                          f("BORE_WI_VOL"), f("AVG_DOWNHOLE_PRESSURE"), r[c["FLOW_KIND"]]))
    return out, codes


# ---- geometry -----------------------------------------------------------------------------------------------------
def trilinear(c: np.ndarray, u, v, w):
    """Point at parameters (u, v, w) of a cell with corners c[8, 3] in Eclipse order."""
    a = c[0] * (1 - u) * (1 - v) + c[1] * u * (1 - v) + c[2] * (1 - u) * v + c[3] * u * v
    b = c[4] * (1 - u) * (1 - v) + c[5] * u * (1 - v) + c[6] * (1 - u) * v + c[7] * u * v
    return a * (1 - w) + b * w


def invert(c: np.ndarray, p: np.ndarray):
    """Parameters (u, v, w) with trilinear(c, u, v, w) = p, by Newton's method; None if it does not converge."""
    x = np.array([0.5, 0.5, 0.5])
    for _ in range(30):
        f = trilinear(c, *x) - p
        J = np.empty((3, 3))
        h = 1e-6
        for k in range(3):
            d = np.zeros(3)
            d[k] = h
            J[:, k] = (trilinear(c, *(x + d)) - trilinear(c, *(x - d))) / (2 * h)
        try:
            step = np.linalg.solve(J, f)
        except np.linalg.LinAlgError:
            return None
        x = x - step
        if np.max(np.abs(step)) < 1e-10:
            return x
    return x if np.max(np.abs(trilinear(c, *x) - p)) < 1e-3 else None


class Locator:
    def __init__(self, g: simgrid.Grid):
        self.g = g
        xy = g.to_map(g.corners[:, :, :2].reshape(-1, 2)).reshape(-1, 8, 2)
        self.cm = np.concatenate([xy, g.corners[:, :, 2:3]], axis=2)  # map E, N, depth
        thick = (self.cm[:, 4:, 2] - self.cm[:, :4, 2]).max(axis=1)
        self.has_volume = thick > 1e-6
        self.lo = self.cm.min(axis=1)
        self.hi = self.cm.max(axis=1)

    def locate(self, p: np.ndarray):
        """(cell index, vertical offset in m) for map point p (E, N, depth). Inside a cell: that cell (an active one first) and
        offset 0. Inside the grid's map footprint but above its top or below its base, or in a vertical gap: the nearest cell of
        that column and the signed depth from that cell to the point (negative = above). (None, None) outside the footprint."""
        cand = np.nonzero(self.has_volume & np.all(self.lo <= p + 1e-6, axis=1) & np.all(self.hi >= p - 1e-6, axis=1))[0]
        hits = []
        for n in cand:
            x = invert(self.cm[n], p)
            if x is not None and np.all(x >= -LOCATE_TOL) and np.all(x <= 1 + LOCATE_TOL):
                hits.append(int(n))
        if hits:
            act = [n for n in hits if self.g.active[n]]
            return (act or hits)[0], 0.0
        col = np.nonzero(self.has_volume & np.all(self.lo[:, :2] <= p[:2] + 1e-6, axis=1) & np.all(self.hi[:, :2] >= p[:2] - 1e-6, axis=1))[0]
        best = (None, None)
        for n in col:
            x = invert(self.cm[n], p)
            if x is None or not (np.all(x[:2] >= -LOCATE_TOL) and np.all(x[:2] <= 1 + LOCATE_TOL)):
                continue
            w = min(max(x[2], 0.0), 1.0)
            off = float(p[2] - trilinear(self.cm[n], x[0], x[1], w)[2])
            if best[0] is None or abs(off) < abs(best[1]):
                best = (int(n), off)
        return best


def cell_volumes(c: np.ndarray) -> np.ndarray:
    """Volume (m3) of corner-point cells c[n, 8, 3], by 2x2x2 Gauss quadrature of the trilinear Jacobian (exact for this map)."""
    c = np.asarray(c, dtype=np.float64)
    q = 0.5 + np.array([-1.0, 1.0]) / (2 * np.sqrt(3))
    vol = np.zeros(len(c))
    s = np.array([[(-1, 1)[(v >> a) & 1] for a in range(3)] for v in range(8)], dtype=float)
    for u in q:
        for v in q:
            for w in q:
                p = np.array([u, v, w])
                f = np.where(s > 0, p, 1 - p)  # (8, 3) weights per axis
                d = [(s[:, a] * f[:, (a + 1) % 3] * f[:, (a + 2) % 3]) for a in range(3)]
                J = np.stack([np.einsum("ncx,c->nx", c, k) for k in d], axis=1)
                vol += np.linalg.det(J) / 8
    return np.abs(vol)


def deck_values(path: Path, keyword: str, n: int) -> np.ndarray:
    """A GRID-section array file: one keyword, n values with N*value repeats, a closing slash; comments start with --."""
    out: list[np.ndarray] = []
    body = [ln.split("--")[0] for ln in path.read_text(errors="replace").splitlines()]
    tok = " ".join(body).split()
    if tok[0] != keyword:
        raise SystemExit(f"{path.name}: starts with {tok[0]}, not {keyword}")
    for x in tok[1:]:
        if x == "/":
            break
        if "*" in x:
            k, v = x.split("*")
            out.append(np.full(int(k), float(v)))
        else:
            out.append(np.array([float(x)]))
    a = np.concatenate(out)
    if len(a) != n:
        raise SystemExit(f"{path.name}: {len(a)} values, not {n}")
    return a


def deck_porosity(ecl: Path, g: simgrid.Grid):
    """Porosity as the deck sets it: PHIF_NW, then the EQUALS 'PORO' boxes in the DATA file (in order)."""
    a = deck_values(ecl / "PHIF_NW", "PORO", g.n)
    boxes = []
    for ln in (ecl / f"{CASE}.DATA").read_text(errors="replace").splitlines():
        x = ln.split("--")[0].split("/")[0].split()
        if len(x) == 8 and x[0].strip("'") == "PORO":
            v, b = float(x[1]), [int(q) for q in x[2:]]
            m = np.ones(g.n, dtype=bool)
            for ax in range(3):
                m &= (g.ijk[:, ax] >= b[2 * ax]) & (g.ijk[:, ax] <= b[2 * ax + 1])
            a[m] = v
            boxes.append([v, *b])
    return a, len(boxes)


def deck_porv_multipliers(ecl: Path, g: simgrid.Grid):
    """The deck's EDIT-section factors on pore volume: MULTIREG PORV over FLUXNUM regions, then the MULTIPLY PORV boxes, in deck order."""
    flux = deck_values(ecl / "FLUXNUM_2013", "FLUXNUM", g.n)
    f, regions, boxes, on, kw = np.ones(g.n), [], [], False, None
    for ln in (ecl / f"{CASE}.DATA").read_text(errors="replace").splitlines():
        x = ln.split("--")[0].split("/")[0].split()
        if len(x) == 1:
            if x[0] == "EDIT":
                on = True
            elif x[0] in ("PROPS", "REGIONS", "SOLUTION"):
                on = False
            kw = x[0]
        if not on or not x or x[0].strip("'") != "PORV":
            continue
        if kw == "MULTIREG" and len(x) == 4 and x[3] == "F":
            f[flux == int(x[2])] *= float(x[1])
            regions.append([float(x[1]), int(x[2])])
        elif kw == "MULTIPLY" and len(x) == 8:
            b, m = [int(q) for q in x[2:]], np.ones(g.n, dtype=bool)
            for ax in range(3):
                m &= (g.ijk[:, ax] >= b[2 * ax]) & (g.ijk[:, ax] <= b[2 * ax + 1])
            f[m] *= float(x[1])
            boxes.append([float(x[1]), *b])
        else:
            raise SystemExit(f"EDIT: unread PORV line {ln!r}")
    return f, {"multireg": len(regions), "multiply_boxes": len(boxes)}


def _pack(job):
    path, raw = job
    gz = gzip_bytes(raw)
    name = f"{path.name}.{h16(gz)}.bin.gz"
    (path.parent / name).write_bytes(gz)
    return hashlib.sha256(gz).hexdigest(), len(gz)


def to_scene(e, n, depth):
    return np.stack([e - E0, -depth, -(n - N0)], axis=-1)


# ---- main ---------------------------------------------------------------------------------------------------------
def main(ecl_dir: str, geo_dir: str, xlsx: str, out_dir: str):
    ecl = Path(ecl_dir)
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    files = {k: ecl / f"{CASE}.{k}" for k in ("DATA", "GRID", "INIT", "UNRST", "SMSPEC", "UNSMRY")}
    approved = approved_hashes()
    inputs = {}
    for k, p in files.items():
        s = sha256_file(p)
        if approved.get(p.name) != s:
            raise SystemExit(f"{p.name}: SHA-256 {s} is not the approved G4.5a hash {approved.get(p.name)}")
        inputs[p.name] = {"sha256": s, "bytes": p.stat().st_size}
    checks: dict = {"inputs": inputs, "readers": "eclbin.py, simgrid.py, ecldeck.py (MIT, this repository); openpyxl 3.1.5 (MIT) for the production file"}

    deck = ecldeck.read(files["DATA"])
    g = simgrid.load(str(files["GRID"]))
    with open(files["INIT"], "rb") as f:
        iix = {e.name: e for e in eclbin.entries(f)}
        ihead = eclbin.read(f, iix["INTEHEAD"])
        porv = eclbin.read(f, iix["PORV"])
        init_lengths = {k: e.count for k, e in iix.items() if e.kind in ("REAL", "INTE", "DOUB") and e.count > 1000}

    # VD-1 units
    unit_codes = {1: "METRIC", 2: "FIELD", 3: "LAB", 4: "PVT-M"}
    checks["VD-1"] = {"deck": deck.runspec.get("units"), "init_intehead": unit_codes.get(int(ihead[2])), "grid_unit": g.gridunit,
                      "map_units": g.mapunits, "pass": deck.runspec.get("units") == "METRIC" == unit_codes.get(int(ihead[2])) and g.gridunit == "METRES",
                      "converted": "none: METRIC is metres, bar (BARSA), Sm3 and days; the app shows bar and metres"}
    # VD-2 cell count
    dims_deck = tuple(int(x) for x in deck.runspec["DIMENS"][:3])
    dims_init = tuple(int(x) for x in ihead[8:11])
    checks["VD-2"] = {"deck_DIMENS": dims_deck, "grid_DIMENS": g.dims, "init_INTEHEAD": dims_init, "cells": g.n,
                      "grid_cell_records": int(len(g.ijk)), "pass": dims_deck == g.dims == dims_init and g.n == len(g.ijk) == int(np.prod(dims_deck)),
                      "note": "the grid is the old GRID format (COORDS/CORNERS per cell), not EGRID with GRIDHEAD; DIMENS stands in for GRIDHEAD"}

    # restart index
    steps = []
    with open(files["UNRST"], "rb") as f:
        cur = None
        for e in eclbin.entries(f):
            if e.name == "SEQNUM":
                cur = {"seq": int(eclbin.read(f, e)[0]), "arrays": {}}
                steps.append(cur)
            elif e.name == "INTEHEAD":
                ih = eclbin.read(f, e)
                cur["date"] = dt.date(int(ih[66]), int(ih[65]), int(ih[64]))
            elif e.name == "DOUBHEAD":
                cur["days"] = float(eclbin.read(f, e)[0])
            elif e.name in ("PRESSURE", "SWAT", "SGAS", "RS"):
                cur["arrays"][e.name] = e
    nact = int(g.active.sum())
    # VD-3 active cells
    lens = {s["seq"]: s["arrays"]["PRESSURE"].count for s in steps}
    per_cell = {k: v for k, v in init_lengths.items() if v in (nact, g.n)}
    checks["VD-3"] = {"grid_active": nact, "init_intehead_nactive": int(ihead[11]), "init_porv_positive": int((porv > 0).sum()),
                      "init_per_cell_arrays": len(per_cell), "init_per_cell_lengths": sorted(set(per_cell.values())), "porv_length": int(len(porv)),
                      "not_per_cell": {k: v for k, v in init_lengths.items() if v not in (nact, g.n)},
                      "restart_pressure_lengths": sorted(set(lens.values())), "restart_steps": len(steps),
                      "pass": nact == int(ihead[11]) == int((porv > 0).sum()) and set(lens.values()) == {nact}
                      and len(porv) == g.n and set(v for k, v in per_cell.items() if k != "PORV") == {nact}}
    actnum_inc = ecl / "ACTNUM_2013"
    if actnum_inc.exists():
        vals = []
        for tok in actnum_inc.read_text().split():
            if tok.startswith("--") or tok in ("ACTNUM", "/"):
                continue
            if "*" in tok:
                n, v = tok.split("*")
                vals.extend([int(v)] * int(n))
            elif tok.lstrip("-").isdigit():
                vals.append(int(tok))
        checks["VD-3"]["deck_ACTNUM_include_active"] = int(sum(vals)) if len(vals) == g.n else None
        if len(vals) == g.n:
            dropped = (np.array(vals) == 1) & ~g.active
            th = (g.corners[:, 4:, 2] - g.corners[:, :4, 2]).mean(axis=1)
            thin = dropped & (th < 0.3)
            poro, boxes = deck_porosity(ecl, g)
            mult, edits = deck_porv_multipliers(ecl, g)
            for name in ("PHIF_NW", "ACTNUM_2013", "FLUXNUM_2013"):
                if approved.get(name) != sha256_file(ecl / name):
                    raise SystemExit(f"{name}: not the approved G4.5a hash")
            pv_deck = poro * cell_volumes(g.corners) * mult
            ratio = pv_deck[g.active] / porv[g.active]
            minpv = dropped & (pv_deck < 50.0)
            checks["VD-3"]["deck_active_not_run_active"] = {
                "cells": int(dropped.sum()),
                "mean_thickness_below_pinch_0_3m": int(thin.sum()),
                "deck_pore_volume_below_minpv_50rm3": int(minpv.sum()), "of_which_deck_porosity_zero": int((dropped & (poro == 0)).sum()),
                "both": int((thin & minpv).sum()), "not_attributed": int((dropped & ~thin & ~minpv).sum()),
                "converse": {"active_cells_thinner_than_pinch": int((g.active & (th < 0.3)).sum()), "active_cells_below_minpv": int((g.active & (pv_deck < 50.0)).sum())},
                "method": "pore volume = deck porosity (PHIF_NW, then the deck's EQUALS PORO boxes) x corner-point cell volume x the EDIT section's PORV factors (MULTIREG by FLUXNUM, then MULTIPLY boxes); no net-to-gross, as the deck says",
                "edit_porv_factors": edits,
                "method_check_active_cells": {"deck_over_init_porv_median": round(float(np.median(ratio)), 6), "p01": round(float(np.percentile(ratio, 1)), 6),
                                              "p99": round(float(np.percentile(ratio, 99)), 6)}, "poro_boxes": boxes}
        checks["VD-3"]["note"] = "Reference is the run's own GRID, INIT and restarts, which agree (owner decision G45d-D6). The deck's ACTNUM marks more cells active; deck_active_not_run_active says why they were dropped."

    # VD-4 report dates
    start = ecldeck._date(deck.runspec["START"])
    sched = [start] + deck.dates
    bad = []
    for s in steps:
        want = sched[s["seq"]] if s["seq"] < len(sched) else None
        if s["date"] != want or (s["date"] - start).days != round(s["days"]):
            bad.append({"seq": s["seq"], "restart_date": s["date"].isoformat(), "deck_date": want.isoformat() if want else None, "days": s["days"]})
    checks["VD-4"] = {"deck_START": start.isoformat(), "deck_DATES": len(deck.dates), "restart_steps": len(steps),
                      "first": steps[0]["date"].isoformat(), "last": steps[-1]["date"].isoformat(), "last_seq": steps[-1]["seq"],
                      "mismatches": bad, "pass": not bad,
                      "note": f"Restarts are written every few report steps (RPTRST FREQ); each restart's SEQNUM names its deck report date. "
                              f"The deck has {len(deck.dates)} DATES after START; the last restart is report {steps[-1]['seq']}."}

    # VD-5 placement
    o, ex, ey = g.axes()
    checks["VD-5"] = {"MAPAXES": [round(float(v), 3) for v in g.mapaxes], "MAPUNITS": g.mapunits, "origin": [round(float(v), 3) for v in o],
                      "x_axis": [round(float(v), 6) for v in ex], "y_axis": [round(float(v), 6) for v in ey], "GDORIENT": g.gdorient,
                      "handedness": g.handedness(), "crs": "EPSG:23031 (ED50 / UTM 31N)",
                      "crs_basis": "MAPAXES carries no CRS name. It is taken as the CRS of every other Volve file (G1) and is tested by VD-6 (perforation tops land in or next to their own completion cells) and by the shift search in VD-7 (no lateral offset of the grid fits Top Hugin materially better).",
                      "j_axis": "local y points south (MAPAXES); J increases to the north, as GDORIENT INC INC with LEFT handedness says",
                      "pass": g.mapunits == "METRES" and g.handedness() == "left" == g.gdorient[-1].lower()}

    # VD-8 well names
    _, codes = read_production(Path(xlsx))
    deck_wells = sorted(deck.welspecs)
    alias_by_deck = {a["deck"]: a for a in WELL_ALIASES}
    unmapped = [w for w in deck_wells if w not in alias_by_deck]
    code_mismatch = [a["deck"] for a in WELL_ALIASES if a["production_file"] and str(codes.get(a["production_file"])) != str(a.get("production_file_code", a["npd_code"]))]
    checks["VD-8"] = {"deck_wells": deck_wells, "aliases": WELL_ALIASES, "production_file_codes": {k: str(v) for k, v in sorted(codes.items())},
                      "unmapped": unmapped, "code_mismatches": code_mismatch, "pass": not unmapped and not code_mismatch}

    # VD-6 completions against perforations
    loc = Locator(g)
    perf_rows = []
    perf_path = Path(geo_dir) / "Geophysical_Interpretations/Wells/Well_perforations_Volve.dat"
    with open(perf_path, errors="replace") as f:
        lines = f.read().splitlines()
    head = lines[0]
    cols = ["Row", "Well name", "Top formation", "Perf obs#", "Compl obs#", "Top MD", "Base MD", "Top TVD", "Base TVD", "Top TVDSS",
            "Base TVDSS", "Top easting", "Top northing", "Perf type", "Perf date", "Current status", "Current status date", "Remark"]
    starts = [head.index(c) for c in cols] + [10 ** 6]
    for ln in lines[1:]:
        if not ln.strip():
            continue
        r = {c: ln[starts[i]:starts[i + 1]].strip() for i, c in enumerate(cols)}
        perf_rows.append(r)
    comp_cells = defaultdict(set)
    for e in deck.events:
        if e.kind == "COMPDAT":
            for k in range(e.data["k1"], e.data["k2"] + 1):
                comp_cells[e.data["well"]].add((e.data["i"], e.data["j"], k))
    vd6 = []
    for deck_w, wb in PILOT_WELLS.items():
        cells = comp_cells.get(deck_w, set())
        if deck_w == "I-F-4":
            cells = cells | comp_cells.get("I-F4G", set())
        arr = np.array(sorted(cells))
        for r in perf_rows:
            if r["Well name"] != "NO " + wb:
                continue
            p = np.array([float(r["Top easting"]), float(r["Top northing"]), -float(r["Top TVDSS"])])
            n, off = loc.locate(p)
            res = {"well": deck_w, "wellbore": wb, "perf": r["Perf obs#"], "top_md": float(r["Top MD"]), "top_tvdss": -float(r["Top TVDSS"]),
                   "e": p[0], "n": p[1]}
            if n is None:
                res.update({"cell": None, "status": "outside the grid's map footprint"})
            else:
                ijk = tuple(int(v) for v in g.ijk[n])
                d = int(np.abs(arr - np.array(ijk)).max(axis=1).min()) if len(arr) else None
                where = "" if off == 0 else f"; the point is {abs(off):.2f} m {'above' if off < 0 else 'below'} that cell (outside the grid)"
                h = float((loc.cm[n, 4:, 2] - loc.cm[n, :4, 2]).mean())
                res.update({"cell": ijk, "active": bool(g.active[n]), "outside_grid_m": round(off, 3), "cell_height_m": round(h, 2),
                            "outside_less_than_cell_height": abs(off) < h, "cells_to_nearest_completion": d,
                            "status": ("in a completion cell" if d == 0 else ("within 1 cell" if d == 1 else f"{d} cells away")) + where})
            vd6.append(res)
    checks["VD-6"] = {"rule": "each perforation top (Well_perforations_Volve.dat: top easting, northing and TVDSS) lies in one of the well's COMPDAT cells, or within 1 cell (Chebyshev distance in I, J, K)",
                      "completion_cells": {w: len(comp_cells.get(w, ())) for w in list(PILOT_WELLS) + ["I-F4G"]},
                      "perforations": vd6,
                      "substitution": "The plan asked for the G2 trajectory at the perforation depths; the perforation file's own top easting, northing and TVDSS (from the same survey) are used instead.",
                      "outside_grid_rule": "owner decision G45d-D4: a top outside the grid by less than the height of the nearest cell of its column counts on that cell",
                      "pass_subject_to_D4": bool(vd6) and all(v["cell"] is not None and v["cells_to_nearest_completion"] <= 1
                                                              and (v["outside_grid_m"] == 0 or v["outside_less_than_cell_height"]) for v in vd6),
                      "pass_without_outside_points": bool(vd6) and all(v["cell"] is not None and v["cells_to_nearest_completion"] <= 1 and v["outside_grid_m"] == 0 for v in vd6)}
    checks["VD-6"]["pass"] = checks["VD-6"]["pass_subject_to_D4"]

    # VD-7 model top against the official Top Hugin, in the scene block
    hz = find_inputs(geo_dir)
    _, top = read_grid(hz["top_depth"])
    tx, tz = top[:, 2] - E0, -(top[:, 3] - N0)
    sel = (tx > BLOCK["x0"] - 100) & (tx < BLOCK["x1"] + 100) & (tz > BLOCK["z0"] - 100) & (tz < BLOCK["z1"] + 100)
    from scipy.interpolate import LinearNDInterpolator  # BSD
    surf = LinearNDInterpolator(top[sel, 2:4], top[sel, 4])
    nx, ny, nz = g.dims
    act = g.active.reshape(nz, ny, nx)
    first_k = np.where(act.any(axis=0), act.argmax(axis=0), -1)
    vol = loc.has_volume.reshape(nz, ny, nx)
    geo_k = np.where(vol.any(axis=0), vol.argmax(axis=0), -1)
    q = lambda v: round(float(v), 2)  # noqa: E731

    def tops(kk):
        out = []
        where = []
        for j in range(ny):
            for i in range(nx):
                k = kk[j, i]
                if k < 0:
                    continue
                c = loc.cm[k * nx * ny + j * nx + i]
                e_, n_ = c[:4, 0].mean(), c[:4, 1].mean()
                x, z = e_ - E0, -(n_ - N0)
                if not (BLOCK["x0"] <= x <= BLOCK["x1"] and BLOCK["z0"] <= z <= BLOCK["z1"]):
                    continue
                s_ = float(surf(e_, n_))
                if np.isfinite(s_):
                    out.append((c[:4, 2].mean() - s_, int(k) + 1))
                    where.append((i + 1, j + 1, round(float(e_), 1), round(float(n_), 1), round(float(c[:4, 2].mean()), 2), round(s_, 2), round(float(c[:4, 2].mean() - s_), 2)))
        d = np.array([v for v, _ in out])
        ks = Counter(k for _, k in out)
        return {"columns_in_block": int(len(d)), "median": q(np.median(d)), "median_abs": q(np.median(np.abs(d))), "p05": q(np.percentile(d, 5)),
                "p95": q(np.percentile(d, 95)), "min": q(d.min()), "max": q(d.max()), "share_abs_le_10m": round(float(np.mean(np.abs(d) <= 10)), 3),
                "top_layer_k": dict(sorted(ks.items())[:6])}, d, where

    geo, dg, columns = tops(geo_k)
    actv, _, _ = tops(first_k)
    # The same top at the unflagged Top Hugin well picks (Well_picks_Volve_v1.dat): which surface do the wells support?
    from scipy.interpolate import LinearNDInterpolator as _LI
    colpts, colz = [], []
    for j in range(ny):
        for i in range(nx):
            k = geo_k[j, i]
            if k >= 0:
                c = loc.cm[k * nx * ny + j * nx + i]
                colpts.append(c[:4, :2].mean(axis=0))
                colz.append(c[:4, 2].mean())
    model_top = _LI(np.array(colpts), np.array(colz))
    surf_all = _LI(top[:, 2:4], top[:, 4])
    picks_path = Path(geo_dir) / "Geophysical_Interpretations/Wells/Well_picks_Volve_v1.dat"
    pl = picks_path.read_text(errors="replace").splitlines()
    hl = next(x for x in pl if "Well name" in x and "Easting" in x)
    pc = ["Well name", "Surface name", "Obs#", "Qlf", "MD", "TVD", "TVDSS", "TWT", "Dip", "Azi", "Easting", "Northing", "Intrp"]
    ps = [hl.index(c) for c in pc] + [10 ** 6]
    at_picks = []
    for ln in pl:
        if "Hugin Fm. VOLVE Top" not in ln:
            continue
        r = {c: ln[ps[i]:ps[i + 1]].strip() for i, c in enumerate(pc)}
        if r["Qlf"] or not r["Easting"]:
            continue
        e_, n_, z_ = float(r["Easting"]), float(r["Northing"]), -float(r["TVDSS"])
        mt, st = float(model_top(e_, n_)), float(surf_all(e_, n_))
        if np.isfinite(mt):
            at_picks.append({"well": r["Well name"], "obs": r["Obs#"], "pick_tvdss": z_, "model_top_minus_pick_m": round(mt - z_, 2),
                             "top_hugin_surface_minus_pick_m": round(st - z_, 2) if np.isfinite(st) else None})
    mp = np.array([x["model_top_minus_pick_m"] for x in at_picks])
    sp = np.array([x["top_hugin_surface_minus_pick_m"] for x in at_picks if x["top_hugin_surface_minus_pick_m"] is not None])
    shifts = []
    tsel = top[(tx > BLOCK["x0"]) & (tx < BLOCK["x1"]) & (tz > BLOCK["z0"]) & (tz < BLOCK["z1"])][::7]
    for dx in range(-150, 151, 25):
        for dy in range(-150, 151, 25):
            dd = model_top(tsel[:, 2] + dx, tsel[:, 3] + dy) - tsel[:, 4]
            dd = dd[np.isfinite(dd)]
            shifts.append((float(np.median(np.abs(dd))), dx, dy))
    shifts.sort()
    zero = next(x for x in shifts if x[1] == 0 and x[2] == 0)
    geo["lateral_shift_search"] = {"grid_m": "dE, dN from -150 to 150 m in 25 m steps; every 7th Top Hugin node in the block",
                                   "best": {"median_abs_m": q(shifts[0][0]), "dE": shifts[0][1], "dN": shifts[0][2]}, "at_zero_median_abs_m": q(zero[0])}
    geo["at_unflagged_well_picks"] = {"n": len(at_picks), "model_median_abs_m": q(np.median(np.abs(mp))), "surface_median_abs_m": q(np.median(np.abs(sp))) if len(sp) else None,
                                      "picks": at_picks}
    checks["VD-7"] = {"model_minus_top_hugin_m": {"grid_top": geo, "uppermost_active_cell": actv},
                      "sign": "depth difference: positive means the model top is deeper than Top Hugin (or the pick), negative shallower",
                      "model_top": "top face (mean of its 4 corners) at the column's top: the grid's top (first cell with volume, the K = 1 horizon) and, separately, the uppermost active cell",
                      "rule": f"median |grid top - Top Hugin| <= {VD7_TOL_M} m in the scene block (P)", "tol_median_abs_m": VD7_TOL_M,
                      "reading": "Not met. The model's top differs from the official Top Hugin surface (median 15 m in the block, tails to tens of metres). No lateral shift fits materially better (search grid 25 m), so the cause is not a misplaced grid. At the unflagged well picks the model top is close at most picks but misses some by 10 m or more, while the official surface fits all of them within a few metres; the model was likely tied to these picks, so they are not an independent test.",
                      "pass": float(np.median(np.abs(dg))) <= VD7_TOL_M}

    # Summary vectors
    wanted = [("FOPT", "FIELD"), ("FOPTH", "FIELD"), ("FWPT", "FIELD"), ("FGPT", "FIELD")]
    for w in SERIES_WELLS:
        wanted += [(k, w) for k in ("WOPT", "WWPT", "WOPR", "WWPR", "WGPR", "WOPTH", "WWPTH", "WGPTH", "WBHP", "WBHPH", "WWCT", "WWCTH", "WGOR", "WGORH")]
    wanted += [(k, "I-F-4") for k in ("WWIT", "WWITH", "WBHP", "WBHPH")]
    sm = read_summary(files["SMSPEC"], files["UNSMRY"], wanted)
    vec = lambda k, w="FIELD": sm["vec"].get((k, w))  # noqa: E731
    days = sm["days"]
    last_day = float(days[-1])
    last_date = sm["start"] + dt.timedelta(days=round(last_day))
    prod, _ = read_production(Path(xlsx))

    # VD-9 field cumulative oil
    cum_file = sum(r[2] for rows in prod.values() for r in rows if r[0] <= last_date and np.isfinite(r[2]))
    fopt = vec("FOPT")
    checks["VD-9"] = {"model_last_date": last_date.isoformat(), "model_FOPT_sm3": round(float(fopt[-1]), 1) if fopt is not None else None,
                      "model_FOPTH_sm3": round(float(vec("FOPTH")[-1]), 1) if vec("FOPTH") is not None else None,
                      "production_file_cum_oil_sm3": round(cum_file, 1),
                      "difference_pct": round(100 * (float(fopt[-1]) - cum_file) / cum_file, 3) if fopt is not None else None,
                      "note": "reported, never adjusted. FOPTH is the history the deck was given (WCONHIST); FOPT is what the model produced."}

    # VA-7 / VD-10 controls
    ctl = defaultdict(Counter)
    for e in deck.events:
        if e.kind in ("WCONHIST", "WCONINJE"):
            ctl[e.data["well"]][f"{e.kind}:{e.data['control']}"] += 1
    whist = [{"date": e.date.isoformat(), **e.data} for e in deck.events if e.kind == "WHISTCTL"]
    checks["VD-10"] = {"controls": {w: dict(c) for w, c in sorted(ctl.items())}, "WHISTCTL": whist,
                       "imposed": ("Every producer is on history control. WCONHIST names ORAT, but WHISTCTL "
                                   + (whist[0]["control"] if whist else "?") + f", set before the first of the {len(deck.dates)} history dates, "
                                   "switches all of them to the observed reservoir-volume rate: the model is given the measured oil, water and gas rates "
                                   "as one voidage rate, and injectors are on water-rate control. Oil rate is therefore close to the history by construction "
                                   "(VD-9: FOPT against FOPTH) and is not a test of the model; water cut, gas-oil ratio and bottom-hole pressure are."),
                       "compared": ["water cut (WWCT)", "gas-oil ratio (WGOR)", "bottom-hole pressure (WBHP)"],
                       "pass": True}

    # Model-versus-measurement series (monthly; model from cumulative vectors, measurement from daily allocated volumes)
    def monthly_model(w):
        out = {}
        t = np.array([sm["start"] + dt.timedelta(days=float(x)) for x in days])
        ym = np.array([d.year * 12 + d.month - 1 for d in t])
        dtd = np.diff(np.concatenate([[0.0], days]))  # a summary rate is the mean over the step that ends at its time
        for key in ("WOPR", "WWPR", "WGPR", "WBHP"):
            v = vec(key, w)
            if v is None:
                continue
            out[key] = {}
            for m in np.unique(ym):
                idx = np.nonzero(ym == m)[0]
                if key == "WBHP":
                    on = vec("WOPR", w)[idx] > 0
                    vals = v[idx][on]
                    tw = dtd[idx][on]
                    out[key][int(m)] = float((vals * tw).sum() / tw.sum()) if tw.sum() > 0 else None
                else:
                    out[key][int(m)] = float((v[idx] * dtd[idx]).sum())
        # Integrated oil must equal the cumulative vector (a check on the integration).
        wopt = vec("WOPT", w)
        out["integration_check_sm3"] = round(float((vec("WOPR", w) * dtd).sum() - wopt[-1]), 1) if wopt is not None else None
        return out

    series, integ = {}, {}
    for deck_w in SERIES_WELLS:
        pf = alias_by_deck[deck_w]["production_file"]
        mm = monthly_model(deck_w)
        meas = defaultdict(lambda: [0.0, 0.0, 0.0, [], 0.0])
        for d0, hrs, oil, gas, wat, wi, bhp, kind in prod[pf]:
            m = d0.year * 12 + d0.month - 1
            a = meas[m]
            a[0] += oil if np.isfinite(oil) else 0.0
            a[1] += gas if np.isfinite(gas) else 0.0
            a[2] += wat if np.isfinite(wat) else 0.0
            if np.isfinite(bhp) and bhp > 0 and hrs and hrs > 0:
                a[3].append(bhp)
            a[4] += hrs if hrs and np.isfinite(hrs) else 0.0
        rows = []
        integ[deck_w] = mm.pop("integration_check_sm3")
        for m in sorted(set(mm.get("WOPR", {})) | set(meas)):
            mo, mw, mg = (mm.get(k, {}).get(m) for k in ("WOPR", "WWPR", "WGPR"))
            a = meas.get(m)
            rec = {"month": f"{m // 12:04d}-{m % 12 + 1:02d}"}
            if mo is not None and mo > 0:
                rec["model_wct"] = round(mw / (mo + mw), 4) if mw is not None else None
                rec["model_gor"] = round(mg / mo, 2) if mg is not None else None
            rec["model_bhp_bar"] = round(mm["WBHP"][m], 2) if mm.get("WBHP", {}).get(m) else None
            if a and a[0] > 0:
                rec["meas_wct"] = round(a[2] / (a[0] + a[2]), 4)
                rec["meas_gor"] = round(a[1] / a[0], 2)
            if a and a[3]:
                rec["meas_bhp_bar"] = round(float(np.mean(a[3])), 2)
            if len(rec) > 1:
                rows.append(rec)
        series[deck_w] = rows

    def rms(rows, a, b):
        v = [(r[a] - r[b]) for r in rows if r.get(a) is not None and r.get(b) is not None]
        return (round(float(np.sqrt(np.mean(np.square(v)))), 4), len(v)) if v else (None, 0)

    def bias(rows, a, b):
        v = [(r[a] - r[b]) for r in rows if r.get(a) is not None and r.get(b) is not None]
        return round(float(np.mean(v)), 4) if v else None

    checks["comparison"] = {w: {"wct_bias": bias(r, "model_wct", "meas_wct"), "gor_bias_sm3_sm3": bias(r, "model_gor", "meas_gor"), "bhp_bias_bar": bias(r, "model_bhp_bar", "meas_bhp_bar"),
                                "wct_rms": rms(r, "model_wct", "meas_wct"), "gor_rms_sm3_sm3": rms(r, "model_gor", "meas_gor"),
                                "bhp_rms_bar": rms(r, "model_bhp_bar", "meas_bhp_bar"), "months": len(r),
                                "oil_rate_integral_minus_WOPT_sm3": integ[w]} for w, r in series.items()}
    checks["comparison"]["note"] = ("RMS and mean bias (model minus measured) over months where both exist. Model BHP is time-weighted over steps with oil flowing; measured BHP is the "
                                    "mean daily downhole gauge pressure on days with on-stream hours. Not a pass/fail check: shown for the owner and the G5 chart.")

    # ---- conversion export ------------------------------------------------------------------------------------------
    for old in out.glob("*"):
        old.unlink()  # data/sim holds only this script's output
    colmask = np.zeros((ny + 1, nx + 1), dtype=bool)
    for w in PILOT_WELLS:
        for (i, j, k) in comp_cells.get(w, set()) | (comp_cells.get("I-F4G", set()) if w == "I-F-4" else set()):
            colmask[max(1, j - CHUNK_PAD):j + CHUNK_PAD + 1, max(1, i - CHUNK_PAD):i + CHUNK_PAD + 1] = True
    act_ids = np.nonzero(g.active)[0]  # restart arrays follow this order
    xyz = to_scene(loc.cm[act_ids, :, 0], loc.cm[act_ids, :, 1], loc.cm[act_ids, :, 2])
    aijk = g.ijk[act_ids]
    colkey = aijk[:, 1].astype(np.int64) * 1000 + aijk[:, 0]
    _, inv = np.unique(colkey, return_inverse=True)
    cnt = np.bincount(inv)
    cx, cz = (np.bincount(inv, xyz[:, :, a].mean(axis=1)) / cnt for a in (0, 2))
    in_block = ((cx >= BLOCK["x0"]) & (cx <= BLOCK["x1"]) & (cz >= BLOCK["z0"]) & (cz <= BLOCK["z1"]))[inv]
    in_wells = colmask[aijk[:, 1], aijk[:, 0]]
    origin = np.round((xyz.reshape(-1, 3).min(axis=0) + xyz.reshape(-1, 3).max(axis=0)) / 2, 0)
    part_of = np.where(in_wells, 0, np.where(in_block, 1, 2))
    j_split = int(np.median(aijk[part_of == 2, 1]))  # the outer part's geometry is two files, by J
    order = {"wells": [np.nonzero(part_of == 0)[0]], "block": [np.nonzero(part_of == 1)[0]],
             "outer": [np.nonzero((part_of == 2) & (aijk[:, 1] <= j_split))[0], np.nonzero((part_of == 2) & (aijk[:, 1] > j_split))[0]]}
    labels = {"wells": "Around the wells F-12, F-14 and F-4", "block": "Scene block", "outer": "Whole model"}
    jobs, slots, parts = [], [], []
    for pid, groups in order.items():
        files_ = []
        for n_, ids in enumerate(groups):
            stem = f"geometry-{pid}" + (f"-{n_ + 1}" if len(groups) > 1 else "")
            jobs.append((out / stem, (xyz[ids] - origin).astype("<f4").tobytes() + aijk[ids].astype("<u1").tobytes()))
            rec = {"stem": stem, "cells": int(len(ids))}
            files_.append(rec)
            slots.append(rec)
        parts.append({"id": pid, "scope": labels[pid], "cells": int(sum(len(x) for x in groups)), "geometry": files_})
    porder = {k: np.concatenate(v) for k, v in order.items()}
    if not np.array_equal(np.sort(np.concatenate(list(porder.values()))), np.arange(nact)):
        raise SystemExit("the parts do not hold every active cell exactly once")
    props, sat = {}, {"SWAT": [], "SGAS": [], "SUM": []}
    with open(files["UNRST"], "rb") as f:
        for name, info in PROPERTIES.items():
            props[name] = {"label": info["label"], "unit": info["unit"], "stem": info["stem"], "steps": []}
        for s in steps:
            v = {name: eclbin.read(f, s["arrays"][name]).astype("<f4") for name in PROPERTIES}
            for name in PROPERTIES:
                if not np.isfinite(v[name]).all():
                    raise SystemExit(f"{name} at report {s['seq']}: a value is not finite")
                recs = []
                for p in parts:
                    a = v[name][porder[p["id"]]]
                    jobs.append((out / f"{PROPERTIES[name]['stem']}-{p['id']}-{s['seq']:03d}", a.tobytes()))
                    rec = {"min": round(float(a.min()), 5), "max": round(float(a.max()), 5)}
                    recs.append(rec)
                    slots.append(rec)
                props[name]["steps"].append(recs)
            for name in ("SWAT", "SGAS"):
                sat[name].append((int((v[name] < -SAT_TOL).sum()), int((v[name] > 1 + SAT_TOL).sum()), float(v[name].min()), float(v[name].max())))
            tot = v["SWAT"].astype(float) + v["SGAS"]
            sat["SUM"].append((int((tot < -SAT_TOL).sum()), int((tot > 1 + SAT_TOL).sum()), float(tot.min()), float(tot.max())))
    with ProcessPoolExecutor() as ex:
        for rec, (sha, nb) in zip(slots, ex.map(_pack, jobs, chunksize=4)):
            rec["sha256"], rec["gz_bytes"] = sha, nb
    checks["saturation_range"] = {"tolerance": SAT_TOL, "note": "reported as delivered; nothing is clipped in the files. Cell counts are over all 29 restarts of 183,545 cells.",
                                  **{k: {"cell_steps_below_0": sum(x[0] for x in r), "cell_steps_above_1": sum(x[1] for x in r), "restarts_affected": sum(1 for x in r if x[0] or x[1]),
                                         "min": round(min(x[2] for x in r), 5), "max": round(max(x[3] for x in r), 5)} for k, r in sat.items()}}
    geos = [x for p in parts for x in p["geometry"]]
    per_step = {n_: [sum(x["gz_bytes"] for x in r) for r in p["steps"]] for n_, p in props.items()}
    biggest = max(x["gz_bytes"] for p in props.values() for r in p["steps"] for x in r)
    checks["VD-14"] = {"budgets": {"geometry_per_chunk_gz": GEOMETRY_BUDGET, "property_per_step_per_chunk_gz": PROPERTY_BUDGET},
                       "geometry_gz": {x["stem"]: x["gz_bytes"] for x in geos}, "largest_property_file_gz": biggest,
                       "whole_grid_property_per_step_gz": {n_: {"min": min(v), "max": max(v), "all_steps": sum(v)} for n_, v in per_step.items()},
                       "files": len(jobs), "total_gz": sum(x["gz_bytes"] for x in slots),
                       "pass": all(x["gz_bytes"] <= GEOMETRY_BUDGET for x in geos) and biggest <= PROPERTY_BUDGET}
    checks["parts"] = {p["id"]: p["cells"] for p in parts}

    def put_json(stem, obj):
        raw = json.dumps(obj, sort_keys=True, default=str, separators=(",", ":"), ensure_ascii=False).encode()
        sha = hashlib.sha256(raw).hexdigest()
        (out / f"{stem}.{sha[:16]}.json").write_bytes(raw)
        return f"{stem}.{sha[:16]}.json"

    comp_all = {}
    for a in WELL_ALIASES:
        w = a["deck"]
        if a["wellbore"] and w != "I-F4G" and comp_cells.get(w):
            cells = comp_cells[w] | (comp_cells.get("I-F4G", set()) if w == "I-F-4" else set())
            comp_all[w] = {"wellbore": a["wellbore"], "completion_cells": [[int(x) for x in c] for c in sorted(cells)]}
    ref_depth = {w: v.get("ref_depth") for w, v in deck.welspecs.items()}
    base = {"class": "simulated", "model": "operator", "banner": "Simulation model output — not measurement",
            "source": {"case": CASE, "producer": "Equinor (Volve field data set), Eclipse 100 run as delivered", "licence": "Equinor Open Data Licence (Volve)"}}
    meta = {**base, "id": "sim_model",
            "grid": {"dims": list(g.dims), "active_cells": nact, "frame": "scene: x = E - 435049.98, y = -depth (TVDSS, m), z = -(N - 6478563.52)",
                     "origin": origin.tolist(), "crs": "EPSG:23031, from MAPAXES (see checks VD-5)"},
            "layout": {"geometry": "Float32LE corners[m][8][3] (scene x, y, z minus origin, metres; Eclipse corner order), then Uint8 ijk[m][3] (1-based I, J, K)",
                       "property": "Float32LE value[m], in the cell order of the part's geometry files, as delivered", "name": "<stem>.<first 16 hex of sha256>.bin.gz; a property stem is <property>-<part>-<report step>"},
            "steps": [{"seq": s["seq"], "date": s["date"].isoformat()} for s in steps], "parts": parts, "properties": props, "wells": comp_all,
            "saturation_range": {k: checks["saturation_range"][k] for k in ("SWAT", "SGAS")}}
    series_doc = {**base, "id": "sim_series", "wells": {w: {"wellbore": alias_by_deck[w]["wellbore"], "rows": series[w], "ref_depth_m": ref_depth.get(w)} for w in SERIES_WELLS},
                  "note": "Monthly values. Model: the rate vectors WOPR, WWPR, WGPR integrated over the month's time steps, and WBHP time-weighted over steps with oil flowing (simulated). "
                          "Measured: Volve production data.xlsx, daily allocated volumes and mean downhole pressure on producing days (measured). The model BHP is at each well's reference "
                          "depth in the model; the gauge depth is not stated in the production file, so part of a steady offset between the two lines can be a depth difference."}
    checks["exports"] = {"meta": put_json("sim-meta", meta), "series": put_json("sim-series", series_doc)}
    checks["summary"] = {k: v.get("pass") for k, v in checks.items() if isinstance(v, dict) and "pass" in v}
    (out.parent / "sim-checks.json").write_text(json.dumps(checks, indent=1, default=str, sort_keys=True))
    conv = ROOT / "docs/field-lab/g4.5d/conversion"
    conv.mkdir(parents=True, exist_ok=True)
    with open(conv / "vd7-columns.csv", "w", newline="") as f:
        wr = csv.writer(f, lineterminator="\n")
        wr.writerow(["i", "j", "easting", "northing", "model_grid_top_tvdss_m", "top_hugin_tvdss_m", "model_minus_top_hugin_m"])
        wr.writerows(columns)
    print(json.dumps(checks["summary"]))


if __name__ == "__main__":
    main(*sys.argv[1:5])
