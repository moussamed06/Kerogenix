#!/usr/bin/env python3
"""Builds the page about Mauritania's reservoirs (mauritania-reservoirs.html) in five languages.

  python3 tools/mauritania-page.py      then run tools/seo.py

Words: tools/mauritania/<language>.py. Pictures: tools/mauritania-maps.py. Calculator: assets/js/reservoir.js.
The page frame, the tables, the maps and the checks come from tools/north-sea-page.py.
"""
import importlib.util
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


SEA, MAPS = load(HERE / 'north-sea-page.py', 'sea_page'), load(HERE / 'mauritania-maps.py', 'mr_maps')
FM, draw, line, arrow = SEA.FM, SEA.draw, SEA.line, SEA.arrow

KOS = 'https://investors.kosmosenergy.com/news-releases/news-release-details/'
SRC = dict(
 sd=('Journal of African Earth Sciences, Post-rift evolution of the Mauritanian passive margin (2026)', 'https://www.sciencedirect.com/science/article/pii/S1464343X26001093'),
 smh=('Société Mauritanienne des Hydrocarbures (SMH), Exploration', 'https://smh.mr/exploration/'),
 geo=('GEO ExPro, Chasing the many plays of the Mauritanian margin', 'https://geoexpro.com/chasing-the-many-plays-of-the-mauritanian-margin'),
 tgs=('TGS, Prospectivity of the Mauritanian margin (2026)', 'https://www.tgs.com/hubfs/2026%20Papers/G-CON_Mauritania%20Abstract_EK.pdf'),
 min=('Ministry of Petroleum, Energy and Mines of Mauritania, The petroleum sector, 2014 (in French)', 'https://energies-petrole.gov.mr/sites/default/files/2023-01/bowba_secteur_petrolier_mauritanides2014_vf.pdf'),
 ajrt=('Algerian Journal of Research and Technology, Characterization of the Chinguetti field (2026)', 'https://www.ajrt.dz/index.php/ajrt/article/download/158/128/354'),
 macro=('Macrostrat, Geological Map of Africa 1:10,000,000 (CGMW-BRGM, editor D. Thiéblemont), CC BY 4.0', 'https://macrostrat.org/map/#x=-11.5&y=20.5&z=1300km'),
 usgs=('US Geological Survey, Taoudeni Basin assessment (Fact Sheet 2016-3003)', 'https://pubs.usgs.gov/fs/2016/3003/fs20163003.pdf'),
 gta=('AAPG, Giant Fields of the Decade 2010–2020: The Greater Tortue/Ahmeyim field discovery', 'https://pubs.geoscienceworld.org/books/book/2360/chapter/133514311/10-The-Greater-Tortue-Ahmeyim-Field-Discovery'),
 enb=('Energy News Bulletin, Woodside slices Chinguetti reserves (2006)', 'https://www.energynewsbulletin.net/operations/news/1066295/woodside-slices-chinguetti-reserves'),
 eia=('US Energy Information Administration, crude oil production of Mauritania by year', 'https://www.eia.gov/opendata/browser/international?frequency=annual&data=value;&facets=activityId;productId;countryRegionId;&activityId=1;&productId=57;&countryRegionId=MRT;'),
 smha=('Société Mauritanienne des Hydrocarbures (SMH), Abandonment', 'https://smh.mr/abandonment/'),
 jpg=('Journal of Petroleum Geology, Integrated fractured reservoir modeling, Chinguetti (2026)', 'https://onlinelibrary.wiley.com/doi/10.1111/jpg.70027'),
 wbm=('World Bank, Mauritania: Managing natural resources (2006)', 'https://documents1.worldbank.org/curated/en/942641468279875403/pdf/363860MR.pdf'),
 sec=('Woodside Petroleum, Concise annual report 2006', 'https://www.sec.gov/Archives/edgar/vprr/0702/07022787.pdf'),
 madar=('Madar, Murphy Oil deals: Mauritania reopens the Tiof discovery', 'https://eng.madar.mr/maghreb/mauritania/mauritania-murphy-oil-c10-tiof-old-discovery-280-million-barrels-offshore-exploration-revival-main-20261104'),
 mur=('Murphy Oil, Signing of offshore Mauritania production sharing contracts (4 November 2026)', 'https://ir.murphyoilcorp.com/news-releases/news-release-details/murphy-oil-corporation-announces-signing-offshore-mauritania/'),
 tul=('Tullow Oil, Drilling update: Banda NW ST-1', 'https://www.tullowoil.com/media/press-releases/drilling-update-banda-nw-st-1-offshore-mauritania/'),
 ogj=('Oil & Gas Journal, Mauritania turning to gas as discoveries multiply', 'https://www.ogj.com/pipelines-transportation/lng/article/17225157/mauritania-turning-to-gas-as-discoveries-multiply'),
 msg=('MSGBC Oil, Gas & Power, Is domestic offtake the key to unlocking BirAllah? (July 2026)', 'https://msgbcoilgasandpower.com/news/upstream-gas-update-domestic-offtake-key-unlocking-birallah'),
 kt=('Kosmos Energy, Tortue-1 discovery (April 2015)', KOS + 'kosmos-energy-makes-significant-gas-discovery-offshore'),
 bp=('bp, Greater Tortue Ahmeyim fact sheet', 'https://www.bp.com/content/dam/bp/country-sites/en_sn/senegal/home/pdf/greater-tortue-ahmeyim-fact-sheet-english.pdf'),
 kfg=('Kosmos Energy, First gas at Greater Tortue Ahmeyim', KOS + 'kosmos-energy-announces-first-gas-greater-tortue-ahmeyim-lng'),
 km=('Kosmos Energy, Marsouin-1 discovery (November 2015)', KOS + 'kosmos-energy-makes-second-major-gas-discovery-offshore'),
 ko=('Kosmos Energy, Orca-1 discovery (October 2019)', KOS + 'orca-1-exploration-well-makes-major-gas-discovery-offshore'),
 kq=('Kosmos Energy, Results for the third quarter of 2026', 'https://investors.kosmosenergy.com/node/17291/pdf'),
 inv=('Investing.com, Kosmos Energy third quarter 2026 slides', 'https://www.investing.com/news/company-news/kosmos-energy-q3-2026-slides-cost-cuts-drive-cash-flow-gains-93CH-4992503'),
 sph=('Spherical Insights, Mauritania ratifies the C10 and Tiof contracts (November 2026)', 'https://www.sphericalinsights.com/blogs/mauritania-ratifies-murphy-oil-s-offshore-c10-and-tiof-contracts-as-exploration-activity-gains-momentum'),
 otc=('Offshore Technology, Chinguetti oil field', 'https://www.offshore-technology.com/projects/chinguetti/'),
 dsp=('University of Boumerdes, Chinguetti reservoir study (2025)', 'https://dspace.univ-boumerdes.dz/server/api/core/bitstreams/44b0aa92-a445-4345-a71e-3bf75a79710b/content'),
 kfour=('Kosmos Energy, Results for the fourth quarter of 2025', KOS + 'kosmos-energy-ltd-fourth-quarter-results-1'),
 ecp=('Energy Capital & Power, Mauritania’s energy minister at MSGBC 2026 (November 2026)', 'https://energycapitalandpower.africa-newsroom.com/press/mauritanias-new-energy-and-petroleum-minister-confirmed-for-msgbc-2026?lang=en'),
 sesa=('World Bank, Strategic environmental and social assessment of oil and gas in Mauritania', 'https://documents.worldbank.org/curated/en/770661468283141036/pdf/704840ESW0P1210arts0A0and0B0June029.pdf'),
 h2=('Environmental Science Conference 2026, Natural hydrogen in the Taoudeni basin: Mali and Mauritania', 'https://environmentalscienceconference.com/program/scientific-program/2026/structural-and-geological-controls-on-hydrogen-generation-and-migration-in-neoproterozoic-carbonates-of-the-taoudeni-basin-a-comparative-study-between-mali-and-mauritania'),
 wbe=('World Bank, Chinguetti environmental study', FM.WB),
 miga=('MIGA, Banda gas environmental study', FM.MIGA),
 bpe=('bp, Greater Tortue environmental study', FM.BP),
)

