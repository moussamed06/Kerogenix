#!/usr/bin/env python3
"""Builds the oil field maps on the five Countries pages: Mauritania, the North Sea,
and the three biggest oil and gas fields of the top ten producers of each.

  python3 tools/field-maps.py           rewrite the sections in the pages
  python3 tools/field-maps.py --images [name ...]  also download the satellite images and rebuild the pictures, or only the named ones (needs Pillow)

Pictures: NASA Blue Marble and Natural Earth borders (both public domain).
Names are SVG text over the picture, so they translate and stay readable on a phone.
Every position is a published one; its source is the last item of the field's row. Tiof and BirAllah (Mauritania)
are left out on purpose: no reliable published position was found (27 Dec 2026).
"""
import importlib, io, json, math, pathlib, re, sys, urllib.request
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
# Pictures of the top-ten sections. Some serve both lists.
US = Map('united-states', around(50, -118, 52), ('USA',), 1000, True)
US48 = Map('united-states-gas', around(37.5, -93, 26), ('USA',), 500, True)
SA = Map('saudi-arabia', around(26.8, 48.6, 9), ('SAU',), 200, True)
RU = Map('russia', around(62, 72, 22), ('RUS',), 500, True)
CA = Map('canada', around(56, -116, 16), ('CAN',), 500, True)
IR = Map('iran', around(32.4, 53.5, 16), ('IRN',), 500, True)
IR_SW = Map('iran-oil', around(31.6, 50, 8), ('IRN',), 200, True)
IQ = Map('iraq', around(33.2, 44, 10), ('IRQ',), 200, True)
CN = Map('china', around(36, 105, 38), ('CHN',), 1000, True)
AE = Map('united-arab-emirates', around(24.4, 53.8, 4.4), ('ARE',), 100, True)
BR = Map('brazil', around(-22.6, -44, 9), ('BRA',), 200, True)
KW = Map('kuwait', around(29.3, 47.6, 2.4), ('KWT',), 50, True)
QA = Map('qatar', around(25.7, 51.5, 3.2), ('QAT',), 50, True)
AU = Map('australia', around(-18, 119, 14), ('AUS',), 500, True)
NO = Map('norway', around(63, 8, 10), ('NOR',), 200, True)
DZ = Map('algeria', around(31, 3, 14), ('DZA',), 500, True)
EIA_PLAYS = 'https://www.eia.gov/maps/map_data/TightOil_ShaleGas_Plays_Lower48_EIA.zip'     # marker = centre of the outline in this file
BC_PLAYS = 'https://catalogue.data.gov.bc.ca/dataset/?q=Oil+and+Gas+Unconventional+Play+Trends'  # the same, British Columbia
CER = 'https://www.cer-rec.gc.ca/en/data-analysis/energy-markets/market-snapshots/2017/market-snapshot-duvernay-shale-in-alberta-has-significant-potential-oil-natural-gas.html'
SODIR = 'https://factpages.sodir.no/en/field/pageview/all/'

