#!/usr/bin/env python3
"""Builds the code guide from content.py: the web page code.html (in the site root) and guide.html, which make.mjs prints to
assets/pdf/the-code-behind-kerogenix.pdf, light and dark (-dark.pdf). Run:  python3 docs/code-guide/build.py && node docs/code-guide/make.mjs
It stops if a code sample is no longer in its file, or if a version in the register no longer matches the repository."""
import re, subprocess, sys
from html import escape as esc
from pathlib import Path
HERE = Path(__file__).resolve().parent; ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from content import GROUPS, QUIZ, REGISTER, START, TOOLS, TRIP, USES, WEB
SITE = 'https://www.kerogenix.site/'; PDF = 'assets/pdf/the-code-behind-kerogenix.pdf'; DATE = '24 Dec 2026'; DARK = PDF.replace('.pdf', '-dark.pdf')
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
SKIP = re.compile(r'^(book|engineering|field-lab|journey|lessons|docs/code-guide|(fr|de|es|ar))/|\.min\.|three\.module|^assets/js/(data|code|seis|show)|^code\.html|^assets/css/pages/code\.css|_template|src/lang/')
def lines(*ext):
    fs = [f for f in subprocess.run(['git', 'ls-files', *('*.' + e for e in ext)], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split('\n') if f and not SKIP.search(f)]
    if ext == ('html',): fs = [f for f in fs if '/' not in f or f.startswith('specialties/')]
    return sum((ROOT / f).read_text(encoding='utf-8').count('\n') for f in fs)
CORE = [('TypeScript', 'ts', lines('ts', 'tsx')), ('Python', 'python', lines('py')), ('JavaScript', 'js', lines('js', 'mjs')), ('HTML', 'html', lines('html')), ('CSS', 'css', lines('css'))]
TOTAL = sum(c[2] for c in CORE); TOTAL_K = f'{round(TOTAL, -3):,}'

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
def article(t, i):
    see = ''.join(f'<a href="{h}">{esc(n)}</a>' for n, h in t['see'])
    notes = ''.join(f'<li><button type="button" data-a="{a}" data-b="{b}"><b>{span(a, b)}</b><span>{esc(x)}</span></button></li>' for a, b, x in t['notes'])
    demo = f'<div class="demo" data-demo="{t["demo"]}"></div>' if t['demo'] and t['demo'] not in ('layers', 'css') else ''
    if t['demo'] in ('layers', 'css'): see = '<a href="#try">Change a page yourself</a>' + see
    return f'''<article class="tool" id="{t['id']}" tabindex="-1">
 <header><p class="mono">{esc(t['kind'])}</p><h3>{esc(t['name'])}</h3><p class="pale lead">{esc(t['lead'])}</p></header>
 <div class="cols"><div class="txt"><h4>What it is</h4><p>{esc(t['what'])}</p><h4>What it is used for</h4><p>{esc(t['use'])}</p><h4>What we did with it</h4><p>{esc(t['ours'])}</p></div>
 <div class="code"><p class="file">{esc(t['file'])}</p>{sample(t)}<ul class="notes">{notes}</ul></div></div>
 {demo}<p class="more">{see}<a href="{t['doc']}" target="_blank" rel="noopener">Official documentation<span class="vh"> (opens in a new tab)</span>&nbsp;↗</a></p>
</article>'''
def layer(n, g, name, about):
    ts = [t for t in TOOLS if t['group'] == g]
    return f'''<section class="layer" id="layer-{g}" aria-labelledby="h-{g}"><div class="sec" aria-hidden="true"><canvas class="cutout"></canvas></div>
<div class="wrap"><div class="lh"><p class="mono">Layer {n} of 5</p><h2 id="h-{g}" data-decode>{esc(name)}</h2><p class="serif">{esc(about)}.</p></div>
<ul class="names">{''.join(f'<li><a href="#{t["id"]}" data-id="{t["id"]}">{esc(t["name"])}</a></li>' for t in ts)}</ul>
{''.join(article(t, TOOLS.index(t)) for t in ts)}</div></section>'''
def pulse(i, n=5):  # a flat trace with one wavelet, later for every step
    import math
    c = 70 + i * 115; pts = []
    for x in range(0, 601, 4):
        d = (x - c) / 17; pts.append(f'{x},{30 - 25 * (1 - 2 * d * d) * math.exp(-d * d) - 1.6 * math.sin(x * .19 + i):.1f}')
    return f'<svg viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true"><polyline points="{" ".join(pts)}"/></svg>'
SMALL = 'The code of Kerogenix was written with Claude, an AI system made by Anthropic, under the direction of Moussa Mohamed Sid’Ahmed. The samples are real; long lines are wrapped and “…” marks lines left out. The seismic model is an illustration, not a real survey. Volve data: Equinor and the former Volve licence partners. Product names belong to their owners.'
TOP = max(c[2] for c in CORE)
zones = ''.join(f'<div class="zones {k}" aria-hidden="true">{"".join(f"<span>{x}</span>" for x in v)}</div>' for k, v in (('t', '123456'), ('b', '123456'), ('l', 'ABCD'), ('r', 'ABCD')))
main = f'''<main id="main" class="cg">
<div class="wrap"><div class="sheet">{zones}<div class="inner">
 <header class="copy"><p class="mono" style="margin:0">Sheet 03A · The code</p>
  <h1><span data-decode>The code behind Kerogenix.</span> <span class="pale">A survey in five layers.</span></h1>
  <p class="serif">Seismic turns echoes into a picture of the rock. Code turns text into a page. In this model, drawn with characters from our own files, each layer is a group of the {len(TOOLS)} tools that built the site.</p>
  <div class="acts"><a class="btn p" href="#layer-page">Read the layers</a><a class="btn s" href="{PDF}">PDF, light</a><a class="btn s" href="{DARK}">PDF, dark</a></div></header>
 <div class="survey"><canvas id="model" role="img" aria-label="A block of ground cut open like a seismic survey. Its folded layers are made of code characters, orange and blue."></canvas>
  <div class="ctl"><p class="mono">Tap a layer to open it. Drag to turn the model.</p>
   <ol id="key">{''.join(f'<li><a href="#layer-{g}" data-g="{g}"><b>{n}</b>{esc(a)}</a></li>' for n, (g, a, _) in enumerate(GROUPS, 1))}</ol>
   <label for="cut">Cut into the model</label><input type="range" id="cut" min="0" max="80" value="0"><button type="button" class="btn s" id="again">Process it again</button></div></div>
</div></div></div>

<section id="show" aria-label="An animation made of this page’s own code" hidden><div class="pin"><canvas aria-hidden="true"></canvas>
 <p class="cap">This is the source of the page you are reading.</p>
 <p class="cap">Every character knows where to go.</p>
 <p class="cap"><b class="n">Thousands of</b> characters. No video, no library.</p>
 <p class="cap">That is web development. <a href="#glsl">How is this made?</a></p></div></section>

<section class="band" id="web"><div class="wrap"><div class="chap"><h2 data-decode>What web development is</h2><p class="serif" style="margin:0">{esc(WEB[0])}</p></div>
 <div class="duo2">{''.join(f'<div><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for a, b in WEB[1])}</div>
 <h3 class="h">What happens when you open a page <span class="pale">Five signals, one after another.</span></h3>
 <ol class="gather">{''.join(f'<li><h4><b>{i}</b>{esc(a)}</h4>{pulse(i - 1)}<div><p>{esc(b)}</p><code>{esc(c)}</code></div></li>' for i, (a, b, c) in enumerate(TRIP, 1))}</ol>
</div></section>

<section class="band warm" id="uses"><div class="wrap"><h2 data-decode>What it is used for</h2>
 <ul class="uses">{''.join(f'<li><a href="{h}"><h3>{esc(a)}</h3><p>{esc(b)}</p><span class="to">{esc(n)} →</span><span class="with">{esc(k)}</span></a></li>' for a, b, n, h, k in USES)}</ul>
</div></section>

<section class="band" id="try"><div class="wrap"><div class="chap"><h2 data-decode>One page, three languages</h2><p class="serif" style="margin:0">HTML gives the structure, CSS the look, JavaScript the behaviour. Switch them off and on, or change the code: the result follows as you type.</p></div>
 <div id="lab" class="lab"><p class="wait">This part needs JavaScript.</p></div>
</div></section>

<div id="layers">{''.join(layer(n, *g) for n, g in enumerate(GROUPS, 1))}</div>

<section class="band" id="size"><div class="wrap"><div class="chap"><h2 data-decode>{TOTAL_K} lines of source</h2><p class="serif" style="margin:0">Each row is as long as its share of the code we wrote. Data, translations, built files and copied libraries are left out. Counted on {DATE}.</p></div>
 <ol class="amount">{''.join(f'<li><a href="#{i}"><b>{l}</b><span>{n:,}</span><i style="width:{n / TOP * 100:.1f}%" aria-hidden="true">{esc(re.sub(chr(92) + "s+", "", BY[i]["code"].replace("…", "")) * 4)[:400].rsplit("&", 1)[0]}</i></a></li>' for l, i, n in CORE)}</ol>
 <details class="reg"><summary>All libraries, with versions and licences</summary><div class="tw"><table><thead><tr><th>Library</th><th>Version</th><th>Licence</th><th>Used for</th></tr></thead><tbody>{''.join('<tr>' + ''.join(f'<td data-l="{l}">{esc(c)}</td>' for l, c in zip(('Library', 'Version', 'Licence', 'Used for'), r)) + '</tr>' for r in REGISTER)}</tbody></table></div><p class="note">“Not fixed” means that the project does not record a version for it.</p></details>
</div></section>

<section class="band warm" id="check"><div class="wrap chap"><h2 data-decode>Five quick questions</h2>
 <div class="quiz" id="quiz">{''.join(f'<fieldset data-ok="{ok}"><legend><b>{i}</b>{esc(q)}</legend>' + ''.join(f'<button type="button">{esc(o)}</button>' for o in opts) + f'<p class="why" hidden>{esc(why)} <a href="#{to}">Read about {esc(BY[to]["name"])}</a></p></fieldset>' for i, (q, opts, ok, why, to) in enumerate(QUIZ, 1))}</div>
</div></section>

<section class="band" id="start"><div class="wrap"><div class="chap"><h2 data-decode>Where to start</h2><p class="serif" style="margin:0">You do not need all {len(TOOLS)}. These four steps are enough for a first project.</p></div>
 <ol class="steps">{''.join(f'<li><b>{i}</b><div><h3>{esc(a)}</h3><p>{esc(b)}</p></div><a href="#{t}">Open {esc(BY[t]["name"])} →</a></li>' for i, (a, b, t) in enumerate(START, 1))}</ol>
 <p class="acts" style="margin-top:32px"><a class="btn p" href="roadmap.html">Free courses on the roadmap</a><a class="btn s" href="tools.html">Petroleum software</a></p>
 <p class="note">{SMALL}</p>
</div></section>
</main>'''
tpl = (ROOT / 'exam.html').read_text(encoding='utf-8')
nav = re.search(r'<a class="skip".*?</nav>', tpl, re.S)[0]
old = (ROOT / 'code.html').read_text(encoding='utf-8') if (ROOT / 'code.html').exists() else ''
seo = re.search(r'<!-- seo:start -->.*?<!-- seo:end -->', old, re.S); seo = seo[0] if seo else '<!-- seo:start -->\n<!-- seo:end -->'
page = f'''<!DOCTYPE html>
<!-- Built by docs/code-guide/build.py from docs/code-guide/content.py. Do not edit by hand. Styles: assets/css/pages/code.css. Behaviour: assets/js/code.js. -->
<html lang="en" data-root="" data-langs="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The code behind Kerogenix | Kerogenix</title>
<meta name="description" content="What web development is and what it is used for, with every language and library behind Kerogenix explained in plain words and real code.">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="alternate" hreflang="en" href="{SITE}code.html">
<link rel="alternate" hreflang="x-default" href="{SITE}code.html">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Source+Serif+4:wght@300;400&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/petropath.css">
<link rel="stylesheet" href="assets/css/pages/code.css">
<script src="assets/js/data.js" defer></script>
<script src="assets/js/petropath.js" defer></script>
<script src="assets/js/seis.js" defer></script>
<script src="assets/js/show.js" defer></script>\n<script src="assets/js/code.js" defer></script>
{seo}
</head>
<body>
{nav}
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

# ---------------------------------------------------------------- PDF: portrait pages sized for a phone, every page linked. make.mjs draws the seismic pictures
pages = []  # id, body, class, layer (0-4) and place on the strip (0-1), or None
def pg(id, body, cls='', at=None): pages.append((id, body, cls, at))
def btns(*b): return '<p class="btns">' + ''.join(f'<a class="{"w" if i == 0 else ""}" href="{h}">{esc(t)}</a>' for i, (t, h) in enumerate(b)) + '</p>'
def lay(g): return [t for t in TOOLS if t['group'] == g]
title = '<h1>The code behind Kerogenix.</h1>'
pg('raw', '<img class="cube" data-cube="raw" alt=""><h1><span class="b">T/:</span> <span class="o">c}#e</span> <span class="b">b&lt;h;+d</span> <span class="o">K%_$g{n=x</span></h1><p class="sub">This is a raw recording: signal and noise together.</p><p class="tap">Tap to process it</p><a class="whole" href="#cover" aria-label="Process the recording and open the cover"></a>', 'cover')
pg('cover', f'<img class="cube" data-cube="all" alt="A block of ground cut open like a seismic survey, drawn with characters of code">{title}<p class="sub">Web development and the {len(TOOLS)} languages, libraries and tools that built this site, read like a seismic survey: five layers, one below the other.</p>{btns(("Open the model", "#model"), ("Contents", "#how"))}', 'cover')
def rows(items): return '<ol class="rows">' + ''.join(f'<li><a href="{h}"><b>{esc(str(n))}</b><span><strong>{esc(a)}</strong>{esc(b)}</span></a></li>' for n, a, b, h in items) + '</ol>'
pg('how', '<h2>Contents</h2>' + rows([(1, 'Web development', 'What it is, and what happens when a page opens', '#web'), (2, 'What it is used for', 'Six jobs, each running on Kerogenix', '#uses'), (3, 'The model', f'{len(TOOLS)} tools in five layers: an explanation, then real code', '#model'), (4, 'How much code', 'How much is written in each language', '#amount'), (5, 'Check yourself', 'Five questions with tappable answers', '#q1'), (6, 'Where to start', 'A first project in four steps', '#start')])
   + f'<p class="foot">On the site you can turn the model and change the code: <a href="{SITE}code.html">www.kerogenix.site/code</a>. This guide also has <a class="other" href="#" data-light="{SITE}{PDF}" data-dark="{SITE}{DARK}"></a>.</p>')
pg('web', f'<h2>What web development is</h2><p class="sub">{esc(WEB[0])}</p>' + ''.join(f'<div class="part"><h3>{esc(a)}</h3><p>{esc(b)}</p></div>' for a, b in WEB[1]) + btns(('What happens when a page opens', '#trip')))
pg('trip', '<h2>What happens when you open a page</h2><ol class="gather">' + ''.join(f'<li>{pulse(i - 1)}<h3><b>{i}</b>{esc(a)}</h3><p>{esc(b)}</p></li>' for i, (a, b, c) in enumerate(TRIP, 1)) + '</ol>')
pg('uses', '<h2>What it is used for</h2>' + rows([(i, a, f'{b} {n} ↗', SITE + h) for i, (a, b, n, h, k) in enumerate(USES, 1)]))
pg('model', '<h2>The model</h2><p class="sub">Five layers of tools. Tap one to open it.</p><div class="cubebox"><img class="cube" data-cube="flat" alt="The five folded layers"></div>' + rows([(n, g[1], g[2], '#layer-' + g[0]) for n, g in enumerate(GROUPS, 1)]))
for n, (g, name, about) in enumerate(GROUPS):
    ts = lay(g); nxt = GROUPS[n + 1] if n < 4 else None
    pg('layer-' + g, f'<p class="kind">Layer {n + 1} of 5</p><h2>{esc(name)}</h2>' + rows([(i, t['name'], t['lead'], '#t-' + t['id']) for i, t in enumerate(ts, 1)]) + btns((f'Next layer: {nxt[1]} →', '#layer-' + nxt[0]) if nxt else ('How much code →', '#amount'), ('The model', '#model')), 'lay' + (' many' if len(ts) > 6 else ''), (n, None))
    for i, t in enumerate(ts):
        at = (n, (i + .5) / len(ts)); after = ts[i + 1] if i + 1 < len(ts) else None
        see = [(m + ' ↗', SITE + h) for m, h in t['see'][:2]]
        pg('t-' + t['id'], f'<p class="kind">{esc(t["kind"])}</p><h2>{esc(t["name"])}</h2><p class="lead">{esc(t["lead"])}</p><h4>What it is</h4><p>{esc(t["what"])}</p><h4>What it is used for</h4><p>{esc(t["use"])}</p><h4>What we did with it</h4><p>{esc(t["ours"])}</p>{btns(("See the code →", "#c-" + t["id"]), *see)}', 'tool', at)
        try_it = [('Try it live ↗', f'{SITE}code.html#{"try" if t["demo"] in ("layers", "css") else t["id"]}')] if t['demo'] else []
        pg('c-' + t['id'], f'<h2>{esc(t["name"]).replace("cannon-es", "<u>cannon-es</u>")}, <span class="pale">the code</span></h2><div class="code"><p class="file">{esc(t["file"])}</p>{sample(t).replace(' tabindex="0"', "")}</div><ul class="notes">' + ''.join(f'<li><b>{span(a, b)}</b><span>{esc(x)}</span></li>' for a, b, x in t['notes']) + '</ul>' + btns((f'Next: {after["name"]} →', '#t-' + after['id']) if after else (f'Next layer: {nxt[1]} →', '#layer-' + nxt[0]) if nxt else ('How much code →', '#amount'), *try_it, ('Official docs ↗', t['doc'])), 'codepg', at)
def fill(i): return esc(re.sub(r'\s+', '', BY[i]['code'].replace('…', '')) * 4)[:400].rsplit('&', 1)[0]
pg('amount', f'<h2>{TOTAL_K} lines of source</h2><p class="sub">Each row is as long as its share of the code we wrote. Data, translations, built files and copied libraries are left out. Counted on {DATE}.</p><ol class="amount">' + ''.join(f'<li><a href="#t-{i}"><b>{l}</b><span>{n:,}</span><i style="width:{n / TOP * 100:.1f}%">{fill(i)}</i></a></li>' for l, i, n in CORE) + f'</ol>{btns(("Versions and licences →", "#register"))}')
pg('register', '<h2>Versions and licences</h2><table><thead><tr><th>Library</th><th>Version</th><th>Licence</th></tr></thead><tbody>' + ''.join(f'<tr><td>{esc(a)}</td><td>{esc(v)}</td><td>{esc(l)}</td></tr>' for a, v, l, _ in REGISTER) + '</tbody></table><p class="small">“Not fixed” means that the project does not record a version for it.</p>')
for i, (q, opts, ok, why, to) in enumerate(QUIZ, 1):
    on = ('Where to start →', '#start') if i == len(QUIZ) else ('Next question →', f'#q{i + 1}')
    pg(f'q{i}', f'<p class="kind">Question {i} of {len(QUIZ)}</p><h2>{esc(q)}</h2>' + rows([('ABC'[j], o, '', f'#{"y" if j == ok else "n"}{i}') for j, o in enumerate(opts)]) + '<p class="foot">Tap an answer.</p>', 'quiz')
    pg(f'y{i}', f'<p class="kind">Question {i} of {len(QUIZ)}</p><h2>Yes. <span class="pale">{esc(opts[ok])}.</span></h2><p class="sub">{esc(why)}</p>{btns(on, ("Read about " + BY[to]["name"], "#t-" + to))}')
    pg(f'n{i}', f'<p class="kind">Question {i} of {len(QUIZ)}</p><h2>Not that one.</h2><p class="sub">The page about {esc(BY[to]["name"])} has the answer.</p>{btns(("Try again", f"#q{i}"), ("Read about " + BY[to]["name"], "#t-" + to))}')
pg('start', '<h2>Where to start</h2>' + rows([(i, a, b, '#t-' + t) for i, (a, b, t) in enumerate(START, 1)]) + f'{btns(("Free courses on the roadmap ↗", SITE + "roadmap.html"))}<p class="small">{SMALL}</p>')
def bar(id):
    # a reader must not page by accident into an answer: the arrows of the quiz pages follow the questions
    ids = [p[0] for p in pages]; order = [x for x in ids if not re.fullmatch(r'[yn]\d', x)]
    here = 'q' + id[1:] if re.fullmatch(r'[yn]\d', id) else id; k = order.index(here)
    prev, nxt = order[max(0, k - 1)], order[min(len(order) - 1, k + 1)]
    return f'<nav class="bar"><a href="#{prev}">←</a><a href="#how">Contents</a><a href="#model">The model</a><a href="#q1">Quiz</a><a href="#{nxt}">→</a></nav>'
def strip(at):
    n, x = at or ('all', None)
    return f'<div class="strip"><img data-strip="{n}" alt="">' + (f'<i style="left:{x * 100:.1f}%"></i>' if x is not None else '') + '</div>'
html = ''.join(f'<section class="pg {cls}" id="{id}">{"" if cls == "cover" else strip(at)}<div class="bd">{body}</div>{"" if cls == "cover" else bar(id)}</section>' for id, body, cls, at in pages)
(HERE / 'guide.html').write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The code behind Kerogenix</title><link rel="stylesheet" href="print.css"><script src="../../assets/js/seis.js"></script></head><body>{html}</body></html>', encoding='utf-8')
print(f'code.html and guide.html: {len(TOOLS)} tools, {len(pages)} PDF pages, {TOTAL:,} lines counted', dict((c[0], c[2]) for c in CORE))
