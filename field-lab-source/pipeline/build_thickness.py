"""G4.5b: gross true vertical thickness (TVT) of the Hugin Formation from the official Top and Base depth horizons.

Usage (from field-lab-source/):
  python3 -I pipeline/build_thickness.py <folder holding Geophysical_Interpretations/> data/ [--archive raw.zip]
Writes data/thickness.<gz16>.bin.gz, data/thickness-meta.<sha16>.json and data/thickness-checks.json (then npm run manifest).
Raw files are read in place and never copied.

Served file and hash convention (transfer budget 300 KB; the app never relies on HTTP Content-Encoding):
  * The binary below is shipped only as a deterministic gzip (gzip level 9, mtime 0, no file name in the header).
  * The .gz file is named by the first 16 hex of the SHA-256 of the .gz bytes; that is the hash the manifest records and the
    app checks first (THICKNESS_VERSION in src/data/meta.ts is the same full hash).
  * The meta JSON keeps the SHA-256 and length of the decompressed (raw) bytes in layout.sha256 / layout.bytes, and describes the
    served file in layout.served. The raw bytes carry the name thickness.<raw16>.bin (raw16 = first 16 hex of layout.sha256) in layout.file;
    that file is not shipped. The app decompresses with DecompressionStream('gzip') and checks the length and the raw SHA-256.
  * The compressed bytes depend on the zlib build; the raw bytes do not. If another zlib changes the .gz, the raw hash stays and only
    the .gz hash (and so THICKNESS_VERSION) is re-issued.

TVT = Base - Top at identical IL/XL nodes, metres, positive down. Values below zero are real in the data
(Base picked above Top near fault F3) and are kept exactly as they are.
Binary layout (little-endian): three Uint16 arrays (top, base, tvt), each rows x cols, row = inline, column = crossline.
Code 0 = no node; code c >= 1 decodes to offset + (c - 1) * scale.
"""
import gzip
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from horizons import (BLOCK, E0, EQ, N0, WINDOW_A, common_tvt, find_inputs, header_crs, read_grid, sha256_file,
                      to_scene_xz, tvt_stats)

LABEL = "true vertical thickness (TVT), gross; not stratigraphic thickness"
MAX_ERR_M = 0.005  # VB-11
GZIP_LEVEL = 9


def gzip_bytes(blob):
    """Deterministic gzip: fixed level, mtime 0, no embedded file name."""
    return gzip.compress(blob, compresslevel=GZIP_LEVEL, mtime=0)


def quantise(v):
    lo, hi = float(v.min()), float(v.max())
    scale = (hi - lo) / 65534.0
    code = np.rint((v - lo) / scale).astype(np.int64) + 1
    return code.astype(np.uint16), lo, scale


def dequantise(code, lo, scale):
    return lo + (code.astype(np.float64) - 1.0) * scale


def grid_facts(g):
    ils, xls = np.unique(g[:, 0]), np.unique(g[:, 1])
    k = {(int(a), int(b)): i for i, (a, b) in enumerate(g[:, :2])}
    sp = {}
    for step in (1, 2, 4):
        for ax, d in (("IL", (step, 0)), ("XL", (0, step))):
            ds = [float(np.hypot(*(g[k[(a + d[0], b + d[1])], 2:4] - g[i, 2:4]))) for (a, b), i in list(k.items())[:4000] if (a + d[0], b + d[1]) in k]
            sp[f"{ax}+{step}"] = [round(min(ds), 3), round(max(ds), 3)]
    return {"nodes": int(len(g)), "il": [int(ils[0]), int(ils[-1])], "xl": [int(xls[0]), int(xls[-1])],
            "il_steps": sorted({int(x) for x in np.diff(ils)}), "xl_steps": sorted({int(x) for x in np.diff(xls)}),
            "spacing_m_min_max_by_index_step": sp, "z_min": float(g[:, 4].min()), "z_max": float(g[:, 4].max())}


def stats_block(top, base, box):
    c = common_tvt(top, base, box)
    return {"common_nodes": int(len(c["it"])), "top_only": c["top_only"], "base_only": c["base_only"],
            **{k: round(v, 4) if isinstance(v, float) else v for k, v in tvt_stats(c["tvt"]).items()}}


