#!/usr/bin/env python3
"""Draws the three pictures of the Mauritania page (mauritania-reservoirs.html).

  python3 tools/mauritania-maps.py [name …]      needs numpy, pillow and mapbox-vector-tile

Satellite: NASA Blue Marble. Borders: Natural Earth. Geology: Geological Map of Africa 1:10,000,000 (CGMW-BRGM),
from the open tiles of Macrostrat (CC BY 4.0), with its many ages joined into five groups. The names are not in the
pictures: tools/mauritania-page.py writes them over the pictures in each language.
"""
import importlib.util, json, math, sys, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('sea_maps', HERE / 'north-sea-maps.py')
SEA = importlib.util.module_from_spec(spec)
spec.loader.exec_module(SEA)
Frame, W = SEA.Frame, SEA.W

LAND = Frame(20.6, -11.9, 830, 830, 760, 830, 200)     # the whole country
COAST = Frame(17.05, -16.95, 190, 190, 165, 175, 50)   # the fields at sea
FRAMES = {'mauritania-land': LAND, 'mauritania-geology': LAND, 'mauritania-fields': COAST}
# age groups of the geological map; the colour follows the usual colours of these ages, made paler
COLOUR = {'sand': '#f7ecb0', 'young': '#e9c46a', 'palaeozoic': '#8fc3a3', 'neoproterozoic': '#e39a86', 'old': '#c26a8a'}


def group(p):
    """The age group of one shape, from the age of its bottom in million years."""
    a = p['best_age_bottom']
    if a <= 2.6:
        return 'sand'
    if a <= 252:
        return 'young'
    if a <= 541:
        return 'palaeozoic'
    return 'neoproterozoic' if a <= 1000 else 'old'


def tiles(m, z=6):
    """Every geology shape of the tiles under frame m: (group, rings in longitude and latitude)."""
    import mapbox_vector_tile as mvt
    n = 2 ** z
    tx = lambda lo: int((lo + 180) / 360 * n)
    ty = lambda la: int((1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n)
    for x in range(tx(-21), tx(-3) + 1):
        for y in range(ty(29), ty(12) + 1):
            data = urllib.request.urlopen(f'https://tiles.macrostrat.org/carto/{z}/{x}/{y}.mvt', timeout=90).read()
            units = mvt.decode(data, default_options={'y_coord_down': True}).get('units')
            for f in units['features'] if units else []:
                if f['properties'].get('source_id') != 190:
                    continue
                e = units['extent']
                pos = lambda q: ((x + q[0] / e) / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * (y + q[1] / e) / n)))))
                c = f['geometry']['coordinates']
                for poly in ([c] if f['geometry']['type'] == 'Polygon' else c):
                    yield group(f['properties']), [[pos(q) for q in ring] for ring in poly]


def main():
    import numpy as np
    from PIL import Image, ImageDraw
    ne = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'
    land = [f for f in json.loads(urllib.request.urlopen(ne, timeout=180).read())['features'] if f['properties']['CONTINENT'] == 'Africa']
    for name in sys.argv[1:] or FRAMES:
        m = FRAMES[name]
        pw, ph, S = 1800, round(m.H * 1.5), 2
        to = lambda ring: [(x * 1.5 * S, y * 1.5 * S) for x, y in (m.xy(la, lo) for lo, la in ring)]
        near = lambda ring: any(-300 < x < W + 300 and -300 < y < m.H + 300 for x, y in (m.xy(p[1], p[0]) for p in ring[::6]))
        rings = [(f['properties']['ADM0_A3'], ring) for f in land for poly in
                 ([f['geometry']['coordinates']] if f['geometry']['type'] == 'Polygon' else f['geometry']['coordinates']) for ring in poly if near(ring)]
        im = Image.fromarray(SEA.satellite(m, pw, ph).round().astype('uint8')).resize((pw * S, ph * S), Image.LANCZOS)
        if 'geology' in name:
            keys = list(COLOUR)
            g = Image.new('L', im.size, 0)
            d = ImageDraw.Draw(g)
            for k, poly in tiles(m):                  # the biggest shapes come first in every tile
                d.polygon(to(poly[0]), fill=keys.index(k) + 1)
            on = Image.new('L', im.size, 0)           # only land gets a colour
            home = Image.new('L', im.size, 0)
            for a3, ring in rings:
                ImageDraw.Draw(on).polygon(to(ring), fill=1)
                if a3 == 'MRT':
                    ImageDraw.Draw(home).polygon(to(ring), fill=1)
            g, on, home = (np.asarray(i) for i in (g, on, home))
            pal = np.array([[223, 230, 236]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in COLOUR.values()], 'f4')
            out = pal[g]
            edge = np.zeros(g.shape, bool)
            edge[1:] |= g[1:] != g[:-1]
            edge[:, 1:] |= g[:, 1:] != g[:, :-1]
            out[edge] = (110, 100, 90)
            out = np.where(home[..., None] == 1, out, out * .5 + 255 * .5)      # the neighbours are paler
            im = Image.fromarray(np.where(on[..., None] == 1, out, np.asarray(im, 'f4')).astype('uint8'))
        d = ImageDraw.Draw(im)
        for a3, ring in rings:
            if a3 in ('MAR', 'SAH'):                  # this page takes no side on Western Sahara: no lines there
                continue
            d.line(to(ring), fill='#1d2430' if 'geology' in name else '#ffffff', width=6 if a3 == 'MRT' else 2, joint='curve')
        out = HERE.parent / f'assets/img/fields/{name}.webp'
        im.resize((pw, ph), Image.LANCZOS).save(out, quality=80, method=6)
        print(out.name, pw, ph, round(out.stat().st_size / 1024), 'kB')


if __name__ == '__main__':
    main()
