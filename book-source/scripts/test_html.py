# Functional checks of the HTML edition in Chromium: links, anchors, search, drawer, glossary filter, console errors.
import re, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
D = Path(__file__).resolve().parents[1] / 'dist' / 'html'
pages = sorted(p.name for p in D.glob('*.html'))
ids = {}
bad = []
for p in pages:
    s = (D / p).read_text(encoding='utf-8')
    ids[p] = set(re.findall(r'\sid="([^"]+)"', s))
for p in pages:
    s = (D / p).read_text(encoding='utf-8')
    for h in re.findall(r'href="([^"#:]*?)(#[^"]*)?"', s):
        f, frag = h
        if f.startswith(('http', 'data', 'mailto')): continue
        target = f or p
        if target.endswith('.pdf') or target.startswith('assets/'):
            if not (D / target).exists(): bad.append((p, target)); 
            continue
        if not (D / target).exists(): bad.append((p, target)); continue
        if frag and frag[1:] and frag[1:] not in ids[target]: bad.append((p, target + frag))
print('pages', len(pages), 'broken links', len(bad), bad[:10])
res = {}
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for vp in [(1440, 900), (390, 844)]:
        pg = b.new_page(viewport={'width': vp[0], 'height': vp[1]})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto((D / 'ch03.html').as_uri()); pg.wait_for_timeout(300)
        pg.keyboard.press('Control+k'); pg.wait_for_timeout(400)
        pg.fill('#q', 'kerogen type'); pg.wait_for_timeout(500)
        n = pg.eval_on_selector_all('#res a.hit', 'e=>e.length')
        first = pg.eval_on_selector('#res a.hit', 'e=>e.getAttribute("href")') if n else None
        pg.screenshot(path=str(D.parents[1] / 'build' / 'shots' / f'search-{vp[0]}.png'))
        pg.keyboard.press('Escape')
        overflow = pg.evaluate('document.documentElement.scrollWidth - window.innerWidth')
        res[vp] = {'search_hits': n, 'first': first, 'h_overflow_px': overflow, 'errors': errs[:3]}
        # drawer
        if vp[0] < 800:
            pg.click('button.menu-btn'); pg.wait_for_timeout(200)
            res[vp]['drawer_visible'] = pg.is_visible('#drawer .sheet')
            pg.screenshot(path=str(D.parents[1] / 'build' / 'shots' / 'drawer.png'))
        # glossary filter
        pg.goto((D / 'ch23.html').as_uri()); pg.wait_for_timeout(300)
        pg.fill('#gfilter', 'porosit'); pg.wait_for_timeout(200)
        res[vp]['glossary_filter'] = pg.inner_text('#gcount')
        res[vp]['overflow_glossary'] = pg.evaluate('document.documentElement.scrollWidth - window.innerWidth')
        # every chapter: horizontal overflow and errors
        worst = []
        for p in pages:
            pg.goto((D / p).as_uri()); pg.wait_for_timeout(80)
            o = pg.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            if o > 1: worst.append((p, o))
        res[vp]['pages_with_h_overflow'] = worst
        res[vp]['errors_total'] = len(errs)
        pg.close()
    b.close()
for k, v in res.items(): print(k, json.dumps(v))
