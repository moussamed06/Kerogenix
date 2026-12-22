"""Read the one kind of TIFF the pipeline uses: the EMODnet depth crop (uncompressed, tiled, one 32-bit float per cell).

Anything else is refused, never guessed. It replaces Pillow, which was installed only for this file.
"""
import struct
import numpy as np

_TYPES = {2: "c", 3: "H", 4: "I", 12: "d"}  # ASCII, SHORT, LONG, DOUBLE


def read_float_tiff(raw: bytes):
    """Return (rows x columns float64 array, {tag number: tuple of values})."""
    end = {b"II*\0": "<", b"MM\0*": ">"}.get(raw[:4])
    if end is None:
        raise ValueError("not a TIFF file")
    at, = struct.unpack_from(end + "I", raw, 4)
    count, = struct.unpack_from(end + "H", raw, at)
    tags = {}
    for i in range(count):
        tag, kind, n = struct.unpack_from(end + "HHI", raw, at + 2 + 12 * i)
        if kind not in _TYPES:
            continue
        fmt, where = f"{end}{n}{_TYPES[kind]}", at + 10 + 12 * i
        if struct.calcsize(fmt) > 4:
            where, = struct.unpack_from(end + "I", raw, where)
        tags[tag] = struct.unpack_from(fmt, raw, where)
    # bits, compression, samples per cell, predictor, number format
    found = tuple(tags.get(t, d) for t, d in ((258, (1,)), (259, (1,)), (277, (1,)), (317, (1,)), (339, (1,))))
    if found != ((32,), (1,), (1,), (1,), (3,)) or 324 not in tags:
        raise ValueError(f"only uncompressed tiled 32-bit float TIFF is supported, found {found}")
    (w,), (h,), (tw,), (th,) = (tags[t] for t in (256, 257, 322, 323))
    across, down = -(-w // tw), -(-h // th)
    if len(tags[324]) != across * down:
        raise ValueError("tile count does not match the image size")
    out = np.empty((down * th, across * tw))
    for i, start in enumerate(tags[324]):
        r, c = divmod(i, across)
        out[r * th:(r + 1) * th, c * tw:(c + 1) * tw] = np.frombuffer(raw, end + "f4", tw * th, start).reshape(th, tw)
    return out[:h, :w], tags
