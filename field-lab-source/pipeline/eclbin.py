"""Reader for Eclipse binary output files (GRID, INIT, UNRST, SMSPEC, UNSMRY, RFT).

Written for this project (MIT), so no GPL or LGPL reader (resdata, OPM, resfo) is needed (validation matrix VD-11).

Format, as written by Eclipse 100 with UNIFOUT and not FMTOUT: big-endian Fortran sequential records, each framed by a
4-byte length before and after. A keyword is a 16-byte header record (8-character name, int32 count, 4-character type)
followed by its data in records of at most 1000 numbers or 105 strings. Types: INTE (int32), REAL (float32), DOUB
(float64), LOGI (int32, nonzero is true), CHAR (8-character strings), C0nn (nn-character strings) and MESS (no data).
"""
from __future__ import annotations

import struct
from dataclasses import dataclass
from typing import BinaryIO, Iterator

import numpy as np

_NUM = {"INTE": (">i4", 4), "REAL": (">f4", 4), "DOUB": (">f8", 8), "LOGI": (">i4", 4)}


@dataclass(frozen=True)
class Entry:
    """One keyword: its name, element count, type, and the byte offset of its first data record (header excluded)."""
    name: str
    count: int
    kind: str
    offset: int


def _block(kind: str) -> tuple[int, int]:
    """(elements per record, bytes per element) for a type."""
    if kind in _NUM:
        return 1000, _NUM[kind][1]
    if kind == "CHAR":
        return 105, 8
    if kind.startswith("C0"):
        return 105, int(kind[1:])
    if kind == "MESS":
        return 1, 0
    raise ValueError(f"unknown Eclipse type {kind!r}")


def _rec(f: BinaryIO) -> bytes | None:
    head = f.read(4)
    if not head:
        return None
    if len(head) != 4:
        raise ValueError("truncated record marker")
    (n,) = struct.unpack(">i", head)
    data = f.read(n)
    tail = f.read(4)
    if len(data) != n or tail != head:
        raise ValueError(f"record framing broken at byte {f.tell()}")
    return data


def _skip_data(f: BinaryIO, count: int, kind: str) -> None:
    per, size = _block(kind)
    left = count
    while left > 0:
        k = min(per, left)
        (n,) = struct.unpack(">i", f.read(4))
        if n != k * size:
            raise ValueError(f"data record of {n} bytes where {k * size} were expected at byte {f.tell()}")
        f.seek(n, 1)
        if f.read(4) != struct.pack(">i", n):
            raise ValueError("data record framing broken")
        left -= k


def entries(f: BinaryIO) -> Iterator[Entry]:
    """Every keyword in file order, without reading the data (it is skipped by seeking)."""
    f.seek(0)
    while True:
        h = _rec(f)
        if h is None:
            return
        if len(h) != 16:
            raise ValueError(f"header record of {len(h)} bytes at byte {f.tell()}")
        name = h[:8].decode("ascii").strip()
        (count,) = struct.unpack(">i", h[8:12])
        kind = h[12:16].decode("ascii")
        off = f.tell()
        _skip_data(f, count, kind)
        yield Entry(name, count, kind, off)


def read(f: BinaryIO, e: Entry):
    """The data of one keyword: a numpy array for numbers (bool for LOGI), a list of stripped strings for text."""
    f.seek(e.offset)
    per, size = _block(e.kind)
    if e.kind == "MESS":
        return None
    chunks: list[bytes] = []
    left = e.count
    while left > 0:
        k = min(per, left)
        d = _rec(f)
        if d is None or len(d) != k * size:
            raise ValueError(f"short data for {e.name}")
        chunks.append(d)
        left -= k
    raw = b"".join(chunks)
    if e.kind in _NUM:
        a = np.frombuffer(raw, dtype=_NUM[e.kind][0])
        return a != 0 if e.kind == "LOGI" else a.astype(a.dtype.newbyteorder("="))
    return [raw[i:i + size].decode("ascii", "replace").strip() for i in range(0, len(raw), size)]


def index(path: str) -> list[Entry]:
    with open(path, "rb") as f:
        return list(entries(f))


def first(path: str, name: str):
    """The data of the first keyword with this name in a file."""
    with open(path, "rb") as f:
        for e in entries(f):
            if e.name == name:
                return read(f, e)
    raise KeyError(name)
