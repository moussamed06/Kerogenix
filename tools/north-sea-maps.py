#!/usr/bin/env python3
"""Draws the five pictures of the North Sea and Barents Sea page (north-sea-and-barents.html).

  python3 tools/north-sea-maps.py [name ...]     needs Pillow, numpy and the network

Two kinds of picture, all in an equal-area projection so distances can be read with the scale bar:
satellite (NASA Blue Marble) and tectonic (structural elements and faults from the Norwegian Offshore
Directorate, geological subareas from the UK North Sea Transition Authority). Names are not in the
pictures: tools/north-sea-page.py adds them as SVG text, in five languages.
"""
import io, json, math, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
W = 1200                                             # width of the SVG drawn over every picture
R = 6371.0


class Frame:
    """An equal-area map: centre, and how many km it shows to each side of the centre."""
    def __init__(self, lat, lon, west, east, south, north, km):
        self.la0, self.lo0 = math.radians(lat), math.radians(lon)
        self.west, self.north, self.km = west, north, km
        self.k = W / (west + east)                  # SVG units for one km
        self.H = round((north + south) * self.k)

    def km_xy(self, lat, lon):
        la, d = math.radians(lat), math.radians(lon) - self.lo0
        c = math.sin(self.la0) * math.sin(la) + math.cos(self.la0) * math.cos(la) * math.cos(d)
        f = R * math.sqrt(2 / max(1 + c, 1e-6))
        return (f * math.cos(la) * math.sin(d),
                f * (math.cos(self.la0) * math.sin(la) - math.sin(self.la0) * math.cos(la) * math.cos(d)))

    def xy(self, lat, lon):
        x, y = self.km_xy(lat, lon)
        return round((x + self.west) * self.k, 1), round((self.north - y) * self.k, 1)


OV = Frame(66, 20, 1560, 1640, 1720, 1780, 500)      # both seas
NS = Frame(56.8, 3.4, 560, 520, 660, 680, 200)       # the North Sea
BS = Frame(74.4, 35, 800, 900, 660, 700, 200)        # the Barents Sea
FRAMES = {'both-seas': OV, 'north-sea-fields': NS, 'barents-fields': BS, 'north-sea-tectonic': NS, 'barents-tectonic': BS}

# structure classes: deep rift basin, other basin, terrace or slope, platform, high, volcanic
COLOUR = {'deep': '#2f4f9e', 'basin': '#8fb0df', 'terrace': '#dcc48a', 'platform': '#f1e8cf', 'high': '#c9824a', 'volcanic': '#8d3f5c'}
SODIR = {'Deep Cretaceous Basin': 'deep', 'Shallow Cretaceous Basin in Platform': 'basin', 'Pre-Jurassic Basin in Platform': 'basin',
         'Terraces and Intra-Basinal Elevations': 'terrace', 'Platform': 'platform', 'Cretaceous High': 'high',
         'Palaeozoic High in Platform': 'high', 'Marginal Volcanic High': 'volcanic', 'Volcanics': 'volcanic'}
TREATY = [(70.27471, 32.07306), (73.68635, 37), (75.19472, 37), (75.80021, 38), (78.62486, 38), (79.28466, 34.99889), (83.35194, 35.00008)]


def uk_class(name):                                  # the UK layer has names only
    for words, c in ((('GRABEN', 'TROUGH'), 'deep'), (('HIGH', 'HORST', 'RIDGE', 'MASSIF'), 'high'), (('BASIN',), 'basin')):
        if any(w in name for w in words):
            return c
    return 'platform'


def satellite(m, pw, ph):
    """The NASA picture in the projection of frame m, as an array of ph by pw pixels."""
    import numpy as np
    from PIL import Image
    get = lambda url: urllib.request.urlopen(url, timeout=180).read()
    # every pixel looks up its own place in the NASA picture
    yy, xx = np.mgrid[0:ph, 0:pw]
    x = (xx + .5) / 1.5 / m.k - m.west
    y = m.north - (yy + .5) / 1.5 / m.k
    r = np.hypot(x, y) + 1e-9
    c = 2 * np.arcsin(np.clip(r / 2 / R, 0, 1))
    la = np.degrees(np.arcsin(np.cos(c) * math.sin(m.la0) + y * np.sin(c) * math.cos(m.la0) / r))
    lo = np.degrees(m.lo0 + np.arctan2(x * np.sin(c), r * math.cos(m.la0) * np.cos(c) - y * math.sin(m.la0) * np.sin(c)))
    w, e, s, n = math.floor(lo.min()), math.ceil(lo.max()), math.floor(la.min()), min(90, math.ceil(la.max()))
    gw, gh = 4000, min(4000, round(4000 * (n - s) / (e - w) * 1.9))
    src = np.asarray(Image.open(io.BytesIO(get(
        'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0'
        '&LAYERS=BlueMarble_ShadedRelief_Bathymetry&CRS=EPSG:4326&FORMAT=image/png'
        f'&BBOX={s},{w},{n},{e}&WIDTH={gw}&HEIGHT={gh}'))).convert('RGB')).astype('f4')
    u, v = (lo - w) / (e - w) * gw - .5, (n - la) / (n - s) * gh - .5
    u0, v0 = np.clip(u.astype(int), 0, gw - 2), np.clip(v.astype(int), 0, gh - 2)
    fu, fv = np.clip(u - u0, 0, 1)[..., None], np.clip(v - v0, 0, 1)[..., None]
    px = (src[v0, u0] * (1 - fu) + src[v0, u0 + 1] * fu) * (1 - fv) + (src[v0 + 1, u0] * (1 - fu) + src[v0 + 1, u0 + 1] * fu) * fv
    return px


