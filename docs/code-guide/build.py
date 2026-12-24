#!/usr/bin/env python3
"""Builds the code guide from content.py: the web page code.html (in the site root) and guide.html, which make.mjs prints to
assets/pdf/the-code-behind-kerogenix.pdf. Run:  python3 docs/code-guide/build.py && node docs/code-guide/make.mjs
It stops if a code sample is no longer in its file, or if a version in the register no longer matches the repository."""
import re, subprocess, sys
from html import escape as esc
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from content import GROUPS, QUIZ, REGISTER, START, TOOLS, TRIP, USES, WEB
SITE = 'https://www.kerogenix.site/'; PDF = 'assets/pdf/the-code-behind-kerogenix.pdf'; DATE = '24 Dec 2026'
BY = {t['id']: t for t in TOOLS}; GN = {g[0]: g[1] for g in GROUPS}

# ---- checks
squash = lambda s: re.sub(r'\s+', '', s)
bad = []
for t in TOOLS:
    src = squash((ROOT / t['file']).read_text(encoding='utf-8')); at = 0
    for part in re.split(r'(?m)^\s*…\s*$', t['code']):
        i = src.find(squash(part), at)
        if i < 0: bad.append(f"{t['id']}: not in {t['file']} (or out of order):\n{part}")
        else: at = i
    n = t['code'].count('\n') + 1
    if any(b > n for _, b, _ in t['notes']): bad.append(f"{t['id']}: a note points past the last line")
    if max(map(len, t['code'].split('\n'))) > 64: bad.append(f"{t['id']}: a line is longer than 64 characters")
