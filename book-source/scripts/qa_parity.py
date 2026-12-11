# Content parity between the PDF (print HTML) and the HTML edition, chapter by chapter.
import re, json, html
from pathlib import Path
R = Path(__file__).resolve().parents[1]
pr = (R / 'build/print/book-print.html').read_text(encoding='utf-8')
def counts(s):
    nb = re.sub(r'<svg\b.*?</svg>', '', s, flags=re.S)
    txt = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', nb)))
    return {'svg': len(re.findall(r'<svg\b', s)), 'figure': len(re.findall(r'<figure\b', nb)), 'table': len(re.findall(r'<table\b', nb)),
            'eq': len(re.findall(r'class="eq"', nb)), 'h2': len(re.findall(r'<h2 class="sec"', nb)), 'we': len(re.findall(r'class="panel we', nb)),
            'words': len(re.findall(r"[A-Za-zÀ-ÿ]{2,}", txt))}
rows = []; ok = True
for n in range(1, 24):
    a = re.search(rf'<section class="chapter c{n:02d} .*?(?=<section class="chapter c|<section class="colophon)', pr, flags=re.S).group(0)
    w = (R / f'dist/html/ch{n:02d}.html').read_text(encoding='utf-8')
    w = w[w.find('<article'):w.find('</article>')]
    ca, cw = counts(a), counts(w)
    # web adds the "Opening" rail entry, glossary filter UI; compare structural counts exactly and words within 1 %
    diff = {k: (ca[k], cw[k]) for k in ca if k != 'words' and ca[k] != cw[k]}
    wd = abs(ca['words'] - cw['words']) / max(1, ca['words'])
    if diff or wd > 0.01: ok = False
    rows.append((n, ca, cw, diff, round(wd * 100, 2)))
for r in rows: print(f"ch{r[0]:02d} figs {r[1]['figure']}/{r[2]['figure']} tables {r[1]['table']}/{r[2]['table']} eqs {r[1]['eq']}/{r[2]['eq']} svg {r[1]['svg']}/{r[2]['svg']} words {r[1]['words']}/{r[2]['words']} Δ{r[4]}% {r[3] or ''}")
tot = {k: sum(r[1][k] for r in rows) for k in rows[0][1]}
print('TOTAL print:', tot); print('PARITY OK' if ok else 'PARITY DIFFERENCES')
json.dump({'ok': ok, 'total_print': tot, 'rows': [(r[0], r[1], r[2], r[4]) for r in rows]}, open(R / 'build/qa-parity.json', 'w'), indent=1)
