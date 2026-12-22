"""Figures for the Kerogenix portfolio PDF, drawn as SVG from the project's own data files (standard library, numpy, Pillow).

Units are millimetres. Colours are those of the VD-7 map: paper, ink, warm greys, and one blue to red scale kept for data.
"""
import base64, csv, glob, gzip, io, json, math
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DATA, DOCS = ROOT / 'field-lab-source/data', ROOT / 'docs/field-lab'
INK, GREY, RULE, PALE, PAPER = '#1f1f1d', '#5b5a55', '#c9c7c0', '#e4e3de', '#fcfcfb'
B3, B2, B1, R1, R2, R3 = '#184f95', '#5598e7', '#b7d3f6', '#f6bcbb', '#e66767', '#a52a2a'
CLASSES = [(50, R3, 'over 50 m deeper'), (25, R2, '25 to 50 m deeper'), (10, R1, '10 to 25 m deeper'), (-10, PALE, 'within 10 m'),
           (-25, B1, '10 to 25 m shallower'), (-50, B2, '25 to 50 m shallower'), (-1e9, B3, 'over 50 m shallower')]
one = lambda p: json.loads(Path(glob.glob(str(DATA / p))[0]).read_text())
esc = lambda s: str(s).replace('&', '&amp;').replace('<', '&lt;')

def svg(w, h, body, label): return f'<svg class="fig" viewBox="0 0 {w} {h}" style="width:{w}mm;height:{h}mm" role="img" aria-label="{esc(label)}">{body}</svg>'
def T(x, y, s, a='start', c=GREY, z=2.45, w=400, extra=''): return f'<text x="{x:.2f}" y="{y:.2f}" text-anchor="{a}" fill="{c}" font-size="{z}" font-weight="{w}" {extra}>{esc(s)}</text>'
def L(x1, y1, x2, y2, c=RULE, w=.15, d=''): return f'<path d="M{x1:.2f} {y1:.2f}L{x2:.2f} {y2:.2f}" stroke="{c}" stroke-width="{w}" fill="none"' + (f' stroke-dasharray="{d}"' if d else '') + '/>'
def R(x, y, w, h, f, s='none', sw=.12): return f'<rect x="{x:.2f}" y="{y:.2f}" width="{max(w, 0):.2f}" height="{max(h, 0):.2f}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def P(pts, c=INK, w=.25, f='none', close=False, d='', extra=''):
    return '<path d="M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + ('Z' if close else '') + f'" fill="{f}" stroke="{c}" stroke-width="{w}" stroke-linejoin="round"' + (f' stroke-dasharray="{d}"' if d else '') + f' {extra}/>'
def runs(xs, ys):
    """Split at missing values, so a gap in the data is a gap in the line."""
    out, cur = [], []
    for x, y in zip(xs, ys):
        if y is None or not math.isfinite(y):
            if cur: out.append(cur); cur = []
        else: cur.append((x, y))
    return out + ([cur] if cur else [])
def png(arr): b = io.BytesIO(); Image.fromarray(arr).save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

def vd7_rows(): return [{k: float(v) for k, v in r.items()} for r in csv.DictReader((DOCS / 'g4.5d/conversion/vd7-columns.csv').open())]
def vd7_class(d): return next(c for lo, c, _ in CLASSES if d > lo)  # upper edge belongs to the class, as in pipeline/vd7_map.py
def vd7_cells(size):
    k = size / 2400
    s = 1.93 * size / 87  # drawn cell, slightly over the 48 m spacing so neighbours touch
    return ''.join(R((r['easting'] - 433899.98) * k - s / 2, (6479463.52 - r['northing']) * k - s / 2, s, s, vd7_class(r['model_minus_top_hugin_m'])) for r in vd7_rows())

def cover(): return f'<svg viewBox="0 0 210 210" style="width:210mm;height:210mm" shape-rendering="crispEdges" aria-hidden="true">{vd7_cells(210)}</svg>'

