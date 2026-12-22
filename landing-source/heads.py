"""Writes the painted page header into a page in all five languages. python3 landing-source/heads.py
The art is painted by landing-source/art/heads.js (node landing-source/render.mjs '^what-is$'); GEO below must match it.
Labels are real text placed over the art, and each links to the row that explains it."""
import math, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
GEO = {'d': dict(w=1920, h=1360, g=520, k=.27, x=1290, s=480), 'p': dict(w=1080, h=1850, g=420, k=.468, x=600, s=330)}

def fold(G, x): return 785 * (1 - math.exp(-((x - G['x']) / G['s']) ** 2))
def pt(G, x, m, bent): return x, G['g'] + (m + (fold(G, x) if bent else 0)) * G['k']
def pct(G, x, y): return f"{x / G['w'] * 100:.2f}%", f"{y / G['h'] * 100:.2f}%"

# ref: (row it links to, desktop (x, metres, follows the fold), phone (same), 'back' = on phones the text runs back from the disc)
# Arabic mirrors the whole picture, so every x is measured from the side where reading starts.
SPOTS = {
    '2': ('p2', (430, 735, 1), (235, 735, 1), ''),
    '5': ('p5', (1500, 529, 1), (760, 529, 1), ''),
    '6': ('p6', (1290, 230, 0), (600, 215, 0), ''),
    '7': ('p6', (1370, 1100, 1), (680, 1100, 1), ''),
    '3': ('p3', (260, 1090, 1), (215, 1090, 1), ''),
    '4': ('p4', (560, 2200, 0), (955, 2200, 0), 'back'),
    '1': ('p1', (260, 2650, 0), (215, 2650, 0), ''),
}
T = {
    '': dict(names={'1': 'Source rock', '2': 'Seal', '3': 'Reservoir rock', '4': 'Migration path', '5': 'Trap', '6': 'Well', '7': 'Target: oil zone'},
        owc='Oil–water contact, 1,370 m', num='{},{}',
        desc='A cross-section of the ground, 3 km deep. A dome-shaped sandstone reservoir sits under a shale seal. Oil from an organic-rich source rock below migrates up-dip into the dome and is trapped there. A vertical well drilled to the crest of the dome is perforated in the oil zone.'),
    'fr': dict(names={'1': 'Roche mère', '2': 'Couverture', '3': 'Roche réservoir', '4': 'Migration', '5': 'Piège', '6': 'Puits', '7': 'Cible : zone d’huile'},
        owc='Contact huile-eau, 1\u00a0370\u00a0m', num='{}\u00a0{}',
        desc='Coupe du sous-sol sur 3 km de profondeur. Un réservoir gréseux en forme de dôme repose sous une couverture de schiste. Le pétrole d’une roche mère riche en matière organique, située en dessous, migre vers le haut du pendage jusque dans le dôme, où il est piégé. Un puits vertical foré jusqu’au sommet du dôme est perforé dans la zone d’huile.'),
    'ar': dict(names={'1': 'صخر المصدر', '2': 'الختم', '3': 'صخر المكمن', '4': 'مسار الهجرة', '5': 'المصيدة', '6': 'البئر', '7': 'الهدف: منطقة النفط'},
        owc='تماس النفط والماء، <bdi>1,370 m</bdi>', num='{},{}',
        desc='مقطع عرضي في باطن الأرض بعمق 3 km. يقع مكمن من الحجر الرملي على شكل قبة تحت ختم من الطَفل (Shale). ينتقل النفط من صخر مصدر غني بالمادة العضوية في الأسفل صعودًا مع ميل الطبقات إلى القبة ويُحتجز هناك. وتُحفر بئر رأسية حتى قمة القبة وتُثقَّب في منطقة النفط.'),
    'de': dict(names={'1': 'Muttergestein', '2': 'Deckgestein', '3': 'Speichergestein', '4': 'Migrationsweg', '5': 'Falle', '6': 'Bohrung', '7': 'Ziel: Ölzone'},
        owc='Öl-Wasser-Kontakt, 1,370 m', num='{},{}',
        desc='Ein Querschnitt durch den Untergrund, 3 km tief. Eine kuppelförmige Sandstein-Lagerstätte liegt unter einem Deckgestein aus Schiefer. Öl aus einem organisch reichen Muttergestein darunter wandert hangaufwärts in die Kuppel und wird dort gefangen. Eine senkrechte Bohrung bis zum Scheitel der Kuppel ist in der Ölzone perforiert.'),
    'es': dict(names={'1': 'Roca madre', '2': 'Sello', '3': 'Roca yacimiento', '4': 'Migración', '5': 'Trampa', '6': 'Pozo', '7': 'Objetivo: zona de petróleo'},
        owc='Contacto agua-petróleo, 1,370 m', num='{},{}',
        desc='Sección transversal del subsuelo, de 3 km de profundidad. Un yacimiento de arenisca en forma de domo está bajo un sello de lutita. El petróleo de una roca madre rica en materia orgánica situada más abajo migra buzamiento arriba hacia el domo y queda atrapado allí. Un pozo vertical perforado hasta la cresta del domo está cañoneado en la zona de petróleo.'),
}
# the short second line under each name comes from the old line drawing in each language
SUB = {
    '': {'1': 'organic-rich shale, about 300 m', '2': 'shale: oil cannot pass', '3': 'porous sandstone', '4': 'oil moves up-dip', '5': 'dome and seal hold the oil', '6': 'drawn wider than scale', '7': 'perforated 1,000–1,200 m'},
    'fr': {'1': 'schiste organique, environ 300\u00a0m', '2': 'schiste : l’huile ne passe pas', '3': 'grès poreux', '4': 'l’huile remonte', '5': 'dôme et couverture retiennent l’huile', '6': 'dessiné hors échelle', '7': 'perforé 1\u00a0000–1\u00a0200\u00a0m'},
    'ar': {'1': 'طَفل عضوي، نحو <bdi>300 m</bdi>', '2': 'طَفل: لا يعبره النفط', '3': 'حجر رملي مسامي', '4': 'النفط يصعد مع الميل', '5': 'القبة والختم يحتجزان النفط', '6': 'مرسومة أعرض من المقياس', '7': 'مثقّبة <bdi dir="ltr">1,000–1,200 m</bdi>'},
    'de': {'1': 'organischer Schiefer, etwa 300 m', '2': 'Schiefer: Öl kommt nicht durch', '3': 'poröser Sandstein', '4': 'Öl steigt auf', '5': 'Kuppel und Deckgestein halten das Öl', '6': 'überbreit gezeichnet', '7': 'perforiert 1,000–1,200 m'},
    'es': {'1': 'lutita orgánica, unos 300 m', '2': 'lutita: el crudo no pasa', '3': 'arenisca porosa', '4': 'el crudo sube', '5': 'domo y sello retienen el crudo', '6': 'más ancho que la escala', '7': 'cañoneado 1,000–1,200 m'},
}

