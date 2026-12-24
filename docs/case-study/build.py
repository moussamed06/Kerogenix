"""python3 docs/case-study/build.py  ->  study.html and study-dark.html (then: node make.mjs [dark] -> PDF)"""
import os, re, json, collections, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
import lib, part1, part2, part3, part4, part5
def langs():
    U = re.findall('<loc>https://www.kerogenix.site/(.*?)</loc>', open(os.path.join(ROOT, 'sitemap.xml')).read())
    assert len(U) == 239, len(U)
    G = [('Main pages', lambda p: '/' not in p), ('Specialties', lambda p: p.startswith('specialties/')), ('Online textbook', lambda p: p.startswith('book/')), ('3D journey and its sheet', lambda p: p.startswith('journey/')), ('Field Lab and lesson sheets', lambda p: p.startswith(('field-lab/', 'lessons/')))]
    rows = {g: [0] * 5 for g, _ in G}; L = ['en', 'fr', 'ar', 'de', 'es']
    for u in U:
        m = re.match(r'(fr|ar|de|es)/(.*)', u); l, p = (m[1], m[2]) if m else ('en', u)
        rows[next(g for g, f in G if f(p))][L.index(l)] += 1
    out = [[g] + [v or '&ndash;' for v in r] for g, r in rows.items()]
    return out + [['<b>Total</b>'] + [f'<b>{sum(r[i] for r in rows.values())}</b>' for i in range(5)]]
B = json.load(open(os.path.join(HERE, 'bench.json')))
part1.cover(); part1.front(); part1.need(); part2.product(langs()); part5.build(); part3.rivals(B); part4.position()
N = len(lib.PAGES); where = {}
for i, (b, c, k, d) in enumerate(lib.PAGES):
    if d: where[d] = i + 1
assert part2.NF == 31 - 1 or part2.NF == 31, part2.NF
MAXD = 3480
def gauge(i, dark):
    y = lambda m: 17 + m / MAXD * 263; d = MAXD * (i - 2) / (N - 3); ink = '#fff' if dark else '#14131a'
    t = ''.join(f'<path d="M{13.2 if m % 500 else 12} {y(m):.1f}H15" stroke="{ink}" stroke-width=".18" opacity=".55"/>' for m in range(0, MAXD + 1, 100))
    t += ''.join(f'<path d="M11.4 {y(m):.1f}H15" stroke="{ink}" stroke-width=".55"/>' for m in (73, 1159, MAXD))
    return f'<div class="dep" aria-hidden="true"><svg viewBox="0 0 15 297">{t}<path d="M15 {y(0)}V{y(d):.1f}" stroke="#ff5600" stroke-width="1.6"/></svg><span style="top:{y(d):.1f}mm">{int(round(d, -1)):,} m</span></div>'
out = []
for i, (b, c, k, d) in enumerate(lib.PAGES, 1):
    b = lib.cite(b); b = re.sub(r'data-ref="(\w+)">', lambda m: f'>{where[m[1]]}', b); b = re.sub(r'<li id="s(\d+)">', r'<li id="s\1" data-n="\1">', b)
    full = 'full' in k; g = '' if i == 1 or i == N or full else gauge(i, False)
    out.append(f'<section class="pg {k}"{f" id={d}" if d else ""}>' + (b if full else f'<div class="in">{b}</div><div class="ft"><span>{c}</span><span>{i}</span></div>') + g + '</section>')
html = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Kerogenix: where we stand. A case study</title><link rel="stylesheet" href="print.css"></head><body>{"".join(out)}</body></html>'
open(os.path.join(HERE, 'study.html'), 'w').write(html)
def dark(h):
    h = re.sub(r'img/([\w-]+)\.jpg', lambda m: f'img-dark/{m[1]}.jpg' if os.path.exists(os.path.join(HERE, 'img-dark', m[1] + '.jpg')) else m[0], h)
    for a, b in (('#0007cb', '#8f95ff'), ('#14131a', '#eceaf1'), ('#fffdf8', '#111215')): h = h.replace(a, b)
    return h.replace('<body>', '<body class="dark">')
open(os.path.join(HERE, 'study-dark.html'), 'w').write(dark(html)); print(N, 'pages', part2.NF, 'functions', where)
