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


# ---- specialty pages ----
# label: key, desktop (x, y, text runs back?), phone (same, or None to hide it), dot colour. Units are those of the art.
PAGES = {
 'geoscience': dict(ph=1850, keep=1, L=[('fault', (804, 700, 0), (455, 700, 1), ''), ('h1', (230, 600, 0), (100, 596, 0), ''), ('h2', (230, 750, 0), (100, 796, 0), ''),
    ('h3', (230, 920, 0), (100, 1066, 0), ''), ('h4', (230, 1060, 0), (100, 1266, 0), ''), ('well', (1230, 478, 0), (640, 330, 0), ''),
    ('gr', (1365, 640, 1), (734, 590, 1), ''), ('res', (1549, 640, 0), (878, 690, 1), 'water'), ('oil', (960, 1120, 0), (550, 1360, 1), 'oil')]),
 'reservoir': dict(ph=1850, L=[('inj', (330, 600, 0), (190, 560, 0), 'water'), ('prod', (1480, 600, 0), (850, 560, 1), 'oil'), ('fault', (746, 820, 0), (451, 960, 0), ''),
    ('front', (900, 1010, 0), (590, 1290, 0), 'water'), ('cell', (1180, 800, 0), (650, 1120, 0), '')]),
 'drilling': dict(ph=1850, staff=1, L=[('cond', (1333, 566, 0), (752, 500, 1), ''), ('surf', (1324, 763, 0), (765, 841, 1), ''), ('int', (1265, 896, 1), (777, 1080, 1), ''),
    ('kop', (1290, 968, 0), (800, 1192, 1), ''), ('build', (1250, 1070, 0), (772, 1315, 1), ''), ('tan', (845, 1207, 0), (437, 1611, 0), ''), ('target', (560, 1298, 0), (235, 1768, 0), 'oil'),
    ('plan', (1575, 1296, 0), (770, 1712, 0), '')]),
 'completions': dict(ph=1850, L=[('hanger', (1470, 500, 1), (816, 445, 1), ''), ('tubing', (1500, 625, 1), (850, 660, 1), 'oil'), ('packer', (1480, 744, 1), (826, 925, 1), ''), ('casing', (1470, 862, 1), (816, 1110, 1), ''),
    ('plug', (910, 1080, 0), (447, 1430, 0), ''), ('plug', (570, 1080, 0), (252, 1430, 1), ''), ('s1', (400, 945, 0), (155, 1235, 0), ''), ('s2', (740, 945, 0), (350, 1555, 0), ''), ('s3', (1080, 945, 0), (545, 1235, 0), ''),
    ('perf', (400, 1215, 0), (155, 1665, 0), 'oil')]),
 'production': dict(ph=1850, draw=1, L=[('nat', (430, 740, 0), (190, 800, 0), 'oil'), ('level', (1045, 895, 0), (580, 1102, 0), ''), ('rod', (1036, 1010, 0), (568, 1400, 0), 'oil'),
    ('esp', (1532, 1130, 1), (858, 1570, 1), 'oil'), ('rock', (660, 1210, 0), (330, 1690, 0), '')]),
 'midstream': dict(ph=1500, L=[('stream', (50, 830, 0), None, 'oil'), ('sep', (300, 742, 0), (110, 790, 0), ''), ('gas', (680, 676, 0), (500, 756, 0), ''), ('oil', (545, 875, 0), None, 'oil'), ('water', (90, 1084, 0), (60, 1144, 0), 'water'),
    ('comp', (880, 822, 0), (561, 985, 0), ''), ('pipe', (1180, 1160, 0), (738, 1240, 0), ''), ('crude', (1130, 976, 0), (400, 1036, 1), 'oil'), ('dist', (1455, 220, 0), (878, 335, 1), ''),
    ('light', (1512, 322, 0), (830, 434, 1), ''), ('mid', (1512, 546, 0), (830, 663, 1), ''), ('heavy', (1512, 770, 0), (830, 892, 1), '')]),
 'hse': dict(ph=1700, draw=1, L=[('lift', (1073, 455, 1), (284, 538, 1), 'water'), ('relief', (1730, 402, 1), (831, 492, 1), 'water'), ('gasd', (1490, 574, 0), (634, 634, 0), 'oil'), ('shut', (1429, 772, 0), (584, 805, 0), 'oil'),
    ('insp', (1135, 1080, 1), (348, 1250, 1), 'water'), ('spill', (910, 865, 0), (190, 902, 0), 'oil')]),
}
# names, and a second line after |. Taken from each page's old line drawing, except production, whose words are new
W = {
 'geoscience': {
  '': dict(fault='Fault', h1='H1', h2='H2', h3='H3 top reservoir', h4='H4', well='Well A-1', gr='Gamma ray', res='Resistivity', oil='Oil sand'),
  'fr': dict(fault='Faille', h1='H1', h2='H2', h3='H3 toit du réservoir', h4='H4', well='Puits A-1', gr='Rayons gamma', res='Résistivité', oil='Sable à huile'),
  'ar': dict(fault='صدع', h1='H1', h2='H2', h3='H3 قمة المكمن', h4='H4', well='البئر A-1', gr='أشعة غاما', res='المقاومية', oil='رمل يحمل النفط'),
  'de': dict(fault='Störung', h1='H1', h2='H2', h3='H3 Lagerstätte', h4='H4', well='Bohrung A-1', gr='Gamma Ray', res='Widerstand', oil='Sand mit Öl'),
  'es': dict(fault='Falla', h1='H1', h2='H2', h3='H3 tope yacimiento', h4='H4', well='Pozo A-1', gr='Rayos gamma', res='Resistividad', oil='Arena con petróleo')},
 'reservoir': {
  '': dict(inj='INJ-1|high pressure', prod='PROD-1|low pressure', fault='Fault', front='Water front', cell='One grid cell'),
  'fr': dict(inj='INJ-1|pression haute', prod='PROD-1|pression basse', fault='Faille', front='Front d’eau', cell='Une maille'),
  'ar': dict(inj='INJ-1|ضغط عالٍ', prod='PROD-1|ضغط منخفض', fault='صدع', front='جبهة المياه', cell='خلية شبكة واحدة'),
  'de': dict(inj='INJ-1|Druck hoch', prod='PROD-1|Druck niedrig', fault='Störung', front='Wasserfront', cell='Eine Gitterzelle'),
  'es': dict(inj='INY-1|presión alta', prod='PROD-1|presión baja', fault='Falla', front='Frente de agua', cell='Una celda de la malla')},
 'drilling': {
  '': dict(cond='Conductor', surf='Surface casing shoe', int='Intermediate shoe', kop='KOP: kick-off point', build='Build', tan='Tangent', target='Target', plan='Plan view|azimuth 40°'),
  'fr': dict(cond='Tube guide', surf='Sabot du tubage de surface', int='Sabot intermédiaire', kop='KOP : point de déviation', build='Montée', tan='Tangente', target='Cible', plan='Vue en plan|azimut 40°'),
  'ar': dict(cond='الأنبوب الموجِّه', surf='حذاء التغليف السطحي', int='حذاء التغليف الوسيط', kop='KOP: نقطة الانحراف', build='البناء', tan='المماس', target='الهدف', plan='منظر علوي|السمت 40 درجة'),
  'de': dict(cond='Standrohr', surf='Schuh Oberflächenverrohrung', int='Schuh Zwischenverrohrung', kop='KOP: Ablenkpunkt', build='Aufbau', tan='Tangente', target='Ziel', plan='Draufsicht|Azimut 40 Grad'),
  'es': dict(cond='Conductor', surf='Zapata, rev. superficial', int='Zapata intermedia', kop='KOP: inicio de desvío', build='Incremento', tan='Tangente', target='Objetivo', plan='Vista en planta|acimut 40°')},
 'completions': {
  '': dict(hanger='Tubing hanger / wellhead', tubing='Production tubing', packer='Production packer', casing='Production casing', plug='Plug', s1='Stage 1', s2='Stage 2', s3='Stage 3', perf='Perforations and fracture wings'),
  'fr': dict(hanger='Suspension de tubing / tête de puits', tubing='Tubing de production', packer='Packer de production', casing='Tubage de production', plug='Bouchon', s1='Stage 1', s2='Stage 2', s3='Stage 3', perf='Perforations et ailes de fracture'),
  'ar': dict(hanger='معلّق الأنابيب / رأس البئر', tubing='أنابيب الإنتاج', packer='عازل الإنتاج (Packer)', casing='أنابيب التغليف الإنتاجية', plug='سدادة', s1='المرحلة 1', s2='المرحلة 2', s3='المرحلة 3', perf='التثقيب وأجنحة الشقوق'),
  'de': dict(hanger='Rohraufhänger / Bohrlochkopf', tubing='Steigrohr (Tubing)', packer='Produktions-Packer', casing='Förder-Verrohrung', plug='Plug', s1='Stufe 1', s2='Stufe 2', s3='Stufe 3', perf='Perforationen und Rissflügel'),
  'es': dict(hanger='Colgador del tubing / cabezal', tubing='Tubería de producción', packer='Empacador de producción', casing='Revestimiento de producción', plug='Tapón', s1='Etapa 1', s2='Etapa 2', s3='Etapa 3', perf='Disparos y alas de fractura')},
 'production': {
  '': dict(nat='Natural flow|the reservoir’s own pressure', level='Liquid level', rod='Rod pump|a plunger lifts the oil', esp='Electric submersible pump|a motor in the well', rock='Reservoir rock'),
  'fr': dict(nat='Écoulement naturel|la pression du réservoir suffit', level='Niveau de liquide', rod='Pompe à tiges|un piston remonte l’huile', esp='Pompe électrique immergée|un moteur dans le puits', rock='Roche réservoir'),
  'ar': dict(nat='تدفق طبيعي|بضغط المكمن وحده', level='مستوى السائل', rod='مضخة ذات قضبان|مكبس يرفع النفط', esp='مضخة كهربائية غاطسة|محرك داخل البئر', rock='صخر المكمن'),
  'de': dict(nat='Eruptive Förderung|der Lagerstättendruck reicht', level='Flüssigkeitsspiegel', rod='Gestängepumpe|ein Kolben hebt das Öl', esp='Elektrische Tauchpumpe|ein Motor im Bohrloch', rock='Speichergestein'),
  'es': dict(nat='Flujo natural|basta la presión del yacimiento', level='Nivel de líquido', rod='Bomba de varillas|un pistón sube el petróleo', esp='Bomba electrosumergible|un motor dentro del pozo', rock='Roca yacimiento')},
 'midstream': {
  '': dict(stream='Wellstream', sep='Separator', gas='Gas', oil='Oil', water='Water', comp='Compressor', pipe='Pipeline|gas to market, hundreds of km', crude='Crude oil', dist='Distillation', light='Light: naphtha', mid='Middle: diesel', heavy='Heavy: residue'),
  'fr': dict(stream='Effluent', sep='Séparateur', gas='Gaz', oil='Huile', water='Eau', comp='Compresseur', pipe='Pipeline|gaz vers le marché, des centaines de km', crude='Pétrole brut', dist='Distillation', light='Léger : naphta', mid='Moyen : gazole', heavy='Lourd : résidu'),
  'ar': dict(stream='تيار البئر', sep='الفاصل', gas='غاز', oil='نفط', water='ماء', comp='الضاغط', pipe='خط الأنابيب|الغاز إلى السوق، مئات km', crude='نفط خام', dist='التقطير', light='خفيف: نافثا', mid='متوسط: ديزل', heavy='ثقيل: متبقٍّ'),
  'de': dict(stream='Wellstream', sep='Separator', gas='Gas', oil='Öl', water='Wasser', comp='Verdichter', pipe='Pipeline|Gas zum Markt, Hunderte km', crude='Rohöl', dist='Destillation', light='Leicht: Naphtha', mid='Mittel: Diesel', heavy='Schwer: Rückstand'),
  'es': dict(stream='Entrada', sep='Separador', gas='Gas', oil='Petróleo', water='Agua', comp='Compresor', pipe='Gasoducto|gas al mercado, cientos de km', crude='Crudo', dist='Destilación', light='Ligero: nafta', mid='Medio: diésel', heavy='Pesado: residuo')},
 'hse': {
  '': dict(lift='Lifting plan|prevent', relief='Relief valve|prevent', insp='Inspection|prevent', gasd='Gas detection|recover', shut='Shutdown|recover', spill='Spill kit|recover'),
  'fr': dict(lift='Plan de levage|prévenir', relief='Soupape|prévenir', insp='Inspection|prévenir', gasd='Détection de gaz|limiter', shut='Arrêt|limiter', spill='Kit antipollution|limiter'),
  'ar': dict(lift='خطة الرفع|الوقاية', relief='صمام التنفيس|الوقاية', insp='الفحص|الوقاية', gasd='كشف الغاز|التعافي', shut='الإيقاف|التعافي', spill='معدات احتواء التسرب|التعافي'),
  'de': dict(lift='Hebeplan|verhindern', relief='Sicherheitsventil|verhindern', insp='Inspektion|verhindern', gasd='Gaswarnung|mildern', shut='Abschaltung|mildern', spill='Ölbindemittel|mildern'),
  'es': dict(lift='Plan de izaje|prevenir', relief='Válvula|prevenir', insp='Inspección|prevenir', gasd='Detección de gas|recuperar', shut='Parada|recuperar', spill='Kit antiderrames|recuperar')},
}
# the surface location and the target seen from above: 40 degrees east of north
# the index of the seven: every label opens a page. Discs carry the sheet's number; stages are the old drawing's.
PAGES['specialties'] = dict(ph=1560, file='index', sec='index', L=[('1', (253, 790, 0), (110, 590, 0), ''), ('2', (390, 1165, 0), (130, 1290, 0), ''), ('3', (620, 870, 0), (372, 800, 1), ''),
    ('4', (985, 830, 0), (556, 1085, 1), ''), ('5', (1230, 990, 0), (700, 880, 0), ''), ('6', (1640, 330, 1), (985, 262, 1), ''), ('7', (760, 666, 0), (600, 462, 0), 'water')])