def route(key):
    """Oil leaves the source rock, rises to the reservoir, then follows its roof to the oil already trapped."""
    G = GEO[key]; x0, x1 = (520, 850) if key == 'd' else (1000, 905)
    pts = [pt(G, x0, 2500, 0), pt(G, x0, 1243 - 60, 1)]
    for i in range(1, 11):
        x = x0 + (x1 - x0) * i / 10; pts.append(pt(G, x, 929 + 254 * (1 - i / 10) ** 2 + 70, 1))
    d = 'M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in pts)
    return f'<svg class="hd-route {key}" viewBox="0 0 {G["w"]} {G["h"]}" aria-hidden="true"><path d="{d}"/></svg>'

def header(lang, old):
    t, up = T[lang], '../' if lang else ''
    h1 = re.search(r'<h1>(.*?) <span class="pale">(.*?)</span></h1>', old)
    intro = re.search(r'<p class="serif">(.*?)</p>', old).group(1)
    acts = re.search(r'<div class="acts">.*?</div>', old).group(0)
    note = re.search(r'<p class="note">(.*?)</p>', old).group(1)
    ticks = ''
    for m in range(0, 3001, 500):
        (_, yd), (_, yp) = (pct(GEO[k], *pt(GEO[k], 0, m, 0)) for k in 'dp')
        n = str(m) if m < 1000 else t['num'].format(m // 1000, f'{m % 1000:03d}')
        ticks += f'<span style="--y:{yd};--py:{yp}">{n if m else "0 m"}</span>'
    labels = ''
    for ref, (row, d, p, back) in SPOTS.items():
        (x, y), (px, py) = pct(GEO['d'], *pt(GEO['d'], *d)), pct(GEO['p'], *pt(GEO['p'], *p))
        labels += f'\n   <li{" class=back" if back else ""} style="--x:{x};--y:{y};--px:{px};--py:{py};--n:{(p[0] if back else 1080 - p[0]) / 10.8:.1f}vw"><a href="#{row}"{" class=oil" if ref == "7" else ""}><i>{ref}</i><span><b>{t["names"][ref]}</b><small>{SUB[lang][ref]}</small></span></a></li>'
    oy = pct(GEO['d'], *pt(GEO['d'], 0, 1370, 0))[1]
    return f'''<!-- head:start, written by landing-source/heads.py -->
<header class="hd hd-what-is">
 <div class="wrap hd-copy">
  <h1>{h1.group(1)} <span>{h1.group(2)}</span></h1>
  <p class="serif">{intro}</p>
  {acts}
 </div>
 <div class="hd-pic">
  <div class="hd-art" role="img" aria-label="{t['desc']}"></div>
  {route('d')}{route('p')}
  <div class="hd-depth" aria-hidden="true">{ticks}</div>
  <p class="hd-owc" style="--y:{oy}">{t['owc']}</p>
  <ol class="hd-labels">{labels}
  </ol>
 </div>
</header>
<div class="wrap"><p class="note">{note}</p></div>
<!-- head:end -->
'''

def main():
    for lang in T:
        f = ROOT / lang / 'what-is.html'; s = f.read_text(encoding='utf8')
        if '<!-- head:start' in s:
            a, b = s.index('<!-- head:start'), s.index('<!-- head:end -->') + len('<!-- head:end -->\n')
            old = s[a:b]; old = re.sub(r'(<h1>.*?) <span>', r'\1 <span class="pale">', old)
        else:
            a = s.index('<main id="main">') + len('<main id="main">\n'); b = s.index('<section class="band warm" id="definition"'); old = s[a:b]
        s = s[:a] + header(lang, old) + s[b:]
        s = s.replace('id="definition" style="margin-top:48px"', 'id="definition"')
        for ref in '14325':
            s = s.replace(f'<tr><td class="v">{ref}</td>', f'<tr id="p{ref}"><td class="v">{ref}</td>')
        s = s.replace('<tr><td class="v">6, 7</td>', '<tr id="p6"><td class="v">6, 7</td>')
        css = f'<link rel="stylesheet" href="{"../" if lang else ""}assets/css/'
        if 'css/heads.css' not in s:
            line = css + 'petropath.css">\n'; assert s.count(line) == 1, lang
            s = s.replace(line, line + css + 'heads.css">\n')
        for r in '123456':
            assert s.count(f'<tr id="p{r}">') == 1, (lang, r)
        f.write_text(s, encoding='utf8'); print(f.relative_to(ROOT))

if __name__ == '__main__': main()
