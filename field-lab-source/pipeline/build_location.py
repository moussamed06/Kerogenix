"""G4.5e location map: coastlines, the field outline, the F template and the scene block, for the locator.

Run from field-lab-source: python3 pipeline/build_location.py <ne_10m_land.zip>
Inputs: Natural Earth 1:10m land 5.1.1 (public domain; hash checked) and pipeline/location_inputs.json (Norwegian Offshore Directorate, NLOD 2.0).
Coordinates on the regional map are kilometres in WGS 84 / UTM 31N; the close map is metres in the scene frame (ED50 / UTM 31N minus the template).
Distances are measured on the ellipsoid from the unsimplified coastline.
"""
import hashlib, io, json, struct, sys, zipfile
from pathlib import Path
from pyproj import Geod, Transformer
from pyproj.transformer import TransformerGroup

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "data" / "location.json"
NE_SHA = "e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc"
ORIGIN = (435049.98, 6478563.52)
BLOCK = {"x0": -1150, "x1": 1250, "z0": -900, "z1": 1500}  # same numbers as src/data/scene.ts (tested)
WINDOW = (0.0, 900.0, 6100.0, 6900.0)  # regional map, km: E min, E max, N min, N max
LL = (-7.0, 53.0, 14.0, 64.0)  # longitudes and latitudes read before projecting
MARGIN = 15.0  # km of land kept outside the window, so that the cut edges fall outside the drawing
TOL_KM = 0.6  # line simplification of the drawn coast


def ed50_to_wgs84():
    """EPSG:1133, "ED50 to WGS 84 (1)": the transform used for every other layer (G3)."""
    return next(t for t in TransformerGroup("EPSG:23031", "EPSG:4326", always_xy=True).transformers if "ED50 to WGS 84 (1)" in t.description)


def read_polygons(raw: bytes):
    """Rings of an ESRI polygon shapefile (shape type 5) as lists of (lon, lat)."""
    assert struct.unpack(">i", raw[:4])[0] == 9994 and struct.unpack("<i", raw[32:36])[0] == 5
    p, rings = 100, []
    while p < len(raw):
        n = struct.unpack(">i", raw[p + 4:p + 8])[0] * 2
        r = raw[p + 8:p + 8 + n]; p += 8 + n
        parts, pts = struct.unpack("<2i", r[36:44])
        starts = list(struct.unpack(f"<{parts}i", r[44:44 + 4 * parts])) + [pts]
        xy = struct.unpack(f"<{2 * pts}d", r[44 + 4 * parts:44 + 4 * parts + 16 * pts])
        rings += [[(xy[2 * i], xy[2 * i + 1]) for i in range(a, b)] for a, b in zip(starts, starts[1:])]
    return rings


def clip(ring, box):
    """Sutherland-Hodgman against an axis-aligned box (x0, y0, x1, y1)."""
    for axis, lim, keep_ge in ((0, box[0], True), (1, box[1], True), (0, box[2], False), (1, box[3], False)):
        out, ins = [], lambda q: q[axis] >= lim if keep_ge else q[axis] <= lim
        for a, b in zip(ring, ring[1:] + ring[:1]):
            if ins(a): out.append(a)
            if ins(a) != ins(b):
                t = (lim - a[axis]) / (b[axis] - a[axis]); q = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; q[axis] = lim; out.append(tuple(q))
        ring = out
        if not ring: break
    return ring


