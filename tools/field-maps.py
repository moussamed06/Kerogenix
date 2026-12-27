#!/usr/bin/env python3
"""Builds the oil field maps on the five Countries pages: Mauritania, the North Sea and the top ten producers.

  python3 tools/field-maps.py           rewrite the sections in the pages
  python3 tools/field-maps.py --images [name ...]  also download the satellite images and rebuild the pictures, or only the named ones (needs Pillow)

Pictures: NASA Blue Marble and Natural Earth borders (both public domain).
Names are SVG text over the picture, so they translate and stay readable on a phone.
Every position is a published one; its source is the last item of the field's row. Tiof and BirAllah (Mauritania)
are left out on purpose: no reliable published position was found (27 Dec 2026).
"""
import io, json, math, pathlib, re, sys, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
LANGS = ('en', 'fr', 'de', 'es', 'ar')
WB = 'https://documents1.worldbank.org/curated/en/503821468056369578/pdf/E14870v10CD0En1rt0with0Appendices01.pdf'
MIGA = 'https://www.miga.org/sites/default/files/archive/Documents/Banda_Gas_EIA_March_2014.pdf'
BP = 'https://www.bp.com/content/dam/bp/country-sites/en_mr/mauritania/home/pdf/esia/esia_gta1_c_en_1906_vol5.pdf'
DECOM = 'https://www.nsenergybusiness.com/projects/chinguetti-and-banda-fields-decommissioning'
GEM = 'https://www.gem.wiki/'
WIKI = 'https://en.wikipedia.org/wiki/'
ATLAS = 'https://geomaster.uk/atlas/fields/'


class Map:
    """name of the picture, area shown (west, south, east, north), Natural Earth country codes, scale bar in km"""
    def __init__(self, name, box, codes, km, small=False, inset=None):
        self.name, self.box, self.codes, self.km, self.small, self.inset = name, box, codes, km, small, inset
        w, s, e, n = box
        self.cos = math.cos(math.radians((n + s) / 2))
        self.W = 900 if small else 1200
        self.H = round(self.W * (n - s) / ((e - w) * self.cos))
        self.file = f'assets/img/fields/{name}.webp'
        self.px = (1200 if small else 1800, round((1200 if small else 1800) * self.H / self.W))

    def xy(self, lat, lon):
        w, s, e, n = self.box
        return round((lon - w) / (e - w) * self.W, 1), round((n - lat) / (n - s) * self.H, 1)


def around(lat, lon, h):                            # an area 1.5 times as wide as it is high
    w = h * 1.5 / math.cos(math.radians(lat))
    return (lon - w / 2, lat - h / 2, lon + w / 2, lat + h / 2)


MR = Map('mauritania', (-19.0, 15.6, -11.5, 20.9), ('MRT',), 100, inset=(-18.6, 14.0, -4.0, 28.0))
NS = Map('north-sea', (-6.5, 55.6, 10.5, 62.0), ('GBR', 'NOR'), 100)
# rank order of the 2024 oil production chart: picture, field position, country label, city, city label side, source
TOP = [
 (Map('united-states', around(64.5, -151, 16), ('USA',), 500, True), (70.3091, -148.6707, 'r'), (65.6, -153), (61.2176, -149.8997, 'r'), GEM + 'Prudhoe_Bay_Oil_and_Gas_Field_(Alaska,_United_States)', WIKI + 'Prudhoe_Bay_Oil_Field'),
 (Map('saudi-arabia', around(24, 45.5, 18), ('SAU',), 500, True), (25.2130, 49.2558, 'b'), (22.0, 45.6), (24.7136, 46.6753, 'l'), GEM + 'Ghawar_Field', WIKI + 'Ghawar_Field'),
 (Map('russia', around(60, 74, 20), ('RUS',), 500, True), (61.1672, 76.6656, 'r'), (64.6, 72), (55.7558, 37.6173, None), GEM + 'Samotlorskoye_Oil_and_Gas_Field_(Khanty-Mansi_Autonomous_Okrug,_Russia)', WIKI + 'Samotlor_Field'),
 (Map('canada', around(55, -111, 16), ('CAN',), 500, True), (57.02, -111.65, 'r'), (59.6, -111), (53.5461, -113.4938, 'r'), WIKI + 'Athabasca_oil_sands', 'https://www.aer.ca/data-and-performance-reports/statistical-reports/alberta-energy-outlook-st98/reserves/oil-sands-area-assessment'),
 (Map('iran', around(32.4, 53.5, 16), ('IRN',), 500, True), (31.3118, 48.8121, 'b'), (33.0, 55.6), (35.6892, 51.3890, 'r'), GEM + 'Ahvaz-Asmari_Oil_Field_(Iran)', WIKI + 'Ahvaz_Field'),
 (Map('iraq', around(33.2, 44, 10), ('IRQ',), 200, True), (30.5913, 47.3528, 'l'), (32.1, 43.2), (33.3152, 44.3661, 'l'), GEM + 'Rumaila_Oil_Field_(Iraq)', WIKI + 'Rumaila_oil_field'),
 (Map('china', around(36, 105, 38), ('CHN',), 1000, True), (46.8365, 124.7186, 'l'), (32.5, 101), (39.9042, 116.4074, 'l'), GEM + 'Daqing_Oil_and_Gas_Project_(Heilongjiang,_China)', 'https://link.springer.com/article/10.1186/s43238-023-00090-4'),
 (Map('united-arab-emirates', around(24.4, 53.8, 4.4), ('ARE',), 100, True), (24.8429, 53.6563, 't'), (23.6, 54.3), (24.4539, 54.3773, 'r'), GEM + 'Upper_Zakum_Oil_Field_(United_Arab_Emirates)', 'https://www.inpex.com/english/news/upload/20250519.pdf'),
 (Map('brazil', around(-22.6, -44, 9), ('BRA',), 200, True), (-24.657, -42.498, 'l'), (-20.6, -45), (-22.9068, -43.1729, 'l'), GEM + 'Buzios_Oil_and_Gas_Field_(Rio_de_Janeiro,_Brazil)', 'https://agencia.petrobras.com.br/en/w/negocio/campo-de-b%C3%BAzios-supera-pr%C3%B3prio-recorde-e-produz-1-milh%C3%A3o-e-100-mil-bpd'),
 (Map('kuwait', around(29.3, 47.6, 2.4), ('KWT',), 50, True), (29.0784, 47.9814, 'l'), (29.65, 47.45), (29.3759, 47.9774, 'l'), GEM + 'Greater_Burgan_Oil_and_Gas_Project_(Kuwait)', WIKI + 'Burgan_field'),
]