# key: name, kind, position (None: no exact position published), label side, year found
FIELDS = dict(
 chin=({'ar': 'شنقيط'}, 'Chinguetti', 'oil', (17.71374, -16.76931), 'l', 2001),
 banda=({'ar': 'باندا'}, 'Banda', 'gas', (17.77236, -16.56971), 't', 2002),
 tiof=({'ar': 'تيوف'}, 'Tiof', 'oil', None, None, 2003),
 gta=({'ar': 'السلحفاة الكبرى آحميم'}, 'Greater Tortue Ahmeyim', 'gas', (16.08700, -17.62575), 'r', 2015),
 bir=({'ar': 'بير الله'}, 'BirAllah', 'gas', (16.60, -17.60), 'l', 2015),     # approximate: 60 km north of Tortue-1, 2,400 m of water
)
OIL = (123, 53, 43)                                  # million barrels: plan, estimate of November 2006, produced
YEARS = {2006: 31.2, 2007: 16.0, 2008: 12.8, 2009: 11.2, 2010: 8.2, 2011: 7.7, 2012: 6.6, 2013: 6.8, 2014: 6.0, 2015: 5.2, 2016: 4.8}   # EIA, thousand barrels a day
# calculator: lowest, highest, step, unit; then the three examples
SLIDE = dict(a=(1, 200, 1, 'km²'), h=(1, 150, 1, 'm'), p=(5, 40, 1, '%'), s=(10, 95, 5, '%'), b=(1, 2, .05, ''), e=(50, 400, 10, ''), c=(5, 100, 5, '%'), r=(5, 90, 5, '%'))
PRESET = (dict(kind='oil', a=12, h=31, p=26, s=60, b=1.2, c=100, r=40), dict(kind='oil', a=12, h=31, p=26, s=60, b=1.2, c=35, r=40), dict(kind='gas', a=90, h=88, p=20, s=75, e=320, c=100, r=70))