def simplify(pts, tol):
    """Douglas-Peucker on an open line (iterative)."""
    keep, stack = {0, len(pts) - 1}, [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop(); (x0, y0), (x1, y1) = pts[a], pts[b]; dx, dy = x1 - x0, y1 - y0; L = (dx * dx + dy * dy) ** .5
        far, at = 0.0, None
        for i in range(a + 1, b):
            x, y = pts[i]; d = abs(dx * (y - y0) - dy * (x - x0)) / L if L else ((x - x0) ** 2 + (y - y0) ** 2) ** .5
            if d > far: far, at = d, i
        if at is not None and far > tol: keep.add(at); stack += [(a, at), (at, b)]
    return [pts[i] for i in sorted(keep)]


def main(ne_zip):
    raw = Path(ne_zip).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == NE_SHA, "Natural Earth file differs from the one checked at G4.5e"
    rings = read_polygons(zipfile.ZipFile(io.BytesIO(raw)).read("ne_10m_land.shp"))
    src = json.loads((HERE / "location_inputs.json").read_text())
    to_ll, geod = ed50_to_wgs84(), Geod(ellps="WGS84")
    to_km = Transformer.from_crs("EPSG:4326", "EPSG:32631", always_xy=True)
    lon0, lat0 = to_ll.transform(*ORIGIN)

    # nearest coast, on the full-resolution line: every segment is sampled so that no gap exceeds about 100 m
    def nearest(west, south, east, north):
        best = (9e9, None)
        for r in rings:
            for a, b in zip(r, r[1:]):
                if not (west <= a[0] <= east and south <= a[1] <= north): continue
                seg = geod.inv(*a, *b)[2]; n = max(1, int(seg // 100) + 1)
                for i in range(n):
                    q = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); d = geod.inv(lon0, lat0, *q)[2]
                    if d < best[0]: best = (d, q)
        return {"km": round(best[0] / 1000, 1), "lon": round(best[1][0], 4), "lat": round(best[1][1], 4)}
    coast = {"norway": nearest(4.0, 57.8, 7.5, 62.0), "united_kingdom": nearest(-4.5, 55.0, 0.0, 61.0)}

    land = []
    e0, e1, n0, n1 = WINDOW
    for r in rings:
        c = clip(r[:-1], LL)
        if len(c) < 3: continue
        c = clip([tuple(v / 1000 for v in to_km.transform(*q)) for q in c], (e0 - MARGIN, n0 - MARGIN, e1 + MARGIN, n1 + MARGIN))
        if len(c) < 3: continue
        area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(c, c[1:] + c[:1]))) / 2
        if area < 4: continue  # islets under 4 km2 would be under a pixel
        far = max(range(len(c)), key=lambda i: (c[i][0] - c[0][0]) ** 2 + (c[i][1] - c[0][1]) ** 2)
        s = simplify(c[:far + 1], TOL_KM) + simplify(c[far:] + c[:1], TOL_KM)[1:-1]
        if len(s) >= 3: land.append([[round(x, 1), round(y, 1)] for x, y in s])

    corners = []
    for name, x, z in (("NW", "x0", "z0"), ("NE", "x1", "z0"), ("SE", "x1", "z1"), ("SW", "x0", "z1")):
        e, n = ORIGIN[0] + BLOCK[x], ORIGIN[1] - BLOCK[z]; lo, la = to_ll.transform(e, n)
        corners.append({"id": name, "e": round(e, 2), "n": round(n, 2), "lon": round(lo, 7), "lat": round(la, 7)})
    off = [geod.inv(*to_ll.transform(e, n), lo, la)[2] for _, e, n, lo, la in src["wellheads"]]
    km = lambda lo, la: [round(v / 1000, 3) for v in to_km.transform(lo, la)]
    doc = {
        "version": 1, "window_km": WINDOW, "map_crs": "WGS 84 / UTM 31N (EPSG:32631), kilometres", "land": land,
        "template": {"e": ORIGIN[0], "n": ORIGIN[1], "lon": round(lon0, 7), "lat": round(lat0, 7), "map": km(lon0, lat0)},
        "block": {**BLOCK, "corners": corners},
        "field": {k: src["field"][k] for k in ("name", "status", "updated", "page")} | {"rings": [[[round(e - ORIGIN[0]), round(ORIGIN[1] - n)] for e, n in r] for r in src["field"]["rings_ed50_utm31"]]},
        "coast": {k: v | {"map": km(v["lon"], v["lat"])} for k, v in coast.items()},
        "check": {"transform": "EPSG:1133, ED50 to WGS 84 (1); stated accuracy 10 m", "wellheads": len(off), "max_offset_m": round(max(off), 3)},
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + "\n")
    print("rings", len(land), "points", sum(map(len, land)), "bytes", OUT.stat().st_size, coast, doc["check"], corners)


if __name__ == "__main__":
    main(sys.argv[1])