def pictures():
    from PIL import Image, ImageDraw
    def get(url):
        return urllib.request.urlopen(url, timeout=180).read()
    def nasa(box, pw, ph):
        w, s, e, n = box
        return Image.open(io.BytesIO(get(
            'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0'
            '&LAYERS=BlueMarble_ShadedRelief_Bathymetry&CRS=EPSG:4326&FORMAT=image/png'
            f'&BBOX={s},{w},{n},{e}&WIDTH={pw}&HEIGHT={ph}'))).convert('RGB')
    geo = json.loads(get('https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson'))
    shapes = {f['properties']['ADM0_A3']: f['geometry'] for f in geo['features']}
    def outline(im, box, codes, width):
        w, s, e, n = box
        d = ImageDraw.Draw(im)
        for c in codes:
            g = shapes[c]
            for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
                for ring in poly:
                    d.line([((x - w) / (e - w) * im.width, (n - y) / (n - s) * im.height) for x, y in ring], fill='#ffffff', width=width, joint='curve')
        return d
    (ROOT / 'assets/img/fields').mkdir(exist_ok=True)
    only = [a for a in sys.argv[1:] if not a.startswith('-')]
    for m in [MR, NS] + [t[0] for t in TOP]:
        if only and m.name not in only:
            continue
        big = (m.px[0] * 2, m.px[1] * 2)            # draw large, then shrink: smooth lines
        im = nasa(m.box, *m.px).resize(big, Image.LANCZOS)
        outline(im, m.box, m.codes, 5)
        if m.inset:                                 # small map: the whole country, with the large map's area boxed
            a = m.inset; iw = 870
            ih = round(iw * (a[3] - a[1]) / ((a[2] - a[0]) * math.cos(math.radians((a[1] + a[3]) / 2))))
            sm = nasa(a, iw, ih)
            d = outline(sm, a, m.codes, 6)
            px = lambda lon, lat: ((lon - a[0]) / (a[2] - a[0]) * iw, (a[3] - lat) / (a[3] - a[1]) * ih)
            x0, y0 = px(m.box[0], m.box[3]); x1, y1 = px(m.box[2], m.box[1])
            d.rectangle([max(x0, 6), y0, x1, y1], outline='#ff5600', width=9)
            d.rectangle([0, 0, iw - 1, ih - 1], outline='#ffffff', width=6)
            im.paste(sm, (big[0] - iw - 72, 72))
        im.resize(m.px, Image.LANCZOS).save(ROOT / m.file, quality=80, method=6)
        print(m.file, m.px)


