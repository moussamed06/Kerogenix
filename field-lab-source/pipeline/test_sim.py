"""G4.5d pilot tests: Eclipse readers and the simulation checks (VD-1 to VD-14).
Run: VOLVE_ECL=<Eclipse folder> python3 -m pytest -q pipeline/test_sim.py   (from field-lab-source/)

Tests marked with needs_ecl read the approved Eclipse files (G4.5a hashes); without VOLVE_ECL they skip (CI has none).
The rest use synthetic records written here and the committed exports in data/sim/ and data/sim-checks.json.
"""
import gzip
import hashlib
import json
import os
import struct
import sys
from pathlib import Path

import numpy as np
import pytest

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import build_sim as bp  # noqa: E402
import ecldeck  # noqa: E402
import eclbin  # noqa: E402
import simgrid  # noqa: E402

ROOT = HERE.parent
DATA = ROOT / "data"
ECL = os.environ.get("VOLVE_ECL", "")
needs_ecl = pytest.mark.skipif(not (ECL and Path(ECL, "VOLVE_2016.GRID").is_file()),
                               reason="Eclipse files not available: set VOLVE_ECL to the folder that holds VOLVE_2016.* (CI has none)")


def rec(b: bytes) -> bytes:
    return struct.pack(">i", len(b)) + b + struct.pack(">i", len(b))


def kw(name: str, kind: str, data) -> bytes:
    """One keyword in the Eclipse binary layout (header record, then data records of at most 1000 numbers)."""
    head = rec(name.ljust(8).encode() + struct.pack(">i", len(data)) + kind.encode())
    if kind == "CHAR":
        body = b"".join(rec(b"".join(s.ljust(8).encode() for s in data[i:i + 105])) for i in range(0, len(data), 105))
    else:
        fmt = {"INTE": ">i4", "REAL": ">f4", "DOUB": ">f8"}[kind]
        a = np.asarray(data, dtype=fmt)
        body = b"".join(rec(a[i:i + 1000].tobytes()) for i in range(0, len(a), 1000))
    return head + body


def checks():
    p = DATA / "sim-checks.json"
    assert p.exists(), "run pipeline/build_sim.py first"
    return json.loads(p.read_text())


# ---- reader -----------------------------------------------------------------------------------------------------
def test_reader_splits_long_arrays_into_1000_number_records(tmp_path):
    f = tmp_path / "x.INIT"
    f.write_bytes(kw("INTEHEAD", "INTE", list(range(411))) + kw("PORO", "REAL", np.linspace(0, 1, 2500)) + kw("NAMES", "CHAR", ["A", "BB"]))
    ix = eclbin.index(str(f))
    assert [(e.name, e.count, e.kind) for e in ix] == [("INTEHEAD", 411, "INTE"), ("PORO", 2500, "REAL"), ("NAMES", 2, "CHAR")]
    with open(f, "rb") as h:
        poro = eclbin.read(h, ix[1])
        assert poro.dtype == np.float32 and len(poro) == 2500 and poro[-1] == pytest.approx(1.0)
        assert eclbin.read(h, ix[2]) == ["A", "BB"]


def test_reader_rejects_broken_framing(tmp_path):
    good = kw("PORO", "REAL", [0.1, 0.2])
    f = tmp_path / "bad.INIT"
    f.write_bytes(good[:-1] + b"\x00")
    with pytest.raises(ValueError):
        eclbin.index(str(f))


def cube_grid(tmp_path, nx=2, ny=2, nz=2, active=None):
    """An old-format GRID file of unit-ish cells (dx = 50, dy = 50, dz = 10), J increasing with local y."""
    parts = [kw("DIMENS", "INTE", [nx, ny, nz]), kw("GRIDUNIT", "CHAR", ["METRES", ""]),
             kw("MAPAXES", "REAL", [1000.0, 2000.0, 1000.0, 1000.0, 2000.0, 1000.0]), kw("MAPUNITS", "CHAR", ["METRES"])]
    n = 0
    for k in range(nz):
        for j in range(ny):
            for i in range(nx):
                n += 1
                a = 1 if active is None else active[n - 1]
                corners = []
                for kk in (k, k + 1):
                    for jj in (j, j + 1):
                        for ii in (i, i + 1):
                            corners += [ii * 50.0, jj * 50.0, 3000.0 + kk * 10.0]
                parts.append(kw("COORDS", "INTE", [i + 1, j + 1, k + 1, n, a, 0, 0]))
                parts.append(kw("CORNERS", "REAL", corners))
    p = tmp_path / "T.GRID"
    p.write_bytes(b"".join(parts))
    return p


