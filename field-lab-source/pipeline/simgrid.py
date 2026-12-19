"""Corner-point grid from an Eclipse GRID file in the old (pre-EGRID) format, and its placement on the map.

The old format stores, for every cell in natural order (I fastest, then J, then K), a COORDS record (I, J, K, global
index, active flag, and two unused integers) and a CORNERS record of 8 corners × (x, y, z). Corner order: k-top face
(i-,j-), (i+,j-), (i-,j+), (i+,j+), then the same on the k-bottom face. Coordinates are local to MAPAXES; z is depth,
positive down. Every cell has the same record layout, so the file is read with one strided numpy view instead of
1.36 million Python reads.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np

import eclbin

# Per cell: COORDS header (4+16+4), COORDS data (4+28+4), CORNERS header (4+16+4), CORNERS data (4+96+4).
_STRIDE = 24 + 36 + 24 + 104


@dataclass
class Grid:
    dims: tuple[int, int, int]
    mapaxes: np.ndarray  # 6 values: point on the y axis, origin, point on the x axis
    gdorient: list[str]
    gridunit: str
    mapunits: str
    ijk: np.ndarray  # (n, 3) one-based
    active: np.ndarray  # (n,) bool
    corners: np.ndarray  # (n, 8, 3) local x, y and depth, float64

    @property
    def n(self) -> int:
        return int(np.prod(self.dims))

    def axes(self) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """Map origin and the unit vectors of local x and y, from MAPAXES."""
        y1, o, x1 = self.mapaxes[0:2], self.mapaxes[2:4], self.mapaxes[4:6]
        ex = (x1 - o) / np.linalg.norm(x1 - o)
        ey = (y1 - o) / np.linalg.norm(y1 - o)
        return o, ex, ey

    def to_map(self, xy: np.ndarray) -> np.ndarray:
        """Local (x, y) to map easting and northing (the MAPAXES frame; EPSG:23031 for Volve, checked in the pilot)."""
        o, ex, ey = self.axes()
        return o + xy[..., :1] * ex + xy[..., 1:2] * ey

    def handedness(self) -> str:
        """'right' if local x then local y turn anticlockwise on the map (y is 90° left of x), else 'left'."""
        _, ex, ey = self.axes()
        return "right" if ex[0] * ey[1] - ex[1] * ey[0] > 0 else "left"


def load(path: str) -> Grid:
    head: dict[str, object] = {}
    first_cell = None
    with open(path, "rb") as f:
        for e in eclbin.entries(f):
            if e.name == "COORDS":
                first_cell = e.offset - 24
                break
            head[e.name] = eclbin.read(f, e)
    if first_cell is None:
        raise ValueError("no COORDS record: not an old-format GRID file")
    dims = tuple(int(v) for v in head["DIMENS"])
    n = dims[0] * dims[1] * dims[2]
    mm = np.memmap(path, dtype=np.uint8, mode="r", offset=first_cell, shape=(n * _STRIDE,)).reshape(n, _STRIDE)
    # Check every framing marker and keyword name, so a layout change can never be read silently.
    for col, want in ((0, 16), (24, 28), (60, 16), (84, 96)):
        got = mm[:, col:col + 4].copy().view(">i4").ravel()
        if not np.all(got == want):
            raise ValueError(f"GRID record layout differs from the old format at column {col}")
    if not (np.all(mm[:, 4:12] == np.frombuffer(b"COORDS  ", np.uint8)) and np.all(mm[:, 64:72] == np.frombuffer(b"CORNERS ", np.uint8))):
        raise ValueError("GRID cell records are not COORDS/CORNERS pairs")
    coords = mm[:, 28:56].copy().view(">i4").reshape(n, 7).astype(np.int64)
    corners = mm[:, 88:184].copy().view(">f4").reshape(n, 8, 3).astype(np.float64)
    expect = np.arange(1, n + 1)
    if not np.array_equal(coords[:, 3], expect):
        raise ValueError("GRID cells are not in natural order")
    return Grid(dims=dims, mapaxes=np.asarray(head["MAPAXES"], dtype=np.float64), gdorient=list(head.get("GDORIENT", [])),
                gridunit=str(head.get("GRIDUNIT", [""])[0]), mapunits=str(head.get("MAPUNITS", [""])[0]),
                ijk=coords[:, :3], active=coords[:, 4] != 0, corners=corners)