# ---------------------------------------------------------------- words
T = {
 'en': dict(sheet='Sheet 06 · Close-up: Mauritania', h='Mauritania’s oil and gas fields', p='lie out at sea.',
  intro='The three fields on this map are all off the Atlantic coast. The satellite picture shows where they are. Open a position in Google Maps to look around it.',
  land='MAURITANIA', sea=['Atlantic', 'Ocean'], n='N', gta=['Greater Tortue', 'Ahmeyim'], sen='SENEGAL',
  alt='Satellite map of the coast of Mauritania. Three fields are marked in the Atlantic Ocean: Chinguetti and Banda, south-west of Nouakchott, and Greater Tortue Ahmeyim, further south on the sea border with Senegal. A small map shows the whole country.',
  kind=['Oil field', 'Gas field', 'Gas field, shared with Senegal'],
  say=['Mauritania’s first oil field. Found in 2001, it produced from February 2006 to December 2017 and is now closed.', 'Found in 2002, about 20 km east of Chinguetti. It was never developed.', 'Found in 2015. Its first cargo of liquefied natural gas (LNG) was loaded in April 2025.'],
  cap='Each marker is one published point, not the outline of a field. The small map shows the whole country; the orange box is the area of the large map.',
  st='Status of Chinguetti and Banda'),
 'fr': dict(sheet='Planche 06 · Gros plan : Mauritanie', h='Les champs de pétrole et de gaz de la Mauritanie', p='se trouvent en mer.',
  intro='Les trois champs de cette carte sont tous au large de la côte atlantique. L’image satellite montre où ils se trouvent. Ouvrez une position dans Google Maps pour explorer les environs.',
  land='MAURITANIE', sea=['Océan', 'Atlantique'], n='N', gta=['Grand Tortue', 'Ahmeyim'], sen='SÉNÉGAL',
  alt='Carte satellite de la côte mauritanienne. Trois champs sont marqués dans l’océan Atlantique : Chinguetti et Banda, au sud-ouest de Nouakchott, et Grand Tortue Ahmeyim, plus au sud, à la frontière maritime avec le Sénégal. Une petite carte montre tout le pays.',
  kind=['Champ de pétrole', 'Champ de gaz', 'Champ de gaz, partagé avec le Sénégal'],
  say=['Le premier champ de pétrole de Mauritanie. Découvert en 2001, il a produit de février 2006 à décembre 2017 ; il est aujourd’hui fermé.', 'Découvert en 2002, à environ 20 km à l’est de Chinguetti. Il n’a jamais été développé.', 'Découvert en 2015. Sa première cargaison de gaz naturel liquéfié (GNL) a été chargée en avril 2025.'],
  cap='Chaque repère est un point publié, pas le contour d’un champ. La petite carte montre tout le pays ; le cadre orange est la zone de la grande carte.',
  st='État de Chinguetti et de Banda'),
 'de': dict(sheet='Blatt 06 · Nahaufnahme: Mauretanien', h='Mauretaniens Öl- und Gasfelder', p='liegen im Meer.',
  intro='Die drei Felder auf dieser Karte liegen alle vor der Atlantikküste. Das Satellitenbild zeigt, wo. Öffnen Sie eine Position in Google Maps, um die Umgebung anzusehen.',
  land='MAURETANIEN', sea=['Atlantischer', 'Ozean'], n='N', gta=['Greater Tortue', 'Ahmeyim'], sen='SENEGAL',
  alt='Satellitenkarte der Küste Mauretaniens. Drei Felder sind im Atlantischen Ozean markiert: Chinguetti und Banda südwestlich von Nouakchott und Greater Tortue Ahmeyim weiter südlich an der Seegrenze zu Senegal. Eine kleine Karte zeigt das ganze Land.',
  kind=['Ölfeld', 'Gasfeld', 'Gasfeld, gemeinsam mit Senegal'],
  say=['Mauretaniens erstes Ölfeld. 2001 entdeckt, förderte es von Februar 2006 bis Dezember 2017 und ist heute stillgelegt.', '2002 entdeckt, rund 20 km östlich von Chinguetti. Es wurde nie erschlossen.', '2015 entdeckt. Die erste Ladung Flüssigerdgas (LNG) wurde im April 2025 verladen.'],
  cap='Jede Markierung ist ein veröffentlichter Punkt, nicht der Umriss eines Feldes. Die kleine Karte zeigt das ganze Land; der orange Rahmen ist der Ausschnitt der großen Karte.',
  st='Status von Chinguetti und Banda'),
 'es': dict(sheet='Lámina 06 · Primer plano: Mauritania', h='Los campos de petróleo y gas de Mauritania', p='están en el mar.',
  intro='Los tres campos de este mapa están frente a la costa atlántica. La imagen de satélite muestra dónde. Abre una posición en Google Maps para explorar los alrededores.',
  land='MAURITANIA', sea=['Océano', 'Atlántico'], n='N', gta=['Greater Tortue', 'Ahmeyim'], sen='SENEGAL',
  alt='Mapa satelital de la costa de Mauritania. Hay tres campos marcados en el océano Atlántico: Chinguetti y Banda, al suroeste de Nuakchot, y Greater Tortue Ahmeyim, más al sur, en la frontera marítima con Senegal. Un mapa pequeño muestra todo el país.',
  kind=['Campo de petróleo', 'Campo de gas', 'Campo de gas, compartido con Senegal'],
  say=['El primer campo de petróleo de Mauritania. Descubierto en 2001, produjo de febrero de 2006 a diciembre de 2017 y hoy está cerrado.', 'Descubierto en 2002, unos 20 km al este de Chinguetti. Nunca se desarrolló.', 'Descubierto en 2015. Su primer cargamento de gas natural licuado (GNL) se cargó en abril de 2025.'],
  cap='Cada marca es un punto publicado, no el contorno de un campo. El mapa pequeño muestra todo el país; el recuadro naranja es la zona del mapa grande.',
  st='Estado de Chinguetti y Banda'),
 'ar': dict(sheet='اللوحة 06 · عن قرب: موريتانيا', h='حقول النفط والغاز في موريتانيا', p='تقع في البحر.',
  intro='الحقول الثلاثة على هذه الخريطة تقع كلها قبالة الساحل الأطلسي. وتبيّن صورة القمر الصناعي أماكنها. افتح أي موقع في خرائط Google لاستكشاف محيطه.',
  land='موريتانيا', sea=['المحيط', 'الأطلسي'], n='ش', gta=['السلحفاة الكبرى', 'آحميم'], sen='السنغال',
  alt='خريطة بالقمر الصناعي لساحل موريتانيا. عليها ثلاثة حقول في المحيط الأطلسي: شنقيط وباندا جنوب غرب نواكشوط، والسلحفاة الكبرى آحميم أبعد جنوبا على الحدود البحرية مع السنغال. وتُظهر خريطة صغيرة البلد كله.',
  kind=['حقل نفط', 'حقل غاز', 'حقل غاز مشترك مع السنغال'],
  say=['أول حقل نفط في موريتانيا. اكتُشف عام 2001 وأنتج من فبراير 2006 إلى ديسمبر 2017، وهو مغلق اليوم.', 'اكتُشف عام 2002 على بعد نحو 20 كم شرق شنقيط. ولم يُطوَّر قط.', 'اكتُشف عام 2015. وحُمّلت أول شحنة من غازه الطبيعي المسال (LNG) في أبريل 2025.'],
  cap='كل علامة نقطة منشورة واحدة، وليست حدود الحقل. تُظهر الخريطة الصغيرة البلد كله، والإطار البرتقالي هو منطقة الخريطة الكبيرة.',
  st='حالة شنقيط وباندا'),
}
CITY = {'es': 'Nuakchot', 'ar': 'نواكشوط'}
COMMON = {
 'en': dict(ns='NSEW', go='Open in Google Maps', src='Positions', facts='Facts', pic='Pictures: NASA Blue Marble. Borders: Natural Earth.'),
 'fr': dict(ns='NSEO', go='Ouvrir dans Google Maps', src='Positions', facts='Faits', pic='Images : NASA Blue Marble. Frontières : Natural Earth.'),
 'de': dict(ns='NSOW', go='In Google Maps öffnen', src='Positionen', facts='Fakten', pic='Bilder: NASA Blue Marble. Grenzen: Natural Earth.'),
 'es': dict(ns='NSEO', go='Abrir en Google Maps', src='Posiciones', facts='Datos', pic='Imágenes: NASA Blue Marble. Fronteras: Natural Earth.'),
 'ar': dict(ns='NSEW', go='افتح في خرائط Google', src='المواقع', facts='الحقائق', pic='الصور: NASA Blue Marble. الحدود: Natural Earth.'),
}
SEA = {
 'en': dict(sheet='Sheet 06 · Close-up: the North Sea', h='Volve and the UK’s big fields', p='on one map.',
  intro='Volve is a small Norwegian field, and the one you can explore in our Digital Field Lab. Forties, Brent and Clair are three of the biggest fields in UK waters.',
  sea=['North', 'Sea'], lands=['SCOTLAND', 'NORWAY'], names=['Volve', 'Clair', 'Brent', 'Forties'],
  alt='Satellite map of the northern North Sea. Four oil fields are marked: Clair, west of Shetland; Brent, north-east of Shetland; Forties, east of Aberdeen; and Volve, on the Norwegian side.',
  kind=['Oil field, Norway', 'Oil field, UK', 'Oil and gas field, UK', 'Oil field, UK'],
  say=['Found in 1993. It produced from 2008 to 2016 and is now closed.', 'West of Shetland, in the Atlantic. Found in 1977, first oil in 2005. The largest amount of oil in one place in UK waters: 6 to 7 billion barrels in the rock.', 'Found in 1971, first oil in 1976. It has stopped producing. The Brent oil price is named after it.', 'Found in 1970, first oil in 1975. It held about 4.6 billion barrels in the rock.'],
  lab='Open the Digital Field Lab', cap='Each marker is one published point, not the outline of a field.'),
 'fr': dict(sheet='Planche 06 · Gros plan : la mer du Nord', h='Volve et les grands champs britanniques', p='sur une même carte.',
  intro='Volve est un petit champ norvégien, celui que vous pouvez explorer dans notre Digital Field Lab. Forties, Brent et Clair sont trois des plus grands champs des eaux britanniques.',
  sea=['Mer', 'du Nord'], lands=['ÉCOSSE', 'NORVÈGE'], names=['Volve', 'Clair', 'Brent', 'Forties'],
  alt='Carte satellite du nord de la mer du Nord. Quatre champs de pétrole sont marqués : Clair, à l’ouest des Shetland ; Brent, au nord-est des Shetland ; Forties, à l’est d’Aberdeen ; et Volve, du côté norvégien.',
  kind=['Champ de pétrole, Norvège', 'Champ de pétrole, Royaume-Uni', 'Champ de pétrole et de gaz, Royaume-Uni', 'Champ de pétrole, Royaume-Uni'],
  say=['Découvert en 1993. Il a produit de 2008 à 2016 ; il est aujourd’hui fermé.', 'À l’ouest des Shetland, dans l’Atlantique. Découvert en 1977, premier pétrole en 2005. La plus grande accumulation de pétrole des eaux britanniques : 6 à 7 milliards de barils dans la roche.', 'Découvert en 1971, premier pétrole en 1976. Il ne produit plus. Le prix du pétrole Brent porte son nom.', 'Découvert en 1970, premier pétrole en 1975. La roche contenait environ 4,6 milliards de barils.'],
  lab='Ouvrir le Digital Field Lab', cap='Chaque repère est un point publié, pas le contour d’un champ.'),
 'de': dict(sheet='Blatt 06 · Nahaufnahme: die Nordsee', h='Volve und die großen britischen Felder', p='auf einer Karte.',
  intro='Volve ist ein kleines norwegisches Feld, das Sie in unserem Digital Field Lab erkunden können. Forties, Brent und Clair gehören zu den größten Feldern in britischen Gewässern.',
  sea=['Nord-', 'see'], lands=['SCHOTTLAND', 'NORWEGEN'], names=['Volve', 'Clair', 'Brent', 'Forties'],
  alt='Satellitenkarte der nördlichen Nordsee. Vier Ölfelder sind markiert: Clair westlich von Shetland, Brent nordöstlich von Shetland, Forties östlich von Aberdeen und Volve auf der norwegischen Seite.',
  kind=['Ölfeld, Norwegen', 'Ölfeld, Großbritannien', 'Öl- und Gasfeld, Großbritannien', 'Ölfeld, Großbritannien'],
  say=['1993 entdeckt. Es förderte von 2008 bis 2016 und ist heute stillgelegt.', 'Westlich von Shetland, im Atlantik. 1977 entdeckt, erstes Öl 2005. Das größte Ölvorkommen in britischen Gewässern: 6 bis 7 Milliarden Barrel im Gestein.', '1971 entdeckt, erstes Öl 1976. Die Förderung ist beendet. Der Ölpreis Brent ist nach ihm benannt.', '1970 entdeckt, erstes Öl 1975. Im Gestein lagen rund 4,6 Milliarden Barrel.'],
  lab='Digital Field Lab öffnen', cap='Jede Markierung ist ein veröffentlichter Punkt, nicht der Umriss eines Feldes.'),
 'es': dict(sheet='Lámina 06 · Primer plano: el mar del Norte', h='Volve y los grandes campos británicos', p='en un solo mapa.',
  intro='Volve es un pequeño campo noruego, el que puedes explorar en nuestro Digital Field Lab. Forties, Brent y Clair son tres de los mayores campos en aguas británicas.',
  sea=['Mar del', 'Norte'], lands=['ESCOCIA', 'NORUEGA'], names=['Volve', 'Clair', 'Brent', 'Forties'],
  alt='Mapa satelital del norte del mar del Norte. Hay cuatro campos de petróleo marcados: Clair, al oeste de las Shetland; Brent, al noreste de las Shetland; Forties, al este de Aberdeen; y Volve, en el lado noruego.',
  kind=['Campo de petróleo, Noruega', 'Campo de petróleo, Reino Unido', 'Campo de petróleo y gas, Reino Unido', 'Campo de petróleo, Reino Unido'],
  say=['Descubierto en 1993. Produjo de 2008 a 2016 y hoy está cerrado.', 'Al oeste de las Shetland, en el Atlántico. Descubierto en 1977, primer petróleo en 2005. La mayor acumulación de petróleo en aguas británicas: de 6000 a 7000 millones de barriles en la roca.', 'Descubierto en 1971, primer petróleo en 1976. Ya no produce. El precio del petróleo Brent lleva su nombre.', 'Descubierto en 1970, primer petróleo en 1975. La roca contenía unos 4600 millones de barriles.'],
  lab='Abrir el Digital Field Lab', cap='Cada marca es un punto publicado, no el contorno de un campo.'),
 'ar': dict(sheet='اللوحة 06 · عن قرب: بحر الشمال', h='حقل فولفه وكبرى الحقول البريطانية', p='على خريطة واحدة.',
  intro='فولفه حقل نرويجي صغير، وهو الحقل الذي يمكنك استكشافه في مختبرنا Digital Field Lab. أما فورتيز وبرنت وكلير فهي من أكبر الحقول في المياه البريطانية.',
  sea=['بحر', 'الشمال'], lands=['اسكتلندا', 'النرويج'], names=['فولفه', 'كلير', 'برنت', 'فورتيز'],
  alt='خريطة بالقمر الصناعي لشمال بحر الشمال. عليها أربعة حقول نفط: كلير غرب جزر شتلاند، وبرنت شمال شرقها، وفورتيز شرق أبردين، وفولفه في الجانب النرويجي.',
  kind=['حقل نفط، النرويج', 'حقل نفط، المملكة المتحدة', 'حقل نفط وغاز، المملكة المتحدة', 'حقل نفط، المملكة المتحدة'],
  say=['اكتُشف عام 1993. أنتج من 2008 إلى 2016، وهو مغلق اليوم.', 'غرب جزر شتلاند في المحيط الأطلسي. اكتُشف عام 1977 وبدأ إنتاجه عام 2005. أكبر تجمّع نفطي في المياه البريطانية: من 6 إلى 7 مليارات برميل في الصخر.', 'اكتُشف عام 1971 وبدأ إنتاجه عام 1976. وقد توقف عن الإنتاج. وسُمّي باسمه سعر نفط برنت.', 'اكتُشف عام 1970 وبدأ إنتاجه عام 1975. كان في صخوره نحو 4.6 مليارات برميل.'],
  lab='افتح Digital Field Lab', cap='كل علامة نقطة منشورة واحدة، وليست حدود الحقل.'),
}
NSF = [(58.44102, 1.88586, 'r', 'https://factpages.sodir.no/en/wellbore/pageview/development/all/5599', 'https://factpages.sodir.no/en/field/pageview/all/3420717'),  # well 15/9-F-12, ED50 converted to WGS 84
       (60.6757, -2.5593, 'l', GEM + 'Clair_Phase_1_Oil_and_Gas_Field_(United_Kingdom)', ATLAS + 'clair'),
       (61.09611, 1.72167, 'r', WIKI + 'Brent_oilfield', ATLAS + 'brent'),                                                                                      # platform Brent C
       (57.7308, 0.9187, 'r', GEM + 'Forties_Oil_and_Gas_Field_(United_Kingdom)', ATLAS + 'forties')]
