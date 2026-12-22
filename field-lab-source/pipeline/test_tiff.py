import struct
import sys
from pathlib import Path

import numpy as np
import pytest

sys.path.insert(0, str(Path(__file__).parent))
from tiff import read_float_tiff  # noqa: E402


def make(z, tw, th, compression=1):
    h, w = z.shape
    across, down = -(-w // tw), -(-h // th)
    pad = np.full((down * th, across * tw), -9999.0)
    pad[:h, :w] = z
    tiles = [pad[r * th:(r + 1) * th, c * tw:(c + 1) * tw].astype("<f4").tobytes() for r in range(down) for c in range(across)]
    n, size = len(tiles), tw * th * 4
    rows = [(256, 4, (w,)), (257, 4, (h,)), (258, 3, (32,)), (259, 3, (compression,)), (277, 3, (1,)), (322, 4, (tw,)), (323, 4, (th,)),
            (324, 4, None), (339, 3, (3,)), (34264, 12, tuple(float(i) for i in range(16)))]
    extra = 8 + 2 + 12 * len(rows) + 4
    data = extra + 4 * n + 128
    body = struct.pack("<H", len(rows))
    for tag, kind, v in rows:
        if tag == 324:
            v = tuple(data + i * size for i in range(n))
        inline = struct.pack(f"<{len(v)}{'H' if kind == 3 else 'I'}", *v).ljust(4, b"\0") if kind != 12 else b""
        body += struct.pack("<HHI", tag, kind, len(v)) + (inline if len(inline) == 4 else struct.pack("<I", extra if tag == 324 else extra + 4 * n))
        if tag == 324:
            offs = struct.pack(f"<{n}I", *v)
    return b"II*\0" + struct.pack("<I", 8) + body + b"\0" * 4 + offs + struct.pack("<16d", *range(16)) + b"".join(tiles)


def test_reads_tiles_and_tags():
    z = np.arange(35.0).reshape(5, 7) / 4  # 7 x 5 cells in 4 x 4 tiles: four tiles, two edges padded
    got, tags = read_float_tiff(make(z, 4, 4))
    assert np.array_equal(got, z)
    assert tags[34264] == tuple(float(i) for i in range(16))


@pytest.mark.parametrize("raw", [b"\x89PNG", make(np.zeros((4, 4)), 2, 2, compression=5)])
def test_refuses_anything_else(raw):
    with pytest.raises(ValueError):
        read_float_tiff(raw)
