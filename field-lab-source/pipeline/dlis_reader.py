"""A small reader for DLIS files (API RP 66 version 1), written for this repository from the published standard.

It reads what the six files of M2d hold: one logical file, unencrypted, one frame type, one number per channel and depth.
Anything else is refused with a ValueError, never guessed. No code of dlisio (LGPL-3.0) is used; dlisio was run once, outside
the repository, to compare every value (docs/field-lab/m2/M2d-log-tracks-report.md).
"""
import struct
from pathlib import Path

import numpy as np

FIXED = {2: ">f4", 7: ">f8", 12: ">i1", 13: ">i2", 14: ">i4", 15: ">u1", 16: ">u2", 17: ">u4"}   # representation code -> numpy type
SUL = 80   # bytes of the storage unit label


class _Bytes:
    def __init__(self, b):
        self.b, self.i = b, 0

    def take(self, n):
        if self.i + n > len(self.b):
            raise ValueError("record ends too early")
        self.i += n
        return self.b[self.i - n:self.i]

    def u8(self):
        return self.take(1)[0]

    def uvari(self):
        a = self.u8()
        if a < 0x80:
            return a
        if a < 0xC0:
            return ((a & 0x3F) << 8) | self.u8()
        return ((a & 0x3F) << 24) | int.from_bytes(self.take(3), "big")

    def ident(self):
        return self.take(self.u8()).decode("latin-1")

    def obname(self):
        return (self.uvari(), self.u8(), self.ident())

    def value(self, code):
        if code in FIXED:
            dt = np.dtype(FIXED[code])
            return np.frombuffer(self.take(dt.itemsize), dt)[0].item()
        if code in (18, 22):
            return self.uvari()
        if code in (19, 27):
            return self.ident()
        if code == 20:
            return self.take(self.uvari()).decode("latin-1")
        if code == 21:
            y, tm, d, h, mn, s, ms = struct.unpack(">BBBBBBH", self.take(8))
            return f"{1900 + y:04d}-{tm & 15:02d}-{d:02d}T{h:02d}:{mn:02d}:{s:02d}"
        if code == 23:
            return self.obname()
        if code == 24:
            return (self.ident(), self.obname())
        if code == 26:
            return self.u8()
        raise ValueError(f"representation code {code} is not supported")


def records(blob):
    """Yield (explicit?, type, body) for every logical record: segments joined, trailers and padding removed."""
    if len(blob) < SUL or blob[4:9] != b"V1.00" or blob[9:15] != b"RECORD":
        raise ValueError("not a DLIS (RP 66 V1) file")
    i, parts, head = SUL, [], None
    while i < len(blob):
        n = int.from_bytes(blob[i:i + 2], "big")
        if n < 20 or blob[i + 2:i + 4] != b"\xff\x01" or i + n > len(blob):
            raise ValueError(f"bad visible record at byte {i}")
        j, end = i + 4, i + n
        while j < end:
            m, attr, typ = struct.unpack(">HBB", blob[j:j + 4])
            if m < 16 or j + m > end:
                raise ValueError(f"bad segment at byte {j}")
            if attr & 0x18:
                raise ValueError("encrypted record")
            stop = j + m - (2 if attr & 0x02 else 0) - (2 if attr & 0x04 else 0)
            if attr & 0x01:
                stop -= blob[stop - 1]
            if bool(attr & 0x40) != bool(head):
                raise ValueError(f"broken chain of segments at byte {j}")
            head = head or (bool(attr & 0x80), typ)
            parts.append(blob[j + 4:stop])
            if not attr & 0x20:
                yield (*head, b"".join(parts))
                parts, head = [], None
            j += m
        i = end
    if head:
        raise ValueError("the last record is cut off")


def parse_set(body):
    """One explicitly formatted record -> (set type, [(object name, {label: {'values', 'units'}})])."""
    r = _Bytes(body)
    c = r.u8()
    if c >> 5 not in (5, 6, 7):
        raise ValueError("a record does not start with a set")
    typ = r.ident() if c & 0x10 else ""
    if c & 0x08:
        r.ident()
    template, objects = [], []

    def attribute(c, base):
        a = dict(base)
        if c & 0x10:
            a["label"] = r.ident()
        if c & 0x08:
            a["count"] = r.uvari()
        if c & 0x04:
            a["code"] = r.u8()
        if c & 0x02:
            a["units"] = r.ident()
        if c & 0x01:
            a["values"] = [r.value(a["code"]) for _ in range(a["count"])]
        return a

    column = 0
    while r.i < len(body):
        c = r.u8()
        role = c >> 5
        if role == 3:
            objects.append((r.obname(), {t["label"]: t for t in template}))
            column = 0
        elif role in (0, 1, 2):
            if not objects:
                template.append({**attribute(c, {"label": "", "count": 1, "code": 19, "units": "", "values": []}), "fixed": role == 2})
                continue
            while column < len(template) and template[column]["fixed"]:
                column += 1
            if column >= len(template):
                raise ValueError("more attributes than the template has")
            t = template[column]
            objects[-1][1][t["label"]] = {**t, "values": []} if role == 0 else attribute(c, t)
            column += 1
        else:
            raise ValueError(f"unexpected component {c:#x}")
    return typ, objects


def read_dlis(path):
    """{'channels': [{'name', 'long_name', 'units', 'values'}] (the first is the index), 'parameters': {name: values}, 'origin': {...}}.
    Values are as stored: no null handling, no unit conversion."""
    channels, frames, params, origins, rows = {}, [], {}, [], {}
    for explicit, typ, body in records(Path(path).read_bytes()):
        if explicit:
            name, objs = parse_set(body)
            if name == "CHANNEL":
                channels.update(objs)
            elif name == "FRAME":
                frames += objs
            elif name == "ORIGIN":
                origins += objs
            elif name == "PARAMETER":
                params.update({o[2]: a["VALUES"]["values"] for o, a in objs if a.get("VALUES", {}).get("values")})
        elif typ == 0:
            r = _Bytes(body)
            fr, k = r.obname(), r.uvari()
            rows.setdefault(fr, []).append((k, body[r.i:]))
    if len(origins) != 1 or len(frames) != 1 or set(rows) != {frames[0][0]}:
        raise ValueError(f"expected one logical file with one frame type, found {len(origins)} origins, {len(frames)} frames, data for {len(rows)}")
    names = frames[0][1]["CHANNELS"]["values"]
    fields = []
    for n in names:
        a = channels[n]
        if any(d != 1 for d in a["DIMENSION"]["values"]):
            raise ValueError(f"channel {n[2]} holds more than one number per depth")
        fields.append((n[2], FIXED[a["REPRESENTATION-CODE"]["values"][0]]))
    dt = np.dtype(fields)
    data = rows[frames[0][0]]
    if [k for k, _ in data] != list(range(1, len(data) + 1)):
        raise ValueError("frame numbers do not run 1, 2, 3 ...")
    if any(len(b) != dt.itemsize for _, b in data):
        raise ValueError("a frame does not have the size its channels need")
    table = np.frombuffer(b"".join(b for _, b in data), dt)
    one = lambda a, k: (a.get(k, {}).get("values") or [""])[0]   # noqa: E731
    return {"channels": [{"name": n[2], "long_name": str(one(channels[n], "LONG-NAME")), "units": str(one(channels[n], "UNITS")), "values": table[n[2]].astype(float)} for n in names],
            "parameters": params, "origin": {k: one(origins[0][1], k) for k in ("WELL-NAME", "FIELD-NAME", "PRODUCER-NAME", "FILE-SET-NAME", "CREATION-TIME")}}