BIG = {
 'en': dict(sheet='Sheet 06 · The biggest field in each country', h='Ten top producers,', p='and the giant field behind each one.',
  intro='The countries are in the order of the 2024 oil production ranking. Each map marks the country’s biggest oil field.',
  cap='“Biggest” follows the source given for each field. It is not always the field that pumps the most today. Each marker is one published point; some of these fields are more than 100 km long.',
  alt='Satellite map: {f}, {c}.',
  rows=[('United States', 'Prudhoe Bay', 'Anchorage', 'On Alaska’s north coast. The largest oil field in North America, found in 1968.'),
   ('Saudi Arabia', 'Ghawar', 'Riyadh', 'The largest conventional oil field in the world, about 280 km long. Found in 1948.'),
   ('Russia', 'Samotlor', '', 'In Western Siberia. Russia’s largest oil field, found in 1965.'),
   ('Canada', 'Athabasca oil sands', 'Edmonton', 'Not a normal field but a huge deposit of sand soaked in very thick oil (bitumen). It covers about 93,000 km².'),
   ('Iran', 'Ahvaz', 'Tehran', 'In the south-west, near the border with Iraq. Iran’s largest oil field, found in 1953.'),
   ('Iraq', 'Rumaila', 'Baghdad', 'Near Basra. Said to be the largest field ever found in Iraq. Found in 1953.'),
   ('China', 'Daqing', 'Beijing', 'In the north-east. China’s largest oil field, found in 1959. It is a group of many fields.'),
   ('United Arab Emirates', 'Upper Zakum', 'Abu Dhabi', 'Under the sea, about 80 km from Abu Dhabi. The second-largest offshore field in the world, found in 1963.'),
   ('Brazil', 'Búzios', 'Rio de Janeiro', 'In deep water. Brazil’s largest field in production and reserves (Petrobras, 2026). Found in 2010.'),
   ('Kuwait', 'Greater Burgan', 'Kuwait City', 'The largest sandstone oil field in the world, found in 1938.')]),
 'fr': dict(sheet='Planche 06 · Le plus grand champ de chaque pays', h='Dix grands producteurs,', p='et le champ géant de chacun.',
  intro='Les pays suivent l’ordre du classement 2024 de la production de pétrole. Chaque carte marque le plus grand champ de pétrole du pays.',
  cap='« Le plus grand » suit la source donnée pour chaque champ. Ce n’est pas toujours celui qui produit le plus aujourd’hui. Chaque repère est un point publié ; certains de ces champs dépassent 100 km de long.',
  alt='Carte satellite : {f}, {c}.',
  rows=[('États-Unis', 'Prudhoe Bay', 'Anchorage', 'Sur la côte nord de l’Alaska. Le plus grand champ de pétrole d’Amérique du Nord, découvert en 1968.'),
   ('Arabie saoudite', 'Ghawar', 'Riyad', 'Le plus grand champ de pétrole conventionnel du monde, long d’environ 280 km. Découvert en 1948.'),
   ('Russie', 'Samotlor', '', 'En Sibérie occidentale. Le plus grand champ de pétrole de Russie, découvert en 1965.'),
   ('Canada', 'Sables bitumineux de l’Athabasca', 'Edmonton', 'Pas un champ ordinaire, mais un immense gisement de sable imprégné d’un pétrole très épais (bitume). Il couvre environ 93 000 km².'),
   ('Iran', 'Ahvaz', 'Téhéran', 'Au sud-ouest, près de la frontière irakienne. Le plus grand champ de pétrole d’Iran, découvert en 1953.'),
   ('Irak', 'Roumaïla', 'Bagdad', 'Près de Bassora. Considéré comme le plus grand champ jamais découvert en Irak. Découvert en 1953.'),
   ('Chine', 'Daqing', 'Pékin', 'Au nord-est. Le plus grand champ de pétrole de Chine, découvert en 1959. C’est un ensemble de nombreux champs.'),
   ('Émirats arabes unis', 'Upper Zakum', 'Abou Dabi', 'Sous la mer, à environ 80 km d’Abou Dabi. Le deuxième plus grand champ en mer du monde, découvert en 1963.'),
   ('Brésil', 'Búzios', 'Rio de Janeiro', 'En eau profonde. Le plus grand champ du Brésil en production et en réserves (Petrobras, 2026). Découvert en 2010.'),
   ('Koweït', 'Grand Burgan', 'Koweït', 'Le plus grand champ de pétrole en grès du monde, découvert en 1938.')]),
 'de': dict(sheet='Blatt 06 · Das größte Feld in jedem Land', h='Zehn große Förderländer,', p='und das Riesenfeld in jedem.',
  intro='Die Länder folgen der Rangliste der Ölförderung 2024. Jede Karte zeigt das größte Ölfeld des Landes.',
  cap='„Das größte“ richtet sich nach der Quelle, die für jedes Feld angegeben ist. Es ist nicht immer das Feld, das heute am meisten fördert. Jede Markierung ist ein veröffentlichter Punkt; einige dieser Felder sind über 100 km lang.',
  alt='Satellitenkarte: {f}, {c}.',
  rows=[('USA', 'Prudhoe Bay', 'Anchorage', 'An der Nordküste Alaskas. Das größte Ölfeld Nordamerikas, 1968 entdeckt.'),
   ('Saudi-Arabien', 'Ghawar', 'Riad', 'Das größte konventionelle Ölfeld der Welt, rund 280 km lang. 1948 entdeckt.'),
   ('Russland', 'Samotlor', '', 'In Westsibirien. Russlands größtes Ölfeld, 1965 entdeckt.'),
   ('Kanada', 'Athabasca-Ölsande', 'Edmonton', 'Kein gewöhnliches Feld, sondern ein riesiges Vorkommen von Sand, der mit sehr zähem Öl (Bitumen) getränkt ist. Es bedeckt rund 93.000 km².'),
   ('Iran', 'Ahvaz', 'Teheran', 'Im Südwesten, nahe der Grenze zum Irak. Irans größtes Ölfeld, 1953 entdeckt.'),
   ('Irak', 'Rumaila', 'Bagdad', 'Nahe Basra. Es gilt als das größte je im Irak gefundene Feld. 1953 entdeckt.'),
   ('China', 'Daqing', 'Peking', 'Im Nordosten. Chinas größtes Ölfeld, 1959 entdeckt. Es ist eine Gruppe aus vielen Feldern.'),
   ('Vereinigte Arabische Emirate', 'Upper Zakum', 'Abu Dhabi', 'Unter dem Meer, rund 80 km von Abu Dhabi. Das zweitgrößte Offshore-Feld der Welt, 1963 entdeckt.'),
   ('Brasilien', 'Búzios', 'Rio de Janeiro', 'In tiefem Wasser. Brasiliens größtes Feld nach Förderung und Reserven (Petrobras, 2026). 2010 entdeckt.'),
   ('Kuwait', 'Greater Burgan', 'Kuwait-Stadt', 'Das größte Sandstein-Ölfeld der Welt, 1938 entdeckt.')]),
 'es': dict(sheet='Lámina 06 · El campo más grande de cada país', h='Diez grandes productores,', p='y el campo gigante de cada uno.',
  intro='Los países siguen el orden de la clasificación de producción de petróleo de 2024. Cada mapa marca el campo de petróleo más grande del país.',
  cap='«El más grande» sigue la fuente indicada para cada campo. No siempre es el que más produce hoy. Cada marca es un punto publicado; algunos de estos campos miden más de 100 km de largo.',
  alt='Mapa satelital: {f}, {c}.',
  rows=[('Estados Unidos', 'Prudhoe Bay', 'Anchorage', 'En la costa norte de Alaska. El campo de petróleo más grande de Norteamérica, descubierto en 1968.'),
   ('Arabia Saudita', 'Ghawar', 'Riad', 'El campo de petróleo convencional más grande del mundo, de unos 280 km de largo. Descubierto en 1948.'),
   ('Rusia', 'Samotlor', '', 'En Siberia occidental. El campo de petróleo más grande de Rusia, descubierto en 1965.'),
   ('Canadá', 'Arenas petrolíferas de Athabasca', 'Edmonton', 'No es un campo normal, sino un enorme depósito de arena impregnada de petróleo muy espeso (bitumen). Cubre unos 93 000 km².'),
   ('Irán', 'Ahvaz', 'Teherán', 'En el suroeste, cerca de la frontera con Irak. El campo de petróleo más grande de Irán, descubierto en 1953.'),
   ('Irak', 'Rumaila', 'Bagdad', 'Cerca de Basora. Se considera el campo más grande jamás hallado en Irak. Descubierto en 1953.'),
   ('China', 'Daqing', 'Pekín', 'En el noreste. El campo de petróleo más grande de China, descubierto en 1959. Es un conjunto de muchos campos.'),
   ('Emiratos Árabes Unidos', 'Upper Zakum', 'Abu Dabi', 'Bajo el mar, a unos 80 km de Abu Dabi. El segundo campo marino más grande del mundo, descubierto en 1963.'),
   ('Brasil', 'Búzios', 'Río de Janeiro', 'En aguas profundas. El campo más grande de Brasil en producción y reservas (Petrobras, 2026). Descubierto en 2010.'),
   ('Kuwait', 'Gran Burgan', 'Ciudad de Kuwait', 'El campo de petróleo en arenisca más grande del mundo, descubierto en 1938.')]),
 'ar': dict(sheet='اللوحة 06 · أكبر حقل في كل دولة', h='عشر دول من كبار المنتجين،', p='والحقل العملاق في كل منها.',
  intro='الدول مرتبة حسب ترتيب إنتاج النفط لعام 2024. وتبيّن كل خريطة أكبر حقل نفط في الدولة.',
  cap='وصف «الأكبر» مأخوذ من المصدر المذكور لكل حقل. وليس دائما الحقل الأكثر إنتاجا اليوم. كل علامة نقطة منشورة واحدة، ويزيد طول بعض هذه الحقول على 100 كم.',
  alt='خريطة بالقمر الصناعي: {f}، {c}.',
  rows=[('الولايات المتحدة', 'برودو باي', 'أنكوريج', 'على الساحل الشمالي لألاسكا. أكبر حقل نفط في أمريكا الشمالية، اكتُشف عام 1968.'),
   ('السعودية', 'الغوار', 'الرياض', 'أكبر حقل نفط تقليدي في العالم، يبلغ طوله نحو 280 كم. اكتُشف عام 1948.'),
   ('روسيا', 'ساموتلور', '', 'في سيبيريا الغربية. أكبر حقل نفط في روسيا، اكتُشف عام 1965.'),
   ('كندا', 'رمال أثاباسكا النفطية', 'إدمونتون', 'ليس حقلا عاديا، بل مكمن هائل من الرمال المشبعة بنفط شديد اللزوجة (البيتومين). يغطي نحو 93,000 كم².'),
   ('إيران', 'الأهواز', 'طهران', 'في الجنوب الغربي قرب الحدود مع العراق. أكبر حقل نفط في إيران، اكتُشف عام 1953.'),
   ('العراق', 'الرميلة', 'بغداد', 'قرب البصرة. يُعد أكبر حقل اكتُشف في العراق على الإطلاق. اكتُشف عام 1953.'),
   ('الصين', 'داتشينغ', 'بكين', 'في الشمال الشرقي. أكبر حقل نفط في الصين، اكتُشف عام 1959. وهو مجموعة من حقول كثيرة.'),
   ('الإمارات العربية المتحدة', 'زاكوم العلوي', 'أبوظبي', 'تحت البحر، على بعد نحو 80 كم من أبوظبي. ثاني أكبر حقل بحري في العالم، اكتُشف عام 1963.'),
   ('البرازيل', 'بوزيوس', 'ريو دي جانيرو', 'في المياه العميقة. أكبر حقل في البرازيل إنتاجا واحتياطيا (بتروبراس، 2026). اكتُشف عام 2010.'),
   ('الكويت', 'برقان الكبير', 'مدينة الكويت', 'أكبر حقل نفط في الحجر الرملي في العالم، اكتُشف عام 1938.')]),
}
SMALL_NAME = {'fr': {'Sables bitumineux de l’Athabasca': 'Athabasca'}, 'en': {'Athabasca oil sands': 'Athabasca'},
 'de': {'Athabasca-Ölsande': 'Athabasca'}, 'es': {'Arenas petrolíferas de Athabasca': 'Athabasca'}, 'ar': {'رمال أثاباسكا النفطية': 'أثاباسكا'}}