def main(raw_dir, out_dir, archive=None):
    I = find_inputs(raw_dir)
    G, H = {}, {}
    for k in ("top_depth", "base_depth", "top_twt", "base_twt"):
        H[k], G[k] = read_grid(I[k])
    crs = {k: header_crs(H[k]) for k in H}
    assert len({v for v in crs.values()}) == 1, crs
    crs_name, epsg = crs["top_depth"]

    # ---- the block export ----
    c = common_tvt(G["top_depth"], G["base_depth"], BLOCK)
    il, xl = c["keys"][:, 0], c["keys"][:, 1]
    il0, xl0 = int(il.min()), int(xl.min())
    rows, cols = int(il.max()) - il0 + 1, int(xl.max()) - xl0 + 1
    x, z = to_scene_xz(c["e"], c["n"])
    A = np.c_[np.ones(len(il)), il - il0, xl - xl0]
    cx, *_ = np.linalg.lstsq(A, x, rcond=None); cz, *_ = np.linalg.lstsq(A, z, rcond=None)
    fit_err = float(np.max(np.hypot(A @ cx - x, A @ cz - z)))
    arrays, q = {}, {}
    for name, v in (("top", c["top_z"]), ("base", c["base_z"]), ("tvt", c["tvt"])):
        code, lo, scale = quantise(v)
        full = np.zeros((rows, cols), dtype=np.uint16); full[il - il0, xl - xl0] = code
        arrays[name] = full
        q[name] = {"offset": lo, "scale": scale, "max_error_m": float(np.max(np.abs(dequantise(code, lo, scale) - v)))}
    blob = b"".join(arrays[n].astype("<u2").tobytes() for n in ("top", "base", "tvt"))
    raw_sha = hashlib.sha256(blob).hexdigest()
    binname = f"thickness.{raw_sha[:16]}.bin"          # name of the decompressed bytes (not shipped)
    gz = gzip_bytes(blob)
    gz_sha = hashlib.sha256(gz).hexdigest()
    gzname = f"thickness.{gz_sha[:16]}.bin.gz"         # the served file, named by its own hash
    out = Path(out_dir)
    for old in list(out.glob("thickness.*.bin")) + list(out.glob("thickness.*.bin.gz")):
        old.unlink()
    for old in out.glob("thickness-meta.*.json"):
        old.unlink()
    (out / gzname).write_bytes(gz)

    # ---- checks ----
    d_all = common_tvt(G["top_depth"], G["base_depth"])
    t_all = common_tvt(G["top_twt"], G["base_twt"])
    twt = {tuple(k): v for k, v in zip(t_all["keys"].tolist(), t_all["tvt"])}

    def vb6(box):
        cc = common_tvt(G["top_depth"], G["base_depth"], box)
        neg = [tuple(k) for k, v in zip(cc["keys"].tolist(), cc["tvt"]) if v < 0]
        avail = [k for k in neg if k in twt]
        both = sum(1 for k in avail if twt[k] < 0)
        dmap = {tuple(k): v for k, v in zip(cc["keys"].tolist(), cc["tvt"])}
        rest = [k for k in avail if twt[k] >= 0]   # negative in depth, not negative in TWT
        out = {"depth_negative": len(neg), "with_twt_node": len(avail), "without_twt_node": len(neg) - len(avail),
               "also_negative_in_twt": both,
               "share_of_those_with_twt_node": round(both / len(avail), 4), "share_of_all_depth_negative": round(both / len(neg), 4)}
        if rest:
            tw = np.array([twt[k] for k in rest]); dp = np.array([dmap[k] for k in rest])
            out["not_negative_in_twt"] = {"nodes": len(rest),
                "twt_ms_min_median_max": [round(float(x), 2) for x in (tw.min(), np.median(tw), tw.max())],
                "depth_m_min_median_max": [round(float(x), 2) for x in (dp.min(), np.median(dp), dp.max())]}
        return out

    checks = {
        "stage": "G4.5b", "frame": {"E0": E0, "N0": N0}, "scene_block": BLOCK, "reference_window_A": WINDOW_A,
        "grids": {k: grid_facts(G[k]) for k in G},
        "crs": {"header_name": crs_name, "epsg": epsg},
        "max_xy_mismatch_m": {"depth_top_vs_base_same_IL_XL_field_wide": d_all["xy_mismatch"],
                              "twt_top_vs_base_same_IL_XL_field_wide": t_all["xy_mismatch"]},
        "field_wide": {"common_nodes": int(len(d_all["it"])), "top_only": d_all["top_only"], "base_only": d_all["base_only"], **tvt_stats(d_all["tvt"])},
        "scene_block_stats": stats_block(G["top_depth"], G["base_depth"], BLOCK),
        "reference_window_A_stats": stats_block(G["top_depth"], G["base_depth"], WINDOW_A),
        "vb6_negative_depth_nodes_also_negative_in_twt": {"field_wide": vb6(None), "reference_window_A": vb6(WINDOW_A), "scene_block": vb6(BLOCK)},
        "export": {"file": binname, "bytes": len(blob), "served_file": gzname, "served_bytes": len(gz), "rows": rows, "cols": cols, "il0": il0, "xl0": xl0,
                   "nodes": int(len(il)), "cells_without_node": rows * cols - int(len(il)), "affine_fit_max_error_m": round(fit_err, 4)},
        "quantisation_max_error_m": {k: v["max_error_m"] for k, v in q.items()},
        "quantisation_limit_m": MAX_ERR_M,
    }
    assert max(checks["quantisation_max_error_m"].values()) <= MAX_ERR_M
    (out / "thickness-checks.json").write_text(json.dumps(checks, indent=1) + "\n")

    # ---- provenance ----
    inputs = [{"role": k, "path": str(I[k].relative_to(raw_dir)), "sha256": sha256_file(I[k]), "bytes": I[k].stat().st_size} for k in
              ("top_depth", "base_depth", "top_twt", "base_twt")]
    meta = {
        "version": 1, "id": "hugin_thickness_gross", "label": LABEL, "class": "Interpreted",
        "processing": "computed by Kerogenix: Base - Top at identical IL/XL nodes (no interpolation, no clipping; negative values kept)",
        "interpreter": "Equinor", **EQ,
        "inputs": inputs, **({"archive": archive} if archive else {}),
        "crs": {"header": crs_name, "epsg": epsg, "horizontal": "ED50 / UTM 31N, EPSG:23031 (datum shift EPSG:1133 named in the header)"},
        "z": {"unit": "m", "unit_status": "inferred: metres TVDSS positive down",
              "evidence": "the headers do not state the unit; unflagged in-block well picks tie the grids within 6.9 m (G4.5 review, g45b-horizon-checks.txt)"},
        "frame": {"E0": E0, "N0": N0, "mapping": "x = E - E0, z = -(N - N0), y = -TVDSS"},
        "block": BLOCK,
        "layout": {"file": binname, "bytes": len(blob), "sha256": raw_sha,
                   "served": {"file": gzname, "encoding": "gzip", "bytes": len(gz), "sha256": gz_sha, "gzip": {"level": GZIP_LEVEL, "mtime": 0},
                              "note": "the manifest hash is the SHA-256 of this gzip file; layout.sha256 and layout.bytes describe the decompressed bytes"},
                   "endian": "little", "dtype": "uint16",
                   "rows": rows, "cols": cols, "il0": il0, "xl0": xl0, "order": ["top", "base", "tvt"], "row_axis": "inline", "col_axis": "crossline",
                   "nodata_code": 0, "decode": "value = offset + (code - 1) * scale",
                   "arrays": {n: {"byte_offset": i * rows * cols * 2, **{k: q[n][k] for k in ("offset", "scale", "max_error_m")}, "unit": "m", "positive": "down"}
                              for i, n in enumerate(("top", "base", "tvt"))},
                   "node_position": {"x": [float(v) for v in cx], "z": [float(v) for v in cz],
                                     "formula": "x = x[0] + x[1]*(il - il0) + x[2]*(xl - xl0); same for z (scene metres)",
                                     "max_fit_error_m": round(fit_err, 4)}},
        "qc": f"{checks['scene_block_stats']['negative']} of {checks['scene_block_stats']['common_nodes']} block nodes are negative (Base above Top); shown, never clipped.",
        "checks": "thickness-checks.json",
    }
    mtxt = json.dumps(meta, indent=1) + "\n"
    mname = f"thickness-meta.{hashlib.sha256(mtxt.encode()).hexdigest()[:16]}.json"
    (out / mname).write_text(mtxt)
    print("wrote", gzname, len(gz), "bytes gzip of", binname, len(blob), "bytes;", mname, ";", json.dumps(checks["scene_block_stats"]))


if __name__ == "__main__":
    a = sys.argv[1:]
    arch = None
    if "--archive" in a:
        i = a.index("--archive"); p = a[i + 1]; del a[i:i + 2]
        arch = {"file": Path(p).name, "sha256": sha256_file(p)}
    main(Path(a[0]), Path(a[1]), arch)