LINKS = dict(zip('1234567', ('geoscience', 'reservoir', 'drilling', 'completions', 'production', 'midstream', 'hse')))
def seven(names, find, build, move, every): return {str(i + 1): f'{n}|{t}' for i, (n, t) in enumerate(zip([*names.split(','), 'HSE'], (find, find, build, build, move, move, every)))}
W['specialties'] = {
 '': seven('Geoscience,Reservoir,Drilling,Completions,Production,Midstream', 'Find', 'Build the well', 'Produce and move', 'At every stage'),
 'fr': seven('Géosciences,Réservoir,Forage,Complétion,Production,Midstream', 'Explorer', 'Construire le puits', 'Produire et transporter', 'À toutes les étapes'),
 'ar': seven('علوم الأرض,المكمن,الحفر,الإكمال,الإنتاج,القطاع الأوسط', 'الاستكشاف', 'بناء البئر', 'الإنتاج والنقل', 'عبر جميع المراحل'),
 'de': seven('Geowiss.,Lagerstätte,Bohren,Komplettierung,Förderung,Midstream', 'Finden', 'Bohrung bauen', 'Fördern und transportieren', 'In allen Stufen'),
 'es': seven('Geociencias,Yacimiento,Perforación,Terminación,Producción,Midstream', 'Encontrar', 'Construir el pozo', 'Producir y transportar', 'En todas las etapas')}