SMALL_LAND = {'en': {'United Arab Emirates': 'UAE', 'United States': 'ALASKA (US)'}, 'fr': {'Émirats arabes unis': 'ÉAU', 'États-Unis': 'ALASKA (É.-U.)'},
 'de': {'Vereinigte Arabische Emirate': 'VAE', 'USA': 'ALASKA (USA)'}, 'es': {'Emiratos Árabes Unidos': 'EAU', 'Estados Unidos': 'ALASKA (EE. UU.)'},
 'ar': {'الإمارات العربية المتحدة': 'الإمارات', 'الولايات المتحدة': 'ألاسكا'}}

# ---------------------------------------------------------------- page parts
EXT = 'target="_blank" rel="noopener"'


def label(x, y, side, text, cls, gap=20):
    pos = {'r': (x + gap, y, '.35em', 'start'), 'l': (x - gap, y, '.35em', 'end'), 't': (x, y - gap, '0', 'middle'), 'b': (x, y + gap, '.8em', 'middle')}[side]
    lines = text if isinstance(text, list) else [text]
    dy = '-1.1em' if side == 't' and len(lines) == 2 else pos[2]
    more = ''.join(f'<tspan x="{pos[0]:g}" dy="1.1em">{l}</tspan>' for l in lines[1:])
    return f'<text class="{cls}" x="{pos[0]:g}" y="{pos[1]:g}" dy="{dy}" text-anchor="{pos[3]}">{lines[0]}{more}</text>'