class Page(SEA.Page):
    WORDS, SRC, MAPS, PAGE, SHEET, SCRIPT = 'mauritania', SRC, MAPS, 'mauritania-reservoirs.html', '06.2', 'reservoir.js'
    NEXT = 'north-sea-and-barents.html'

    def field(self, k):
        return FIELDS[k][0].get(self.lang, FIELDS[k][1])

    def chart(self, head, rows):
        top = max(v for _, v in rows)
        say = lambda v: f'{v:.1f}'.replace('.', '.' if self.lang in ('en', 'ar') else ',') if isinstance(v, float) else SEA.num(self.lang, v)
        body = ''.join(f'<div class="bar-row" role="listitem"><span>{n}</span><span class="trk" aria-hidden="true"><span class="fill" style="width:{v/top*100:.1f}%"></span></span>'
                       f'<span class="val">{say(v)}</span></div>' for n, v in rows)
        return f'<h3>{head}</h3><div class="bars" role="list">{body}</div>'

    def geology(self):
        t, m = self.t, MAPS.LAND
        inside = ''.join(self.text(m, la, lo, self.n[k], 'tec') for k, la, lo in (('rs', 24.5, -9.2), ('tb', 19.2, -7.7), ('mt', 17.6, -12.75), ('cb', 18.7, -15.2)))
        x, y = m.xy(21.12, -11.40)
        inside += f'<circle cx="{x}" cy="{y}" r="{26*m.k:.1f}" class="ring"/>' + self.text(m, 21.12, -11.40, self.n['ri'], 'tec', 'r', 24)
        key = ''.join(f'<li><i style="background:{MAPS.COLOUR[k]}" aria-hidden="true"></i>{v}</li>' for k, v in t['gm_key'].items())
        return f'<figure class="satmap seas-map">{self.frame("mauritania-geology", t["gm_alt"], inside, "tect")}<figcaption><ul class="seas-key">{key}</ul></figcaption></figure>'

    def coast(self):
        t, m = self.t, MAPS.COAST
        out = self.text(m, 17.35, -15.8, t['lands']['mr'], 'land') + self.text(m, 15.85, -15.85, t['lands']['sn'], 'land') + self.text(m, 18.25, -17.9, t['sea'], 'sea')
        x, y = m.xy(18.0858, -15.9785)
        out += f'<rect x="{x-6}" y="{y-6}" width="12" height="12" fill="#fff"/>' + FM.label(x, y, 'b', t['city'], 'city', 16)
        for k, (_, _, kind, pos, side, _) in FIELDS.items():
            if pos:
                x, y = m.xy(*pos)
                out += (f'<circle cx="{x}" cy="{y}" r="9" fill="#06142e" stroke="#fff" stroke-width="5"/>' if k == 'bir' else
                        f'<circle cx="{x}" cy="{y}" r="11" fill="{"#ff5600" if kind == "oil" else "#ffd23f"}" stroke="#fff" stroke-width="3"/>')
                out += FM.label(x, y, side, self.field(k), 'nxt' if k == 'bir' else 'fld', 22)
        return f'<figure class="satmap seas-map">{self.frame("mauritania-fields", t["gas_alt"], out)}</figure>'

    def calc(self):
        t = self.t
        words = dict(unit=t['calc_u'], lang='en' if self.lang == 'ar' else self.lang)
        first = PRESET[0] | dict(e=PRESET[2]['e'])
        rows = ''
        for k, (lo, hi, step, unit) in SLIDE.items():
            unit = {'km²': 'كم²', 'm': 'م'}.get(unit, unit) if self.lang == 'ar' else unit
            u = unit if unit == '%' and self.lang in ('en', 'ar') else f'\u00a0{unit}' if unit else ''
            rows += (f'<div class="rv-in" data-row="{k}"{" hidden" if k == "e" else ""}><label for="rv-{k}">{t["calc_in"][k]}</label><output for="rv-{k}" data-unit="{u}">{SEA.num(self.lang, first[k])}{u}</output>'
                     f'<input type="range" id="rv-{k}" min="{lo}" max="{hi}" step="{step}" value="{first[k]}"></div>')
        import html, json
        pre = ''.join(f'<button type="button" class="btn s" data-set="{html.escape(json.dumps(p))}">{n}</button>' for n, p in zip(t['calc_pre'], PRESET))
        kinds = ''.join(f'<label><input type="radio" name="rv-kind" value="{v}"{" checked" if v == "oil" else ""}> {n}</label>' for v, n in (('oil', t['calc_oil']), ('gas', t['calc_gas'])))
        res = ''.join(f'<div><dt>{n}</dt><dd data-out="{i}"></dd></div>' for i, n in enumerate(t['calc_out']))
        bars = ''.join(f'<span data-bar="{i}"></span>' for i in range(3))
        return (f'<form class="rv" id="rv" data-words="{html.escape(json.dumps(words, ensure_ascii=False))}"><div class="rv-top"><div class="acts">{pre}</div><div class="rv-kind">{kinds}</div></div>\n'
                f'<div class="rv-two"><div>{rows}</div><div class="rv-out"><dl aria-live="polite">{res}</dl><div class="rv-bars" aria-hidden="true">{bars}</div><p class="note">{t["calc_eq"]}</p></div></div></form>')

    def main(self):
        t, th, m = self.t, self.t['th'], MAPS.LAND
        cells = lambda rows: [[r[0]] + [self.cite(c) for c in r[1:]] for r in rows]
        head = lambda k: self.head(k + '_k', k + '_h', k + '_p')
        inside = ''.join(self.text(m, la, lo, t['lands'][k], 'land') for k, la, lo in (('mr', 21.4, -9.6), ('sn', 14.75, -14.9), ('ml', 16.6, -4.75), ('dz', 26.6, -5.9)))
        inside += self.text(m, 18.75, -15.0, self.n['cb'], 'big') + self.text(m, 18.6, -8.0, self.n['tb'], 'big') + self.text(m, 23.2, -18.0, t['sea'].replace(' ', '|', 1), 'sea')
        x, y = m.xy(18.0858, -15.9785)
        inside += f'<circle cx="{x}" cy="{y}" r="7" fill="#fff"/>' + FM.label(x, y, 'l', t['city'], 'city', 16)
        out = self.top('mauritania-land', t['ov_alt'], inside, ('chinguetti', 'calculator'), self.note(t['credit']))
        out += self.section('numbers', head('num') + self.table([t['fact'], t['coast'], t['taou']], cells(t['numbers']), 'three'))
        out += self.section('formation', head('form') + self.intro(t['form']) + self.steps(t['form_steps'], STEPS) + self.note(t['form_note']))
        out += self.section('ground', f'<div>{head("gm")}{self.intro(t["gm"])}{self.bullets(t["gm_list"])}{self.note(t["gm_note"])}</div>\n{self.geology()}', 'chap wide')
        out += self.section('recipes', head('sys') + self.intro(t['sys']) + self.table([t['part'], *t['sys_th']], cells(t['sys_rows']), 'four'))
        oil = self.chart(t['ch_c1'], list(zip(t['ch_c1_rows'], OIL))) + self.chart(t['ch_c2'], list(YEARS.items()))
        two = ''.join(f'<li>{d}<h3>{h}</h3><p>{p}</p></li>' for d, h, p in zip(TWO, t['two_h'], t['two']))
        key = ''.join(f'<li><i class="k-{k}" aria-hidden="true"></i>{t["key"][k]}</li>' for k in ('oil', 'sand', 'mud', 'salt')).replace(t['key']['sand'], t['wet'])
        out += self.section('chinguetti', f'<div class="chap"><div>{head("ch")}{self.intro(t["ch"])}{self.table([th["when"], th["event"]], cells(t["ch_time"]), "when")}</div>\n'
            f'<figure class="chart seas-chart">{oil}<figcaption>{self.cite(t["ch_cap"])}</figcaption></figure></div>\n'
            f'<ul class="seas-steps pair">{two}</ul>\n<ul class="seas-key">{key}</ul>\n{self.note(t["form_note2"])}'
            f'<div class="seas-pair"><div><h3 class="seas-h3">{t["why_h"]}</h3>{self.bullets(t["why"])}</div><div><h3 class="seas-h3">{t["spot_h"]}</h3>{self.bullets(t["spot"])}</div></div>')
        rows = [[FM.dot(v[2]) + self.field(k), v[5], *(self.cite(c) for c in t['fields'][k]), self.place(v[3], self.field(k))] for k, v in FIELDS.items()]
        out += self.section('fields', f'<div class="chap"><div>{head("gas")}{self.intro(t["gas"])}<h3 class="seas-h3">{t["how_h"]}</h3>{self.bullets(t["how"])}</div>\n{self.coast()}</div>\n'
            + self.table([th['field'], th['found'], th['rock'], th['size'], th['status'], th['where']], rows, 'six') + self.note(t['gas_note']))
        out += self.section('calculator', head('calc') + self.intro(t['calc']) + self.calc() + f'<h3 class="seas-h3">{t["calc_try_h"]}</h3>{self.bullets(t["calc_try"])}{self.note(t["calc_note"])}')
        out += self.section('next', head('next') + self.intro(t['nexti']) + self.table([th['project'], th['what'], th['status']], [[FM.dot(k) + n, self.cite(a), self.cite(b)] for n, k, a, b in t['nexts']], 'three nx')
            + f'<h3 class="seas-h3">{t["taou_h"]}</h3>{self.bullets(t["taou_list"])}')
        out += self.section('takeaways', f'<div>{head("take")}</div>\n{self.bullets(t["take"])}', True)
        return out + self.end()