def vd7_map():
    S, b = 118, ''
    b += f'<clipPath id="v"><rect x="8" y="2" width="{S}" height="{S}"/></clipPath><g clip-path="url(#v)"><g transform="translate(8 2)" shape-rendering="crispEdges">{vd7_cells(S)}</g></g>' + R(8, 2, S, S, 'none', GREY)
    for e in range(434000, 436001, 500): x = 8 + (e - 433899.98) * S / 2400; b += L(x, 2 + S, x, 3.2 + S, GREY) + T(x, 6.6 + S, f'{e:,}', 'middle')
    for n in range(6477500, 6479001, 500): y = 2 + (6479463.52 - n) * S / 2400; b += L(6.8, y, 8, y, GREY) + T(5.4, y, f'{n:,}', 'middle', extra=f'transform="rotate(-90 5.4 {y:.2f})"')
    b += R(10, 111.4, 27.5, 6.6, PAPER) + L(11.4, 116, 11.4 + 500 * S / 2400, 116, INK, .5) + T(11.4 + 250 * S / 2400, 114.6, '500 m', 'middle', INK)
    d = [r['model_minus_top_hugin_m'] for r in vd7_rows()]; n = len(d); b += T(133, 6, 'Share of columns', c=INK, w=600)
    for i, (_, c, name) in enumerate(CLASSES):
        y, k = 10 + i * 9, sum(vd7_class(v) == c for v in d) / n
        b += T(133, y + 2, name) + R(133, y + 3.2, k * 66, 2.6, c, GREY, .08) + T(134.4 + k * 66, y + 5.4, f'{k * 100:.1f}%', c=INK)
    a = np.array(d); q = np.percentile(a, [5, 95])
    for i, (k, v) in enumerate([('Median', f'{np.median(a):+.1f} m'), ('Median size', f'{np.median(abs(a)):.1f} m'), ('5th to 95th percentile', f'{q[0]:+.1f} to {q[1]:+.1f} m'), ('Limit for the median size', '10 m')]):
        y = 82 + i * 8; b += L(133, y - 3.4, 174, y - 3.4) + T(133, y, k) + T(174, y + 3.3, v.replace('-', '−'), 'end', INK, 2.7, 600)
    return svg(174, 128, b, 'Map of the simulation model top minus the Top Hugin surface, with the share of columns in each class')

def location():
    d = one('location.json'); x0, x1, y0, y1 = d['window_km']; W = 84; k = W / (x1 - x0); H = (y1 - y0) * k; b = R(0, 0, W, H, '#f3f2ee')
    b += f'<clipPath id="l"><rect width="{W}" height="{H:.2f}"/></clipPath><g clip-path="url(#l)">' + ''.join(P([((x - x0) * k, (y1 - y) * k) for x, y in r], 'none', 0, '#d5d3cb', True) for r in d['land']) + '</g>'
    px, py = ((d['template']['map'][0] - x0) * k, (y1 - d['template']['map'][1]) * k)
    for c, name, a in (('norway', 'Norway', 'start'), ('united_kingdom', 'United Kingdom', 'end')):
        cx, cy = ((d['coast'][c]['map'][0] - x0) * k, (y1 - d['coast'][c]['map'][1]) * k); b += L(px, py, cx, cy, GREY, .15, '.8 .6') + T((px + cx) / 2, (py + cy) / 2 - 1.2, f"{d['coast'][c]['km']:.1f} km", 'middle')
    b += f'<circle cx="{px:.2f}" cy="{py:.2f}" r="1.1" fill="{R3}"/>' + T(px, py + 4.6, 'Volve', 'middle', INK, 3, 600) + T(72, 32, 'NORWAY', 'middle', z=2.1) + T(17, 48, 'UNITED KINGDOM', 'middle', z=2.1) + T(px, 16, 'NORTH SEA', 'middle', z=2.1) + R(0, 0, W, H, 'none', GREY)
    b += L(4, H - 4, 4 + 200 * k, H - 4, INK, .5) + T(4 + 100 * k, H - 5.6, '200 km', 'middle', INK)
    return svg(W, round(H, 1), b, 'Location of the Volve field in the North Sea')

