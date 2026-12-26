#!/usr/bin/env python3
"""Writes ../lessons/: a page for teachers, four printable exercise sheets, and an answer key for each.
Every Volve figure is read or computed from data/*.json and data/logs/. A question and its answer stand side by side here, so a sheet and its key cannot drift apart.
Run `python3 scripts/lessons.py` to write, or `--check` to fail when lessons/ is out of date."""
import array, datetime, glob, gzip, html, json, math, pathlib, re, sys

SRC = pathlib.Path(__file__).resolve().parent.parent
ROOT, OUT, SITE = SRC.parent, SRC.parent / 'lessons', 'https://www.kerogenix.site'
LAB = '../field-lab/index.html'
load = lambda f: json.loads((SRC / 'data' / f).read_text(encoding='utf-8'))
F, CAS, COM = load('field.json'), load('casing.json'), load('completion.json')
one = lambda doc, i: next(w for w in doc['wells'] if w['id'] == i)
MONTHS, HIST = F['months'], F['history']
MN = 'January February March April May June July August September October November December'.split()

def n(v, d=0): return f'{round(v, d):,.0f}' if d < 0 else f'{v:,.{d}f}'
def pc(v, d=0): return f'{v * 100:.{d}f}%'
def day(s): y, m, d = s.split('-'); return f'{int(d)} {MN[int(m) - 1]} {y}'
def mon(s): y, m = s.split('-')[:2]; return f'{MN[int(m) - 1]} {y}'
def need(ok, what):
    if not ok: raise SystemExit('lessons: the data no longer supports this statement: ' + what)

# ---------- logs of F-12 ----------
_m = glob.glob(str(SRC / 'data/logs/15_9-F-12.meta.*')); need(len(_m) == 1, 'one description of the F-12 logs')
META = json.loads(pathlib.Path(_m[0]).read_text())
def floats(p):
    a = array.array('f', gzip.decompress((SRC / 'data' / p).read_bytes()))
    if sys.byteorder == 'big': a.byteswap()
    return a
def curve(i):
    c = next(x for x in META['curves'] if x['id'] == i); f = next(x for x in META['files'] if x['tag'] == c['file'])
    return list(zip(floats(f['depth']['file']), floats(c['data']['file'])))
LOG = {i: curve(i) for i in ('GR', 'RHOB', 'RT', 'PHIF', 'SW', 'VSH', 'KLOGH')}
def at(i, md):
    d, v = min(LOG[i], key=lambda p: abs(p[0] - md)); need(abs(d - md) < 0.1 and math.isfinite(v), f'{i} has a sample at {md} m')
    return v
def mean(i, spans):
    w = [x for d, x in LOG[i] if any(a <= d < b for a, b in spans)]; v = [x for x in w if math.isfinite(x)]
    need(len(v) > 0.9 * len(w) > 0, f'{i} is nearly complete over {spans}')
    return sum(v) / len(v)
PICK = {p['surface']: p['md_rkb_m'] for p in one(F, 'F-12')['picks'] if not p['qlf']}
TOP, BASE = PICK['top'], PICK['base']

# ---------- drawings ----------
def log_figure(a, b, tracks, h, title, blocks=False, tw=100):
    """Log tracks printed from the samples. tracks: (curve, heading, unit, lo, hi, log scale, ticks, class of the line)"""
    left, gap, top = 44, 10, 36
    y = lambda d: top + (d - a) / (b - a) * h
    w = left + len(tracks) * (tw + gap) + (34 if blocks else 40)
    o = [f'<svg class="fig" viewBox="0 0 {w} {top + h + 6}" role="img" aria-label="{html.escape(title)}">']
    for d in range(math.ceil(a / 10) * 10, int(b) + 1, 10):
        if d % 20 == 0: o.append(f'<text class="t" x="{left - 5}" y="{y(d) + 4:.1f}" text-anchor="end">{n(d)}</text>')
    for k, (cid, head, unit, lo, hi, lg, ticks, cls) in enumerate(tracks):
        x0 = left + k * (tw + gap)
        fx = (lambda v: x0 + (math.log10(max(lo, min(hi, v))) - math.log10(lo)) / (math.log10(hi) - math.log10(lo)) * tw) if lg else (lambda v: x0 + (max(lo, min(hi, v)) - lo) / (hi - lo) * tw)
        for d in range(math.ceil(a / 10) * 10, int(b) + 1, 10): o.append(f'<path class="g{" m" if d % 50 == 0 else ""}" d="M{x0} {y(d):.1f}h{tw}"/>')
        for v, show in ticks:
            o.append(f'<path class="g m" d="M{fx(v):.1f} {top}v{h}"/>' + ('' if not show else f'<text class="t" x="{fx(v):.1f}" y="{top - 4}" text-anchor="{"start" if v == lo else "end" if v == hi else "middle"}">{v:g}</text>'))
        o.append(f'<text class="h" x="{x0}" y="11">{head}</text><text class="t" x="{x0 + tw}" y="11" text-anchor="end">{unit}</text>')
        pts, pen = [], False
        for d, v in LOG[cid]:
            if a <= d <= b and math.isfinite(v): pts.append(f'{"L" if pen else "M"}{fx(v):.1f} {y(d):.1f}'); pen = True
            elif a <= d <= b: pen = False
        o.append(f'<path class="c {cls}" d="{"".join(pts)}"/><rect class="f" x="{x0}" y="{top}" width="{tw}" height="{h}"/>')
    xr = left + len(tracks) * (tw + gap) - gap
    if blocks:
        for i, (p, q) in enumerate(BLOCKS):
            o.append(f'<path class="g m" d="M{left} {y(q):.1f}H{xr + 26}"/><text class="t" x="{xr + 5}" y="{(y(p) + y(q)) / 2 + 3:.1f}">{i + 1}</text>')
        o.append(f'<text class="h" x="{xr + 3}" y="11">Block</text>')
    else:
        for d, t in ((TOP, 'Top'), (BASE, 'Base')): o.append(f'<path class="p" d="M{left} {y(d):.1f}H{xr + 5}"/><text class="h" x="{xr + 7}" y="{y(d) + 3:.1f}">{t}</text>')
    return ''.join(o) + '</svg>'