# Drawings, 300 by 170, land on the right. Class u-<rock> gives the colour (seas.css).
STEPS = [
 draw('water M58 56H242L236 74H64Z', 'salt M64 73H236L224 94H76Z', 'old M0 52H56L77 94H223L244 52H300V170H0Z', line('M56 52L98 146M244 52L202 146'), arrow(110, 26, -52, 0), arrow(190, 26, 52, 0)),
 draw('water M0 44H252V72H140L84 124H0Z', 'chalk M128 78Q160 58 206 56H254V100H170L100 116L84 122Z', 'mud M0 122L84 118L172 98H198L186 118H92L74 134L0 142Z', 'salt M92 116H188L178 132H100Z', 'old M0 140L74 132L92 114L100 131H178L200 98H252V40H300V170H0Z'),
 draw('water M0 40H250V60H160L96 110L0 122Z', 'mud M0 118L96 104L160 60L250 52H256V134H0Z', 'chalk M146 88L206 76H256V108H180L128 118Z', 'source M0 132L100 122L130 100L140 102L106 132L0 146Z', 'sand M236 38H300V58H236L166 74L106 116L44 130L18 126L36 118L98 104L160 60Z', 'salt M94 128H192L182 142H102Z', 'old M0 144L94 131L102 141H182L204 108H254V56H300V170H0Z', arrow(292, 24, -46, 0)),
 draw('water M0 34H254V44L200 52L120 68L0 94Z', 'mud M0 92L120 66L200 50L254 40H262V150H0Z', 'sand M36 96Q92 100 118 78Q134 66 152 78Q172 94 208 74L216 82Q176 106 150 90Q134 80 122 90Q96 110 36 108Z', 'oil M121 76Q135 67 149 76L144 80Q135 75 126 80Z', 'source M0 118L108 114L102 122L0 126Z', 'chalk M178 116L262 94V126H174Z', 'salt M92 144Q120 138 124 110Q135 88 146 110Q150 138 184 144L176 152H100Z', 'old M0 142H92L100 151H178L200 126H260V32H300V170H0Z', line('M127 92L114 60M143 92L156 60'), arrow(136, 166, 0, -28)),
]