tracked = subprocess.run(['git', 'ls-files', '*package.json', '*requirements.txt', '*gsap.min.js', '*.py', '*a11y.mjs', '*.html'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n')
stated = '\n'.join((ROOT / f).read_text(encoding='utf-8', errors='replace')[:9000] for f in tracked if f and not f.startswith('docs/code-guide') and f != 'code.html')
for name, v, _, _ in REGISTER:
    if v != 'not fixed' and v not in stated: bad.append(f'register: {name} {v} is not stated anywhere in the repository')
if bad: sys.exit('\n\n'.join(bad))

# ---- how much source there is, by language (generated files, data and copied libraries left out)
SKIP = re.compile(r'^(book|engineering|field-lab|journey|lessons|docs/code-guide|(fr|de|es|ar))/|\.min\.|three\.module|^assets/js/(data|code)|^code\.html|^assets/css/pages/code\.css|_template|src/lang/')
def lines(*ext):
    fs = [f for f in subprocess.run(['git', 'ls-files', *('*.' + e for e in ext)], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n') if f and not SKIP.search(f)]
    if ext == ('html',): fs = [f for f in fs if '/' not in f or f.startswith('specialties/')]
    return sum((ROOT / f).read_text(encoding='utf-8').count('\n') for f in fs)
CORE = [('TypeScript', 'ts', lines('ts', 'tsx')), ('Python', 'python', lines('py')), ('JavaScript', 'js', lines('js', 'mjs')), ('HTML', 'html', lines('html')), ('CSS', 'css', lines('css'))]
TOTAL = sum(c[2] for c in CORE); TOTAL_K = f'{round(TOTAL, -3):,}'

# ---- icons
LINE = {  # drawn for this guide where no brand icon exists
 'fiber': '<circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><path d="M4 5h5M4 5v5M20 19h-5M20 19v-5"/>', 'sheet': '<path d="M3 4h18v16H3zM3 9h18M3 14.500h18M9 4v16"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 6-6 12 0 18M12 3c6 6 6 12 0 18"/>', 'log': '<path d="M4 3v18M20 3v18M12 3l-3 3 5 3-6 3 8 3-4 3 2 3"/>',
 'bytes': '<path d="M3 5h4v5H3zM10 5h4v5h-4zM17 5h4v5h-4zM3 14h4v5H3zM10 14h4v5h-4zM17 14h4v5h-4z"/>', 'eye': '<path d="M2 12c5-8 15-8 20 0-5 8-15 8-20 0z"/><circle cx="12" cy="12" r="3"/>',
 'sigma': '<path d="M18 6V4H6l7 8-7 8h12v-2"/>', 'doc': '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>', 'image': '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5"/><circle cx="16" cy="9" r="1.500"/>',
 'scale': '<path d="M12 3v18M7 21h10M4 7h16M4 7l-2.500 7h5zM20 7l-2.500 7h5z"/>', 'cube': '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>'}
def icon(k):
    if k in LINE: return f'<svg viewBox="0 0 24 24" aria-hidden="true" class="ln">{LINE[k]}</svg>'
    d = re.search(r'<path d="([^"]+)"', (HERE / 'icons' / f'{k}.svg').read_text())[1]
    return f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg>'

# ---- code samples
KW = 'const|let|for|if|else|elif|return|def|from|import|export|interface|function|new|await|async|assert|raise|in|is|not|of|float|vec2|try|True|False|None'
TOK = re.compile(r'(?P<s>"[^"\n]*"|\'[^\'\n]*\')|(?P<n>(?<![\w#.])-?\d+(?:\.\d+)?(?:e-?\d+)?\b|#[0-9a-f]{6}\b)|(?P<k>(?<![\w.-])(?:' + KW + r')(?![\w-]))')
def paint(l): 
    out, i = [], 0
    for m in TOK.finditer(l):
        out += [esc(l[i:m.start()]), f'<i class="{m.lastgroup}">{esc(m[0])}</i>']; i = m.end()
    return ''.join(out) + esc(l[i:])
def sample(t):
    rows = []
    for i, l in enumerate(t['code'].split('\n'), 1):
        cut = l.strip() == '…'
        rows.append(f'<li data-n="{i}"' + (' class="cut"><span>… lines left out</span>' if cut else f'><span>{paint(l)}</span>') + '</li>')
    return '<ol class="src" tabindex="0" aria-label="Code sample">' + ''.join(rows) + '</ol>'
span = lambda a, b: f'{a}' if a == b else f'{a}–{b}'

# ---------------------------------------------------------------- web page
def tile(t, href=''):
    return f'<a class="tile" href="{href}#{t["id"]}" data-g="{t["group"]}" data-id="{t["id"]}"><span class="ico">{icon(t["icon"])}</span><span class="nm">{esc(t["name"])}</span></a>'
def article(t, i):
    see = ''.join(f'<a href="{h}">{esc(n)}</a>' for n, h in t['see'])
    notes = ''.join(f'<li><button type="button" data-a="{a}" data-b="{b}"><b>{span(a, b)}</b><span>{esc(x)}</span></button></li>' for a, b, x in t['notes'])
    demo = f'<div class="demo" data-demo="{t["demo"]}"></div>' if t['demo'] and t['demo'] not in ('layers', 'css') else ''
    if t['demo'] in ('layers', 'css'): see = '<a href="#try">Try it: change a page yourself</a>' + see
    return f'''<article class="tool" id="{t['id']}" data-g="{t['group']}" tabindex="-1">
 <header><span class="ico">{icon(t['icon'])}</span><div><p class="tag">{esc(t['kind'])}</p><h3>{esc(t['name'])}</h3></div><p class="count" aria-hidden="true">{i + 1:02d}/{len(TOOLS)}</p></header>
 <p class="lead">{esc(t['lead'])}</p>
 <div class="cols"><div class="txt"><h4>What it is</h4><p>{esc(t['what'])}</p><h4>What it is used for</h4><p>{esc(t['use'])}</p><h4>What we did with it</h4><p>{esc(t['ours'])}</p></div>
 <div class="code"><p class="file">{esc(t['file'])}</p>{sample(t)}<ul class="notes">{notes}</ul></div></div>
 {demo}<p class="more">{see}<a href="{t['doc']}" target="_blank" rel="noopener">Official documentation<span class="vh"> (opens in a new tab)</span>&nbsp;↗</a></p>
</article>'''
kick = lambda s, n='': f'<p class="kick">{esc(s)}</p>'
core = ''.join(f'<li style="flex-grow:{n}"><a href="#{i}"><b>{l}</b><span>{n:,}</span></a></li>' for l, i, n in CORE)
main = f'''<main id="main" class="cg">
<section class="hero"><canvas id="wells" aria-hidden="true"></canvas><div class="in">
 <p class="pill"><i></i>Web development · 3D · Data · Testing</p>
 <h1 data-decode>The code behind Kerogen<em>ix</em></h1>
 <p class="it">Every tool, in plain words</p>
 <p class="sub">What web development is, what it is used for, and the {len(TOOLS)} languages, libraries and tools that built this site. Each comes with real lines from our own code.</p>
 <p class="acts"><a class="b w" href="#toolchain">Open the toolchain <span aria-hidden="true">↓</span></a><a class="b" href="{PDF}">Get the PDF</a></p>
</div></section>

<section id="web"><div class="in">{kick('Web development')}<h2 data-decode>Programs that open in a browser</h2><p class="sub">{esc(WEB[0])}</p>
 <div class="two">{''.join(f'<div class="card"><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for a, b in WEB[1])}</div>
 <h3 class="h">What happens when you open a page</h3>
 <ol class="trip" id="trip">{''.join(f'<li><button type="button" aria-expanded="true"><b>{i}</b><span>{esc(a)}</span></button><div><p>{esc(b)}</p><code>{esc(c)}</code></div></li>' for i, (a, b, c) in enumerate(TRIP, 1))}</ol>
</div></section>

<section id="uses"><div class="in">{kick('What it is used for')}<h2 data-decode>Six jobs for a web page</h2><p class="sub">Each one is running somewhere on Kerogenix.</p>
 <div class="grid3">{''.join(f'<a class="card go" href="{h}"><span class="tag">{esc(k)}</span><h3>{esc(a)}</h3><p>{esc(b)}</p><span class="to">{esc(n)} →</span></a>' for a, b, n, h, k in USES)}</div>
</div></section>

<section id="try"><div class="in">{kick('Try it')}<h2 data-decode>One page, three languages</h2><p class="sub">HTML gives the structure, CSS the look, JavaScript the behaviour. Switch them off and on, or change the code: the result follows as you type.</p>
 <div id="lab" class="lab"><p class="wait">This part needs JavaScript.</p></div>
</div></section>

<section id="toolchain"><div class="in">{kick('Toolchain')}<h2 data-decode>Everything we built it with</h2><p class="sub">Tap a tool to open it.</p>
 <div class="chips" id="chips" role="group" aria-label="Show a group"></div>
 <div class="wall" id="wall">{''.join(tile(t) for t in TOOLS)}</div>
 <div class="stage" id="stage">{''.join(article(t, i) for i, t in enumerate(TOOLS))}</div>
</div></section>

<section id="size"><div class="in">{kick('Core sample')}<h2 data-decode>{TOTAL_K} lines of source</h2><p class="sub">The thickness of each layer is its share of the code we wrote. Data, translations, built files and copied libraries are left out. Counted on {DATE}.</p>
 <ol class="core">{core}</ol>
 <details class="reg"><summary>All libraries, with versions and licences</summary><div class="tw"><table><thead><tr><th>Library</th><th>Version</th><th>Licence</th><th>Used for</th></tr></thead><tbody>{''.join('<tr>' + ''.join(f'<td data-l="{l}">{esc(c)}</td>' for l, c in zip(('Library', 'Version', 'Licence', 'Used for'), r)) + '</tr>' for r in REGISTER)}</tbody></table></div><p class="small">“Not fixed” means that the project does not record a version for it.</p></details>
</div></section>

<section id="check"><div class="in">{kick('Check yourself')}<h2 data-decode>Five quick questions</h2>
 <div class="quiz" id="quiz">{''.join(f'<fieldset data-ok="{ok}"><legend><b>{i}</b>{esc(q)}</legend>' + ''.join(f'<button type="button">{esc(o)}</button>' for o in opts) + f'<p class="why" hidden>{esc(why)} <a href="#{to}">Read about {esc(BY[to]["name"])}</a></p></fieldset>' for i, (q, opts, ok, why, to) in enumerate(QUIZ, 1))}</div>
</div></section>

<section id="start"><div class="in">{kick('Your turn')}<h2 data-decode>Where to start</h2><p class="sub">You do not need all {len(TOOLS)}. These four steps are enough for a first project.</p>
 <ol class="steps">{''.join(f'<li class="card"><b>{i:02d}</b><h3>{esc(a)}</h3><p>{esc(b)}</p><a class="to" href="#{t}">Open {esc(BY[t]["name"])} →</a></li>' for i, (a, b, t) in enumerate(START, 1))}</ol>
 <p class="acts"><a class="b w" href="roadmap.html">Free courses on the roadmap</a><a class="b" href="tools.html">Petroleum software</a></p>
 <p class="small">The code of Kerogenix was written with Claude, an AI system made by Anthropic, under the direction of Moussa Mohamed Sid’Ahmed. The samples are real; long lines are wrapped and “…” marks lines left out. Volve data: Equinor and the former Volve licence partners. Names and logos belong to their owners and are shown only to identify the tools.</p>
</div></section>
</main>'''
tpl = (ROOT / 'exam.html').read_text(encoding='utf-8')
nav = re.search(r'<a class="skip".*?</nav>', tpl, re.S)[0]
old = (ROOT / 'code.html').read_text(encoding='utf-8') if (ROOT / 'code.html').exists() else ''
seo = re.search(r'<!-- seo:start -->.*?<!-- seo:end -->', old, re.S); seo = seo[0] if seo else '<!-- seo:start -->\n<!-- seo:end -->'
page = f'''<!DOCTYPE html>
<!-- Built by docs/code-guide/build.py from docs/code-guide/content.py. Do not edit by hand. Styles: assets/css/pages/code.css. Behaviour: assets/js/code.js. -->
<html lang="en" data-root="" data-langs="en" class="cgp">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<title>The code behind Kerogenix | Kerogenix</title>
<meta name="description" content="What web development is and what it is used for, with every language and library behind Kerogenix explained in plain words and real code.">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="alternate" hreflang="en" href="{SITE}code.html">
<link rel="alternate" hreflang="x-default" href="{SITE}code.html">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Source+Serif+4:ital,wght@0,300;0,400;1,300&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/petropath.css">
<link rel="stylesheet" href="assets/css/pages/code.css">
<script src="assets/js/data.js" defer></script>
<script src="assets/js/petropath.js" defer></script>
<script src="assets/js/code.js" defer></script>
{seo}
</head>
<body>
{nav}
<div class="cg-bar" aria-hidden="true"><i id="cg-bar"></i></div>
{main}
<footer class="site">
 <div class="wrap">
  <div class="tb five" role="group" aria-label="Title block">
   <div><span>Project</span><b>Kerogenix</b></div>
   <div><span>Sheet</span><b>03A of 14</b></div>
   <div><span>Title</span><b>The code</b></div>
   <div><span>Rev</span><b>A</b></div>
   <div><span>As of</span><b>{DATE}</b></div>
  </div>
  <p>Kerogenix is free for every petroleum engineering student.</p>
 </div>
</footer>
</body>
</html>
'''
(ROOT / 'code.html').write_text(page, encoding='utf-8')

# ---------------------------------------------------------------- PDF: portrait pages sized for a phone, every page linked
pages = []
def pg(id, body, cls='', at=None): pages.append((id, body, cls, at))
def btns(*b): return '<p class="btns">' + ''.join(f'<a class="{"w" if i == 0 else ""}" href="{h}">{esc(t)}</a>' for i, (t, h) in enumerate(b)) + '</p>'
strata = ''.join(f'<a href="#t-{i}" style="flex-grow:{n}"><b>{l}</b><span>{n:,} lines</span></a>' for l, i, n in CORE)
wells = '<svg class="wells" viewBox="0 0 480 720" aria-hidden="true"><g fill="none" stroke="#7c82ff" stroke-opacity=".34"><path d="M250 0V130Q250 290 340 370L425 440"/><path d="M160 0V120Q160 240 70 350L20 420"/><path d="M80 0V110Q80 200 30 270"/><path d="M420 0V90Q420 200 350 300"/></g><g fill="#7c82ff"><circle cx="20" cy="420" r="2.500"/><circle cx="350" cy="300" r="2.500"/><circle cx="250" cy="130" r="2"/><circle cx="80" cy="110" r="2"/><circle cx="160" cy="120" r="2"/></g><circle cx="425" cy="440" r="4" fill="#ff5600"/><circle cx="425" cy="440" r="10" fill="none" stroke="#ff5600" stroke-opacity=".6"/></svg>'
pg('coded', f'''{wells}<div class="cv"><p class="pill"><i></i>Web development · 3D · Data · Testing</p><h1>The code be<span class="dc">#/{{+</span> <span class="dc">K%&lt;_:}};=$</span></h1><p class="tap">Tap to decode</p></div><a class="whole" href="#cover" aria-label="Decode the title and open the cover"></a>''', 'cover')
pg('cover', f'''{wells}<div class="cv"><p class="pill"><i></i>Web development · 3D · Data · Testing</p><h1>The code behind Kerogen<em>ix</em></h1><p class="it">Every tool, in plain words</p>
<p class="sub">What web development is, what it is used for, and the {len(TOOLS)} languages, libraries and tools that built Kerogenix.</p>{btns(('Open the toolchain', '#wall'), ('What is web development?', '#web'))}</div><p class="hint">Tap anything with a blue or orange edge. The bar at the bottom of each page brings you back.</p>''', 'cover')
pg('how', f'''<p class="kick">How to use this</p><h2>A guide you tap through</h2><div class="list">
<a href="#web"><b>01</b><span><strong>Web development</strong>What it is, and what happens when a page opens</span></a><a href="#uses"><b>02</b><span><strong>What it is used for</strong>Six jobs, each running on Kerogenix</span></a><a href="#wall"><b>03</b><span><strong>The toolchain</strong>{len(TOOLS)} tools: an explanation, then real code</span></a><a href="#core"><b>04</b><span><strong>The core sample</strong>How much is written in each language</span></a><a href="#q1"><b>05</b><span><strong>Check yourself</strong>Five questions with tappable answers</span></a><a href="#start"><b>06</b><span><strong>Where to start</strong>A first project in four steps</span></a></div>
<p class="foot">Live version, with parts you can change: <a href="{SITE}code.html">kerogenix.site/code</a></p>''')
pg('web', f'<p class="kick">Web development</p><h2>Programs that open in a browser</h2><p class="sub">{esc(WEB[0])}</p>' + ''.join(f'<div class="card"><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for a, b in WEB[1]) + btns(('What happens when a page opens', '#trip')))
pg('trip', '<p class="kick">Web development</p><h2>What happens when you open a page</h2><ol class="trip">' + ''.join(f'<li><b>{i}</b><div><h3>{esc(a)}</h3><p>{esc(b)}</p><code>{esc(c)}</code></div></li>' for i, (a, b, c) in enumerate(TRIP, 1)) + '</ol>')
pg('uses', '<p class="kick">What it is used for</p><h2>Six jobs for a web page</h2><div class="g2">' + ''.join(f'<a class="card" href="{SITE}{h}"><span class="tag">{esc(k)}</span><h3>{esc(a)}</h3><p>{esc(b)}</p><span class="to">{esc(n)} ↗</span></a>' for a, b, n, h, k in USES) + '</div>')
def wall(gs, title, id, other):
    b = ''.join(f'<h3 class="gh">{esc(gn)}<span>{esc(gd)}</span></h3><div class="wall">' + ''.join(f'<a class="tile" href="#t-{t["id"]}"><span class="ico">{icon(t["icon"])}</span><span class="nm">{esc(t["name"])}</span></a>' for t in TOOLS if t['group'] == g) + '</div>' for g, gn, gd in GROUPS if g in gs)
    pg(id, f'<p class="kick">Toolchain</p><h2>{title}</h2>{b}{btns(other)}', 'wl')
wall(('page', 'app', 'data'), 'Page, apps and data', 'wall', ('Build, test, book and film →', '#wall2'))
wall(('build', 'media'), 'Build, test, book and film', 'wall2', ('← Page, apps and data', '#wall'))
for i, t in enumerate(TOOLS):
    k = f'{GN[t["group"]]} · {i + 1:02d}/{len(TOOLS)}'
    see = [(n + ' ↗', SITE + h) for n, h in t['see'][:2]]
    pg('t-' + t['id'], f'<p class="kick">{esc(k)}</p><div class="hd"><span class="ico">{icon(t["icon"])}</span><div><p class="tag">{esc(t["kind"])}</p><h2>{esc(t["name"])}</h2></div></div><p class="lead">{esc(t["lead"])}</p><h4>What it is</h4><p>{esc(t["what"])}</p><h4>What it is used for</h4><p>{esc(t["use"])}</p><h4>What we did with it</h4><p>{esc(t["ours"])}</p>{btns(("See the code →", "#c-" + t["id"]), *see)}', at=i)
    try_it = [('Try it live ↗', f'{SITE}code.html#{"try" if t["demo"] in ("layers", "css") else t["id"]}')] if t['demo'] else []
    nxt = TOOLS[i + 1] if i + 1 < len(TOOLS) else None
    pg('c-' + t['id'], f'<p class="kick">{esc(t["name"])} · the code</p><div class="code"><p class="file">{esc(t["file"])}</p>{sample(t)}</div><ul class="notes">' + ''.join(f'<li><b>{span(a, b)}</b><span>{esc(x)}</span></li>' for a, b, x in t['notes']) + '</ul>' + btns(*([(f'Next: {nxt["name"]} →', '#t-' + nxt['id'])] if nxt else [('Next: the core sample →', '#core')]), *try_it, ('Official docs ↗', t['doc'])), at=i)
pg('core', f'<p class="kick">Core sample</p><h2>{TOTAL_K} lines of source</h2><p class="sub">The thickness of each layer is its share of the code we wrote. Data, translations, built files and copied libraries are left out. Counted on {DATE}.</p><div class="core">{strata}</div>{btns(("All versions and licences →", "#register"))}')
pg('register', '<p class="kick">Register</p><h2>Versions and licences</h2><table><thead><tr><th>Library</th><th>Version</th><th>Licence</th></tr></thead><tbody>' + ''.join(f'<tr><td>{esc(a)}</td><td>{esc(v)}</td><td>{esc(l)}</td></tr>' for a, v, l, _ in REGISTER) + '</tbody></table><p class="small">“Not fixed” means that the project does not record a version for it.</p>')
for i, (q, opts, ok, why, to) in enumerate(QUIZ, 1):
    last = i == len(QUIZ); on = ('Where to start →', '#start') if last else ('Next question →', f'#q{i + 1}')
    pg(f'q{i}', f'<p class="kick">Check yourself · {i}/{len(QUIZ)}</p><h2 class="q">{esc(q)}</h2><div class="opts">' + ''.join(f'<a href="#{"y" if j == ok else "n"}{i}"><b>{"ABC"[j]}</b><span>{esc(o)}</span></a>' for j, o in enumerate(opts)) + '</div><p class="foot">Tap an answer.</p>')
    pg(f'y{i}', f'<p class="kick">Check yourself · {i}/{len(QUIZ)}</p><h2>Yes. {esc(opts[ok])}.</h2><p class="sub">{esc(why)}</p>{btns(on, ("Read about " + BY[to]["name"], "#t-" + to))}')
    pg(f'n{i}', f'<p class="kick or">Check yourself · {i}/{len(QUIZ)}</p><h2>Not that one.</h2><p class="sub">The page about {esc(BY[to]["name"])} has the answer.</p>{btns(("Try again", f"#q{i}"), ("Read about " + BY[to]["name"], "#t-" + to))}', 'no')
pg('start', f'<p class="kick">Your turn</p><h2>Where to start</h2><div class="list">' + ''.join(f'<a href="#t-{t}"><b>{i:02d}</b><span><strong>{esc(a)}</strong>{esc(b)}</span></a>' for i, (a, b, t) in enumerate(START, 1)) + f'</div>{btns(("Free courses on the roadmap ↗", SITE + "roadmap.html"))}<p class="small">The code of Kerogenix was written with Claude, an AI system made by Anthropic, under the direction of Moussa Mohamed Sid’Ahmed. The samples are real; long lines are wrapped and “…” marks lines left out. Volve data: Equinor and the former Volve licence partners. Names and logos belong to their owners and are shown only to identify the tools.</p>')
def bar(n, id):
    # a reader must not page by accident into an answer: the arrows of the quiz pages follow the questions
    ids = [p[0] for p in pages]; order = [x for x in ids if not re.fullmatch(r'[yn]\d', x)]
    here = 'q' + id[1:] if re.fullmatch(r'[yn]\d', id) else id; k = order.index(here)
    prev, nxt = order[max(0, k - 1)], order[min(len(order) - 1, k + 1)]
    return f'<nav class="bar"><a href="#{prev}">←</a><a href="#how">Contents</a><a href="#wall">All tools</a><a href="#q1">Quiz</a><a href="#{nxt}">→</a></nav>'
def progress(n): return f'<div class="pr"><i style="width:{(n + 1) / len(pages) * 100:.1f}%"></i></div>'
html = ''.join(f'<section class="pg {cls}" id="{id}">{progress(n)}<div class="bd">{body}</div>{"" if cls == "cover" else bar(n, id)}</section>' for n, (id, body, cls, at) in enumerate(pages))
(HERE / 'guide.html').write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The code behind Kerogenix</title><link rel="stylesheet" href="print.css"></head><body>{html}</body></html>', encoding='utf-8')
print(f'code.html and guide.html: {len(TOOLS)} tools, {len(pages)} PDF pages, {TOTAL:,} lines counted', dict((c[0], c[2]) for c in CORE))