GR = ('GR', 'GR', 'API', 0, 150, False, ((0, 1), (50, 1), (100, 1), (150, 0)), 'a')
RT = ('RT', 'RT', 'ohm.m', 0.2, 2000, True, ((0.2, 1), (2, 0), (20, 1), (200, 0), (2000, 1)), 'b')
RHOB = ('RHOB', 'RHOB', 'g/cm³', 1.95, 2.95, False, ((1.95, 1), (2.2, 0), (2.45, 1), (2.7, 0), (2.95, 1)), 'a')
KL = ('KLOGH', 'KLOGH', 'mD', 0.01, 10000, True, ((0.01, 1), (0.1, 0), (1, 0), (10, 0), (100, 1), (1000, 0)), 'b')

NAMES = ('30 in', '20 in', '14 in', '10¾ × 9⅝ in', '7 in')
def well_figure(names):
    """The pipes of F-14, half of the well on each side of the centre line. Depth to scale, widths not."""
    w, h, cx, top, td = 370, 430, 148, 14, 3750
    y = lambda d: top + d / td * h
    o = [f'<svg class="fig" viewBox="0 0 {w} {top + h + 14}" role="img" aria-label="The five pipes of well F-14 drawn along the well, marked A to E">']
    for d in range(0, 3751, 500): o.append(f'<path class="g m" d="M44 {y(d):.1f}H{w - 4}"/><text class="t" x="40" y="{y(d) + 3:.1f}" text-anchor="end">{n(d)}</text>')
    o.append(f'<path class="p" d="M44 {y(146):.1f}H{w - 4}"/><text class="h" x="{w - 4}" y="{y(146) - 3:.1f}" text-anchor="end">Seabed</text>')
    for i, s in enumerate(PIPES):
        r, a, b = 70 - i * 13, s['top'], s['shoe']
        lab = y(b) - (26 if i == 0 else 8)
        o.append(f'<path class="pipe" d="M{cx - r} {y(a):.1f}V{y(b):.1f}M{cx + r} {y(a):.1f}V{y(b):.1f}"/><path class="shoe" d="M{cx - r} {y(b) - 7:.1f}v7h-6zM{cx + r} {y(b) - 7:.1f}v7h6z"/>')
        yl = y(b) + (3 if i else 6)
        o.append(f'<path class="g" d="M{cx + r + 7} {yl - 3:.1f}H{cx + 84}"/><text class="h" x="{cx + 87}" y="{yl:.1f}">{"ABCDE"[i]}{" · " + NAMES[i] if names else ""}</text>')
    return ''.join(o) + '</svg>'

def blank_plot():
    w, h, l, t = 640, 170, 44, 8
    o = [f'<svg class="fig" viewBox="0 0 {w} {h + 30}" role="img" aria-label="Empty axes: years 2008 to 2016 across, 0 to 3,000 thousand Sm³ up">']
    for v in range(0, 3001, 250): yy = t + h - v / 3000 * h; o.append(f'<path class="g{" m" if v % 1000 == 0 else ""}" d="M{l} {yy:.1f}H{w - 4}"/>' + (f'<text class="t" x="{l - 5}" y="{yy + 3:.1f}" text-anchor="end">{n(v)}</text>' if v % 1000 == 0 else ''))
    sw = (w - 4 - l) / 9
    for i in range(10): o.append(f'<path class="g m" d="M{l + i * sw:.1f} {t}v{h}"/>' + (f'<text class="t" x="{l + (i + .5) * sw:.1f}" y="{t + h + 13}" text-anchor="middle">{2008 + i}</text>' if i < 9 else ''))
    return ''.join(o) + f'<rect class="f" x="{l}" y="{t}" width="{w - 4 - l}" height="{h}"/></svg>'