ALT = {
 '': 'One landscape from left to right: a seismic truck, a mapped oil reservoir underground, a drilling rig, a completed well, a pumping unit and a processing plant. A blue safety fence runs along all of it.',
 'fr': 'Un seul paysage de gauche à droite : un camion sismique, un réservoir de pétrole maillé sous terre, un appareil de forage, un puits complété, une unité de pompage et une usine de traitement. Une clôture de sécurité bleue longe l’ensemble.',
 'ar': 'مشهد واحد من اليمين إلى اليسار: شاحنة مسح زلزالي، ومكمن نفط مقسّم إلى شبكة تحت الأرض، وجهاز حفر، وبئر مكتملة، ووحدة ضخ، ومصنع معالجة. ويمتد سياج سلامة أزرق على طول المشهد كله.',
 'de': 'Eine Landschaft von links nach rechts: ein seismisches Messfahrzeug, eine gerasterte Öllagerstätte unter der Erde, eine Bohranlage, eine komplettierte Bohrung, eine Pumpeinheit und eine Aufbereitungsanlage. Ein blauer Sicherheitszaun verläuft an allem entlang.',
 'es': 'Un solo paisaje de izquierda a derecha: un camión sísmico, un yacimiento de petróleo dividido en malla bajo tierra, un equipo de perforación, un pozo terminado, una unidad de bombeo y una planta de procesamiento. Una valla de seguridad azul recorre todo el conjunto.'}