PLAN = dict(x0=-1150, x1=1250, z0=-900, z1=1500)
def thickness():
    m = one('thickness-meta*.json'); raw = gzip.decompress(Path(glob.glob(str(DATA / 'thickness.*.bin.gz'))[0]).read_bytes()); lay = json.loads(json.dumps(m)); 
    def find(o, key):
        if isinstance(o, dict):
            if key in o: return o[key]
            for v in o.values():
                r = find(v, key)
                if r is not None: return r
    a, n = find(lay, 'arrays')['tvt'], 233; np_ = find(lay, 'node_position'); code = np.frombuffer(raw, '<u2', n * n, a['byte_offset']).reshape(n, n)
    v = np.where(code == 0, np.nan, a['offset'] + (code.astype(float) - 1) * a['scale']); (cx, ax, bx), (cz, az, bz) = np_['x'], np_['z']
    N = 960; X, Z = np.meshgrid(np.linspace(-1150, 1250, N), np.linspace(-900, 1500, N)); det = ax * bz - bx * az
    i = np.rint(((X - cx) * bz - (Z - cz) * bx) / det).astype(int); j = np.rint(((Z - cz) * ax - (X - cx) * az) / det).astype(int); ok = (i >= 0) & (i < n) & (j >= 0) & (j < n)
    g = np.full((N, N), np.nan); g[ok] = v[i[ok], j[ok]]
    for ax_ in (0, 1):  # the block's rim falls half a node outside the grid: repeat the nearest node there
        for s in (1, -1):
            for _ in range(5): h = np.roll(g, s, ax_); g = np.where(np.isnan(g), h, g)
    ramp = lambda hs: np.array([[int(h[q:q + 2], 16) for q in (1, 3, 5)] for h in hs], float)
    pos, neg = ramp(['#f4f7fb', B1, B2, B3]), ramp([R1, R2, R3]); img = np.full((N, N, 3), 252.0)
    def paint(mask, t, cols):
        t = np.clip(t, 0, 1) * (len(cols) - 1); lo = np.minimum(t.astype(int), len(cols) - 2); img[mask] = cols[lo] + (cols[lo + 1] - cols[lo]) * (t - lo)[:, None]
    p, q = g >= 0, g < 0; paint(p, g[p] / 151.8, pos); paint(q, g[q] / -68.5, neg)
    S = 112; k = S / 2400; tr = lambda x, z: ((x + 1150) * k, (z + 900) * k)
    b = f'<clipPath id="h"><rect width="{S}" height="{S}"/></clipPath><g clip-path="url(#h)"><image href="{png(img.round().astype("uint8"))}" width="{S}" height="{S}"/>'
    for t in one('faults.*.json')['horizons']['top_hugin']['traces']:
        for s in (t.get('segments') or [t.get('points')]): b += P([tr(q[0], q[2]) for q in s], INK, .22)
    lab = ''
    for w in one('field.json')['wells']:
        pts = [tr(q[0], q[2]) for q in w['points']]; inj = w['role'] != 'producer'; b += P(pts, PAPER, .95) + P(pts, INK, .5, d='1.4 .8' if inj else '')
        inside = [q for q in pts if 0 <= q[0] <= S and 0 <= q[1] <= S]; x, y = inside[-1]; ends = len(inside) == len(pts)
        if ends: lab += f'<circle cx="{x:.2f}" cy="{y:.2f}" r=".8" fill="{INK}"/>'
        else: x, y = (S - 11.5, y - (3.6 if w['id'].replace('-', '').replace(' ', '').endswith('F15D') else 1.6)) if x > S - 12 else (x - 12, y + 2.6)
        lab += f'<g paint-order="stroke" stroke="{PAPER}" stroke-width=".9" stroke-linejoin="round">' + T(x + (-2 if w['id'] == 'F-14' else 1.5), y + (3.8 if w['id'] == 'F-14' else .9), w['id'], c=INK, z=2.7, w=600) + '</g>'
    b += lab + '</g>' + R(0, 0, S, S, 'none', GREY) + L(4, S - 4, 4 + 500 * k, S - 4, INK, .5) + T(4 + 250 * k, S - 5.4, '500 m', 'middle', INK, 2.45, 600)
    x = 120; b += T(x, 3, 'Thickness (TVT, gross)', c=INK, w=600)
    b += f'<defs><linearGradient id="tp"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".333" stop-color="{B1}"/><stop offset=".667" stop-color="{B2}"/><stop offset="1" stop-color="{B3}"/></linearGradient><linearGradient id="tn"><stop offset="0" stop-color="{R3}"/><stop offset=".5" stop-color="{R2}"/><stop offset="1" stop-color="{R1}"/></linearGradient></defs>'
    b += R(x, 6, 16, 3.2, 'url(#tn)', GREY, .08) + R(x + 16, 6, 36, 3.2, 'url(#tp)', GREY, .08) + T(x, 12.6, '−68.5 m') + T(x + 16, 12.6, '0', 'middle') + T(x + 52, 12.6, '151.8 m', 'end')
    for i, (c, d, w, s) in enumerate([(INK, '', .5, 'Producing well'), (INK, '1.4 .8', .5, 'Injecting well'), (INK, '', .22, 'Fault trace at Top Hugin')]): y = 22 + i * 5.4; b += L(x, y, x + 9, y, c, w, d) + T(x + 11, y + .9, s)
    neg_n, tot = 1301, 36875
    for i, (k_, s) in enumerate([('Grid nodes', f'{tot:,}'), ('Median thickness', '57.7 m'), ('Nodes with Base above Top', f'{neg_n:,}'), ('Also crossed in two-way time', '1,264'), ('Faults in the block, Top Hugin', '45'), ('Well picks tied, worst miss', '6.93 m')]):
        y = 46 + i * 11; b += L(x, y - 3.6, 174, y - 3.6) + T(x, y, k_) + T(174, y + 4.2, s, 'end', INK, 3.6, 600)
    return svg(174, 112.5, b, 'Hugin thickness in the scene block, with faults and seven wells')