def satmap(m, root, alt, lands, cities, fields, sea=None, north='N'):
    """lands: (lat, lon, text, class) · cities and fields: (lat, lon, side, text[, 'oil' or 'gas'])"""
    out = [f'<text class="{c}" x="{m.xy(la, lo)[0]}" y="{m.xy(la, lo)[1]}" text-anchor="middle">{t}</text>' for la, lo, t, c in lands]
    if sea:
        out.append(label(*m.xy(*sea[:2]), 't', sea[2], 'sea', 0))
    for la, lo, side, t in cities:
        x, y = m.xy(la, lo)
        out.append(f'<rect x="{x-8:g}" y="{y-8:g}" width="16" height="16" fill="#111" stroke="#fff" stroke-width="2"/>' + label(x, y, side, t, 'city'))
    pts = [m.xy(*f[:2]) for f in fields]
    out += [f'<circle cx="{x}" cy="{y}" r="{11 if m.small else 9}" fill="{"#ff5600" if f[4] == "oil" else "#ffd23f"}" stroke="#fff" stroke-width="3"/>' for (x, y), f in zip(pts, fields)]
    out += [label(x, y, f[2], f[3], 'fld', 28 if m.small else 20) for (x, y), f in zip(pts, fields)]
    km = round(m.km / (111.32 * m.cos) / (m.box[2] - m.box[0]) * m.W, 1)
    base = m.H - 28
    out.append(f'<g class="key"><path d="M30 {base}H{30+km:g}"/><path d="M40 78V40M30 48L40 32L50 48Z"/></g>'
      f'<text class="scl" x="30" y="{base-14}">{m.km} km</text><text class="scl" x="62" y="68">{north}</text>')
    return (f'<div class="sat{" sm" if m.small else ""}"><img src="{root}{m.file}" width="{m.px[0]}" height="{m.px[1]}" loading="lazy" decoding="async" alt="{alt}">'
      f'<svg viewBox="0 0 {m.W} {m.H}" aria-hidden="true" focusable="false">{"".join(out)}</svg></div>')