# One entry per country, in the order of the 2024 production charts:
#   picture, country, land label position, city, sources of the ranking, note, fields (biggest first)
# Names: one text, or a tuple (en, fr, de, es, ar), or 'latin|arabic'.
# Field: name, (lat, lon, label side), size (number, unit, 'about'/'over'), year found, source of the position
OIL = [
 (US, ('United States', 'États-Unis', 'USA', 'Estados Unidos', 'الولايات المتحدة'), (43, -108), None, ['https://www.eia.gov/naturalgas/crudeoilreserves/top100/pdf/top100.pdf'],
  ('Ranked by reserves at the end of 2013, the last ranking the US government published. The first two are in Texas, the third is in Alaska.',
   'Classés selon les réserves fin 2013, dernier classement publié par le gouvernement américain. Les deux premiers sont au Texas, le troisième en Alaska.',
   'Geordnet nach den Reserven Ende 2013, der letzten Rangliste der US-Regierung. Die ersten beiden liegen in Texas, das dritte in Alaska.',
   'Ordenados por reservas a finales de 2013, la última clasificación publicada por el Gobierno de Estados Unidos. Los dos primeros están en Texas; el tercero, en Alaska.',
   'الترتيب حسب الاحتياطي في نهاية 2013، وهو آخر ترتيب نشرته الحكومة الأمريكية. الأول والثاني في تكساس، والثالث في ألاسكا.'),
  [('Eagleville (Eagle Ford)|إيغلفيل (إيغل فورد)', (28.5041, -98.481, 'l'), None, 2009, GEM + 'Eagleville_(Eagle_Ford-1)_-_Repsol_Oil_%26_Gas_Usa_Oil_and_Gas_Asset_(Texas,_United_States)'),
   ('Spraberry Trend|سبرايبيري', (31.7416, -101.8744, 't'), None, 1949, WIKI + 'Spraberry_Trend'),
   ('Prudhoe Bay|برودو باي', (70.3091, -148.6707, 'r'), None, 1968, GEM + 'Prudhoe_Bay_Oil_and_Gas_Field_(Alaska,_United_States)')]),
 (SA, ('Saudi Arabia', 'Arabie saoudite', 'Saudi-Arabien', 'Arabia Saudita', 'السعودية'), (23.2, 48.2), (24.7136, 46.6753, 'l', ('Riyadh', 'Riyad', 'Riad', 'Riad', 'الرياض')), ['https://www.aramco.com/-/media/images/investors/saudi-aramco-prospectus-en-051219.pdf'],
  ('Oil and other liquids left in reserve at the end of 2018 (Saudi Aramco). Ghawar is on land; the other two are under the sea.',
   'Pétrole et autres liquides encore en réserve fin 2018 (Saudi Aramco). Ghawar est à terre ; les deux autres sont en mer.',
   'Öl und andere Flüssigkeiten, die Ende 2018 noch in Reserve waren (Saudi Aramco). Ghawar liegt an Land, die anderen beiden im Meer.',
   'Petróleo y otros líquidos que quedaban en reserva a finales de 2018 (Saudi Aramco). Ghawar está en tierra; los otros dos, en el mar.',
   'النفط والسوائل الأخرى المتبقية في الاحتياطي في نهاية 2018 (أرامكو السعودية). الغوار على اليابسة، والحقلان الآخران تحت البحر.'),
  [('Ghawar|الغوار', (25.2130, 49.2558, 'b'), (48.3, 'bb'), 1948, GEM + 'Ghawar_Field'),
   ('Safaniyah|السفانية', (28.2800, 48.7500, 'l'), (33.7, 'bb'), 1951, WIKI + 'Safaniya_Oil_Field'),
   ('Zuluf|الظلوف', (28.611, 49.059, 'r'), (30.4, 'bb'), 1965, GEM + 'Zuluf_Oil_and_Gas_Field_(Saudi_Arabia)')]),
 (RU, ('Russia', 'Russie', 'Russland', 'Rusia', 'روسيا'), (57.6, 84), None, ['https://www.kommersant.ru/doc/1545448'],
  ('Oil that could be produced when each field was found (figures from 2010). Samotlor and Priobskoye are in Western Siberia, Romashkino is in Tatarstan.',
   'Pétrole récupérable au moment de la découverte (chiffres de 2010). Samotlor et Priobskoïe sont en Sibérie occidentale, Romachkino au Tatarstan.',
   'Öl, das bei der Entdeckung als förderbar galt (Zahlen von 2010). Samotlor und Priobskoje liegen in Westsibirien, Romaschkino in Tatarstan.',
   'Petróleo que se podía extraer cuando se descubrió cada campo (cifras de 2010). Samotlor y Priobskoye están en Siberia occidental; Romashkino, en Tartaristán.',
   'النفط القابل للاستخراج عند اكتشاف كل حقل (أرقام 2010). ساموتلور وبريوبسكوي في سيبيريا الغربية، وروماشكينو في تتارستان.'),
  [('Samotlor|ساموتلور', (61.1672, 76.6656, 'r'), (2.7, 'bt'), 1965, GEM + 'Samotlorskoye_Oil_and_Gas_Field_(Khanty-Mansi_Autonomous_Okrug,_Russia)'),
   (('Romashkino', 'Romachkino', 'Romaschkino', 'Romashkino', 'روماشكينو'), (54.5729, 52.3700, 'r'), (2.3, 'bt'), 1948, WIKI + 'Romashkino_Field'),
   (('Priobskoye', 'Priobskoïe', 'Priobskoje', 'Priobskoye', 'بريوبسكوي'), (61.2167, 70.7667, 'l'), (1.7, 'bt'), 1982, WIKI + 'Priobskoye_field')]),
 (CA, 'Canada|كندا', (61, -112), (53.5461, -113.4938, 'l', 'Edmonton|إدمونتون'), ['https://www.aer.ca/documents/sts/ST98/ST98-2014.pdf'],
  ('Not normal fields but three huge areas of sand soaked in very thick oil (bitumen). The figures count all the bitumen in the ground; only a small part can be produced.',
   'Pas des champs ordinaires, mais trois immenses zones de sable imprégné d’un pétrole très épais (bitume). Les chiffres comptent tout le bitume du sous-sol ; seule une petite partie est récupérable.',
   'Keine gewöhnlichen Felder, sondern drei riesige Gebiete mit Sand, der mit sehr zähem Öl (Bitumen) getränkt ist. Die Zahlen zählen alles Bitumen im Boden; nur ein kleiner Teil ist förderbar.',
   'No son campos normales, sino tres zonas enormes de arena impregnada de petróleo muy espeso (bitumen). Las cifras cuentan todo el bitumen del subsuelo; solo se puede extraer una pequeña parte.',
   'ليست حقولا عادية، بل ثلاث مناطق هائلة من الرمال المشبعة بنفط شديد اللزوجة (البيتومين). تشمل الأرقام كل البيتومين في باطن الأرض، ولا يمكن استخراج إلا جزء صغير منه.'),
  [('Athabasca|أثاباسكا', (57.02, -111.65, 'r'), (1525, 'bb', 'about'), None, WIKI + 'Athabasca_oil_sands'),
   ('Cold Lake|كولد ليك', (54.564, -110.563, 'r'), (183, 'bb', 'about'), None, GEM + 'Cold_Lake_Area_-_Scheme_9835Z_Oil_Sands_Oil_Project_(Alberta,_Canada)'),
   ('Peace River|بيس ريفر', (56.358, -116.768, 'l'), (136, 'bb', 'about'), None, GEM + 'Peace_River_Area_2_Area_-_Scheme_8143FF_Oil_Sands_Oil_Project_(Alberta,_Canada)')]),
 (IR_SW, ('Iran', 'Iran', 'Iran', 'Irán', 'إيران'), (33.9, 53), (32.6546, 51.6680, 'r', ('Isfahan', 'Ispahan', 'Isfahan', 'Isfahán', 'أصفهان')), [WIKI + 'Oil_reserves_in_Iran'],
  ('Oil that could be produced when each field was found. All three are in the south-west. Counting all the oil in the rock instead, Gachsaran would be second.',
   'Pétrole récupérable au moment de la découverte. Les trois champs sont au sud-ouest. Si l’on compte tout le pétrole dans la roche, Gachsaran serait deuxième.',
   'Öl, das bei der Entdeckung als förderbar galt. Alle drei liegen im Südwesten. Zählt man alles Öl im Gestein, wäre Gachsaran Zweiter.',
   'Petróleo que se podía extraer cuando se descubrió cada campo. Los tres están en el suroeste. Si se cuenta todo el petróleo de la roca, Gachsaran sería el segundo.',
   'النفط القابل للاستخراج عند اكتشاف كل حقل. الحقول الثلاثة في الجنوب الغربي. وإذا حُسب كل النفط الموجود في الصخر، يصبح حقل غجساران الثاني.'),
  [('Ahvaz|الأهواز', (31.3118, 48.8121, 'l'), (25.5, 'bb'), 1953, GEM + 'Ahvaz-Asmari_Oil_Field_(Iran)'),
   ('Marun|مارون', (31.1217, 49.3097, 'r'), (21.9, 'bb'), 1963, GEM + 'Marun_Oil_Field_(Iran)'),
   ('Aghajari|آغاجاري', (30.8312, 49.7596, 'b'), (17.4, 'bb'), 1936, GEM + 'Aghajari_Oil_Field_(Iran)')]),
 (IQ, ('Iraq', 'Irak', 'Irak', 'Irak', 'العراق'), (32.1, 42.6), (33.3152, 44.3661, 'l', ('Baghdad', 'Bagdad', 'Bagdad', 'Bagdad', 'بغداد')), ['https://iea.blob.core.windows.net/assets/fb1f67b9-3515-4b5a-bb40-06ca0b83ef70/Iraq_Energy_Outlook.pdf'],
  ('All the oil each field should give over its life (International Energy Agency, 2019). West Qurna and Rumaila lie side by side near Basra; Kirkuk is in the north.',
   'Tout le pétrole que chaque champ devrait donner au cours de sa vie (Agence internationale de l’énergie, 2019). Qurna Ouest et Roumaïla sont côte à côte près de Bassora ; Kirkouk est au nord.',
   'Alles Öl, das jedes Feld im Lauf seines Lebens liefern dürfte (Internationale Energieagentur, 2019). West-Qurna und Rumaila liegen nebeneinander nahe Basra, Kirkuk liegt im Norden.',
   'Todo el petróleo que cada campo debería dar a lo largo de su vida (Agencia Internacional de la Energía, 2019). Qurna Occidental y Rumaila están uno junto al otro, cerca de Basora; Kirkuk está en el norte.',
   'كل النفط المتوقع إنتاجه من كل حقل طوال عمره (وكالة الطاقة الدولية، 2019). غرب القرنة والرميلة متجاوران قرب البصرة، وكركوك في الشمال.'),
  [(('West Qurna', 'Qurna Ouest', 'West-Qurna', 'Qurna Occidental', 'غرب القرنة'), (30.8853, 47.2908, 'l'), (55, 'bb'), 1973, WIKI + 'West_Qurna_Field'),
   (('Rumaila', 'Roumaïla', 'Rumaila', 'Rumaila', 'الرميلة'), (30.5913, 47.3528, 'b'), (35, 'bb'), 1953, GEM + 'Rumaila_Oil_Field_(Iraq)'),
   (('Kirkuk', 'Kirkouk', 'Kirkuk', 'Kirkuk', 'كركوك'), (35.832, 44.191, 'r'), (25, 'bb'), 1927, GEM + 'Kirkuk_Oil_Field_(Iraq)')]),
 (CN, ('China', 'Chine', 'China', 'China', 'الصين'), (31, 101), (39.9042, 116.4074, 't', ('Beijing', 'Pékin', 'Peking', 'Pekín', 'بكين')), ['https://www.offshore-technology.com/data-insights/top-ten-crude-oil-producing-fields-in-asia'],
  ('Ranked by output in 2023. Each name stands for a group of many fields. The Changqing marker is at Jing’an, one of its fields.',
   'Classés selon la production de 2023. Chaque nom désigne un ensemble de nombreux champs. Le repère de Changqing est placé à Jing’an, l’un de ses champs.',
   'Geordnet nach der Förderung 2023. Jeder Name steht für eine Gruppe vieler Felder. Die Markierung für Changqing liegt bei Jing’an, einem seiner Felder.',
   'Ordenados por la producción de 2023. Cada nombre designa un conjunto de muchos campos. La marca de Changqing está en Jing’an, uno de sus campos.',
   'الترتيب حسب إنتاج 2023. كل اسم يشير إلى مجموعة من حقول كثيرة. وعلامة تشانغتشينغ موضوعة عند جينغآن، أحد حقولها.'),
  [('Daqing|داتشينغ', (46.8365, 124.7186, 'l'), (0.51, 'mbd'), 1959, GEM + 'Daqing_Oil_and_Gas_Project_(Heilongjiang,_China)'),
   ('Changqing|تشانغتشينغ', (37.1, 108.6695, 'l'), (0.50, 'mbd'), None, GEM + 'Jing%27an_Oil_Field_(Shaanxi,_China)'),
   ('Shengli|شنغلي', (37.4886, 118.5197, 'b'), (0.46, 'mbd'), 1961, GEM + 'Shengli_Oil_Project_(Shandong,_China)')]),
 (AE, ('United Arab Emirates', 'Émirats arabes unis', 'Vereinigte Arabische Emirate', 'Emiratos Árabes Unidos', 'الإمارات العربية المتحدة'), (22.95, 54.6), (24.4539, 54.3773, 'r', ('Abu Dhabi', 'Abou Dabi', 'Abu Dhabi', 'Abu Dabi', 'أبوظبي')),
  ['https://www.offshore-technology.com/projects/upper-zakum-offshore-uae', GEM + 'Lower_Zakum_Oil_Field_(United_Arab_Emirates)', 'https://ccreservoirs.com/daks-content-release-october-2025/'],
  ('Estimates from three different sources, so compare them with care. Upper and Lower Zakum lie one above the other under the sea, so their markers overlap.',
   'Estimations de trois sources différentes, à comparer avec prudence. Upper Zakum et Lower Zakum sont superposés sous la mer ; leurs repères se recouvrent.',
   'Schätzungen aus drei verschiedenen Quellen, daher nur mit Vorsicht vergleichbar. Upper und Lower Zakum liegen unter dem Meer übereinander; ihre Markierungen überdecken sich.',
   'Estimaciones de tres fuentes distintas: conviene compararlas con cautela. Upper Zakum y Lower Zakum están uno encima del otro bajo el mar, por eso sus marcas se superponen.',
   'تقديرات من ثلاثة مصادر مختلفة، فقارن بينها بحذر. يقع زاكوم العلوي فوق زاكوم السفلي تحت البحر، ولذلك تتداخل علامتاهما.'),
  [('Upper Zakum|زاكوم العلوي', (24.8429, 53.6563, 't'), (50, 'bb', 'about'), 1963, GEM + 'Upper_Zakum_Oil_Field_(United_Arab_Emirates)'),
   ('Lower Zakum|زاكوم السفلي', (24.853, 53.662, 'b'), (17.2, 'bb', 'about'), 1963, GEM + 'Lower_Zakum_Oil_Field_(United_Arab_Emirates)'),
   ('Bu Hasa|بو حصا', (23.517, 53.238, 'l'), (13, 'bb', 'about'), 1962, GEM + 'Bu_Hasa_Oil_and_Gas_Field_(United_Arab_Emirates)')]),
 (BR, ('Brazil', 'Brésil', 'Brasilien', 'Brasil', 'البرازيل'), (-20.6, -45), (-22.9068, -43.1729, 'l', ('Rio de Janeiro', 'Rio de Janeiro', 'Rio de Janeiro', 'Río de Janeiro', 'ريو دي جانيرو')), ['https://www.gov.br/anp/pt-br/centrais-de-conteudo/publicacoes/boletins-anp/arquivos-bmppgn/2026/outubro.pdf'],
  ('Ranked by output in October 2026 (ANP, Brazil’s oil regulator). All three are in deep water, under a thick layer of salt.',
   'Classés selon la production d’octobre 2026 (ANP, l’autorité brésilienne du pétrole). Les trois sont en eau profonde, sous une épaisse couche de sel.',
   'Geordnet nach der Förderung im Oktober 2026 (ANP, Brasiliens Ölbehörde). Alle drei liegen in tiefem Wasser unter einer dicken Salzschicht.',
   'Ordenados por la producción de octubre de 2026 (ANP, el regulador brasileño del petróleo). Los tres están en aguas profundas, bajo una gruesa capa de sal.',
   'الترتيب حسب إنتاج أكتوبر 2026 (الوكالة البرازيلية للنفط ANP). الحقول الثلاثة في المياه العميقة تحت طبقة سميكة من الملح.'),
  [('Búzios|بوزيوس', (-24.657, -42.498, 'l'), (1.11, 'mbd'), 2010, GEM + 'Buzios_Oil_and_Gas_Field_(Rio_de_Janeiro,_Brazil)'),
   ('Tupi|توبي', (-25.398, -42.839, 'l'), (0.88, 'mbd'), 2006, GEM + 'Tupi_Oil_and_Gas_Field_(Rio_de_Janeiro,_Brazil)'),
   ('Mero|ميرو', (-24.612, -42.22, 'r'), (0.54, 'mbd'), 2010, GEM + 'Mero_Oil_and_Gas_Field_(Rio_de_Janeiro,_Brazil)')]),
 (KW, ('Kuwait', 'Koweït', 'Kuwait', 'Kuwait', 'الكويت'), (29.5, 47.25), (29.3759, 47.9774, 'l', ('Kuwait City', 'Koweït', 'Kuwait-Stadt', 'Ciudad de Kuwait', 'مدينة الكويت')),
  ['https://www.eia.gov/international/content/analysis/countries_long/Kuwait/archive/pdf/kuwait_2010.pdf', GEM + 'Sabriya_Oil_Field_(Kuwait)'],
  ('Oil in reserve, from figures of 2010. Greater Burgan holds far more than all the others.',
   'Pétrole en réserve, chiffres de 2010. Le Grand Burgan en contient bien plus que tous les autres.',
   'Ölreserven nach Zahlen von 2010. Greater Burgan enthält weit mehr als alle anderen.',
   'Petróleo en reserva, con cifras de 2010. Gran Burgan contiene mucho más que todos los demás.',
   'النفط في الاحتياطي وفق أرقام 2010. يحتوي برقان الكبير على أكثر بكثير من بقية الحقول.'),
  [(('Greater Burgan', 'Grand Burgan', 'Greater Burgan', 'Gran Burgan', 'برقان الكبير'), (29.0784, 47.9814, 'l'), (70, 'bb'), 1938, GEM + 'Greater_Burgan_Oil_and_Gas_Project_(Kuwait)'),
   ('Raudhatain|الروضتين', (29.868, 47.7164, 'l'), (9.6, 'bb'), 1955, GEM + 'Raudhatain_Oil_Field_(Kuwait)'),
   ('Sabriya|الصابرية', (29.8201, 47.8475, 'r'), (4.3, 'bb'), 1955, GEM + 'Sabriya_Oil_Field_(Kuwait)')]),
]
C = {row[0].name.replace('iran-oil', 'iran'): row[1] for row in OIL}       # country names, used again for gas
GAS = [
 (US48, C['united-states'], (43, -108), None, ['https://www.eia.gov/naturalgas/crudeoilreserves/pdf/ARR_2024_TABLES_ALL.pdf'],
  ('Shale gas areas, not single fields: each one crosses state borders. Proved reserves at the end of 2024. Each marker is the middle of the area.',
   'Des zones de gaz de schiste, pas des champs isolés : chacune traverse plusieurs États. Réserves prouvées fin 2024. Chaque repère est le milieu de la zone.',
   'Schiefergasgebiete, keine einzelnen Felder: Jedes reicht über Staatsgrenzen innerhalb der USA. Sichere Reserven Ende 2024. Jede Markierung ist die Mitte des Gebiets.',
   'Zonas de gas de esquisto, no campos aislados: cada una abarca varios estados. Reservas probadas a finales de 2024. Cada marca es el centro de la zona.',
   'مناطق غاز صخري وليست حقولا منفردة، وتمتد كل منها عبر أكثر من ولاية. الاحتياطي المؤكد في نهاية 2024. كل علامة هي وسط المنطقة.'),
  [('Marcellus|مارسيلوس', (40.1746, -79.4071, 'l'), (4000, 'bcm', 'about'), None, EIA_PLAYS),
   ('Wolfcamp / Bone Spring|وولفكامب / بون سبرينغ', (31.7508, -103.6682, 'b'), (2690, 'bcm', 'about'), None, EIA_PLAYS),
   ('Haynesville|هاينزفيل', (32.0259, -94.0706, 'r'), (960, 'bcm', 'about'), None, EIA_PLAYS)]),
 (RU, C['russia'], (57.6, 84), None, ['https://repository.geologyscience.ru/server/api/core/bitstreams/6cf6cdb5-eed4-4a50-8118-046f8bfb3c7f/content'],
  ('Gas proved in the ground since each field was found, including the gas already produced (start of 2017). All three are in the far north of Western Siberia.',
   'Gaz prouvé dans le sous-sol depuis la découverte, y compris le gaz déjà produit (début 2017). Les trois champs sont dans l’extrême nord de la Sibérie occidentale.',
   'Seit der Entdeckung nachgewiesenes Gas im Boden, einschließlich des schon geförderten (Anfang 2017). Alle drei liegen im hohen Norden Westsibiriens.',
   'Gas probado en el subsuelo desde el descubrimiento, incluido el ya extraído (principios de 2017). Los tres están en el extremo norte de Siberia occidental.',
   'الغاز المؤكد في باطن الأرض منذ اكتشاف كل حقل، بما فيه ما أُنتج بالفعل (بداية 2017). الحقول الثلاثة في أقصى شمال سيبيريا الغربية.'),
  [(('Urengoy', 'Ourengoï', 'Urengoi', 'Urengói', 'أورينغوي'), (66.1, 76.9, 'r'), (12270, 'bcm'), 1966, WIKI + 'Urengoy_gas_field'),
   (('Yamburg', 'Iambourg', 'Jamburg', 'Yamburgo', 'يامبورغ'), (67.9, 74.85, 'r'), (6950, 'bcm'), 1969, WIKI + 'Yamburg_gas_field'),
   (('Bovanenkovo', 'Bovanenkovo', 'Bowanenkowo', 'Bovanenkovo', 'بوفانينكوفو'), (70.2, 68.4, 'l'), (4400, 'bcm'), 1971, WIKI + 'Bovanenkovo_gas_field')]),
 (IR, C['iran'], (33.0, 55.6), (35.6892, 51.3890, 'r', ('Tehran', 'Téhéran', 'Teheran', 'Teherán', 'طهران')), [WIKI + 'Natural_gas_in_Iran'],
  ('All the gas in the rock. South Pars is Iran’s part of the largest gas field in the world; Qatar calls its own part the North Field.',
   'Tout le gaz contenu dans la roche. South Pars est la partie iranienne du plus grand champ de gaz du monde ; le Qatar appelle la sienne North Field.',
   'Alles Gas im Gestein. South Pars ist Irans Teil des größten Gasfelds der Welt; Katar nennt seinen Teil North Field.',
   'Todo el gas contenido en la roca. South Pars es la parte iraní del mayor campo de gas del mundo; Catar llama a la suya North Field.',
   'كل الغاز الموجود في الصخر. بارس الجنوبي هو الجزء الإيراني من أكبر حقل غاز في العالم، وتسمي قطر جزأها حقل الشمال.'),
  [('South Pars|بارس الجنوبي', (26.8614, 52.1813, 'b'), (14200, 'bcm', 'about'), 1990, GEM + 'South_Pars_Oil_and_Gas_Project_(Iran)'),
   ('Kish|كيش', (26.5293, 53.9434, 'r'), (1870, 'bcm', 'about'), 2006, GEM + 'Kish_Oil_and_Gas_Field_(Iran)'),
   ('North Pars|بارس الشمالي', (27.84, 51.24, 'l'), (1700, 'bcm', 'about'), 1967, GEM + 'North_Pars_Gas_Field_(Iran)')]),
 (CN, C['china'], (43, 95), (39.9042, 116.4074, 'r', ('Beijing', 'Pékin', 'Peking', 'Pekín', 'بكين')), ['https://www.sciencedirect.com/science/article/pii/S2352854020300929'],
  ('Proved reserves at the end of 2018, all from one study. Sulige and Jingbian lie in the same basin in the north; Anyue is in Sichuan.',
   'Réserves prouvées fin 2018, toutes tirées d’une même étude. Sulige et Jingbian sont dans le même bassin, au nord ; Anyue est au Sichuan.',
   'Sichere Reserven Ende 2018, alle aus derselben Studie. Sulige und Jingbian liegen im selben Becken im Norden, Anyue liegt in Sichuan.',
   'Reservas probadas a finales de 2018, todas de un mismo estudio. Sulige y Jingbian están en la misma cuenca, en el norte; Anyue está en Sichuan.',
   'الاحتياطي المؤكد في نهاية 2018، وكل الأرقام من دراسة واحدة. سوليغه وجينغبيان في الحوض نفسه في الشمال، وآنيويه في سيتشوان.'),
  [('Sulige|سوليغه', (38.564, 108.306, 'l'), (1645, 'bcm'), 2000, GEM + 'Sulige_Gas_Project_(Inner_Mongolia,_China)'),
   ('Anyue|آنيويه', (30.2745, 105.6639, 'l'), (1040, 'bcm', 'about'), 2011, GEM + 'Anyue_Gas_Field_(Sichuan,_China)'),
   ('Jingbian|جينغبيان', (37.2278, 108.7311, 'r'), (691, 'bcm'), 1989, GEM + 'Jingbian_Gas_Field_(Shaanxi,_China)')]),
 (CA, C['canada'], (61, -112), (53.5461, -113.4938, 'r', 'Edmonton|إدمونتون'), [CER],
  ('Gas-bearing areas, not single fields. The figures are the gas that could be produced and sold. Montney also reaches into Alberta; its marker is the middle of the part in British Columbia.',
   'Des zones gazières, pas des champs isolés. Les chiffres donnent le gaz qui pourrait être produit et vendu. Montney s’étend aussi en Alberta ; son repère est le milieu de la partie en Colombie-Britannique.',
   'Gasführende Gebiete, keine einzelnen Felder. Die Zahlen nennen das Gas, das gefördert und verkauft werden könnte. Montney reicht bis nach Alberta; die Markierung ist die Mitte des Teils in British Columbia.',
   'Zonas con gas, no campos aislados. Las cifras son el gas que se podría extraer y vender. Montney llega también a Alberta; su marca es el centro de la parte situada en Columbia Británica.',
   'مناطق حاملة للغاز وليست حقولا منفردة. الأرقام هي الغاز الذي يمكن إنتاجه وبيعه. تمتد مونتني إلى ألبرتا أيضا، وعلامتها وسط الجزء الواقع في كولومبيا البريطانية.'),
  [('Montney|مونتني', (56.380, -121.538, 'r'), (12700, 'bcm', 'about'), None, BC_PLAYS),
   ('Liard|ليارد', (59.398, -124.441, 'l'), (6200, 'bcm', 'about'), None, BC_PLAYS),
   ('Horn River|هورن ريفر', (59.220, -122.430, 'r'), (2200, 'bcm', 'about'), None, BC_PLAYS)]),
 (QA, ('Qatar', 'Qatar', 'Katar', 'Catar', 'قطر'), (24.75, 51.22), (25.2854, 51.5310, 'r', ('Doha', 'Doha', 'Doha', 'Doha', 'الدوحة')), ['https://www.qatarenergy.qa/en/MediaCenter/Publications/%E2%80%8BQatarEnergy%20Annual%20Review%202024.pdf'],
  ('The North Field is Qatar’s part of the largest gas field in the world. The other two are oil fields that also give gas. They are far smaller, so they are ranked by their gas output in 2024.',
   'North Field est la partie qatarie du plus grand champ de gaz du monde. Les deux autres sont des champs de pétrole qui donnent aussi du gaz. Bien plus petits, ils sont classés selon leur production de gaz en 2024.',
   'Das North Field ist Katars Teil des größten Gasfelds der Welt. Die anderen beiden sind Ölfelder, die auch Gas liefern. Sie sind weit kleiner und daher nach ihrer Gasförderung 2024 geordnet.',
   'North Field es la parte catarí del mayor campo de gas del mundo. Los otros dos son campos de petróleo que también dan gas. Son mucho más pequeños, por eso se ordenan por su producción de gas en 2024.',
   'حقل الشمال هو الجزء القطري من أكبر حقل غاز في العالم. أما الآخران فحقلا نفط ينتجان الغاز أيضا، وهما أصغر بكثير، لذلك رُتبا حسب إنتاجهما من الغاز في 2024.'),
  [('North Field|حقل الشمال', (26.6191, 52.0680, 't'), (56000, 'bcm', 'over'), 1971, WIKI + 'South_Pars/North_Dome_Gas-Condensate_field'),
   ('Dukhan|دخان', (25.1866, 50.8151, 'l'), (2.4, 'bcmy', 'about'), 1939, GEM + 'Dukhan_Oil_and_Gas_Field_(Qatar)'),
   ('Al Shaheen|الشاهين', (26.5142, 51.9219, 'l'), (2.1, 'bcmy', 'about'), None, GEM + 'Al_Shaheen_Oil_and_Gas_Field_(Qatar)')]),
 (AU, ('Australia', 'Australie', 'Australien', 'Australia', 'أستراليا'), (-21.5, 123), (-17.9614, 122.2359, 'r', 'Broome|بروم'), ['https://www.ga.gov.au/bigobj/GA21116.pdf', 'https://www.ga.gov.au/bigobj/GA17052.pdf'],
  ('Gas in each field as published by Geoscience Australia, the national geology agency. All three are under the sea off Western Australia.',
   'Gaz de chaque champ selon Geoscience Australia, l’agence géologique nationale. Les trois sont en mer, au large de l’Australie-Occidentale.',
   'Gas in jedem Feld nach Geoscience Australia, der nationalen Geologiebehörde. Alle drei liegen im Meer vor Westaustralien.',
   'Gas de cada campo según Geoscience Australia, la agencia geológica nacional. Los tres están en el mar, frente a Australia Occidental.',
   'الغاز في كل حقل كما نشرته الهيئة الجيولوجية الأسترالية Geoscience Australia. الحقول الثلاثة تحت البحر قبالة ولاية أستراليا الغربية.'),
  [('Io-Jansz|آيو-جانز', (-19.8476, 114.4833, 't'), (570, 'bcm', 'about'), 2000, GEM + 'Jansz-Io_Oil_and_Gas_Field_(Western_Australia,_Australia)'),
   ('Gorgon|غورغون', (-20.3832, 114.8629, 'b'), (490, 'bcm', 'about'), 1980, GEM + 'Gorgon_Oil_and_Gas_Field_(Western_Australia,_Australia)'),
   ('Ichthys|إكثيس', (-13.9123, 123.2592, 'l'), (360, 'bcm', 'about'), None, GEM + 'Ichthys_Oil_and_Gas_Field_(Western_Australia,_Australia)')]),
 (NO, ('Norway', 'Norvège', 'Norwegen', 'Noruega', 'النرويج'), (61.7, 9.6), (63.4305, 10.3951, 'r', ('Trondheim', 'Trondheim', 'Trondheim', 'Trondheim', 'تروندهايم')), [SODIR + '46437', SODIR + '2762452', SODIR + '43765'],
  ('All the gas each field can give, including the gas already produced (Norwegian Offshore Directorate, end of 2025). All three are under the sea.',
   'Tout le gaz que chaque champ peut donner, y compris le gaz déjà produit (Direction norvégienne du plateau continental, fin 2025). Les trois sont en mer.',
   'Alles Gas, das jedes Feld liefern kann, einschließlich des schon geförderten (Norwegische Offshore-Behörde, Ende 2025). Alle drei liegen im Meer.',
   'Todo el gas que puede dar cada campo, incluido el ya extraído (Dirección noruega de la plataforma continental, finales de 2025). Los tres están en el mar.',
   'كل الغاز الذي يمكن أن يعطيه كل حقل، بما فيه ما أُنتج بالفعل (المديرية النرويجية للجرف القاري، نهاية 2025). الحقول الثلاثة تحت البحر.'),
  [('Troll|ترول', (60.6456, 3.7264, 'l'), (1474, 'bcm'), 1979, WIKI + 'Troll_gas_field'),
   ('Ormen Lange|أورمن لانغه', (63.4968, 5.3865, 'l'), (331, 'bcm'), 1997, WIKI + 'Ormen_Lange_(gas_field)'),
   ('Åsgard|أوسغارد', (65.1685, 6.7270, 'l'), (244, 'bcm'), 1981, 'https://factpages.sodir.no/en/wellbore/pageview/exploration/all/1004')]),   # well 6506/12-1, ED50 converted to WGS 84
 (SA, C['saudi-arabia'], (23.2, 48.2), (24.7136, 46.6753, 'l', ('Riyadh', 'Riyad', 'Riad', 'Riad', 'الرياض')),
  ['https://pubs.usgs.gov/myb/vol3/2023/myb3-2023-saudi-arabia.pdf', 'https://www.aramco.com/en/news-media/news/2026/aramcos-gas-strategy-builds-momentum-with-major-progress-towards-growth-target'],
  ('No list by reserves was found, so two measures are mixed here: what Ghawar and Hasbah can produce in a year, and all the gas in the rock for Jafurah, a shale field that only started in December 2025.',
   'Faute de liste par réserves, deux mesures sont mêlées ici : ce que Ghawar et Hasbah peuvent produire en un an, et tout le gaz contenu dans la roche pour Jafurah, un champ de schiste entré en production en décembre 2025.',
   'Eine Liste nach Reserven war nicht zu finden, daher stehen hier zwei Maße: was Ghawar und Hasbah im Jahr fördern können, und alles Gas im Gestein für Jafurah, ein Schieferfeld, das erst im Dezember 2025 startete.',
   'No se encontró una lista por reservas, así que aquí hay dos medidas: lo que Ghawar y Hasbah pueden producir en un año, y todo el gas de la roca en Jafurah, un campo de esquisto que empezó en diciembre de 2025.',
   'لم نجد قائمة حسب الاحتياطي، لذلك نستخدم هنا مقياسين: ما يمكن أن ينتجه الغوار والحصباة في السنة، وكل الغاز الموجود في الصخر في الجافورة، وهو حقل غاز صخري بدأ إنتاجه في ديسمبر 2025.'),
  [('Ghawar|الغوار', (25.2130, 49.2558, 'b'), (75, 'bcmy'), 1948, GEM + 'Ghawar_Field'),
   ('Jafurah|الجافورة', (25.495, 49.8773, 'r'), (6500, 'bcm', 'about'), None, GEM + 'Jafurah_Oil_and_Gas_Field_(Saudi_Arabia)'),
   ('Hasbah|الحصباة', (28.1477, 49.9194, 'l'), (34, 'bcmy'), 2008, GEM + 'Hasbah_Oil_and_Gas_Field_(Saudi_Arabia)')]),
 (DZ, ('Algeria', 'Algérie', 'Algerien', 'Argelia', 'الجزائر'), (30.6, -0.6), (36.7538, 3.0588, 'b', ('Algiers', 'Alger', 'Algier', 'Argel', 'الجزائر')), [GEM + "Hassi_R'Mel_Oil_and_Gas_Field_(Algeria)", 'https://www.edgepedia.org/tin-fouye-tabankort-oil-and-gas-field'],
  ('Gas that could be produced from Hassi R’Mel, and reserves of the other two as published in 2004. In Salah is a group of several fields.',
   'Gaz récupérable pour Hassi R’Mel, et réserves des deux autres telles que publiées en 2004. In Salah est un ensemble de plusieurs champs.',
   'Förderbares Gas für Hassi R’Mel und Reserven der anderen beiden, wie 2004 veröffentlicht. In Salah ist eine Gruppe mehrerer Felder.',
   'Gas extraíble en Hassi R’Mel y reservas de los otros dos publicadas en 2004. In Salah es un conjunto de varios campos.',
   'الغاز القابل للاستخراج من حاسي الرمل، واحتياطي الحقلين الآخرين كما نُشر في 2004. وعين صالح مجموعة من عدة حقول.'),
  [('Hassi R’Mel|حاسي الرمل', (32.9472, 3.1706, 'r'), (2400, 'bcm', 'about'), 1956, WIKI + "Hassi_R'Mel_gas_field"),
   ('Rhourde Nouss|غورد النص', (29.645, 6.445, 'r'), (370, 'bcm'), 1962, GEM + 'Rhourde_Nouss_Gas_Field_(Algeria)'),
   ('In Salah|عين صالح', (27.8979, 2.4138, 'b'), (280, 'bcm'), None, GEM + 'In_Salah_Gas_Project_(Algeria)')]),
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
    for m in dict.fromkeys([MR, NS] + [t[0] for t in OIL + GAS]):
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
CAP = {
 'en': '“Biggest” depends on what is measured: the note under each map says what the figures count, and other sources give other orders. Each marker is one published point, or the middle of a large area; some fields are more than 100 km long.',
 'fr': '« Le plus grand » dépend de ce que l’on mesure : la note sous chaque carte dit ce que comptent les chiffres, et d’autres sources donnent un autre ordre. Chaque repère est un point publié, ou le milieu d’une grande zone ; certains champs dépassent 100 km de long.',
 'de': 'Was „das größte“ ist, hängt vom Maß ab: Der Text unter jeder Karte sagt, was die Zahlen zählen; andere Quellen nennen eine andere Reihenfolge. Jede Markierung ist ein veröffentlichter Punkt oder die Mitte eines großen Gebiets; einige Felder sind über 100 km lang.',
 'es': '«El más grande» depende de lo que se mide: la nota bajo cada mapa dice qué cuentan las cifras, y otras fuentes dan otro orden. Cada marca es un punto publicado, o el centro de una zona grande; algunos campos miden más de 100 km de largo.',
 'ar': 'وصف «الأكبر» يتوقف على ما نقيسه: يوضح النص أسفل كل خريطة ما تعنيه الأرقام، وقد تعطي مصادر أخرى ترتيبا مختلفا. كل علامة نقطة منشورة واحدة أو وسط منطقة كبيرة، ويزيد طول بعض الحقول على 100 كم.',
}
BIG = {
 'en': dict(oil=dict(sheet='Sheet 06 · The biggest oil fields', h='Ten top oil producers,', p='and the three biggest oil fields in each.', intro='The countries are in the order of the 2024 oil production ranking. Each map marks three oil fields, the biggest first in the list.'),
  gas=dict(sheet='Sheet 06 · The biggest gas fields', h='Ten top gas producers,', p='and the three biggest gas fields in each.', intro='The countries are in the order of the 2024 gas production ranking. Each map marks three gas fields, the biggest first in the list.'),
  alt='Satellite map of {c} with three fields marked: {f}.', rank='Rankings and sizes', found='found in {}'),
 'fr': dict(oil=dict(sheet='Planche 06 · Les plus grands champs de pétrole', h='Dix grands producteurs de pétrole,', p='et les trois plus grands champs de chacun.', intro='Les pays suivent l’ordre du classement 2024 de la production de pétrole. Chaque carte marque trois champs de pétrole ; le plus grand est en tête de liste.'),
  gas=dict(sheet='Planche 06 · Les plus grands champs de gaz', h='Dix grands producteurs de gaz,', p='et les trois plus grands champs de chacun.', intro='Les pays suivent l’ordre du classement 2024 de la production de gaz. Chaque carte marque trois champs de gaz ; le plus grand est en tête de liste.'),
  alt='Carte satellite, {c}, avec trois champs marqués : {f}.', rank='Classements et tailles', found='découvert en {}'),
 'de': dict(oil=dict(sheet='Blatt 06 · Die größten Ölfelder', h='Zehn große Ölförderländer,', p='und die drei größten Ölfelder in jedem.', intro='Die Länder folgen der Rangliste der Ölförderung 2024. Jede Karte zeigt drei Ölfelder; das größte steht in der Liste oben.'),
  gas=dict(sheet='Blatt 06 · Die größten Gasfelder', h='Zehn große Gasförderländer,', p='und die drei größten Gasfelder in jedem.', intro='Die Länder folgen der Rangliste der Gasförderung 2024. Jede Karte zeigt drei Gasfelder; das größte steht in der Liste oben.'),
  alt='Satellitenkarte, {c}, mit drei markierten Feldern: {f}.', rank='Ranglisten und Größen', found='{} entdeckt'),
 'es': dict(oil=dict(sheet='Lámina 06 · Los mayores campos de petróleo', h='Diez grandes productores de petróleo,', p='y los tres mayores campos de cada uno.', intro='Los países siguen el orden de la clasificación de producción de petróleo de 2024. Cada mapa marca tres campos de petróleo; el mayor encabeza la lista.'),
  gas=dict(sheet='Lámina 06 · Los mayores campos de gas', h='Diez grandes productores de gas,', p='y los tres mayores campos de cada uno.', intro='Los países siguen el orden de la clasificación de producción de gas de 2024. Cada mapa marca tres campos de gas; el mayor encabeza la lista.'),
  alt='Mapa satelital, {c}, con tres campos marcados: {f}.', rank='Clasificaciones y tamaños', found='descubierto en {}'),
 'ar': dict(oil=dict(sheet='اللوحة 06 · أكبر حقول النفط', h='عشر دول من كبار منتجي النفط،', p='وأكبر ثلاثة حقول نفط في كل منها.', intro='الدول مرتبة حسب ترتيب إنتاج النفط لعام 2024. وتبيّن كل خريطة ثلاثة حقول نفط، والأكبر في أول القائمة.'),
  gas=dict(sheet='اللوحة 06 · أكبر حقول الغاز', h='عشر دول من كبار منتجي الغاز،', p='وأكبر ثلاثة حقول غاز في كل منها.', intro='الدول مرتبة حسب ترتيب إنتاج الغاز لعام 2024. وتبيّن كل خريطة ثلاثة حقول غاز، والأكبر في أول القائمة.'),
  alt='خريطة بالقمر الصناعي، {c}، عليها ثلاثة حقول: {f}.', rank='الترتيب والأحجام', found='اكتُشف عام {}'),
}
# units: bb billion barrels · bt billion tonnes · mbd million barrels a day · bcm billion cubic metres · bcmy the same, a year
UNIT = {
 'en': dict(bb='billion barrels', bt='billion tonnes', mbd='million barrels a day', bcm='billion m³', bcmy='billion m³ a year', about='about ', over='over '),
 'fr': dict(bb='milliards de barils', bt='milliards de tonnes', mbd='millions de barils par jour', bcm='milliards de m³', bcmy='milliards de m³ par an', about='environ ', over='plus de '),
 'de': dict(bb='Milliarden Barrel', bt='Milliarden Tonnen', mbd='Millionen Barrel pro Tag', bcm='Milliarden m³', bcmy='Milliarden m³ pro Jahr', about='rund ', over='über '),
 'es': dict(bb='millones de barriles', bt='millones de toneladas', mbd='millones de barriles al día', bcm='millones de m³', bcmy='millones de m³ al año', about='unos ', over='más de '),
 'ar': dict(bb='مليار برميل', bt='مليار طن', mbd='مليون برميل يوميا', bcm='مليار م³', bcmy='مليار م³ سنويا', about='نحو ', over='أكثر من '),
}
SMALL_LAND = {'en': {'United Arab Emirates': 'UAE', 'United States': 'USA'}, 'fr': {'Émirats arabes unis': 'ÉAU'}, 'de': {'Vereinigte Arabische Emirate': 'VAE'},
 'es': {'Emiratos Árabes Unidos': 'EAU', 'Estados Unidos': 'EE. UU.'}, 'ar': {'الإمارات العربية المتحدة': 'الإمارات'}}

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


def tr(v, lang):                                    # a name or text in one language
    if isinstance(v, tuple):
        return v[LANGS.index(lang)]
    latin, _, arabic = v.partition('|')
    return arabic if lang == 'ar' and arabic else latin


def size(lang, v, unit, how=''):
    u = UNIT[lang]
    if lang == 'es' and unit != 'mbd':              # Spanish counts thousands of millions
        v = v * 1000
    word = u[unit]
    if lang == 'fr' and v < 2:
        word = word.replace('milliards', 'milliard').replace('millions', 'million')
    t = f'{v:,.2f}' if unit == 'mbd' else f'{round(v, 1):,.10g}'
    if lang == 'de':
        t = t.translate(str.maketrans(',.', '.,'))
    elif lang in ('fr', 'es'):
        t = t.replace(',', '' if lang == 'es' and v < 10000 else '\u00a0').replace('.', ',')
    return (u[how] if how else '') + t + '\u00a0' + word


def shell(ident, band, t, body):
    return (f'<section class="band{" warm" if band else ""}" id="{ident}">\n <div class="wrap">\n  <p class="mono">{t["sheet"]}</p>\n'
      f'  <h2 class="head2">{t["h"]} <span class="pale">{t["p"]}</span></h2>\n'
      f'  <p class="serif" style="max-width:720px;margin-bottom:28px">{t["intro"]}</p>\n{body} </div>\n</section>\n')


def cards(items, cls):
    return f'  <ul class="fields {cls}">\n' + ''.join(f'   <li>{i}</li>\n' for i in items) + '  </ul>\n'


def dot(kind):
    return f'<i class="{kind}" aria-hidden="true"></i>'


# the page on both seas has its own words (tools/two_seas/), this one only links to it
sys.path.insert(0, str(pathlib.Path(__file__).parent))
SEAS, MAURITANIA = ({l: importlib.import_module(f'{p}.{l}').T for l in ('en', 'fr', 'de', 'es', 'ar')} for p in ('two_seas', 'mauritania'))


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
      + f'  <p class="note">{links(lang, c["src"], zip(names, (WB, MIGA, BP)))} <a href="{DECOM}" {EXT}>{t["st"]}</a>. {c["pic"]}</p>\n'
      + f'  <p class="more-seas">{MAURITANIA[lang]["back"]} <a class="btn s" href="mauritania-reservoirs.html">{MAURITANIA[lang]["backb"]}</a></p>\n')
    # North Sea
    t = SEA[lang]
    pic = satmap(NS, root, t['alt'], [(56.75, -4.4, t['lands'][0], 'land'), (60.6, 8.3, t['lands'][1], 'land')],
      [(57.1497, -2.0943, 'r', 'أبردين' if lang == 'ar' else 'Aberdeen'), (58.97, 5.7331, 'b', 'ستافانغر' if lang == 'ar' else 'Stavanger')],
      [(f[0], f[1], f[2], n, 'oil') for f, n in zip(NSF, t['names'])], (56.5, 3.4, t['sea']), T[lang]['n'])
    lab = f'<a href="{root}field-lab/index.html">{t["lab"]}</a>'
    b = shell('north-sea', lang != 'en', t, f'  <figure class="satmap">{pic}<figcaption class="note">{t["cap"]}</figcaption></figure>\n'
      + cards([f'<p class="mono">{dot("oil")}{t["kind"][i]}</p><h3>{t["names"][i]}</h3><p>{t["say"][i]}</p>{"<p>" + lab + "</p>" if i == 0 else ""}{position(lang, *NSF[i][:2], t["names"][i])}' for i in range(4)], 'four')
      + f'  <p class="note">{links(lang, c["src"], [(n, f[3]) for n, f in zip(t["names"], NSF)])} {links(lang, c["facts"], [(n, f[4]) for n, f in zip(t["names"], NSF)])} {c["pic"]}</p>\n'
      + f'  <p class="more-seas">{SEAS[lang]["back"]} <a class="btn s" href="north-sea-and-barents.html">{SEAS[lang]["backb"]}</a></p>\n')
    # top ten oil and gas producers
    t = BIG[lang]
    out = a + b
    for kind, rows, ident, band in (('oil', OIL, 'biggest-fields', lang == 'en'), ('gas', GAS, 'biggest-gas-fields', lang != 'en')):
        items, pos, rank = [], [], []
        for i, (m, country, land, city, srcs, note, fields) in enumerate(rows):
            country = tr(country, lang)
            names = [tr(f[0], lang) for f in fields]
            pic = satmap(m, root, t['alt'].format(c=country, f=('، ' if lang == 'ar' else ', ').join(names)), [(*land, SMALL_LAND[lang].get(country, country.upper()), 'land')],
              [(*city[:3], tr(city[3], lang))] if city else [], [(*f[1], n, kind) for f, n in zip(fields, names)], None, T[lang]['n'])
            lis = ''
            for f, n in zip(fields, names):
                facts = ([size(lang, *f[2])] if f[2] else []) + ([t['found'].format(f[3])] if f[3] else [])
                say = ('، ' if lang == 'ar' else ', ').join(facts)
                lis += f'<li><h4>{n}</h4>{"<p>" + say[0].upper() + say[1:] + "</p>" if say else ""}{position(lang, f[1][0], f[1][1], n)}</li>'
                pos.append((n, f[4]))
            items.append(f'{pic}<p class="mono">{i+1}</p><h3>{country}</h3><p>{tr(note, lang)}</p><ol class="top3">{lis}</ol>')
            rank += [(country + (f' ({k+1})' if len(srcs) > 1 else ''), u) for k, u in enumerate(srcs)]
        out += shell(ident, band, t[kind], cards(items, 'two') + f'  <p class="note">{CAP[lang]}</p>\n'
          f'  <p class="note">{links(lang, t["rank"], rank)} {links(lang, c["src"], pos)} {c["pic"]}</p>\n')
    return '<!-- field-maps:start (tools/field-maps.py) -->\n' + out + '<!-- field-maps:end -->\n'


if __name__ == '__main__':
    if '--images' in sys.argv:
        pictures()
    mark = '<section class="band" id="demand">'
    for lang in LANGS:
        f = ROOT / ('' if lang == 'en' else lang) / 'countries.html'
        s = re.sub(r'<!-- field-maps:start.*?<!-- field-maps:end -->\n', '', f.read_text(encoding='utf-8'), flags=re.S)
        assert s.count(mark) == 1, f
        f.write_text(s.replace(mark, sections(lang) + mark), encoding='utf-8')
