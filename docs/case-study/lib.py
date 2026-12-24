"""Small layout and chart helpers for the case study. All charts are drawn from the numbers passed in."""
import html, re
PAGES = []
def pg(body, chap='', cls='', id=''): PAGES.append((body, chap, cls, id))
def cite(s):
    # [12] or [12, 14] becomes a linked source number
    s = re.sub(r'<svg.*?</svg>', lambda m: re.sub(r' \[(\d+)\]', r'<tspan dx="3" dy="-4" class="sn">\1</tspan>', m[0]), s, flags=re.S)
    return re.sub(r'\[(\d+(?:, ?\d+)*)\]', lambda m: '<sup>' + ',&#8202;'.join(f'<a href="#s{n.strip()}">{n.strip()}</a>' for n in m[1].split(',')) + '</sup>', s)
def T(a, b='', lead=''): return f'<header><h1>{a}{" <i>"+b+"</i>" if b else ""}</h1>{"<p class=lead>"+lead+"</p>" if lead else ""}</header>'
def P(*x): return ''.join(f'<p>{i}</p>' for i in x)
def fig(src, cap='', cls='', style='', alt=''): return f'<figure class="{cls}"><div class="im" style="{style}"><img src="img/{src}.jpg" alt="{html.escape(alt or cap)}"></div>{"<figcaption>"+cap+"</figcaption>" if cap else ""}</figure>'
def phone(src, cap): return f'<figure class="phone"><img src="img/ph-{src}.jpg" alt="{html.escape(cap)}"><figcaption>{cap}</figcaption></figure>'
def row(*x, cols='', cls=''): return f'<div class="row {cls}" style="grid-template-columns:{cols or " ".join(["1fr"]*len(x))}">' + ''.join(f'<div>{i}</div>' for i in x) + '</div>'
def facts(*x): return '<dl class="facts">' + ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in x) + '</dl>'
def table(head, rows, cls='', cols=None):
    cg = '<colgroup>' + ''.join(f'<col style="width:{c}%">' for c in cols) + '</colgroup>' if cols else ''
    return f'<table class="{cls}">{cg}<thead><tr>' + ''.join(f'<th scope="col">{h}</th>' for h in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join((f'<th scope="row">{c}</th>' if i == 0 else f'<td>{c}</td>') for i, c in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table>'
def bars(data, mx, unit='', w=620, lab=190, rh=25, hi=(), fmt=lambda v: f'{v:g}', note=True):
    """Horizontal bars, one series. data: (label, value, text)."""
    s = ''; W = w - lab - 90
    for i, d in enumerate(data):
        l, v = d[0], d[1]; t = d[2] if len(d) > 2 else fmt(v) + unit; y = i * rh; bw = max(W * v / mx, 1.5) if v else 0
        c = '#ff5600' if l in hi else '#0007cb'
        bar = f'<path d="M{lab} {y+5}h{max(bw-3,0):.1f}q3 0 3 3v{rh-16}q0 3 -3 3h-{max(bw-3,0):.1f}z" fill="{c}"/>' if v else ''
        s += f'<text x="{lab-10}" y="{y+rh*.66}" text-anchor="end" class="l">{l}</text>{bar}<text x="{lab+bw+7:.1f}" y="{y+rh*.66}" class="v">{t}</text>'
    return f'<svg class="ch" viewBox="0 0 {w} {len(data)*rh}" role="img">{s}<path d="M{lab} 0V{len(data)*rh}" stroke="#14131a" stroke-width=".8"/></svg>'
def pairs(data, mx, a, b, w=540, lab=165, rh=40):
    s = ''; W = w - lab - 70
    for i, (l, v1, v2) in enumerate(data):
        y = i * rh; s += f'<text x="{lab-10}" y="{y+22}" text-anchor="end" class="l">{l}</text>'
        for k, (v, c) in enumerate(((v1, '#ff5600'), (v2, '#0007cb'))):
            bw = W * v / mx; s += f'<rect x="{lab}" y="{y+5+k*13}" width="{bw:.1f}" height="11" fill="{c}"/><text x="{lab+bw+6:.1f}" y="{y+14.5+k*13}" class="v s">{v:.1f}%</text>'
    return f'<div class="key"><span><b style="background:#ff5600"></b>{a}</span><span><b style="background:#0007cb"></b>{b}</span></div><svg class="ch" viewBox="0 0 {w} {len(data)*rh}" role="img">{s}<path d="M{lab} 0V{len(data)*rh}" stroke="#14131a" stroke-width=".8"/></svg>'