def position(lang, la, lo, name):
    c = COMMON[lang]
    f = lambda v, plus, minus: f'{abs(v):.4f}° {c["ns"][plus if v >= 0 else minus]}'
    return (f'<p class="pos" dir="ltr">{f(la, 0, 1)}, {f(lo, 2, 3)}</p>'
      f'<a class="btn s" href="https://www.google.com/maps?q={la:.5f},{lo:.5f}&amp;z=8&amp;t=k" {EXT} aria-label="{c["go"]}: {name}">{c["go"]}</a>')


def links(lang, head, pairs):
    sep = '، ' if lang == 'ar' else ', '
    return head + (' : ' if lang == 'fr' else ': ') + sep.join(f'<a href="{u}" {EXT}>{n}</a>' for n, u in pairs) + '.'


def shell(ident, band, t, body):
    return (f'<section class="band{" warm" if band else ""}" id="{ident}">\n <div class="wrap">\n  <p class="mono">{t["sheet"]}</p>\n'
      f'  <h2 class="head2">{t["h"]} <span class="pale">{t["p"]}</span></h2>\n'
      f'  <p class="serif" style="max-width:720px;margin-bottom:28px">{t["intro"]}</p>\n{body} </div>\n</section>\n')


def cards(items, cls):
    return f'  <ul class="fields {cls}">\n' + ''.join(f'   <li>{i}</li>\n' for i in items) + '  </ul>\n'


