"""VD-7 difference map (owner condition G45d-D2): model grid top minus Top Hugin, one square per grid column in the scene block.

Run: python3 -I pipeline/vd7_map.py <vd7-columns.csv> <sim-checks.json> <out.svg>
Every number drawn is read from the two inputs; the squares are centred on the column centres and 46 m wide (columns are about 45-50 m apart).
"""
import csv, json, sys

src, checks, out = sys.argv[1:4]
rows = [(float(r["easting"]), float(r["northing"]), float(r["model_minus_top_hugin_m"])) for r in csv.DictReader(open(src))]
ck = json.load(open(checks))["VD-7"]["model_minus_top_hugin_m"]["grid_top"]
assert len(rows) == ck["columns_in_block"]
E0, E1, N0, N1 = 433900, 436300, 6477063.52, 6479463.52
INK, INK2, GRID, BG = "#1f1f1d", "#5b5a55", "#dddcd6", "#fcfcfb"
# diverging, neutral middle: blue = model shallower, red = model deeper; classes in metres
EDGES = [-50, -25, -10, 10, 25, 50]
COLS = ["#184f95", "#5598e7", "#b7d3f6", "#e4e3de", "#f6bcbb", "#e66767", "#a52a2a"]
NAMES = ["over 50 m shallower", "25 to 50 m shallower", "10 to 25 m shallower", "within 10 m", "10 to 25 m deeper", "25 to 50 m deeper", "over 50 m deeper"]
cls = lambda d: sum(d > e if e > 0 else d >= e for e in EDGES)
P = 520; X0, Y0 = 70, 84; k = P / (E1 - E0)
X = lambda e: X0 + (e - E0) * k
Y = lambda n: Y0 + (N1 - n) * k
o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 680" font-family="DejaVu Sans, Arial, sans-serif" font-size="12" fill="{INK}" role="img" aria-label="Map of model grid top minus Top Hugin in the scene block, with the share of columns in each class">',
     f'<rect width="960" height="680" fill="{BG}"/>',
     '<text x="70" y="32" font-size="17" font-weight="bold">Model grid top minus the official Top Hugin surface</text>',
     f'<text x="70" y="54" fill="{INK2}">{len(rows):,} grid columns in the scene block. Simulation model against interpreted surface, both Equinor. ED50 / UTM 31N.</text>',
     f'<clipPath id="c"><rect x="{X0}" y="{Y0}" width="{P}" height="{P}"/></clipPath><g clip-path="url(#c)" shape-rendering="crispEdges">']
n = [0] * 7
w = 46 * k
for e, nn, d in rows:
    c = cls(d); n[c] += 1
    o.append(f'<rect x="{X(e)-w/2:.1f}" y="{Y(nn)-w/2:.1f}" width="{w:.1f}" height="{w:.1f}" fill="{COLS[c]}"/>')
o.append(f'</g><rect x="{X0}" y="{Y0}" width="{P}" height="{P}" fill="none" stroke="{INK2}"/>')
for e in range(434000, 436301, 500):
    o.append(f'<path d="M{X(e):.1f} {Y0+P}v5" stroke="{INK2}"/><text x="{X(e):.1f}" y="{Y0+P+19}" text-anchor="middle" fill="{INK2}">{e:,}</text>')
for nn in range(6477500, 6479464, 500):
    o.append(f'<path d="M{X0} {Y(nn):.1f}h-5" stroke="{INK2}"/><text transform="translate({X0-10} {Y(nn):.1f}) rotate(-90)" text-anchor="middle" fill="{INK2}">{nn:,}</text>')
o.append(f'<text x="{X0+P/2}" y="{Y0+P+40}" text-anchor="middle" fill="{INK2}">Easting (m); northing on the left</text>')
sx, sy = X0 + 14, Y0 + P - 16
o.append(f'<rect x="{sx-6}" y="{sy-20}" width="{500*k+12:.1f}" height="28" fill="{BG}" opacity=".9"/><path d="M{sx} {sy}h{500*k:.1f}" stroke="{INK}" stroke-width="2"/><text x="{sx+250*k:.1f}" y="{sy-6}" text-anchor="middle">500 m</text>')
LX, BX = 625, 775
o.append(f'<text x="{LX}" y="{Y0+12}" font-weight="bold">Share of columns</text>')
m = max(n)
for r, c in enumerate(range(6, -1, -1)):
    y = Y0 + 32 + r * 34
    o.append(f'<rect x="{LX}" y="{y}" width="14" height="14" fill="{COLS[c]}" stroke="{INK2}" stroke-width=".5"/><text x="{LX+20}" y="{y+12}" font-size="11">{NAMES[c]}</text>')
    b = 100 * n[c] / m
    o.append(f'<rect x="{BX}" y="{y}" width="{b:.1f}" height="14" fill="{COLS[c]}" stroke="{INK2}" stroke-width=".5"/><text x="{BX+b+6:.1f}" y="{y+12}">{100*n[c]/len(rows):.1f}%</text>')
y = Y0 + 300
for t in [f'Median {ck["median"]:+.1f} m; median size {ck["median_abs"]:.1f} m', f'5th to 95th percentile {ck["p05"]:.1f} to {ck["p95"]:+.1f} m', f'Extremes {ck["min"]:.1f} and {ck["max"]:+.1f} m', '', 'Positive: the model top is deeper than Top Hugin.', 'Check VD-7 asks for a median size of 10 m or', 'less. It is not met; accepted by the owner with', 'conditions (G45d-D2).']:
    o.append(f'<text x="{LX}" y="{y}" fill="{INK2 if "Pos" in t or "Check" in t or "less" in t or "cond" in t else INK}">{t.replace("-", chr(8722)) if "D2" not in t and "VD" not in t else t}</text>'); y += 19
o.append('</svg>')
open(out, "w").write("\n".join(o) + "\n")
print(dict(zip(NAMES, n)))