def test_grid_reader_and_placement(tmp_path):
    g = simgrid.load(str(cube_grid(tmp_path, active=[1, 0, 1, 1, 1, 1, 1, 1])))
    assert g.dims == (2, 2, 2) and g.n == 8 and int(g.active.sum()) == 7
    # MAPAXES origin (1000, 1000), x along east, y along north: right-handed
    assert g.handedness() == "right"
    assert np.allclose(g.to_map(np.array([[50.0, 50.0]])), [[1050.0, 1050.0]])


def test_locator_finds_cells_and_reports_points_outside(tmp_path):
    g = simgrid.load(str(cube_grid(tmp_path)))
    loc = bp.Locator(g)
    n, off = loc.locate(np.array([1060.0, 1010.0, 3015.0]))  # i = 2, j = 1, k = 2
    assert tuple(g.ijk[n]) == (2, 1, 2) and off == 0
    n, off = loc.locate(np.array([1060.0, 1010.0, 2999.0]))  # 1 m above the grid
    assert tuple(g.ijk[n]) == (2, 1, 1) and off == pytest.approx(-1.0)
    assert loc.locate(np.array([5000.0, 5000.0, 3005.0])) == (None, None)


# ---- deck ---------------------------------------------------------------------------------------------------------
DECK = """RUNSPEC
TITLE
A title line with GRID in it
DIMENS
 2 2 2 /
OIL
WATER
METRIC
START
 1 'JAN' 2008 /
GRID
INCLUDE
 'not_read.grdecl' /
SCHEDULE
WELSPECS
 'P-1' 'G' 1 2 1* 'OIL' /
/
COMPDAT
 'P-1' 0 0 1 2 'OPEN' 2* 0.2 3* 'Z' / text after the slash is a comment
/
WCONHIST
 'P-1' 'OPEN' 'ORAT' 100 3* /
/
DATES
 1 'FEB' 2008 /
 1 'JLY' 2008 /
/
END
DATES
 1 'AUG' 2008 /
/
"""


def test_deck_reader(tmp_path):
    p = tmp_path / "T.DATA"
    p.write_text(DECK)
    d = ecldeck.read(p)
    assert d.runspec["units"] == "METRIC" and d.runspec["DIMENS"][:3] == ["2", "2", "2"]
    assert [x.isoformat() for x in d.dates] == ["2008-02-01", "2008-07-01"], "reading stops at END"
    comp = [e.data for e in d.events if e.kind == "COMPDAT"]
    assert comp == [{"well": "P-1", "i": 1, "j": 2, "k1": 1, "k2": 2, "status": "OPEN", "dir": "Z"}], "0 takes the WELSPECS head"
    assert [e.data["control"] for e in d.events if e.kind == "WCONHIST"] == ["ORAT"]
    assert "not_read.grdecl" in d.includes


def test_repeat_counts():
    assert ecldeck.expand(["'A'", "2*", "3*0.5", "7"]) == ["A", None, None, "0.5", "0.5", "0.5", "7"]


# ---- committed exports --------------------------------------------------------------------------------------------
def test_checks_pass_or_are_reported():
    c = checks()
    for k in ("VD-1", "VD-2", "VD-3", "VD-4", "VD-5", "VD-6", "VD-8", "VD-10"):
        assert c[k]["pass"] is True, k
    assert c["VD-7"]["pass"] is False and c["VD-14"]["pass"] is True, "VD-7 is not met and accepted with conditions (G45d-D2)"
    assert c["VD-9"]["difference_pct"] is not None


def model():
    p = next(DATA.glob("sim/sim-meta.*.json"))
    raw = p.read_bytes()
    assert p.name == f"sim-meta.{hashlib.sha256(raw).hexdigest()[:16]}.json"
    return json.loads(raw)


def body(stem, f):
    gz = (DATA / "sim" / f"{stem}.{f['sha256'][:16]}.bin.gz").read_bytes()
    assert hashlib.sha256(gz).hexdigest() == f["sha256"] and len(gz) == f["gz_bytes"], stem
    return gzip.decompress(gz)


def geometry(m):
    """Corners and ijk of every part, in the order of the parts."""
    c, ijk = [], []
    for p in m["parts"]:
        for f in p["geometry"]:
            b, n = body(f["stem"], f), f["cells"]
            assert len(b) == n * 99
            c.append(np.frombuffer(b[:n * 96], "<f4").reshape(n, 8, 3))
            ijk.append(np.frombuffer(b[n * 96:], np.uint8).reshape(n, 3))
    return np.concatenate(c), np.concatenate(ijk)