def table(head, rows, cap='', cls=''):
    return f'<div class="tw" role="region" aria-label="{html.escape(re.sub("<[^>]+>", "", cap) or "Table")}" tabindex="0"><table class="{cls}">' + (f'<caption>{cap}</caption>' if cap else '') + '<thead><tr>' + ''.join(f'<th scope="col">{x}</th>' for x in head) + '</tr></thead><tbody>' + \
        ''.join('<tr>' + ''.join(f'<th scope="row">{c}</th>' if i == 0 else f'<td>{c}</td>' for i, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table></div>'
def step(tour, k): return f'<a href="{LAB}?tour={tour}&amp;step={k}">step {k}</a>'

# A lesson is a list of parts: ('h', heading), ('p', html for both), ('sheet', html), ('key', html), ('q', question, lines to write on, answer)
L = []

# ---------- 1. the field ----------
years = list(range(2008, 2017))
raw = {k: [sum((HIST[w].get(k) or [0] * len(MONTHS))[i] or 0 for w in HIST for i, m in enumerate(MONTHS) if m[:4] == str(y)) for y in years] for k in ('oil', 'water', 'wi')}
REG = sum(x['oil_regulator_sm3'] for x in F['regulator_by_year']) / 1e6
T = {k: [round(v / 1000) for v in raw[k]] for k in raw}
wct = [w / (o + w) for o, w in zip(T['oil'], T['water'])]; inj = [i / (o + w) for o, w, i in zip(T['oil'], T['water'], T['wi'])]
for i in range(9): need(abs(wct[i] - raw['water'][i] / (raw['oil'][i] + raw['water'][i])) < .001, 'rounded table gives the same water cut')
blank = [years.index(y) for y in (2009, 2012, 2015)]
def ytable(key): return table(['Year', 'Oil', 'Water', 'Water injected', 'Water cut', 'Injected ÷ (oil + water)'],
    [[y, n(T['oil'][i]), n(T['water'][i]), n(T['wi'][i])] + (['<i class="fill"></i>'] * 2 if i in blank and not key else [f'<b>{pc(wct[i])}</b>' if i in blank else pc(wct[i]), f'<b>{n(inj[i], 2)}</b>' if i in blank else n(inj[i], 2)]) for i, y in enumerate(years)],
    'Volve, all seven wells, in thousand Sm³ a year. An Sm³ is a cubic metre at surface conditions. Measured; the volumes per well are allocated.')
tot, early = sum(T['oil']), sum(T['oil'][:3]); BBL = 6.2898
CROSS = next(i for i in range(9) if T['water'][i] > T['oil'][i])
need(max(T['oil']) == T['oil'][1] and min(T['oil']) == T['oil'][8] and all(x > 1 for x in inj), 'oil peaks in 2009; injection above 1 every year')
JUN = MONTHS.index('2014-06')
state = {w['id']: 'producing' if (HIST[w['id']].get('oil') or [0] * 999)[JUN] else 'injecting' if (HIST[w['id']].get('wi') or [0] * 999)[JUN] else 'no flow' for w in F['wells']}
of = lambda s: ', '.join(k for k, v in state.items() if v == s)
NEW = [w for w in F['wells'] if w['completed'] >= '2013']
def oil_year(i, y): return sum((HIST[i].get('oil') or [0] * len(MONTHS))[k] or 0 for k, m in enumerate(MONTHS) if m[:4] == str(y))
new15 = sum(oil_year(w['id'], 2015) for w in NEW); old15 = raw['oil'][7] - new15; new13 = sum(oil_year(w['id'], 2013) for w in NEW); old13 = raw['oil'][5] - new13
f12y = {y: oil_year('F-12', y) for y in (2014, 2015)}; need(f12y[2015] > 2 * f12y[2014] and new15 - new13 > raw['oil'][7] - raw['oil'][5], 'F-12 rose from 2014 to 2015; the new wells carry the rise from 2013')
need(old15 < old13 and T['oil'][7] > T['oil'][5], 'the older wells made less in 2015 than in 2013')
L.append(dict(id='field', no=1, title='From reservoir to tanker', tour='field', aim='Follow the oil through one real field, then use nine years of its production figures.', need='The guided tour “From reservoir to tanker” (10 steps), a calculator, a ruler.', know='Nothing beyond the tour.', cls='Measured, except the reservoir model in question 4', book=[('ch05.html#s5.1', 'Book 5.1: what makes a rock a reservoir'), ('ch09.html#s9.2', 'Book 9.2: buoyancy and capillary resistance')], parts=[
    ('h', 'A. Look and answer'),
    ('q', f'In which rock did the oil of Volve sit, and where exactly in that rock? ({step("field", 1)})', 2, 'In the Hugin Formation, a sandstone about 2.8 km below the sea. The oil sat in the tiny spaces between the sand grains, not in a cave or a lake.'),
    ('q', f'The slider stands at June 2014. Which wells produce, and which inject water? ({step("field", 4)})', 2, f'Producing: {of("producing")}. Injecting: {of("injecting")}.' + (f' No flow in that month: {of("no flow")}.' if of('no flow') else '')),
    ('q', f'The well is lined with solid steel. How does the oil get in? What happened where the marks are dark? ({step("field", 5)})', 2, 'Through holes (perforations) shot through the steel at the depth of the oil sand. The dark intervals were shut off later by a plug in the pipe.'),
    ('q', f'A cell of the reservoir model is coloured for its pressure. Has somebody measured that pressure? ({step("field", 7)})', 2, 'No. It is a calculated value. Pressure is measured only in wells. The model was tuned until it followed the wells, some better than others.'),
    ('h', 'B. Work with the figures'),
    ('sheet', ytable(False)), ('key', ytable(True)),
    ('q', 'Fill in the empty cells. Water cut is water ÷ (oil + water).', 0, f'See the bold values. Example for 2012: {n(T["water"][4])} ÷ ({n(T["oil"][4])} + {n(T["water"][4])}) = {pc(wct[4])}.'),
    ('sheet', '<p class="cap">For question 6: thousand Sm³ a year</p>' + blank_plot()),
    ('q', 'Draw the oil and the water of each year in the plot. In which year does the field first make more water than oil?', 0, f'In {years[CROSS]}: {n(T["water"][CROSS])} thousand Sm³ of water and {n(T["oil"][CROSS])} of oil. Oil is highest in 2009 and lowest in 2016, when the field closed.'),
    ('q', f'How much oil is that in all, in Sm³ and in barrels? (1 m³ is {BBL} barrels.) What share came out by the end of 2010?', 3, f'{n(tot)} thousand Sm³, or {n(tot / 1000, 2)} million Sm³. Times {BBL} gives about {n(tot / 1000 * BBL)} million barrels. By the end of 2010: {n(early)} ÷ {n(tot)} = {pc(early / tot)}. The lab’s title block says {n(REG, 2)} million: that is the regulator’s total, which is a little higher than the production file used here.'),
    ('q', 'The injected water is more than the oil and water taken out, in every year. A student says: “So the pressure must have gone up.” What is missing in this argument?', 3, 'The figures are volumes at the surface. In the reservoir the oil takes more room, because gas is dissolved in it, and that room is what the water must fill. Gas was produced too and is not in the ratio. Some of the injected water may also have gone where it does not help. Only pressure measurements can settle it.'),
    ('q', f'Oil rose from {n(T["oil"][5])} in 2013 to {n(T["oil"][7])} in 2015. What would you look up before you say why? Then check it in “Production history”.', 3, f'The oil of each well. Three wells were new: {", ".join(w["name"].replace("15/9-", "") + " (completed " + mon(w["completed"]) + ")" for w in NEW)}. In 2015 they made {n(new15 / 1000)} thousand Sm³. The older wells together fell from {n(old13 / 1000)} in 2013 to {n(old15 / 1000)} in 2015. So, from 2013 to 2015, the new wells made the difference. F-12 also rose, from {n(f12y[2014] / 1000)} in 2014 to {n(f12y[2015] / 1000)} in 2015, after the work of November 2014 (see sheet 4).'),
]))

# ---------- 2. F-14, the pipes ----------
c14, k14 = one(CAS, 'F-14')['strings'], one(COM, 'F-14')
PIPES = [dict(name=s['name'], kind=s['kind'], date=s['date'], hole=s['hole_in'], od=s['segments'][-1]['od_in'], id=s['segments'][-1]['id_in'], top=s['segments'][0]['top'], shoe=s['segments'][-1]['base'], lb=s['segments'][-1]['lb_ft'], base=s['hole_base']) for s in c14]
A, B, C, D, E = PIPES; need([s['cement']['basis'] for s in c14] == ['reported', 'reported', 'theoretical', 'theoretical', 'reported'], 'the cement tops of pipes C and D are theoretical')
part = {p['kind']: p for p in k14['parts']}; tub = k14['tubing']
IN, FT, LB = 0.0254, 0.3048, 0.45359237
tv = math.pi / 4 * (tub['id_in'] * IN) ** 2 * tub['end']
lenB = B['shoe'] - B['top']; tB = lenB / FT * B['lb'] * LB / 1000
shots = sorted(k14['shots'], key=lambda s: s['top']); ln = lambda s: s['base'] - s['top']; allm = sum(map(ln, shots))
plug = sorted(k14['barriers'], key=lambda b: b['date'])
open1 = sum(ln(s) for s in shots if s['base'] <= plug[0]['top']); open2 = sum(ln(s) for s in shots if s['base'] <= plug[1]['top'])
need([len([s for s in shots if s['base'] <= p['top']]) for p in plug] == [3, 2], 'three, then two intervals stay open')
def f14(m):
    i, h = MONTHS.index(m), HIST['F-14']; return [mon(m), n(h['oil'][i] / (h['on_h'][i] / 24)), pc(h['water'][i] / (h['oil'][i] + h['water'][i])), pc(h['choke'][i] / 100)]
W14 = [f14(m) for m in ('2010-08', '2010-10', '2010-12', '2012-01', '2012-02', '2012-03', '2012-06')]
wc = [int(r[2][:-1]) for r in W14]; need(wc[1] < wc[0] < wc[2] and wc[4] < wc[3] < wc[6], 'water cut falls after each plug and is higher again later')
def ptable(key):
    hide = lambda v: f'<b>{v}</b>' if key else '<i class="fill"></i>'
    return table(['Pipe size (inch)', 'Hole (inch)', 'Set in', 'Lower end (m)', 'Letter'], [[NAMES[i][:-3], f'{PIPES[i]["hole"]:g}', mon(PIPES[i]['date']), n(PIPES[i]['shoe'], 1), hide('ABCDE'[i])] for i in (2, 4, 0, 3, 1)], 'The five pipes, in mixed order. Measured, from Equinor’s daily drilling reports. All depths in this lesson are metres along the well from the drill floor.')
L.append(dict(id='well', no=2, title='How a well is built', tour='build', aim='Read a well drawing, and see why each pipe is narrower than the one before.', need='The guided tour “How a well is built (F-14)” (8 steps), a calculator.', know='Area of a circle; 1 inch is 2.54 cm.', cls='Measured, from drilling and completion reports, except the calculated cement tops. Production is from the production file, with volumes allocated to the wells', book=[('ch15.html#s15.4', None)], parts=[
    ('h', 'A. Read the drawing'),
    ('sheet', '<div class="two">' + well_figure(False) + '<div>' + ptable(False) + '<p class="cap">Depth along the well is to scale. The widths are not: the pipes are drawn far too wide. The small triangle at the lower end of a pipe is its shoe.</p></div></div>'),
    ('key', '<div class="two">' + well_figure(True) + '<div>' + ptable(True) + '</div></div>'),
    ('q', 'Write the letter of each pipe in the table. In which order did they go in, and why must it be that order?', 2, 'A, B, C, D, E. Each pipe goes in through the one before it, so every new hole and pipe is narrower and reaches deeper.'),
    ('q', f'One pipe does not reach back to the top. Which one, and what is such a pipe called? How many metres of it sit inside the pipe above? Its top is at {n(E["top"])} m. ({step("build", 4)})', 2, f'Pipe E, the 7 inch liner. The pipe above ends at {n(D["shoe"], 1)} m, so the overlap is {n(D["shoe"], 1)} − {n(E["top"])} = {n(D["shoe"] - E["top"], 1)} m.'),
    ('q', f'What does the cement behind the pipes do? For which two pipes is the top of the cement a calculated depth? ({step("build", 3)})', 2, 'It holds the pipe and stops fluids moving from one layer to another behind it. Pipes C and D: the final well report calls these two tops theoretical. The other tops are reported values. No cement log in our records confirms them.'),
    ('h', 'B. Calculate'),
    ('q', f'Pipe C has an inside diameter of {C["id"]:g} inches. The next hole was drilled with a {D["hole"]:g} inch bit that had to pass through it. How much room was left, in millimetres? (1 inch = 25.4 mm)', 2, f'{C["id"]:g} − {D["hole"]:g} = {C["id"] - D["hole"]:.2f} inch, which is {(C["id"] - D["hole"]) * 25.4:.0f} mm in all, or about {(C["id"] - D["hole"]) * 12.7:.0f} mm on each side. In practice the pipe’s guaranteed clear width (the drift) counts, and it is a little less than the inside diameter.'),
    ('q', f'Pipe B runs from {n(B["top"], 1)} to {n(B["shoe"], 1)} m and weighs {B["lb"]:g} pounds per foot. What does it weigh in air, in tonnes? (1 ft = 0.3048 m, 1 lb = 0.4536 kg)', 3, f'{n(lenB, 1)} m ÷ 0.3048 = {n(lenB / FT)} ft. Times {B["lb"]:g} = {n(lenB / FT * B["lb"], -3)} lb, or about {n(tB)} tonnes. In the mud it weighs less, because the mud carries part of it.'),
    ('q', f'The tubing has an inside diameter of {tub["id_in"]:g} inches and ends at {n(tub["end"], 1)} m. How much fluid does it hold from the drill floor down, in m³?', 3, f'Radius: {tub["id_in"]:g} × 0.0254 ÷ 2 = {tub["id_in"] * IN / 2:.4f} m. Area: π × r² = {math.pi / 4 * (tub["id_in"] * IN) ** 2:.5f} m². Times {n(tub["end"], 1)} m = {tv:.1f} m³. The bore is taken as the same all the way; valves and other parts change it a little.'),
    ('h', 'C. Holes, plugs and water'),
    ('p', table(['Interval'] + [str(i + 1) for i in range(6)], [['From (m)'] + [n(s['top']) for s in shots], ['To (m)'] + [n(s['base'], 1) for s in shots]], f'The six intervals shot in July 2008. Plugs were set later at {n(plug[0]["top"], 1)} m ({mon(plug[0]["date"])}) and {n(plug[1]["top"])} m ({mon(plug[1]["date"])}).')),
    ('q', 'A plug closes everything below it. How many metres were open at first, after the first plug and after the second?', 3, f'At first {n(allm, 1)} m. After {mon(plug[0]["date"])}: intervals 1 to 3, {n(open1, 1)} m ({pc(open1 / allm)}). After {mon(plug[1]["date"])}: intervals 1 and 2, {n(open2, 1)} m ({pc(open2 / allm)}).'),
    ('p', table(['Month', 'Oil, Sm³ a day', 'Water cut', 'Choke open'], W14, 'F-14 around the two plugs. Oil a day is the month’s volume divided by the time the well was open. The choke is the valve that controls the flow. Volumes are allocated.')),
    ('q', 'Did the plugs keep the water away? Use the table. Why can you not judge them by the oil rate alone?', 4, f'Perhaps, for a short time. After the first plug the water cut fell from {W14[0][2]} to {W14[1][2]}, and by {W14[2][0]} it was {W14[2][2]}. After the second it fell from {W14[3][2]} to {W14[4][2]}, and by {W14[6][0]} it was {W14[6][2]}. We do not know what it would have been without the plugs. The oil rate, and possibly the water cut, also depend on the choke, which changed at the same time ({W14[0][3]} to {W14[1][3]}, and {W14[3][3]} to {W14[4][3]}). The pressure in the reservoir matters too.'),
]))

# ---------- 3. F-12, the logs ----------
GC, GS = 16, 120
vsh = lambda g: (g - GC) / (GS - GC)
gr_at = dict(LOG['GR'])
dev = [abs(vsh(at_) - v) for (d, at_), (d2, v) in zip([p for p in LOG['GR'] if TOP < p[0] < BASE], [p for p in LOG['VSH'] if TOP < p[0] < BASE]) if math.isfinite(at_) and math.isfinite(v) and abs(d - d2) < .01]
VSH_FIT = (len(dev), max(dev)); need(len(dev) > 900 and max(dev) < 0.01, f'VSH is linear in GR between {GC} and {GS} API in the Hugin ({VSH_FIT})')
fit = [abs(math.log10(k) - (2 + 8 * p - 9 * v)) < .02 for (d, p), (_, v), (_, k) in zip(LOG['PHIF'], LOG['VSH'], LOG['KLOGH']) if TOP < d < BASE and k > 0]
need(sum(fit) > .95 * len(fit) > 900, 'KLOGH follows PHIF and VSH in the Hugin')
r = {(c, d): at(c, d) for c in LOG for d in (3190, 3250, 3255, 3290)}
g1, g2, g3 = (round(r['GR', d]) for d in (3190, 3290, 3255)); d1, d2 = (round(r['RHOB', d], 2) for d in (3190, 3290)); t1, t2 = round(r['RT', 3190]), round(r['RT', 3255], 1)
phi = lambda x: (2.65 - x) / 1.65; p1, p3 = r['PHIF', 3190], r['PHIF', 3255]; ratio = math.sqrt(t1 / t2) * round(p1, 2) / round(p3, 2); eqr = r['SW', 3255] / r['SW', 3190]
need(ratio > eqr, 'Archie without a shale term gives more water at 3,255 m than Equinor')
L.append(dict(id='logs', no=3, title='Reading the logs', tour='logs', aim='Turn log curves into an opinion about the rock: is it sand, does it have pores, what is in them, and will it flow?', need='The guided tour “Reading the logs (F-12)”, steps 1 to 6, a calculator with a square root.', know='The words porosity and permeability.', cls='GR, RHOB and RT are measured. VSH, PHIF, SW and KLOGH are interpreted by Equinor',
  note='If you will also use sheet 4, stop at step 6. Step 7 shows its answer.', book=[('ch05.html#s5.1.2', 'Book 5.1.2: porosity and permeability'), ('ch06.html', None)], parts=[
    ('sheet', '<div class="two log">' + log_figure(3120, 3300, (GR, RHOB, RT), 440, 'Gamma ray, density and resistivity of well F-12 from 3,120 to 3,300 m along the well', tw=150) + '<div><p class="cap">Well F-12, metres along the well from the drill floor. <b>Top</b> and <b>Base</b> mark the Hugin Formation. All three curves are measured.</p><p class="cap"><b>GR</b>, gamma ray: low in clean sand, higher in shale.</p><p class="cap"><b>RHOB</b>, density: lower when there are more pores.</p><p class="cap"><b>RT</b>, resistivity: salt water conducts, oil does not. The scale is logarithmic. Each line to the right is ten times the one before: 0.2, 2, 20, 200, 2,000.</p><p class="cap">Read the curves on paper first. Then check with the reading slider in the lab.</p></div></div>'),
    ('h', 'A. Read'),
    ('q', f'Read GR at 3,190 m and at 3,290 m. Which one looks like sand? What could fool you? ({step("logs", 1)} and {step("logs", 2)})', 2, f'{g1} and {g2} API. Accept 5 API either way from the paper. The first looks like clean sand. Some sands are radioactive themselves, so a high reading is a hint and not proof of shale.'),
    ('q', f'RT is {t1} ohm.m at 3,190 m and {t2} at 3,255 m. Give two reasons for a low resistivity. ({step("logs", 4)})', 2, 'Salt water in the pores, and shale. GR is higher at 3,255 m, which points to more shale. Equinor’s SW is also higher there.'),
    ('h', 'B. Calculate'),
    ('q', f'Shale volume: VSH = (GR − {GC}) ÷ ({GS} − {GC}). Work it out at 3,190 m, with your reading from question 1, and at 3,255 m (GR {g3}).', 2, f'With GR {g1}: {pc(vsh(g1))}. With GR {g3}: {pc(vsh(g3))}. Equinor’s curve gives {pc(r["VSH", 3190])} and {pc(r["VSH", 3255])}. We found the two end values, {GC} and {GS} API, by comparing Equinor’s VSH and GR curves in the Hugin Formation of this well. No record we have states them, and they are not for other wells.'),
    ('q', f'Porosity from density: φ = (2.65 − RHOB) ÷ (2.65 − 1.00). Here 2.65 is quartz and 1.00 is fresh water, in g/cm³. Work it out at 3,190 m (RHOB {d1}) and at 3,290 m (RHOB {d2}).', 3, f'(2.65 − {d1}) ÷ 1.65 = {pc(phi(d1))}, and (2.65 − {d2}) ÷ 1.65 = {pc(phi(d2))}.'),
    ('q', f'Equinor’s porosity (PHIF) at 3,190 m is {pc(p1)}. Is yours higher or lower? Which number in the formula would you question? ({step("logs", 3)})', 2, f'Higher: {pc(phi(d1))} against {pc(p1)}. The fluid. The formula assumes water, but a good part of the pores near the well can hold oil, which is lighter. Putting in a lighter fluid lowers the answer. Equinor may also have used other values and corrections; the records we have do not say.'),
    ('q', f'<b>Harder.</b> Archie’s law for clean sand says that SW is proportional to 1 ÷ (φ × √RT), if the water and the rock type are the same and both exponents are 2. Porosity is {pc(p1)} at 3,190 m and {pc(p3)} at 3,255 m. Use RT from question 2. How many times as high is SW at 3,255 m as at 3,190 m?', 3, f'√({t1} ÷ {t2}) × ({pc(p1)} ÷ {pc(p3)}) = {math.sqrt(t1 / t2):.1f} × {round(p1, 2) / round(p3, 2):.2f} = about {ratio:.0f} times.'),
    ('q', f'Equinor’s SW is {pc(r["SW", 3190])} at 3,190 m and {pc(r["SW", 3255])} at 3,255 m. Compare with your answer. What did Archie’s law leave out?', 2, f'About {eqr:.0f} times. Archie’s law treats all the low resistivity as water. At 3,255 m part of it comes from shale (VSH {pc(r["VSH", 3255])}), so the law gives too much water there. That fits the difference, but we do not know Equinor’s exact method.'),
    ('h', 'C. Decide'),
    ('q', f'Porosity is {pc(p1)} at 3,190 m and {pc(r["PHIF", 3250])} at 3,250 m. Permeability (KLOGH) is {n(r["KLOGH", 3190])} mD and {n(r["KLOGH", 3250], 1)} mD. What does this tell you about choosing a layer by porosity alone? ({step("logs", 6)})', 2, f'The porosity is almost the same, but the calculated permeability differs about {n(r["KLOGH", 3190] / r["KLOGH", 3250], -2)} times. KLOGH was not measured: in this layer it follows porosity and shale volume closely, and VSH is {pc(r["VSH", 3250])} at 3,250 m against {pc(r["VSH", 3190])}. Shale and fine grains can block the passages between the pores, so a drop is expected. Its size depends on the method. Porosity says how much a rock can hold, not how fast it gives it back.'),
    ('q', 'Which curves in this lesson did a tool measure, and which did people work out? Why does it matter?', 2, 'Measured: GR, RHOB and RT. Worked out: VSH, PHIF, SW and KLOGH. A worked-out curve depends on the method and the values chosen, so another specialist can get another result from the same measurements.'),
]))

# ---------- 4. F-12, where to shoot ----------
STEP_M, LIMIT = 5, 18
BLOCKS = [(TOP + i * STEP_M, min(BASE, TOP + (i + 1) * STEP_M)) for i in range(math.ceil((BASE - TOP) / STEP_M))]
c12 = one(COM, 'F-12'); eq = [(s['top'], s['base']) for s in sorted(c12['shots'], key=lambda s: s['top']) if s['date'] == '2008-02-11']; late = next(s for s in c12['shots'] if s['date'] > '2008-02-11')
over = lambda b: sum(max(0, min(b[1], q) - max(b[0], p)) for p, q in eq)
need(len(eq) == 5, 'five intervals in 2008')
inside = [(max(TOP, a), min(BASE, b)) for a, b in eq]; edges = [TOP] + [x for s in inside for x in s] + [BASE]; closed = [(edges[i], edges[i + 1]) for i in range(0, len(edges), 2) if edges[i + 1] > edges[i]]
gap = max(((eq[i][1], eq[i + 1][0]) for i in range(4)), key=lambda g: g[1] - g[0])
kO, kC, kG = mean('KLOGH', inside), mean('KLOGH', closed), mean('KLOGH', [gap]); need(kC > 10 * kO, 'the closed rock is more permeable')
P12 = sorted(c12['barriers'], key=lambda b: b['date'])
def f12(m):
    i, h = MONTHS.index(m), HIST['F-12']; return n(h['oil'][i] / (h['on_h'][i] / 24)), pc(h['water'][i] / (h['oil'][i] + h['water'][i])), pc(h['choke'][i] / 100)
b10, a10, b14, a14 = f12('2010-08'), f12('2010-10'), f12('2014-10'), f12('2015-01')
KB = [mean('KLOGH', [b]) for b in BLOCKS]; best = sorted(range(1, len(BLOCKS) + 1), key=lambda i: -KB[i - 1])[:6]; need(KB[best[5] - 1] > 2 * sorted(KB)[-7], 'six blocks stand out')
good = KB[12:16]; sws = [mean('SW', [b]) for b in BLOCKS[12:16]]; sw1 = sws[0]; need({pc(x) for x in sws} == {pc(sw1)} and min(good) > 100, 'blocks 13 to 16 are alike in SW and permeable')
def btable(key):
    rows = []
    for i, b in enumerate(BLOCKS):
        k = mean('KLOGH', [b]); row = [i + 1, f'{n(b[0])}–{n(b[1])}', n(mean('GR', [b])), n(mean('RT', [b]), 0 if mean('RT', [b]) >= 10 else 1), pc(mean('PHIF', [b])), pc(mean('SW', [b])), n(k, 0 if k >= 10 else 1)]
        rows.append(row + ([n(k * (b[1] - b[0])), n(over(b), 1) if over(b) > .05 else '–'] if key else ['<i class="box"></i>']))
    return table(['Block', 'Metres', 'GR', 'RT', 'PHIF', 'SW', 'KLOGH'] + (['KLOGH × m', 'Shot 2008 (m)'] if key else ['Shoot']), rows, 'Averages of the samples in each block. GR (API) and RT (ohm.m) are measured. Porosity (PHIF), water in the pores (SW) and permeability (KLOGH, mD) are interpreted by Equinor. One thin good layer can raise the average of a block, so look at the curve too.', 'tight')
FIG4 = log_figure(TOP, BASE, (GR, RT, KL), 600, 'Gamma ray, resistivity and permeability of well F-12 through the Hugin Formation, with the 31 blocks', True)
iv = lambda s: f'{n(s[0], 1)} to {n(s[1], 1)} m'
L.append(dict(id='shoot', no=4, title='You make the call', tour=None, aim='Choose where to open a real well, defend the choice, then compare it with what the operator did.', need='Paper and pencil for parts A and B. The Field Lab for part C.', know='Sheet 3, or what gamma ray, resistivity, porosity and permeability tell you.', cls='GR and RT are measured. PHIF, SW and KLOGH are interpreted by Equinor', note='Do not open the lab before part C: it shows the answer.', book=[], parts=[
    ('p', f'<p class="lead">It is February 2008. Well F-12 is drilled, lined with steel and cemented. Nothing flows until you shoot holes through the steel. The Hugin Formation is cut into {len(BLOCKS)} blocks of {STEP_M} m along the well (the last one is a little shorter). You may open <b>{LIMIT} blocks at most</b>. That limit is a rule of this exercise, close to the length that was really shot.</p>'),
    ('sheet', '<div class="two wide-l">' + FIG4 + btable(False) + '</div>'),
    ('h', 'A. Choose'),
    ('q', 'Tick your blocks in the table. Write their numbers here.', 2, 'There is no single right answer. Mark the reasons, not the blocks. The columns “KLOGH × m” and “Shot 2008” in the table below help you see what a choice contains.'),
    ('h', 'B. Defend it'),
    ('q', 'Give your two strongest reasons. Name the curve and the block for each.', 4, f'A good reason names a curve, a depth and what it means for flow. Example: “Blocks 13 to 16: SW is only {pc(sw1)} and KLOGH is {n(min(good))} to {n(max(good))} mD, so the oil there can move easily.” Low GR and high KLOGH in one block are not two separate reasons: KLOGH was calculated using the shale volume, which follows GR.'),
    ('q', 'Which good-looking block did you leave closed, or which doubtful one did you open? Why?', 3, 'Look for a real trade-off: spreading the holes along the layer, staying away from water, or saving rock for later.'),
    ('q', 'Water will be pumped into this reservoir to push the oil. Through which blocks would it break through first? Does that change your choice?', 3, f'On these logs the most permeable blocks are {", ".join(map(str, best[:-1]))} and {best[-1]} ({n(KB[best[-1] - 1])} to {n(KB[best[0] - 1])} mD). Water runs first through the most permeable rock that connects the wells. The best blocks for oil may therefore be the first to give water. The logs of one well cannot show how the sands connect.'),
    ('h', 'C. Compare'),
    ('q', f'Open <a href="{LAB}?call=1">the exercise in the Field Lab</a>, tick the same blocks and press “Shoot, and show me”. How many metres do you share with Equinor? What surprises you most?', 4, f'On {day("2008-02-11")} Equinor shot five intervals: {", ".join(iv(s) for s in eq)}. The rock it opened averages {n(kO)} mD on the logs. The rock it left closed averages {n(kC)} mD. The longest closed stretch, {iv(gap)}, averages {n(kG)} mD with {pc(mean("SW", [gap]))} water in its pores. The records we have do not say why. The team may have known things these logs do not show.'),
    ('q', 'What happened to the well in 2010 and in 2014? Can you say that the new holes of 2014 made the difference?', 4, f'{day(P12[0]["date"])}: a plug at {n(P12[0]["top"])} m closed the lower three intervals. Water was {b10[1]} in August and {a10[1]} in October; oil went from {b10[0]} to {a10[0]} Sm³ a day. {day(P12[1]["date"])}: a plug at {n(P12[1]["top"])} m, and a new interval at the very top, {iv((late["top"], late["base"]))}. Between October 2014 and January 2015 water went from {b14[1]} to {a14[1]} and oil from {b14[0]} to {a14[0]} Sm³ a day. No single cause can be named: the plug, the new holes and the choke ({b14[2]} to {a14[2]} open) changed together, and the well stood still in December.'),
    ('q', 'Would your choice have made more oil than Equinor’s? What would you need to find out?', 3, 'Nobody can say from these logs. It needs a simulation of the whole reservoir with all its wells, tuned to the measured production and pressure. “I cannot know” with this reason is a full answer.'),
    ('key', btable(True)),
]))
need(HIST['F-12']['oil'][MONTHS.index('2014-12')] in (None, 0), 'F-12 stood still in December 2014')
need(kO < 20 and [len([s for s in eq if s[0] > P12[0]['top']])] == [3], 'the plug of 2010 closed the lower three intervals')

# ---------- pages ----------
def book_title(ref):
    f, _, a = ref.partition('#'); t = (ROOT / 'book' / f).read_text(encoding='utf-8')
    if a: need(f'id="{a}"' in t, f'book section {ref}'); m = re.search(rf'id="{re.escape(a)}"[^>]*>\s*(?:<span class="n">([\d.]+)</span>)?(.*?)</h\d>', t, re.S); no = a[1:]; name = m.group(2) if m else ''
    else: name = re.search(r'<h1>(.*?)</h1>', t, re.S).group(1); no = 'chapter ' + str(int(f[2:4]))
    return f'Book {no}: ' + re.sub(r'\s+', ' ', re.sub('<[^>]+>', '', name)).strip()
NAV = re.search(r'<nav class="top".*?</nav>', (ROOT / '_template.html').read_text(encoding='utf-8'), re.S).group(0).replace(' aria-current="page"', '')
NAV = re.sub(r'href="(?!https?:|#|\.\./)', 'href="../', NAV)
CREDIT = '<p>Contains data from the Volve field dataset, made available by Equinor and the former Volve licence partners (ExxonMobil Exploration &amp; Production Norway AS and Bayerngas Norge AS) under the <a href="https://www.equinor.com/energy/volve-data-sharing">Equinor Open Data Licence</a>. Adapted by Kerogenix: figures summed, averaged, rounded and redrawn. Kerogenix is not connected with, sponsored or endorsed by Equinor or the former partners.</p>'
def page(name, title, desc, body, paper=True):
    return f'''<!DOCTYPE html>
<html lang="en" data-root="../">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<script>try{{var t=localStorage.getItem('pp-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}}catch(e){{}}</script>
<title>{title} | Kerogenix</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{SITE}/lessons/{name}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kerogenix">
<meta property="og:title" content="{title} | Kerogenix">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}/lessons/{name}">
<meta property="og:image" content="{SITE}/assets/og/og-default-en.png">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Source+Serif+4:wght@300;400&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/css/petropath.css">
<link rel="stylesheet" href="lessons.css">
<script src="../assets/js/data.js" defer></script>
<script src="../assets/js/petropath.js" defer></script>
{'<script src="print.js" defer></script>' if paper else ''}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
{NAV}
<main id="main">
{body}
</main>
<footer class="site">
 <div class="wrap">
  <div class="tb five" role="group" aria-label="Title block">
   <div><span>Project</span><b>Kerogenix</b></div>
   <div><span>Sheet</span><b>Lessons</b></div>
   <div><span>Title</span><b>Field Lab</b></div>
   <div><span>Rev</span><b>A</b></div>
   <div><span>As of</span><b>22 Dec 2026</b></div>
  </div>
  {CREDIT}
 </div>
</footer>
</body>
</html>
'''
def lesson(l, key):
    url = f'{SITE.replace("https://", "")}/field-lab/' + (f'?tour={l["tour"]}' if l['tour'] else '?call=1')
    o, q = [], 0
    for p in l['parts']:
        if p[0] == 'h': o.append(f'<h2>{p[1]}</h2>')
        elif p[0] == 'p' or p[0] == ('key' if key else 'sheet'): o.append(p[1])
        elif p[0] == 'q':
            q += 1
            o.append(f'<div class="q" id="q{q}"><p><b class="no">{q}</b> {p[1]}</p>' + (f'<p class="ans">{p[3]}</p>' if key else '<i class="line"></i>' * p[2]) + '</div>')
    books = [f'<a href="../book/{r}">{t or book_title(r)}</a>' for r, t in l['book']]
    for r, _ in l['book']: book_title(r)
    head = f'<header class="lh"><p class="mono">{"Answer key" if key else "Exercise sheet"} {l["no"]} of 4 · Digital Field Lab, Volve</p><h1>{l["title"]}</h1>' + \
        ('' if key else '<p class="who"><span>Name</span><span>Date</span></p>') + f'<p class="lead">{l["aim"]}</p>' + \
        f'<p class="cap"><b>You need:</b> {l["need"]} <br><b>Address:</b> <span class="url">{url}</span></p>' + (f'<p class="cap"><b>Note:</b> {l["note"]}</p>' if l.get('note') else '') + '</header>'
    foot = f'<p class="cap end">Data: {l["cls"]}. Source: Equinor, Volve data, under the Equinor Open Data Licence; adapted by Kerogenix. ' + (f'Read more: {", ".join(books)}. ' if books else '') + 'www.kerogenix.site/lessons</p>'
    other = f'<a class="btn" href="{l["id"]}.html">Exercise sheet</a>' if key else f'<a class="btn" href="{l["id"]}-key.html">Answer key</a>'
    lab = f'<a class="btn" href="{LAB}?{"tour=" + l["tour"] + "&amp;step=1" if l["tour"] else "call=1"}">Open in the Field Lab</a>'
    return f'<div class="wrap"><p class="bar"><button type="button" class="btn p" data-print>Print or save as PDF</button>{other}{lab}<a class="btn" href="index.html">All sheets</a></p>\n<article class="paper{" key" if key else ""}" data-lesson="{l["id"]}">{head}\n' + '\n'.join(o) + f'\n{foot}</article></div>'

def index():
    cards = ''.join(f'<li><p class="mono">Sheet {l["no"]}</p><h2>{l["title"]}</h2><p class="serif">{l["aim"]}</p><p class="cap"><b>Students should know:</b> {l["know"]}</p><p class="cap">{sum(p[0] == "q" for p in l["parts"])} questions, 2 pages</p><p class="acts"><a class="btn p" href="{l["id"]}.html">Exercise sheet<span class="vh"> {l["no"]}: {l["title"]}</span></a><a class="btn" href="{l["id"]}-key.html">Answer key<span class="vh"> {l["no"]}: {l["title"]}</span></a></p></li>' for l in L)
    return f'''<div class="wrap">
 <header class="ih"><p class="mono">For teachers · Digital Field Lab</p>
  <h1>Four lessons from a real oil field, <span class="pale">ready to print.</span></h1>
  <p class="serif">Each sheet goes with a part of the <a href="{LAB}">Digital Field Lab</a>. Students look, read, calculate and argue with the open data of the Volve field in the North Sea. Every sheet has an answer key with the working. Free to copy for teaching.</p></header>
 <ol class="cards">{cards}</ol>
 <p class="serif" style="margin:28px 0">For first-year classes there is also a <a href="../journey/sheet.html">sheet for the journey “From the drill to the car”</a>, with one question for every stop, and its <a href="../journey/sheet-key.html">answer key</a>. In the 3D journey, teacher mode asks the same questions.</p>
 <section class="ih"><h2 class="head2">How to use them</h2>
  <ul class="serif">
   <li><b>Order.</b> The sheets go from easy to hard. Do sheet 3 before sheet 4, and stop its tour at step 6: step 7 shows the answer to sheet 4.</li>
   <li><b>One screen is enough.</b> Sheets 1 to 3 can follow the tour on a projector. The lab has a drawing mode for computers without 3D.</li>
   <li><b>Sheet 4 starts without a screen.</b> Students choose and write their reasons on paper, then open the lab to compare.</li>
   <li><b>The keys are public.</b> Students can find them here. The open questions are the ones worth marking.</li>
   <li><b>Measured or interpreted?</b> Each sheet says which figures were measured and which were worked out by specialists. Ask for that difference in the answers.</li>
  </ul>
  <p class="cap">All Volve figures come from the same data files as the Field Lab. The sheets are new: no class has used them yet, and a petroleum engineer has not checked them.</p></section>
</div>'''

files = {'index.html': page('index.html', 'Lesson sheets for the Digital Field Lab', 'Four printable exercise sheets with answer keys, built on the open data of the Volve oil field: production, well construction, well logs and perforation.', index(), False)}
for l in L:
    files[f'{l["id"]}.html'] = page(f'{l["id"]}.html', f'Sheet {l["no"]}: {l["title"]}', html.escape(f'Printable exercise with real Volve data. {l["aim"]}'), lesson(l, False))
    files[f'{l["id"]}-key.html'] = page(f'{l["id"]}-key.html', f'Answer key {l["no"]}: {l["title"]}', html.escape(f'Answers with working for exercise sheet {l["no"]}, {l["title"]}.'), lesson(l, True))
if __name__ == '__main__':
    stale = [k for k, v in files.items() if not (OUT / k).exists() or (OUT / k).read_text(encoding='utf-8') != v]
    if '--check' in sys.argv:
        if stale: sys.exit('lessons/ is out of date: ' + ', '.join(stale) + '. Run python3 scripts/lessons.py')
        print(f'ok: {len(files)} lesson pages match the data'); sys.exit()
    for k in stale: (OUT / k).write_text(files[k], encoding='utf-8')
    print(f'lessons: wrote {len(stale)} of {len(files)} pages; VSH fit over {VSH_FIT[0]} samples, largest difference {VSH_FIT[1]:.4f}')