def dot(kind):
    return f'<i class="{kind}" aria-hidden="true"></i>'


def sections(lang):
    root = '' if lang == 'en' else '../'
    c = COMMON[lang]
    # Mauritania
    t = T[lang]
    chin, banda = ('شنقيط', 'باندا') if lang == 'ar' else ('Chinguetti', 'Banda')
    pos = [(17.71374, -16.76931), (17.77236, -16.56971), (16.08700, -17.62575)]
    names = [chin, banda, ' '.join(t['gta'])]; kinds = ['oil', 'gas', 'gas']
    pic = satmap(MR, root, t['alt'], [(18.75, -13.6, t['land'], 'land'), (15.93, -14.75, t['sen'], 'land sn')],
      [(18.0858, -15.9785, 'r', CITY.get(lang, 'Nouakchott'))],
      [(*p, s, n, k) for p, s, n, k in zip(pos, 'ltt', [chin, banda, t['gta']], kinds)], (19.55, -18.0, t['sea']), t['n'])
    a = shell('mauritania', lang == 'en', t, f'  <figure class="satmap">{pic}<figcaption class="note">{t["cap"]}</figcaption></figure>\n'
      + cards([f'<p class="mono">{dot(kinds[i])}{t["kind"][i]}</p><h3>{names[i]}</h3><p>{t["say"][i]}</p>{position(lang, *pos[i], names[i])}' for i in range(3)], 'three')
      + f'  <p class="note">{links(lang, c["src"], zip(names, (WB, MIGA, BP)))} <a href="{DECOM}" {EXT}>{t["st"]}</a>. {c["pic"]}</p>\n')
    # North Sea
    t = SEA[lang]
    pic = satmap(NS, root, t['alt'], [(56.75, -4.4, t['lands'][0], 'land'), (60.6, 8.3, t['lands'][1], 'land')],
      [(57.1497, -2.0943, 'r', 'أبردين' if lang == 'ar' else 'Aberdeen'), (58.97, 5.7331, 'b', 'ستافانغر' if lang == 'ar' else 'Stavanger')],
      [(f[0], f[1], f[2], n, 'oil') for f, n in zip(NSF, t['names'])], (56.5, 3.4, t['sea']), T[lang]['n'])
    lab = f'<a href="{root}field-lab/index.html">{t["lab"]}</a>'
    b = shell('north-sea', lang != 'en', t, f'  <figure class="satmap">{pic}<figcaption class="note">{t["cap"]}</figcaption></figure>\n'
      + cards([f'<p class="mono">{dot("oil")}{t["kind"][i]}</p><h3>{t["names"][i]}</h3><p>{t["say"][i]}</p>{"<p>" + lab + "</p>" if i == 0 else ""}{position(lang, *NSF[i][:2], t["names"][i])}' for i in range(4)], 'four')
      + f'  <p class="note">{links(lang, c["src"], [(n, f[3]) for n, f in zip(t["names"], NSF)])} {links(lang, c["facts"], [(n, f[4]) for n, f in zip(t["names"], NSF)])} {c["pic"]}</p>\n')
    # top ten
    t = BIG[lang]
    items = []
    for i, ((m, f, land, city, _, _), (country, name, town, say)) in enumerate(zip(TOP, t['rows'])):
        short = SMALL_NAME[lang].get(name, name)
        up = SMALL_LAND[lang].get(country, country.upper())
        pic = satmap(m, root, t['alt'].format(f=name, c=country), [(*land, up, 'land')], [(*city, town)] if town else [], [(*f, short, 'oil')], None, T[lang]['n'])
        items.append(f'{pic}<p class="mono">{i+1} · {country}</p><h3>{name}</h3><p>{say}</p>{position(lang, f[0], f[1], name)}')
    fn = [r[1] for r in t['rows']]
    d = shell('biggest-fields', lang == 'en', t, cards(items, 'two') + f'  <p class="note">{t["cap"]}</p>\n'
      f'  <p class="note">{links(lang, c["src"], [(n, x[4]) for n, x in zip(fn, TOP)])} {links(lang, c["facts"], [(n, x[5]) for n, x in zip(fn, TOP)])} {c["pic"]}</p>\n')
    return '<!-- field-maps:start (tools/field-maps.py) -->\n' + a + b + d + '<!-- field-maps:end -->\n'


if __name__ == '__main__':
    if '--images' in sys.argv:
        pictures()
    mark = '<section class="band" id="demand">'
    for lang in LANGS:
        f = ROOT / ('' if lang == 'en' else lang) / 'countries.html'
        s = re.sub(r'<!-- field-maps:start.*?<!-- field-maps:end -->\n', '', f.read_text(encoding='utf-8'), flags=re.S)
        assert s.count(mark) == 1, f
        f.write_text(s.replace(mark, sections(lang) + mark), encoding='utf-8')