LITH = {'shale': 'url(#sh)', 'sandstone': 'url(#ss)', 'chalk': 'url(#ch)', 'shaly sand': 'url(#sy)'}
def burial():
    d = one('burial_f12.json'); H, top, k = 104, 8, 104 / 2900; b = ('<defs><pattern id="sh" width="3" height="1.6" patternUnits="userSpaceOnUse"><rect width="3" height="1.6" fill="#dcdad3"/><path d="M0 .4h1.7M1.5 1.2h1.5" stroke="#8d8b83" stroke-width=".12"/></pattern>'
      '<pattern id="ss" width="1.8" height="1.8" patternUnits="userSpaceOnUse"><rect width="1.8" height="1.8" fill="#f3f1ea"/><circle cx=".5" cy=".5" r=".16" fill="#8d8b83"/><circle cx="1.4" cy="1.4" r=".16" fill="#8d8b83"/></pattern>'
      '<pattern id="ch" width="3.2" height="2.4" patternUnits="userSpaceOnUse"><rect width="3.2" height="2.4" fill="#fbfaf6"/><path d="M0 0h3.2M0 1.2h3.2M.8 0v1.2M2.4 1.2v1.2" stroke="#a9a79f" stroke-width=".12"/></pattern>'
      '<pattern id="sy" width="3" height="1.8" patternUnits="userSpaceOnUse"><rect width="3" height="1.8" fill="#e8e6de"/><path d="M0 .4h1.4" stroke="#8d8b83" stroke-width=".12"/><circle cx="2.2" cy="1.2" r=".16" fill="#8d8b83"/></pattern></defs>')
    b += T(10, 3, 'F-12 today', c=INK, w=600); lastly = -9
    for l in d['layers']:
        y0, y1 = top + l['present_top'] * k, top + l['present_base'] * k; hug = l['name'].startswith('Hugin')
        if y1 - y0 < .05: continue
        b += R(10, y0, 15, y1 - y0, LITH[l['lith']], INK if hug else GREY, .3 if hug else .1) + (R(10, y0, 15, y1 - y0, B2, 'none') .replace('/>', ' opacity=".55"/>') if hug else '')
        nm = {'Nordland Gp (above Utsira)': 'Nordland Gp', 'Hordaland Gp with unpicked Lista and Sele Fms': 'Hordaland Gp', 'Ekofisk and Tor (chalk)': 'Ekofisk, Tor'}.get(l['name'], l['name']); ym = max((y0 + y1) / 2 + .8, lastly + 3); lastly = ym
        b += L(25, (y0 + y1) / 2, 27, ym - .8, RULE) + T(27.6, ym, nm, c=INK if hug else GREY, w=600 if hug else 400)
    for z in range(0, 2901, 500): b += T(8.4, top + z * k + .9, f'{z:,}', 'end') + L(9, top + z * k, 10, top + z * k, GREY)
    x0, x1 = 66, 172; X = lambda a: x1 - a / 171 * (x1 - x0); b += T(x0, 3, 'Burial since the Middle Jurassic, computed scenario', c=INK, w=600)
    for z in range(0, 2901, 500): b += L(x0, top + z * k, x1, top + z * k) + T(x0 - 1.4, top + z * k + .9, f'{z:,}', 'end')
    for a in range(0, 171, 25): b += L(X(a), top + H, X(a), top + H + 1, GREY) + T(X(a), top + H + 4.4, a, 'middle')
    steps = sorted(d['steps'], key=lambda s: -s['age_ma']); names = [l['name'] for l in d['layers']]
    def edge(n, e): return [(X(s['age_ma']), top + next(c[e] for c in s['column'] if c['name'] == n) * k) for s in steps if any(c['name'] == n for c in s['column'])]
    for n in names:
        if n == 'Draupne Fm': continue
        up, lo = edge(n, 'top_m'), edge(n, 'base_m')
        if n.startswith('Hugin'): b += P(up + lo[::-1], INK, .28, B2, True)
        else: b += P(lo, '#a3a198', .16)
    i = {s['age_ma']: next(c['top_m'] for c in s['column'] if c['name'] == 'Hugin Fm') for s in steps if any(c['name'] == 'Hugin Fm' for c in s['column'])}
    for a, dx, dy, an in ((72.2, -2, 9, 'middle'), (0.0, -3, -4, 'end')): b += f'<circle cx="{X(a):.2f}" cy="{top + i[a] * k:.2f}" r=".8" fill="{INK}"/>'
    b += T(X(72.2) - 3, top + 332 * k + 12, '332 m at 72.2 Ma', 'end', INK, 2.6, 600) + L(X(72.2) - 5, top + 332 * k + 9.4, X(72.2) - .6, top + 332 * k + .9, INK, .15) + T(X(0) - 24, top + 2727 * k + 1.5, '2,727 m today', 'end', INK, 2.6, 600) + L(X(0) - 23, top + 2727 * k + .7, X(0) - 1, top + 2727 * k, INK, .15)
    b += T((x0 + x1) / 2, top + H + 8.6, 'Age, million years before present', 'middle')
    return svg(174, 121.5, b, 'Stratigraphic column at well F-12 and its burial history')

