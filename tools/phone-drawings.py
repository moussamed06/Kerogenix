#!/usr/bin/env python3
"""Upright versions of the wide drawings, for phones (600 px and narrower).

    python3 tools/phone-drawings.py          writes them into the pages
    python3 tools/phone-drawings.py --check  fails when a page is out of date

Each drawing is laid out once, below. Its words come from the wide drawing of the same page, by their order, so all five
languages share one layout and a changed word in the wide drawing reaches the phone drawing with the next run.
Arabic drawings are mirrored, except charts, well sections and time lines, which read left to right in every language.
"""
import html, math, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = ['', 'ar', 'de', 'es', 'fr']
W = 320
INK, SEC, EDGE, BG, BLUE, ORANGE, PAY = ('var(--%s)' % c for c in ('ink', 'sec', 'edge', 'bg', 'blue', 'orange', 'pay'))


class Pen:
    def __init__(self, words, rtl, name, mirror=True):
        self.w, self.rtl, self.m, self.name, self.o, self.h = words, rtl, rtl and mirror, name, [], 0

    def x(self, v): return W - v if self.m else v
    def add(self, s): self.o.append(s)

    def rect(self, x, y, w, h, stroke=INK, sw=1.4, fill=BG):
        self.add(f'<rect x="{n(self.x(x + w) if self.m else x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

    def path(self, d, stroke=INK, sw=1.4, dash='', arrow='', fill='none'):
        """d: letters and x,y pairs, all absolute: 'M 10,20 C 1,2 3,4 5,6'."""
        d = re.sub(r'(-?[\d.]+),(-?[\d.]+)', lambda q: f'{n(self.x(float(q[1])))} {n(float(q[2]))}', d)
        self.add(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"' + (f' stroke-dasharray="{dash}"' if dash else '')
                 + (f' marker-end="url(#{self.name}-{arrow})"' if arrow else '') + '/>')

    def dot(self, x, y, r, fill=BG, stroke=INK, sw=1.4):
        self.add(f'<circle cx="{n(self.x(x))}" cy="{n(y)}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

    def width(self, s, size): return sum(.52 if '\u0600' <= c <= '\u06ff' else .61 for c in s) * size

    def lines(self, s, size, w):
        # A line may also end after a hyphen or a slash, where a word alone is too long.
        out = ['']
        for q in s.split():
            for i, t in enumerate(re.findall(r'[^/-]+[/-]?|[/-]', q) if self.width(q, size) > w else [q]):
                more = out[-1] + ('' if i else ' ') + t
                if out[-1] and self.width(more, size) > w: out.append(t)
                else: out[-1] = more.strip()
        return out

    def text(self, x, y, s, cls='', a='start', w=None, size=None, turn=0):
        """Writes s at x,y and returns the baseline for a next text. An int is the word of that number."""
        s = self.w[s] if isinstance(s, int) else s
        size = size or (11 if 'sm' in cls else 12)
        if self.rtl and not self.m and w == 312: x, a = 316, 'end'  # notes under a chart start at the right in Arabic
        ls = self.lines(s, size, w) if w else [' '.join(s.split())]
        for i, q in enumerate(ls):
            ar = bool(re.search('[\u0600-\u06ff]', q))
            flip = {'start': 'end', 'end': 'start'}
            e = flip.get(a, a) if self.m else a
            if ar: e = flip.get(e, e)
            if ar: q = re.sub(r'^[+−]\d+|\d+ ft\b', lambda k: f'\u2066{k[0]}\u2069', q)
            X, Y = n(self.x(x)), n(y + i * size * 1.32)
            self.add('<text' + (f' class="{cls}"' if cls else '') + f' x="{X}" y="{Y}" style="font-size:{size}px"' + (f' text-anchor="{e}"' if e != 'start' else '')
                     + (' direction="rtl"' if ar else '') + (f' transform="rotate({turn} {X} {Y})"' if turn else '') + f'>{html.escape(q, quote=False)}</text>')
        return y + len(ls) * size * 1.32

    def mid(self, x, y, h, parts, w, gap=3):
        """Several texts, one under the other, centred in a box that starts at y and is h high."""
        def fit(s, z):  # one word wider than the box: smaller letters
            wide = max(self.width(q, z) for q in self.lines(self.w[s] if isinstance(s, int) else s, z, w))
            return z if wide <= w else math.floor(z * w / wide * 10) / 10
        parts = [(s, c, fit(s, z)) for s, c, z in parts]
        rows = [(s, c, z, len(self.lines(self.w[s] if isinstance(s, int) else s, z, w))) for s, c, z in parts]
        tall = sum(z * 1.32 * k for _, _, z, k in rows) + gap * (len(rows) - 1)
        y += (h - tall) / 2
        for s, c, z, _ in rows: y = self.text(x, y + z, s, c, 'middle', w, z) - z + gap
        return tall

    def svg(self, labels):
        mk = ''.join(f'<marker id="{self.name}-{k}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="{c}"/></marker>'
                     for k, c in (('i', INK), ('b', BLUE), ('o', ORANGE)) if f'#{self.name}-{k})' in ''.join(self.o))
        return f'<svg class="ph" viewBox="0 0 {W} {math.ceil(self.h)}" role="img" aria-labelledby="{labels}">' + (f'<defs>{mk}</defs>' if mk else '') + ''.join(self.o) + '</svg>'


def n(v): return f'{round(v, 1):g}'


def roadmap(p):
    p.path('M 10,20 L 10,392', INK, 1, arrow='i')
    p.text(27, 206, 0, 'sm', 'middle', turn=-90)
    p.path('M 52,30 L 52,340 C 52,372 66,384 100,384 L 288,384', INK, 2.6)
    p.rect(43, 20, 18, 18, BLUE, 0, BLUE); p.text(74, 33, 1, 'bl')
    for y, t in ((92, 2), (176, 4), (260, 6)):
        p.path(f'M 38,{y} L 66,{y}', BLUE); p.rect(45, y - 5, 14, 10, BLUE, 1.6)
        p.text(74, p.text(74, y + 4, t, 'bl', w=240) + 1, t + 1, 'sm', w=240)
    p.rect(279, 375, 18, 18, ORANGE, 0, ORANGE); p.text(297, 362, 8, 'or', 'end')
    p.h = p.text(6, 420, 9, 'sm', w=308)


def tools(p):
    y = p.text(4, 14, 0, 'sm', w=312) + 2
    for i, k in enumerate((1, 6, 11, 16, 21, 26)):
        hot = i == 2
        p.rect(4, y, 312, 86, ORANGE if hot else INK, 2.4 if hot else 1.4)
        p.text(14, y + 19, k, 'or' if hot else 'bl', size=11); p.text(14, y + 38, k + 1, size=14)
        p.text(14, y + 56, f'{p.w[k + 2]} · {p.w[k + 3]}'); p.text(14, y + 75, k + 4, 'sm')
        y += 86
        if i < 5:
            p.path(f'M 160,{y} L 160,{y + 22}', BLUE, arrow='b')
            if i == 2: p.text(168, y + 15, 31, 'sm', size=10)
            y += 24
    p.h = p.text(4, y + 20, 32, 'sm', w=312)


def leaders(p):
    y = 0
    for i, (st, kids) in enumerate(((3, range(9, 14)), (5, range(14, 17)), (7, range(17, 19)))):
        y = p.text(4, y + 12, i, 'sm') - 6
        p.rect(4, y, 312, 46, ORANGE if i == 0 else INK, 2.2 if i == 0 else 1.4)
        p.text(160, y + 20, st, 'or' if i == 0 else '', 'middle', size=14); p.text(160, y + 37, st + 1, 'sm', 'middle')
        y += 46
        p.path(f'M 16,{y} L 16,{y + 32 * len(kids) - 9}', EDGE)
        for k in kids:
            p.path(f'M 16,{y + 19} L 28,{y + 19}', EDGE); p.rect(28, y + 6, 288, 26, sw=1); p.text(38, y + 23, k); y += 32
        if i < 2: p.path(f'M 160,{y + 4} L 160,{y + 24}', arrow='i'); y += 20
    p.h = p.text(4, y + 22, 19, 'sm bl', w=312)


def calculators(p):
    a, b = 40, 300
    p.add(f'<rect x="84" y="{a}" width="28" height="{b - a}" fill="url(#ph-mud)" stroke="{INK}"/>')
    p.path(f'M 4,{a} L 150,{a}'); p.path(f'M 4,{b} L 150,{b}', dash='5 4', sw=1); p.text(4, 28, 0, 'sm')
    for x in (72, 116): p.rect(x, a, 8, 165, sw=1, fill='none')
    p.text(65, 122, 1, 'sm', 'middle', turn=-90); p.text(102, 200, 2, 'sm bl halo', 'middle', turn=-90)
    p.path(f'M 24,170 L 24,{a + 1}', sw=1, arrow='i'); p.path(f'M 24,170 L 24,{b - 1}', sw=1, arrow='i'); p.text(24, 206, 3, 'halo', 'middle')
    p.dot(98, b, 7, ORANGE, ORANGE); y = p.text(4, 324, 4, w=160)
    p.path(f'M 184,{b} L 184,{a} L 316,{a}', sw=1); p.text(184, 28, 5, 'sm'); p.text(176, 170, 6, 'sm', 'middle', turn=-90)
    p.path(f'M 184,{a} L 300,{b}', BLUE, 2); p.dot(300, b, 6, ORANGE, ORANGE)
    y2 = p.text(178, 324, 7, 'bl', w=140, size=11); p.h = max(p.text(178, y2 + 1, 8, 'sm', w=140), y)


def quiz(p):
    def diamond(cx, cy, w, h, a, b):
        p.path(f'M {cx - w},{cy} L {cx},{cy - h} L {cx + w},{cy} L {cx},{cy + h} Z', fill=BG); p.mid(cx, cy - h, 2 * h, [(a, '', 11), (b, '', 11)], 200, 0)
    y, ys = 100, []
    for lab, q, kids in ((22, 2, (8, 10)), (23, 4, (12, 14, 16)), (24, 6, (18, 20))):
        p.text(20, y + 10, lab, 'bl'); y += 20; tall = 42 * len(kids) - 8; c = y + tall / 2; ys.append(c)
        p.path(f'M 8,{n(c)} L 26,{n(c)}', arrow='i')
        for i, k in enumerate(kids):
            t, hot = y + 42 * i, k == 12
            p.path(f'M 178,{n(c)} L 187,{n(c)} L 187,{t + 17} L 199,{t + 17}', arrow='i')
            p.rect(200, t, 118, 34, ORANGE if hot else INK, 2 if hot else 1.4, PAY if hot else BG)
            p.text(207, t + 21, k, 'or' if hot else 'bl', size=10); p.text(224, t + 21, k + 1, 'or' if hot else '', size=11.5)
        diamond(103, c, 75, 40, q, q + 1); y += tall + 16
    keep = p.o; p.o = []
    p.path(f'M 85,46 L 8,46 L 8,{n(ys[-1])}'); p.o += keep; diamond(160, 46, 80, 42, 0, 1); p.h = y - 6


def countries(p):
    y = p.text(4, 12, 0, 'sm'); y = p.text(4, y, 1, 'sm', w=312) + 6
    for i in range(10):
        v = float(re.search(r'[\d.]+', p.w[3 + 2 * i])[0])
        p.text(4, y + 12, 2 + 2 * i); p.text(316, y + 12, 3 + 2 * i, a='end')
        p.path(f'M 4,{n(y + 25)} L 316,{n(y + 25)}', EDGE, 1.4); x = 4 + v / 20.1 * 306
        p.path(f'M 4,{n(y + 25)} L {n(x)},{n(y + 25)}', sw=2); p.rect(x - 5, y + 20, 10, 10, 'none', 0, BLUE if i else ORANGE); y += 41
    p.h = p.text(4, y + 10, 22, 'sm bl', w=312)


def ai(p):
    for i in range(3):
        y, hot = 4 + 78 * i, i == 2
        p.rect(4, y, 270, 54, ORANGE if hot else INK, 2 if hot else 1.4, PAY if hot else BG)
        p.text(139, y + 23, 2 * i, 'or' if hot else '', 'middle'); p.text(139, y + 41, 2 * i + 1, 'sm', 'middle')
        if i < 2: p.path(f'M 139,{y + 54} L 139,{y + 77}', BLUE, arrow='b')
    p.path('M 274,187 L 292,187 L 292,31 L 275,31', BLUE, 1.2, '5 4', 'b'); p.text(308, 109, 6, 'bl', 'middle', size=10, turn=-90)
    y = 246; p.text(4, y, 8, 'sm', size=10); p.text(212, y, 7, 'sm', 'middle', size=10); p.text(316, y, 9, 'sm', 'end', size=10); y += 10
    for i in range(7):
        p.path(f'M 4,{n(y)} L 316,{n(y)}', EDGE, 1); on = i in (0, 2, 4)
        e = p.text(4, p.text(4, y + 16, 10 + 2 * i, w=180), 11 + 2 * i, 'sm', w=182)
        for x in (212, 284): p.dot(x, (y + e - 8) / 2, 5.5, BLUE if on else BG, BLUE if on else SEC)
        y = e - 6
    p.path(f'M 4,{n(y)} L 316,{n(y)}', EDGE, 1)
    p.dot(10, y + 18, 5.5, BLUE, BLUE); p.text(24, y + 22, 24, 'sm'); p.dot(10, y + 36, 5.5, BG, SEC); p.h = p.text(24, y + 40, 25, 'sm')


def exam(p):
    p.text(4, 12, 0, 'sm'); p.rect(4, 20, 312, 156); p.path('M 4,72 L 316,72 M 4,124 L 316,124', sw=1)
    for i in range(3): p.text(14, 41 + 52 * i, 1 + i)
    for i in range(3): p.rect(16 + 22 * i, 52, 9, 9, INK, 1, BLUE if i == 1 else BG)
    p.path('M 14,104 L 200,104 M 14,113 L 150,113 M 14,156 L 150,156', EDGE, 2.4); p.rect(226, 142, 78, 22, BLUE)
    p.path('M 160,176 L 160,204', arrow='i'); p.text(172, 194, 4, 'sm')
    p.text(4, 220, 5, 'sm'); p.path('M 10,228 L 10,356', sw=1.6)
    for i, w in enumerate((230, 175, 84)):
        y = 242 + 42 * i; p.text(18, y, 6 + i); p.rect(10, y + 6, w, 18, ORANGE if i == 2 else INK, fill=PAY if i == 2 else 'var(--chalk)')
    p.text(104, 345, 9, 'or'); p.text(4, 392, 10, 'sm')
    for i in range(3): p.rect(4, 400 + 36 * i, 270, 36); p.text(14, 423 + 36 * i, 11 + i)
    p.path('M 94,350 L 298,350 L 298,454 L 276,454', ORANGE, 1.6, arrow='o'); p.h = 512


def key(p, y, s, cls, stroke, sw, dash='', dot=False, w=270):
    if dot: p.dot(18, y - 4, 6, BG, stroke, 2.6)
    else: p.path(f'M 4,{n(y - 4)} L 32,{n(y - 4)}', stroke, sw, dash)
    return p.text(42, y, s, cls, w=w) + 4


def future(p):
    q = lambda d: re.sub(r'(\d+),(\d+)', lambda m: f'{n(14 + (int(m[1]) - 70) / 636 * 296)},{n(40 + (int(m[2]) - 50) / 270 * 220)}', d)
    for x in (80, 146, 212, 278): p.path(f'M {x},34 L {x},260', EDGE, 1)
    for y in (90, 150, 210): p.path(f'M 14,{y} L 316,{y}', EDGE, 1)
    p.text(4, 14, 0, 'sm', w=314); p.path('M 14,260 L 316,260', sw=1, arrow='i'); p.path('M 14,260 L 14,32', sw=1, arrow='i')
    p.path(q('M 270,320 L 270,50'), BLUE, 1.2, '5 4'); p.text(112, 48, 3, 'bl')
    p.path(q('M 70,250 C 150,235 220,215 270,205 C 350,205 450,208 560,212 C 620,214 670,216 706,218'), ORANGE, 2.8)
    p.path(q('M 70,250 C 200,225 340,185 460,148 C 560,118 640,100 706,90'), INK, 2)
    p.path(q('M 70,250 C 150,240 220,225 270,215 C 350,240 450,285 560,300 C 620,306 670,308 706,310'), SEC, 1.8, '7 5')
    p.dot(107.1, 166.3, 5, BG, ORANGE, 2); y = p.text(14, 276, 2, 'sm'); y = p.text(316, y, 1, 'sm', 'end') + 8
    y = key(p, y, 4, '', INK, 2); y = key(p, y, 5, 'or', ORANGE, 2.8); y = key(p, y, 6, 'sm', SEC, 1.8, '7 5'); p.h = p.text(4, y + 4, 7, 'sm', w=312)


def glossary(p):
    y = p.text(4, 14, 0, 'bl', w=312); y = p.text(4, y, 1, 'sm', w=312) - 2
    hot = None
    for k in (2, 5, 8, 11, 14, 17, 20, 23):
        e = p.text(66, p.text(66, y + 17, k + 1, w=246), k + 2, 'sm', w=246) - 3
        p.text(12, y + 22, k, 'bl', size=15); p.path(f'M 4,{n(y)} L 316,{n(y)}', sw=1)
        if k == 2: hot = (y, e)
        y = e
    p.path(f'M 4,{n(hot[0])} L 4,{n(y)} L 316,{n(y)} L 316,{n(hot[0])} M 56,{n(hot[0])} L 56,{n(y)}', sw=1); p.rect(4, hot[0], 312, hot[1] - hot[0], ORANGE, 2.4, 'none')
    p.h = p.text(4, y + 20, 26, 'sm', w=312)


def influence(p):
    cols = (1, (3, 5, 7)), (117, (9, 11, 13)), (233, (15, 17, 19)); y0 = 40; B = 86
    for i, (x, _) in enumerate(cols): p.text(x + B / 2, 12, i, 'sm', 'middle', 100, 10)
    H = 96; y = lambda r: y0 + r * (H + 14)
    for x, a, b, lane in ((87, 0, 1, 14), (203, 0, 1, 9), (203, 2, 0, 18)):
        s = 1 if b > a else -1; u, v = y(a) + H / 2 + 24 * s, y(b) + H / 2 - 24 * s
        p.path(f'M {x},{u} L {x + lane},{u} L {x + lane},{v} L {x + 29},{v}', BLUE, 1.4, '4 3', 'b')
    for r in range(3):
        for x in (87, 203): p.path(f'M {x},{y(r) + H / 2} L {x + 29},{y(r) + H / 2}', BLUE, 1.8, arrow='b')
    for c, (x, ks) in enumerate(cols):
        for r, k in enumerate(ks): p.rect(x, y(r), B, H, ORANGE if c == 1 else INK, 2 if c == 1 else 1.4); p.mid(x + B / 2, y(r), H, [(k, 'or' if c == 1 else '', 10.5), (k + 1, 'sm', 10)], B - 3)
    p.h = p.text(4, y(3) + 8, 21, 'sm bl', w=312)


def opportunities(p):
    p.text(4, 14, 0, 'sm'); p.text(4, 48, p.w[1].replace('→', '↓').replace('←', '↓'), 'bl', size=11); p.path('M 4,24 L 316,24', BLUE, 1.8)
    p.path('M 20,60 L 20,402', INK, 2.4); p.path('M 20,232 L 20,402', ORANGE, 3.4, '12 6')
    for i in range(5):
        y = 82 + 66 * i; p.dot(20, y, 11, BG, BLUE); p.text(20, y + 4, str(i + 1), 'bl', 'middle', size=11)
        p.text(44, p.text(44, y - 1, 7 + 2 * i, 'or' if i == 4 else '', w=270), 8 + 2 * i, 'sm', w=270)
    p.rect(11, 402, 18, 18, ORANGE, 0, ORANGE); y = p.text(44, 415, 17, 'bl', w=270); p.h = p.text(4, y + 12, 18, 'sm', w=312)


def petrobowl(p):
    p.text(6, 26, 0, 'sm'); p.path('M 200,20 L 200,36 M 300,20 L 300,36 M 200,30 L 300,30', BLUE, 1); p.text(250, 25, 4, 'sm bl', 'middle')
    p.rect(6, 40, 194, 44, fill='var(--chalk)'); p.mid(103, 40, 44, [(2, '', 12)], 186); p.rect(200, 40, 100, 44, BLUE); p.mid(250, 40, 44, [(3, 'bl', 11.5)], 94)
    p.text(6, 122, 1, 'sm'); p.path('M 6,164 L 312,164', EDGE, 1, '4 4'); p.rect(130, 124, 100, 40); p.mid(180, 124, 40, [(5, '', 12)], 96)
    p.path('M 130,40 L 130,156', ORANGE, 1.2, '4 3'); p.dot(130, 164, 8, ORANGE, ORANGE); p.text(130, 190, 6, 'or', 'middle'); p.text(130, 205, 7, 'sm', 'middle')
    p.path('M 6,240 L 316,240', sw=1.2, arrow='i'); p.path('M 6,234 L 6,246 M 200,234 L 200,246 M 300,234 L 300,246', sw=1); p.text(316, 228, 11, 'sm', 'end')
    p.text(6, 260, 8, 'sm'); p.text(200, 260, 9, 'sm', 'middle'); p.text(316, 260, 10, 'sm', 'end')
    p.rect(6, 280, 308, 96)
    for i in range(3):
        y = 280 + 32 * i; p.text(18, y + 21, 12 + 2 * i); p.text(302, y + 21, 13 + 2 * i, 'bl' if i == 0 else '', 'end')
        if i: p.path(f'M 6,{y} L 314,{y}', EDGE, 1)
    p.h = 380


def sustainability(p):
    for y, h, f in ((90, 146, 'sOv'), (236, 20, 'sCap'), (256, 144, 'sDot')): p.add(f'<rect x="4" y="{y}" width="312" height="{h}" fill="url(#ph-{f})"/>')
    p.path('M 4,236 L 316,236 M 4,256 L 316,256', sw=1); p.path('M 4,90 L 316,90', BLUE, 1.8)
    p.rect(20, 32, 12, 18, sw=1); p.rect(46, 36, 12, 14, sw=1); p.rect(8, 50, 92, 40); p.text(54, 74, 0, a='middle')
    p.text(110, 44, 1, w=206); p.path('M 100,82 L 172,82', INK, 3); p.rect(172, 72, 16, 18, BLUE, 0, BLUE); p.path('M 177,90 L 177,254 M 183,90 L 183,254', sw=2.2)
    p.text(312, 107, 14, 'sm bl halo', 'end', 118, 10.5)
    p.path('M 180,256 C 210,284 250,290 306,256 Z', ORANGE, 1.6, fill=PAY); p.path('M 180,256 C 150,280 110,282 80,256 Z', ORANGE, 1.6, fill=PAY)
    p.path('M 172,250 L 166,250 M 188,250 L 194,250 M 172,244 L 166,244 M 188,244 L 194,244', ORANGE, 2)
    p.rect(4, 4, 312, 396, sw=1.2, fill='none')
    p.rect(8, 300, 158, 50, 'none', 0); p.rect(180, 300, 132, 50, 'none', 0)
    for x, y, k, w, z, c in ((18, 116, 3, 136, 11, ''), (18, 176, 6, 136, 11, ''), (18, 316, 9, 138, 11, ''), (190, 316, 12, 118, 11, 'or')):
        p.dot(x, y - 4, 8, BG, BLUE, 1); p.text(x, y, k - 1, 'bl', 'middle', size=10); p.text(x + 13, p.text(x + 13, y, k, 'halo ' + c, w=w, size=z), k + 1, 'halo sm', w=w - 8, size=10.5)
    p.path('M 196,304 L 214,276', BLUE, 1); p.h = p.text(4, 418, 15, 'sm', w=312)


def hse(p):
    X = (2, 110, 218); C = [x + 50 for x in X]
    for up in (1, 0):
        for c in C: p.path(f'M {c},62 L 160,150' if up else f'M 160,212 L {c},300')
        for c, turn in zip(C, (1, 0, -1)):
            mx, my = (c + 160) / 2, 106 if up else 256
            q = turn * 35 * (1 if up else -1); q = -q if p.m else q; cx = n(p.x(mx)); p.add(f'<rect x="{n(p.x(mx) - 14)}" y="{my - 4}" width="28" height="8" fill="{BLUE}" transform="rotate({-q} {cx} {my})"/>')
        for i, x in enumerate(X):
            y, k = (4, 2 * i) if up else (300, 6 + 2 * i); p.rect(x, y, 100, 58); p.mid(x + 50, y, 58, [(k, '', 10.5), (k + 1, 'sm', 10)], 94)
    p.rect(90, 150, 140, 62, ORANGE, 2.6, PAY); p.mid(160, 150, 62, [(12, 'or', 12), (f'{p.w[13]} {p.w[14]}', '', 11)], 134)
    p.text(316, 128, 15, 'bl', 'end'); p.text(316, 246, 16, 'bl', 'end')
    y = p.text(4, 384, 15, 'bl'); y = p.text(4, y, 17, 'sm', w=312); y = p.text(4, y + 8, 16, 'bl'); p.h = p.text(4, y, 18, 'sm', w=312)


def production(p):
    q = lambda d: re.sub(r'(\d+),(\d+)', lambda m: f'{n(26 + (int(m[1]) - 80) / 620 * 288)},{n(10 + (int(m[2]) - 40) / 260 * 240)}', d)
    for x in (83, 140, 197, 254, 311): p.path(f'M {x},10 L {x},250', EDGE, 1)
    for y in (66, 122, 178): p.path(f'M 26,{y} L 316,{y}', EDGE, 1)
    p.path('M 26,10 L 26,250 L 316,250'); p.text(16, 130, 1, 'sm', 'middle', turn=-90); p.text(171, 270, 0, 'sm', 'middle')
    p.path(q('M 80,70 Q 420,80 640,300'), BLUE, 2.4); p.path(q('M 80,230 Q 300,215 700,90'), INK, 2.4); p.path(q('M 452,162 L 452,300 M 452,162 L 80,162'), ORANGE, 1.2, '5 4')
    p.dot(198.8, 122.6, 7, BG, ORANGE, 3); p.text(206, 243, 5, 'or halo'); p.text(32, 116, 6, 'or halo'); p.text(278, 243, 7, 'sm halo', 'end')
    y = key(p, 296, 2, 'bl', BLUE, 2.4); y = key(p, y, 3, '', INK, 2.4); y = key(p, y, 4, 'or', ORANGE, 0, dot=True); p.h = p.text(4, y + 4, 8, 'sm', w=312)


PAGES = {'roadmap': roadmap, 'tools': tools, 'leaders': leaders, 'calculators': calculators, 'quiz': quiz, 'countries': countries, 'ai': ai, 'exam': exam,
         'future': future, 'glossary': glossary, 'influence': influence, 'opportunities': opportunities, 'petrobowl': petrobowl, 'sustainability': sustainability,
         'specialties/hse': hse, 'specialties/production': production}
LEFT_TO_RIGHT = {'calculators', 'future', 'petrobowl', 'sustainability', 'specialties/production'}


def page(path, name, lang):
    s = re.sub(r'\s*<svg class="ph"[\s\S]*?</svg>', '', path.read_text(encoding='utf-8'))
    m = re.search(r'(<div class="dwg-scroll[^>]*>\s*)(<svg[\s\S]*?</svg>)', s)
    words = [html.unescape(re.sub(r'<[^>]+>', '', t)).strip() for t in re.findall(r'<text[^>]*>([\s\S]*?)</text>', m[2])]
    p = Pen(words, lang == 'ar', 'ph', name not in LEFT_TO_RIGHT)
    PAGES[name](p)
    # A pattern of a hidden drawing is not painted, so the phone drawing has its own copy.
    pats = ''.join(q.replace('<pattern id="', '<pattern id="ph-') for q in re.findall(r'<pattern[\s\S]*?</pattern>', m[2]) if 'url(#ph-' + re.search(r'id="([^"]+)"', q)[1] + ')' in ''.join(p.o))
    if pats: p.o.insert(0, f'<defs>{pats}</defs>')
    return s[:m.end()] + '\n     ' + p.svg(re.search(r'aria-labelledby="([^"]+)"', m[2])[1]) + s[m.end():]


if __name__ == '__main__':
    old = []
    for name in PAGES:
        for lang in LANGS:
            f = ROOT / lang / f'{name}.html'; new = page(f, name, lang)
            if new != f.read_text(encoding='utf-8'):
                old.append(str(f.relative_to(ROOT)))
                if '--check' not in sys.argv: f.write_text(new, encoding='utf-8')
    print(f'{len(old)} pages ' + ('out of date: ' + ', '.join(old) if '--check' in sys.argv else 'written'))
    sys.exit(bool(old) and '--check' in sys.argv)
