import sys
from playwright.sync_api import sync_playwright
import pathlib; _R=pathlib.Path(__file__).resolve().parents[1]; base=(_R/'dist'/'html').as_uri()+'/'
jobs=[a.split('|') for a in sys.argv[1:]]  # page|width|height|outfile|scrollY|fullpage
with sync_playwright() as p:
    b=p.chromium.launch()
    for page,w,h,out,y,full in jobs:
        pg=b.new_page(viewport={'width':int(w),'height':int(h)},device_scale_factor=1)
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        pg.goto(base+page); pg.wait_for_timeout(600)
        if y and y!='0':
            if y.startswith('#'): pg.evaluate(f"document.getElementById('{y[1:]}').scrollIntoView()")
            else: pg.evaluate(f'window.scrollTo(0,{y})')
            pg.wait_for_timeout(500)
        pg.screenshot(path=str(_R/'build'/'shots'/out),full_page=(full=='1'))
        if errs: print(page,'ERRORS',errs[:5])
        pg.close()
    b.close()