def logs():
    D = DATA / 'logs'; arr = lambda n: np.frombuffer(gzip.decompress(Path(glob.glob(str(D / f'15_9-F-12.{n}.*'))[0]).read_bytes()), '<f4').astype(float)
    di, do, dk = arr('DEPTH-input'), arr('DEPTH-output'), arr('DEPTH-klogh'); a, z, top, H = 3075, 3335, 17, 100; Y = lambda v: top + (v - a) / (z - a) * H; b = ''
    ht, hb = 3126.0, 3280.34; b += R(12, Y(ht), 162, Y(hb) - Y(ht), '#edf3fb')
    for v in range(3100, 3331, 50): b += L(12, Y(v), 174, Y(v)) + T(10.6, Y(v) + .9, f'{v:,}', 'end')
    lg = math.log10
    tracks = [('Gamma ray', 'measured', [('GR', di, 0, 150, INK, 'GR, API', False)]), ('Density, neutron', 'measured', [('RHOB', di, 1.95, 2.95, INK, 'RHOB, g/cm³', False), ('NPHI', di, .45, -.15, B2, 'NPHI, fraction', False)]),
              ('Resistivity', 'measured', [('RT', di, .2, 2000, INK, 'RT, ohm·m, log', True)]), ('Porosity, water', 'interpreted by Equinor', [('PHIF', do, 0, .5, INK, 'PHIF, fraction', False), ('SW', do, 0, 1, B2, 'SW, fraction', False)]),
              ('Permeability', 'interpreted by Equinor', [('KLOGH', do, .01, 10000, INK, 'KLOGH, mD, log', True)])]
    w, gap = 30.4, 2.5
    for i, (name, cls, cs) in enumerate(tracks):
        x = 12 + i * (w + gap); b += T(x, 3, name, c=INK, w=600) + T(x, 6.2, cls, z=2.2) + f'<clipPath id="t{i}"><rect x="{x}" y="{top}" width="{w}" height="{H}"/></clipPath>'
        for j, (n, dep, lo, hi, c, lab, log) in enumerate(cs):
            y = 10.6 + j * 3.6; b += T(x + w / 2, y, lab, 'middle', INK if c == INK else B3, 2.1) + T(x, y, str(lo).replace('-', '−'), z=1.9) + T(x + w, y, (f'{hi:,}' if hi >= 1000 else str(hi)).replace('-', '−'), 'end', z=1.9) + L(x, y + .8, x + w, y + .8, c, .25)
            v = arr(n); m = (dep >= a) & (dep <= z); dd, vv = dep[m], v[m]; f = (lambda q: (lg(max(q, 1e-9)) - lg(lo)) / (lg(hi) - lg(lo))) if log else (lambda q: (q - lo) / (hi - lo))
            s = max(1, len(dd) // 900); xs = [Y(q) for q in dd[::s]]; ys = [x + min(1.4, max(-.4, f(q))) * w if math.isfinite(q) else None for q in vv[::s]]
            b += f'<g clip-path="url(#t{i})">' + ''.join(P([(q, p) for p, q in r], c, .17) for r in runs(xs, ys) if len(r) > 1) + '</g>'
        b += R(x, top, w, H, 'none', GREY)
    for v, s in ((ht, 'Hugin Top 3,126.0'), (hb, 'Hugin Base 3,280.3')): b += L(12, Y(v), 174, Y(v), B3, .35) + f'<g paint-order="stroke" stroke="{PAPER}" stroke-width=".8">' + T(172.8, Y(v) - 1, s, 'end', B3, 2.3, 600) + '</g>'
    return svg(174, 118, b, 'Well logs of F-12 through the Hugin reservoir')

def production():
    f = one('field.json'); M, H = f['months'], f['history']; days = f['days']; n = len(M); x0, x1 = 14, 140; X = lambda i: x0 + i / (n - 1) * (x1 - x0); b = ''
    order = [('F-12', B3), ('F-14', B2), ('F-11 B', B1), ('F-1 C', '#a3a198'), ('F-15 D', '#cfcdc5'), ('F-5', INK)]; base = np.zeros(n); top, h = 8, 56; mx = 10000; Y = lambda v: top + h - v / mx * h
    b += T(0, 3, 'Oil rate by well, Sm³ per day, monthly mean', c=INK, w=600)
    for v in range(0, 10001, 2500): b += L(x0, Y(v), x1, Y(v)) + T(x0 - 1.4, Y(v) + .9, f'{v:,}', 'end')
    for w, c in order:
        q = np.array([(o or 0) / d for o, d in zip(H[w]['oil'], days)]); up = base + q; b += P([(X(i), Y(v)) for i, v in enumerate(up)] + [(X(i), Y(base[i])) for i in range(n - 1, -1, -1)], PAPER, .08, c, True); base = up
    assert base.max() < mx
    tot = {w: sum(v or 0 for v in H[w]['oil']) for w, _ in order}
    for i, (w, c) in enumerate(order[::-1]): y = 12 + i * 8.6; b += R(144, y - 2, 2.6, 2.6, c) + T(148, y, w, c=INK, w=600) + T(148, y + 3.3, f'{tot[w] / 1e6:.2f} million Sm³', z=2.2)
    t2, h2 = 78, 30; Y2 = lambda v: t2 + h2 - v * h2; b += T(0, 73, 'Field water cut, water as a share of oil and water', c=INK, w=600)
    for v in (0, .25, .5, .75, 1): b += L(x0, Y2(v), x1, Y2(v)) + T(x0 - 1.4, Y2(v) + .9, f'{v * 100:.0f}%', 'end')
    wc = []
    for i in range(n):
        o = sum((H[w]['oil'][i] or 0) for w, _ in order); q = sum((H[w]['water'][i] or 0) for w, _ in order); wc.append(q / (o + q) if o + q > 0 else None)
    b += ''.join(P(r, B3, .4) for r in runs([X(i) for i in range(n)], [None if v is None else Y2(v) for v in wc]))
    for i, m in enumerate(M):
        if m.endswith('-01'): b += L(X(i), t2 + h2, X(i), t2 + h2 + 1, GREY) + T(X(i), t2 + h2 + 4.2, m[:4], 'middle') + L(X(i), top + h, X(i), top + h + 1, GREY)
    return svg(174, 113.5, b, 'Oil rate by well and field water cut, 2007 to 2016')

def match():
    s = one('sim/sim-series*.json')['wells']; f = one('field.json'); M = f['months']; idx = {m: i for i, m in enumerate(M)}; b = ''; W, hh = 70, 17.2
    for c, (t, x) in enumerate((('Water cut', 22), ('Bottom-hole pressure, bar', 104))): b += T(x, 3, t, c=INK, w=600)
    b += L(56, 2.1, 62, 2.1, INK, .4) + T(63.4, 3, 'measured', c=INK) + L(78, 2.1, 84, 2.1, B2, .5) + T(85.4, 3, 'model', c=B3)
    for r, w in enumerate(('P-F-12', 'P-F-14', 'P-F-11B', 'P-F-15D', 'P-F-1C')):
        y0 = 7 + r * 21.2; rows = s[w]['rows']; hist = f['history'][s[w]['wellbore'].split('15/9-')[1]]; b += T(0, y0 + 8, s[w]['wellbore'].split('15/9-')[1], c=INK, z=3.2, w=600)
        for c, x in enumerate((22, 104)):
            X = lambda m, x=x: x + idx[m] / (len(M) - 1) * W; lo, hi, ticks = ((0, 1, (0, .5, 1)) if c == 0 else (100, 400, (100, 250, 400))); Y = lambda v: y0 + hh - (v - lo) / (hi - lo) * hh
            for t in ticks: b += L(x, Y(t), x + W, Y(t)) + T(x - 1.2, Y(t) + .8, f'{t * 100:.0f}%' if c == 0 else t, 'end', z=2.1)
            b += f'<clipPath id="m{r}{c}"><rect x="{x}" y="{y0}" width="{W}" height="{hh}"/></clipPath><g clip-path="url(#m{r}{c})">'
            use = [q for q in rows if q['month'] in idx]; xs = [X(q['month']) for q in use]; bh = [hist['bhp'][idx[q['month']]] for q in use]
            on = [bool(hist['oil'][idx[q['month']]]) for q in use]
            me = [q.get('meas_wct') if c == 0 else bh[i] for i, q in enumerate(use)]; mo = [(q.get('model_wct') if c == 0 else q.get('model_bhp_bar')) if on[i] else None for i, q in enumerate(use)]
            for vs, col, lw in ((mo, B2, .5), (me, INK, .35)): b += ''.join(P(q, col, lw) if len(q) > 1 else f'<circle cx="{q[0][0]:.2f}" cy="{q[0][1]:.2f}" r=".35" fill="{col}"/>' for q in runs(xs, [None if v is None else Y(v) for v in vs]))
            b += '</g>'
            if r == 4:
                for yr in range(2008, 2017, 2): b += T(X(f'{yr}-01'), y0 + hh + 3.8, yr, 'middle', z=2.1)
    return svg(174, 114, b, 'Model against measurement for five producing wells')

def cells():
    b = ''
    for i, (n, t, c) in enumerate([(680400, 'cells in the grid, 108 × 100 × 63', PALE), (386892, 'marked active by the input deck', B1), (183545, 'kept by the simulator, and shown in the lab', B3)]):
        y = 2 + i * 11.5; b += R(0, y, n / 680400 * 118, 7, c) + T(n / 680400 * 118 + 2, y + 3, f'{n:,}', c=INK, z=3.4, w=600) + T(n / 680400 * 118 + 2, y + 6.4, t, z=2.3)
    return svg(174, 33, b, 'Cell counts: 680,400 in the grid, 386,892 active in the deck, 183,545 kept')

def corner():
    """A corner-point cell: eight free corners on four sloping pillars. A drawing, not data."""
    top = [(16, 20), (43, 15), (56, 24), (28, 31)]; bot = [(19, 44), (47, 36), (61, 49), (32, 55)]; b = ''
    for (a, c), (d, e) in zip(top, bot): ux, uy = d - a, e - c; b += L(a - ux * .35, c - uy * .35, d + ux * .3, e + uy * .3, GREY, .2, '1 .7')
    b += P([top[0], top[3], bot[3], bot[0]], INK, .3, B1, True) + P([top[3], top[2], bot[2], bot[3]], INK, .3, B2, True) + P(top, INK, .3, '#eaf2fc', True)
    b += ''.join(f'<circle cx="{x}" cy="{y}" r="1" fill="{INK}"/>' for x, y in top + [bot[0], bot[2], bot[3]]) + T(46, 8, 'pillar') + L(45.4, 7.6, 42.4, 9.4, GREY) + T(64, 25, 'corner') + L(63.4, 24.2, 57.4, 24, GREY)
    return svg(78, 66, b, 'Drawing of a corner-point cell')

def budgets():
    rows = [('Triangles, whole reservoir model', '369,133', '600,000', 369133 / 6e5), ('Draw calls, seven wells, June 2014', '68', '150', 68 / 150), ('Program code, compressed', '382,605 B', '460,800 B', 382605 / 460800), ('First load, everything', '1.25 MB', '3 MB', 1.25 / 3),
            ('Largest geometry file', '2,883,455 B', '3,000,000 B', 2883455 / 3e6), ('Largest property step, whole grid', '592,057 B', '1,000,000 B', .592057), ('Slowdown against the last approved build', '5.6%', '15%', 5.6 / 15)]
    b = T(0, 3, 'Budget', c=INK, w=600) + T(96, 3, 'Used', 'end', INK, w=600) + T(122, 3, 'Limit', 'end', INK, w=600) + T(174, 3, 'Limit = full bar', 'end')
    for i, (n, u, l, k) in enumerate(rows): y = 10 + i * 6.4; b += L(0, y - 4.2, 174, y - 4.2) + T(0, y, n, c=INK) + T(96, y, u, 'end', INK) + T(122, y, l, 'end') + R(128, y - 2.2, 46, 2.6, PALE) + R(128, y - 2.2, 46 * k, 2.6, B3)
    return svg(174, 52, b, 'Performance budgets and what is used')

def flow():
    cols = [('Source files', ['Survey database', 'Horizon grids', 'Fault sticks', 'Well logs (LAS)', 'Production workbook', 'Eclipse grid, restarts, summary']),
            ('Python pipeline', ['Record SHA-256 of every input', 'Read files; own Eclipse readers', 'Settle datum, unit, projection', 'Compute paths, thickness, traces', 'Test against the source', 'Stop on any mismatch']),
            ('Published data', ['Small typed binaries, gzip', 'File name holds its own hash', 'Metadata: class, source, licence', 'Registry of 51 entries', 'Manifest']),
            ('Browser', ['Check the hash on arrival', 'One data-access module', 'React and three.js view', 'Legend, class mark, source', 'Flat drawing and text version'])]
    b, w, g = '', 38.4, 6.8
    for i, (h, it) in enumerate(cols):
        x = i * (w + g); b += L(x, 1, x + w, 1, INK, .5) + T(x, 6.4, h, c=INK, z=3.1, w=600)
        for j, s in enumerate(it): y = 13 + j * 6.4; b += T(x, y, s, z=2.4) + L(x, y + 2.2, x + w, y + 2.2)
        if i < 3: a = x + w + 1.4; b += L(a, 1, a + 3.6, 1, INK, .3) + P([(a + 2.8, .3), (a + 3.8, 1), (a + 2.8, 1.7)], INK, .3)
    return svg(174, 50, b, 'Data path from the source files to the browser')

def recall():
    """The flashcard levels, drawn as a casing scheme: one string per level, days until the card returns below it."""
    lv = [('Surface', 0), ('30 in conductor', 1), ('20 in surface', 3), ('13 3/8 in casing', 7), ('9 5/8 in casing', 16), ('7 in liner', 35), ('Pay zone', 90)]
    W, H, top, k = 174, 62, 9, .42; b = L(0, top, W, top, INK, .25)
    for i, (n, d) in enumerate(lv):
        x = 2 + i * 25.2; y = top + d * k; last = i == 6; b += T(x, 5.5, n, c=INK, w=600)
        if d: b += R(x, top, 9, y - top, R1 if last else B1) + L(x, top, x, y, INK, .35) + L(x + 9, top, x + 9, y, INK, .35) + P([(x, y), (x - 1.2, y), (x, y - 1.8)], INK, .1, INK, True) + P([(x + 9, y), (x + 10.2, y), (x + 9, y - 1.8)], INK, .1, INK, True)
        b += T(x, y + 5, 'today' if not d else f'{d} day' + ('s' if d > 1 else ''), c=INK, z=2.9)
    return svg(W, H, b, 'Seven flashcard levels with waits of 0, 1, 3, 7, 16, 35 and 90 days')
def shot(path, box=None, w=1500):
    im = Image.open(DOCS / path).convert('RGB'); im = im.crop(box) if box else im; im.thumbnail((w, 9999), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'JPEG', quality=88); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