def main():
    import numpy as np
    from PIL import Image, ImageDraw

    def get(url):
        return urllib.request.urlopen(url, timeout=180).read()

    def layer(base, more=''):
        out, n = [], 0
        while True:
            q = urllib.parse.urlencode({'where': '1=1', 'outFields': '*', 'outSR': 4326, 'geometryPrecision': 4, 'f': 'geojson', 'resultOffset': n})
            page = json.loads(get(base + '/query?' + q)).get('features', [])
            out += page
            n += len(page)
            if len(page) < 1000:
                return [f for f in out if f['geometry']]

    def parts(g):
        c = g['coordinates']
        return {'Polygon': lambda: c, 'MultiPolygon': lambda: [r for p in c for r in p],
                'LineString': lambda: [c], 'MultiLineString': lambda: c}[g['type']]()

    def dense(ring, step=.25):                      # long straight edges must bend with the projection
        for (x0, y0), (x1, y1) in zip(ring, ring[1:]):
            n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) / step))
            for i in range(n):
                yield x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
        yield ring[-1][:2]

    ne = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_'
    land = [f['geometry'] for f in json.loads(get(ne + 'countries.geojson'))['features'] if f['properties']['CONTINENT'] in ('Europe', 'Asia')
            or f['properties']['ADM0_A3'] in ('GRL', 'RUS')]
    only = sys.argv[1:] or list(FRAMES)
    if any('tectonic' in n for n in only):
        no = 'https://factmaps.sodir.no/api/rest/services/Factmaps/FactMapsWGS84/MapServer/'
        gb = 'https://services-eu1.arcgis.com/OZMfUznmLTnWccBc/arcgis/rest/services/Geological_subareas_(WGS84)/FeatureServer/0'
        shapes = [(uk_class(f['properties']['SUBBSNNAME'] or ''), f['geometry']) for f in layer(gb)]
        shapes += [(SODIR[f['properties']['TOPOGRAPHY']], f['geometry']) for f in sorted(layer(no + '704'), key=lambda f: f['properties']['LEVEL'])]
        faults = [f['geometry'] for f in layer(no + '702') if f['properties']['LEGEND2'] == 'Faults']

    for name in only:
        m = FRAMES[name]
        pw, ph = 1800, round(m.H * 1.5)
        S = 2                                       # draw twice as large, then shrink: smooth lines
        to = lambda ring: [(x * 1.5 * S, y * 1.5 * S) for x, y in (m.xy(la, lo) for lo, la in dense(ring))]
        near = lambda ring: any(-300 < x < W + 300 and -300 < y < m.H + 300 for x, y in (m.xy(p[1], p[0]) for p in ring[::4] + ring[-1:]))
        if 'tectonic' in name:
            im = Image.new('RGB', (pw * S, ph * S), '#dfe6ec')
            d = ImageDraw.Draw(im)
            for c, g in shapes:
                for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
                    if near(poly[0]):
                        d.polygon(to(poly[0]), fill=COLOUR[c], outline='#6c7480')
            for g in faults:
                for ring in parts(g):
                    if near(ring):
                        d.line(to(ring), fill='#1d2430', width=2)
            for g in land:
                for ring in parts(g):
                    if near(ring):
                        d.polygon(to(ring), fill='#a9aca6', outline='#4b4f4b')
        else:
            px = satellite(m, pw, ph)
            im = Image.fromarray(px.round().astype('uint8')).resize((pw * S, ph * S), Image.LANCZOS)
            d = ImageDraw.Draw(im)
            for g in land:
                for ring in parts(g):
                    if near(ring):
                        d.line(to(ring), fill='#ffffff', width=3, joint='curve')
        for ring in [[(lo, la) for la, lo in TREATY]]:     # the border agreed by Norway and Russia in 2010: dashes
            p, on, left = to(ring), True, 18
            for (x0, y0), (x1, y1) in zip(p, p[1:]):
                L = math.hypot(x1 - x0, y1 - y0); at = 0
                while L and at < L:
                    step = min(left, L - at)
                    if on:
                        d.line([(x0 + (x1 - x0) * q / L, y0 + (y1 - y0) * q / L) for q in (at, at + step)], fill='#a01717' if 'tectonic' in name else '#ffffff', width=5)
                    at += step; left -= step
                    if left <= 0:
                        on, left = not on, 18
        out = ROOT / f'assets/img/fields/{name}.webp'
        im.resize((pw, ph), Image.LANCZOS).save(out, quality=80, method=6)
        print(out.name, pw, ph, round(out.stat().st_size / 1024), 'kB')


if __name__ == '__main__':
    main()