def block(pts, contact):
    """A piece of sand. Oil fills it above the contact, and the contact is flat, because oil floats on water."""
    top, n = [], len(pts)
    for i, (x0, y0) in enumerate(pts):
        x1, y1 = pts[(i + 1) % n]
        if y0 <= contact:
            top.append((x0, y0))
        if (y0 - contact) * (y1 - contact) < 0:
            top.append((x0 + (x1 - x0) * (contact - y0) / (y1 - y0), contact))
    path = lambda q: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in q) + 'Z'
    return ['sand ' + path(pts)] + (['oil ' + path(top)] if len(top) > 2 else [])


def dome(x):
    """Height of the sand over the salt dome of Chinguetti."""
    return 122 - 66 / (1 + ((x - 150) / 52) ** 4 * .5 + ((x - 150) / 60) ** 2)


# as planned: one sand. As found: the same sand, cut and shifted by faults, each piece with its own contact.
THICK, SALT = 20, 'salt M84 170Q122 162 130 132Q150 100 170 132Q178 162 216 170Z'
SHEET = [(x, dome(x)) for x in range(0, 301, 6)]
WELL = lambda x, y: f'<path class="wl" d="M{x} 0V{y:.0f}"/>'
CUTS = ((0, 62, 14, 0), (66, 104, -6, 97), (108, 146, 12, 80), (150, 178, -4, 63), (182, 220, 8, 89), (224, 300, -8, 0))     # from, to, shift down, contact
TWO = [
 draw('mud M0 0H300V170H0Z', *block(SHEET + [(x, y + THICK) for x, y in reversed(SHEET)], 94), SALT, WELL(126, dome(126) + 12), WELL(174, dome(174) + 12)),
 draw('mud M0 0H300V170H0Z', *(p for a, b, d, c in CUTS for p in block([(a, dome(a) + d), (b, dome(b) + d), (b, dome(b) + d + THICK), (a, dome(a) + d + THICK)], c)), SALT,
      line(''.join(f'M{x-7} {dome(x)-18:.0f}L{x+7} {dome(x)+44:.0f}' for x in (64, 106, 148, 180, 222))), WELL(126, dome(126) + 20), WELL(164, dome(164) + 6)),
]

if __name__ == '__main__':
    SEA.run(Page)