def test_every_export_matches_the_meta():
    m = model()
    assert m["class"] == "simulated" and m["model"] == "operator" and m["banner"] == "Simulation model output — not measurement"
    assert len(m["steps"]) == 29 and [m["steps"][0]["seq"], m["steps"][-1]["seq"]] == [0, 333]
    n_files = sum(len(p["geometry"]) for p in m["parts"])
    for prop in m["properties"].values():
        for s, row in zip(m["steps"], prop["steps"]):
            for p, f in zip(m["parts"], row):
                v = np.frombuffer(body(f"{prop['stem']}-{p['id']}-{s['seq']:03d}", f), "<f4")
                assert len(v) == p["cells"] and np.isfinite(v).all()
                assert v.min() == pytest.approx(f["min"], abs=1e-3) and v.max() == pytest.approx(f["max"], abs=1e-3)
                n_files += 1
    assert n_files == len(list(DATA.glob("sim/*.bin.gz"))) == checks()["VD-14"]["files"]


def test_geometry_holds_every_active_cell_once_and_none_is_flat():
    """VD-12: only active cells are exported (so inactive cells are never drawn)."""
    c, ijk = geometry(model())
    assert len(c) == 183545 and len(np.unique(ijk, axis=0)) == 183545
    assert ((c[:, :4, 1] - c[:, 4:, 1]).max(axis=1) > 0).all()  # y = -depth, so top minus bottom


def test_cell_volume():
    x, y, z = np.meshgrid([0.0, 10.0], [0.0, 20.0], [0.0, 3.0], indexing="ij")
    box = np.array([[x[i, j, k], y[i, j, k], z[i, j, k]] for k in (0, 1) for j in (0, 1) for i in (0, 1)])
    wedge = box.copy()
    wedge[[1, 3], 2] = 3.0  # the top closes onto the bottom on one side: half the volume
    assert bp.cell_volumes(np.stack([box, wedge])) == pytest.approx([600.0, 300.0])


def test_deck_values_repeat_counts(tmp_path):
    p = tmp_path / "P"
    p.write_text("-- a comment\nPORO\n 2*0.25 0.1 -- note\n 3*0 /\n")
    assert bp.deck_values(p, "PORO", 6).tolist() == [0.25, 0.25, 0.1, 0, 0, 0]
    with pytest.raises(SystemExit):
        bp.deck_values(p, "PORO", 7)


# ---- raw files ----------------------------------------------------------------------------------------------------
@needs_ecl
def test_raw_grid_counts():
    g = simgrid.load(str(Path(ECL, "VOLVE_2016.GRID")))
    assert g.dims == (108, 100, 63) and int(g.active.sum()) == 183545 and g.handedness() == "left"
    assert int(eclbin.first(str(Path(ECL, "VOLVE_2016.INIT")), "INTEHEAD")[11]) == 183545


@needs_ecl
def test_exports_equal_the_raw_run():
    """Read back three report steps and all geometry, and compare with the run's own files cell by cell (matched by I, J, K)."""
    m = model()
    c, ijk = geometry(m)
    g = simgrid.load(str(Path(ECL, "VOLVE_2016.GRID")))
    rank = np.full(g.dims, -1, dtype=int)
    act = g.ijk[g.active]
    rank[act[:, 0] - 1, act[:, 1] - 1, act[:, 2] - 1] = np.arange(len(act))
    order = rank[ijk[:, 0].astype(int) - 1, ijk[:, 1].astype(int) - 1, ijk[:, 2].astype(int) - 1]
    depth = -(c[:, :, 1] + m["grid"]["origin"][1])
    assert np.abs(depth - g.corners[g.active][order][:, :, 2]).max() < 1e-3
    path = str(Path(ECL, "VOLVE_2016.UNRST"))
    seqs = [s["seq"] for s in m["steps"]]
    found = {}
    with open(path, "rb") as f:
        for e in eclbin.entries(f):
            found.setdefault(e.name.strip(), []).append(e)
        for name, prop in m["properties"].items():
            for i in (0, 14, 28):
                raw = eclbin.read(f, found[name][i]).astype("<f4")
                got = np.concatenate([np.frombuffer(body(f"{prop['stem']}-{p['id']}-{seqs[i]:03d}", x), "<f4") for p, x in zip(m["parts"], prop["steps"][i])])
                assert np.array_equal(got, raw[order]), (name, seqs[i])