PLAN = '<svg class="hd-plan" viewBox="0 0 300 270" aria-hidden="true"><g fill="none" stroke="#b08a66" stroke-width="1.5" opacity=".7">' + ''.join(f'<ellipse cx="196" cy="84" rx="{26+i*32}" ry="{19+i*23}" transform="rotate(-24 196 84)"/>' for i in range(6)) + '</g><path d="M75 0V270M150 0V270M225 0V270M0 67H300M0 135H300M0 202H300" stroke="#111" opacity=".13"/><path d="M80 222 196 84" stroke="#111" stroke-width="4.5"/><path d="M71 213h18v18h-18z"/><circle cx="196" cy="84" r="10" fill="#ff5600"/><circle cx="196" cy="84" r="18" fill="none" stroke="#ff5600" stroke-width="4"/><path d="M34 100V46" stroke="#111" stroke-width="3"/><path d="M34 28 25 50h18z"/><text x="50" y="52" font-family="Inter,sans-serif" font-size="24" font-weight="500">N</text><path d="M1.500 1.500H298.500V268.500H1.500z" fill="none" stroke="#111" stroke-width="3"/></svg>'

def specialty(name, lang, old):
    P = PAGES[name]; words = W[name][lang]; ph = P['ph']; keep = P.get('keep') and lang == 'ar'
    h1 = re.search(r'<h1>(.*?) <span class="pale">(.*?)</span></h1>', old)
    intro = re.search(r'<p class="serif">(.*?)</p>', old).group(1)
    svg = re.search(r'<svg viewBox="0 0 760.*?</svg>', old, re.S) if '<header class="inner"' in old else None
    if svg:  # first run: keep what the old drawing said
        title, desc = (re.search(rf'<{t} id="[^"]*">(.*?)</{t}>', svg[0], re.S)[1] for t in ('title', 'desc'))
        texts = [re.sub('<[^>]+>', '', t).strip() for t in re.findall(r'<text[^>]*>(.*?)</text>', svg[0], re.S)]
        note = re.search(r'<p class="note">(.*?)</p>', old).group(1)
        if P.get('draw'): sheet = re.search(r'<div class="draw">.*?(?=\s*</header>)', old, re.S)[0]
        else:
            sheet = ''
            extra = ' '.join(texts[-5 + 1:]) if name == 'reservoir' else texts[-1]
            note = extra.rstrip('\u200f .') + '. ' + note
        alt = '' if P.get('draw') else f'{title}. {desc}'
    else:
        note = re.search(r'<p class="note">(.*?)</p>', old).group(1); alt = (re.search(r'role="img" aria-label="([^"]*)"></div>', old) or ['', ''])[1]
        m = re.search(r'<div class="draw">.*?(?=\s*</div><!-- draw -->)', old, re.S); sheet = m[0] if m else ''
    if name == 'specialties': alt = ALT[lang]
    acts = re.search(r'<div class="acts">.*?</div>', old); acts = f'\n  {acts[0]}' if acts else ''
    labels = ''
    for key, d, p, dot in P['L']:
        b, _, sm = words[key].partition('|'); cls = []
        def at(q, w, h):
            x = w - q[0] if keep else q[0]; return f'{x / w * 100:.2f}%', f'{q[1] / h * 100:.2f}%', bool(q[2]) != bool(keep), x
        x, y, bd, _ = at(d, 1920, 1360); st = f'--x:{x};--y:{y}'
        if bd: cls.append('bd')
        if p:
            px, py, bp, ux = at(p, 1080, ph); st += f';--px:{px};--py:{py};--n:{(ux if bp else 1080 - ux) / 10.8:.1f}vw'
            if bp: cls.append('back'); st += ';--st:50px' if P.get('staff') else ''
        else: cls.append('nop')
        if dot: cls.append(dot)
        tag = f'<a href="{LINKS[key]}.html"><i>' if name == 'specialties' else '<div><i>'
        labels += f'\n   <li{chr(32) + "class=" + chr(34) + " ".join(cls) + chr(34) if cls else ""} style="{st}">{tag}{key if name == "specialties" else ""}</i><span><b>{b}</b>{f"<small>{sm}</small>" if sm else ""}</span></{"a" if name == "specialties" else "div"}></li>'
    ticks = ''
    if P.get('staff'):
        for m in range(0, 3001, 500):
            n = str(m) if m < 1000 else T[lang]['num'].format(m // 1000, f'{m % 1000:03d}')
            ticks += f'<span style="--y:{(520 + m * .27) / 13.6:.2f}%;--py:{(420 + m * .468) / 18.5:.2f}%">{n if m else "0 m"}</span>'
        ticks = f'\n  <div class="hd-depth" aria-hidden="true">{ticks}</div>\n  {PLAN}'
    art = f'role="img" aria-label="{alt}"' if alt else 'aria-hidden="true"'
    sheet = f'\n<div class="wrap">\n <div class="sheet"><div class="inner">\n   {sheet}\n </div><!-- draw --></div>\n</div>' if sheet else ''
    noteline = f'<div class="wrap"><p class="note">{note}</p></div>'
    return f"""<!-- head:start, written by landing-source/heads.py -->
<header class="hd hd-{name}"{f' style="--phone:1080/{ph}"' if ph != 1850 else ''}>
 <div class="wrap hd-copy">
  <h1>{h1.group(1)} <span class="pale">{h1.group(2)}</span></h1>
  <p class="serif">{intro}</p>{acts}
 </div>
 <div class="hd-pic">
  <div class="hd-art{' keep' if P.get('keep') else ''}" {art}></div>{ticks}
  <ol class="hd-labels">{labels}
  </ol>
 </div>
</header>{sheet}
{noteline}
<!-- head:end -->
"""

def specialties():
    for name, P in PAGES.items():
        sec = P.get('sec', 'content')
        for lang in T:
            f = ROOT / lang / 'specialties' / f'{P.get("file", name)}.html'; s = f.read_text(encoding='utf8')
            if '<!-- head:start' in s: a, b = s.index('<!-- head:start'), s.index('<!-- head:end -->') + len('<!-- head:end -->\n')
            else: a = s.index('<main id="main">') + len('<main id="main">\n'); b = s.index(f'<section class="band warm" id="{sec}"')
            s = s[:a] + specialty(name, lang, s[a:b]) + s[b:]
            s = s.replace(f'id="{sec}" style="margin-top:48px"', f'id="{sec}"')
            css = f'<link rel="stylesheet" href="{"../../" if lang else "../"}assets/css/'
            if 'css/heads.css' not in s:
                line = css + 'petropath.css">\n'; assert s.count(line) == 1, (name, lang)
                s = s.replace(line, line + css + 'heads.css">\n')
            f.write_text(s, encoding='utf8')
        print(name)

def pictures():
    """Which picture each page shows: day or night, phone, normal or fine screen."""
    f = ROOT / 'assets/css/heads.css'; s = f.read_text(encoding='utf8'); m = '/* pictures: written by landing-source/heads.py */\n'; o = m
    names = ['what-is', *PAGES]
    rules = lambda pre, end: ''.join(f'{pre}.hd-{n} .hd-art{{background-image:url(../heads/{n}{end}.webp)}}\n' for n in names)
    auto, dark = ':root:not([data-theme=light]) ', ':root[data-theme=dark] '
    fine = ['(min-width:1100px) and (min-resolution:1.5dppx)', '(min-width:2100px)']
    for media, size in ((None, '2048'), (fine, '2880'), (['(max-width:800px)'], 'p')):
        day = rules('', f'-{size}') + rules(dark, f'-night-{size}')
        o += f'@media {",".join(media)}{{\n{day}}}\n' if media else day
        o += '@media ' + ','.join(f'{x} and (prefers-color-scheme:dark)' for x in media or ['screen']) + f'{{\n{rules(auto, f"-night-{size}")}}}\n'
    f.write_text(s[:s.index(m)] + o, encoding='utf8')

if __name__ == '__main__': main(); specialties(); pictures()
