#!/usr/bin/env python3
"""Builds the page about the North Sea and the Barents Sea (north-sea-and-barents.html) in five languages.

  python3 tools/north-sea-page.py      then run tools/seo.py

Words: tools/two_seas/<language>.py. Pictures: tools/north-sea-maps.py. Menu and footer are copied from the
Countries page of the same language. The numbers and positions stand here once, so they are the same everywhere.
"""
import importlib.util, re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


FM, MAPS = load(HERE / 'field-maps.py', 'field_maps'), load(HERE / 'north-sea-maps.py', 'maps')
PAGE = 'north-sea-and-barents.html'

# key: (title, address). The page numbers them in the order they are first used.
SRC = dict(
 britn=('Encyclopaedia Britannica, North Sea', 'https://www.britannica.com/place/North-Sea'),
 britb=('Encyclopaedia Britannica, Barents Sea', 'https://www.britannica.com/place/Barents-Sea'),
 bsh=('BSH, State of the North Sea', 'https://www.bsh.de/EN/TOPICS/Monitoring_systems/State_of_the_North_Sea/state_of_the_north_sea_node.html'),
 ices=('ICES, Barents Sea ecosystem', 'https://www.ices.dk/advice/ESD/Pages/Barents_Sea_Landing.aspx'),
 spe=('SPE, The North Sea: a long and proud history', 'https://jpt.spe.org/twa/the-north-sea-a-long-and-proud-history'),
 wells=('Norwegian Offshore Directorate, Some of the wells that made a difference', 'https://www.sodir.no/en/whats-new/news/general-news/2026/some-of-the-wells-that-made-a-difference'),
 area=('Norwegianpetroleum, Resources per sea area', 'https://www.norskpetroleum.no/en/petroleum-resources/resources-per-sea-area'),
 undisc=('Norwegian Offshore Directorate, Resource accounts 2025: undiscovered resources', 'https://www.sodir.no/en/whats-new/publications/reports/resource-accounts/resource-accounts-2025/undiscovered-resources'),
 un=('Treaty between Norway and Russia, 15 September 2010 (United Nations)', 'https://www.un.org/depts/los/LEGISLATIONANDTREATIES/PDFFILES/TREATIES/NOR-RUS2010.PDF'),
 atlasn=('Norwegian Offshore Directorate, CO₂ atlas: geology of the North Sea', 'https://www.sodir.no/en/whats-new/publications/co2-atlases/co2-atlas-for-the-norwegian-continental-shelf/4-the-norwegian-north-sea/4.1-geology-of-the-north-sea'),
 sea3=('UK government, SEA3: geology of the North Sea', 'https://assets.publishing.service.gov.uk/media/5a7a2a8340f0b66a2fc005f6/TR_SEA3_Geology.pdf'),
 lyelln=('Geological Society of London, North Sea rift evolution', 'https://www.lyellcollection.org/doi/full/10.1144/SP494-2020-228'),
 kim=('US Geological Survey, Kimmeridgian shales of the North Sea Graben (Bulletin 2204-C)', 'https://pubs.usgs.gov/bul/2204/c/pdf/B2204C.pdf'),
 rot=('US Geological Survey, Carboniferous-Rotliegend petroleum system (Bulletin 2211)', 'https://pubs.usgs.gov/bul/b2211/b2211.html'),
 dogger=('Frontiers in Earth Science, Dogger Bank and the drowning of Doggerland', 'https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2026.1720151/full'),
 atlasb=('Norwegian Offshore Directorate, CO₂ atlas: geology of the Barents Sea', 'https://www.sodir.no/en/whats-new/publications/co2-atlases/co2-atlas-for-the-norwegian-continental-shelf/6-the-barents-sea/6.1-geology-of-the-barents-sea'),
 lyellb=('Geological Society of London, geology of the greater Barents Sea', 'https://www.lyellcollection.org/doi/full/10.1144/m57-2017-23'),
 usgsb=('US Geological Survey, Barents Sea assessment (Fact Sheet 2023-3019)', 'https://pubs.usgs.gov/fs/2023/3019/fs20233019.pdf'),
 sodir=('Norwegian Offshore Directorate, FactPages and FactMaps', 'https://factpages.sodir.no'),
 nsta=('UK North Sea Transition Authority, open data', 'https://opendata-nstauthority.hub.arcgis.com/'),
 mjol=('Basin Research, the Mjølnir asteroid impact', 'https://www.earthdoc.org/content/journals/10.1111/bre.12725'),
 shelf=('Norwegian Offshore Directorate, The Shelf in 2025', 'https://www.sodir.no/en/whats-new/publications/reports/the-shelf/the-shelf-in-2025?print=2'),
 leman=('GeoMaster Atlas, Leman', 'https://geomaster.uk/atlas/fields/leman/'),
 shtok=('Gazprom, Shtokmanovskoye', 'https://www.gazprom.com/projects/shtokmanovskoye'),
 prir=('Gazprom, Prirazlomnoye', 'https://www.gazprom.com/projects/prirazlomnoye'),
 arcn=('Arctic and North, hydrocarbon fields of the Barents Sea (in Russian)', 'https://arcticandnorth.ru/upload/iblock/16b/49_74_89.pdf'),
 aker=('Aker BP, report for the third quarter of 2026', 'https://akerbp.com/wp-content/uploads/2026/10/aker-bp-2026-q3-report.pdf'),
 court=('Supreme Court of Norway, HR-2026-2428-S', 'https://www.domstol.no/en/supremecourt/rulings/rulings-2026/supreme-court---civil-cases/HR-2026-2428-S'),
 sver3=('Equinor, third phase of Johan Sverdrup', 'https://www.equinor.com/news/20250701-developing-johan-sverdrup'),
 ppf=('ConocoPhillips, redevelopment of previously produced fields', 'https://www.conocophillips.com/news-media/story/ministry-of-energy-approves-the-redevelopment-of-previously-produced-fields'),
 fram=('Equinor, Fram Sør', 'https://www.equinor.com/news/20250626-fram-sor-pdo'),
 jack=('UK government, Jackdaw gas field gets green light', 'https://www.gov.uk/government/news/jackdaw-gas-field-gets-green-light'),
 tyra=('TotalEnergies Denmark, Tyra North', 'https://corporate.totalenergies.dk/news-and-media/news/totalenergies-continues-work-tyra-north'),
 rose=('BBC News, Rosebank decision', 'https://www.bbc.co.uk/news/articles/ck7823xn27q9o'),
 geoex=('GEO ExPro, exploration and appraisal in the Norwegian Barents Sea', 'https://geoexpro.com/intense-exploration-and-appraisal-in-the-norwegian-barents-sea'),
 wist=('Equinor, Wisting development concept', 'https://www.equinor.com/news/20261218-wisting-development-concept'),
 snof=('Equinor, Snøhvit Future', 'https://www.equinor.com/news/20261007-updated-cost-estimate-snohvit-future'),
 ggex=('Oil & Gas Journal, Goliat gas export', 'https://www.ogj.com/exploration-development/news/55371161/var-energi-submits-plan-to-increase-production-at-goliat'),
 zag=('Offshore Technology, Zagato', 'https://www.offshore-technology.com/projects/zagato-oil-discovery-norway'),
 rr26=('Norwegian Offshore Directorate, Resource Report 2026', 'https://www.sodir.no/en/whats-new/news/general-news/2026/production-outpaces-resource-growth-on-the-ncs/the-resource-report-2026-summary'),
 apa=('Norwegian government, licensing round APA 2026', 'https://www.regjeringen.no/en/whats-new/strong-interest-in-new-exploration-areas-in-apa-2026/id3172356'),
 hoc=('House of Commons Library, UK oil and gas licensing (CBP-12212)', 'https://commonslibrary.parliament.uk/research-briefings/cbp-12212'),
 n05=('ONE-Dyas, second N05-A well', 'https://onedyas.com/wp-content/uploads/2026/05/EN-PB-gasproduction-N05-A-second-well1_070426.pdf'),
 hist=('Norwegianpetroleum, Norway’s petroleum history', 'https://www.norskpetroleum.no/en/framework/norways-petroleum-history'),
 off=('Offshore Norge, Norwegian oil history', 'https://www.offshorenorge.no/en/about-us/oljehistorien'),
 cullen=('UK Health and Safety Executive, public inquiry into Piper Alpha', 'https://www.hse.gov.uk/offshore/assets/docs/piper-alpha-public-inquiry-volume1.pdf'),
 ccs=('Norwegianpetroleum, carbon capture and storage', 'https://www.norskpetroleum.no/en/environment-and-technology/carbon-capture-and-storage'),
 exp=('Norwegianpetroleum, exports of oil and gas', 'https://www.norskpetroleum.no/en/production-and-exports/exports-of-oil-and-gas'),
 white=('Norwegian government, white paper on the shelf, chapter 6', 'https://www.regjeringen.no/en/documents/meld.-st.-28-20102011/id649699?ch=6'),
 svstart=('Equinor, Johan Sverdrup on stream', 'https://www.equinor.com/news/archive/2019-10-johan-sverdrup'),
 nstar=('UK North Sea Transition Authority, reserves and resources at end 2025', 'https://www.nstauthority.co.uk/media/fsbhwbs3/uk-oil-and-gas-reserves-and-resources-at-end-2025.pdf'),
 eqn=('Equinor, Energy Transition Plan 2025', 'https://cdn.equinor.com/files/h61q9gi9/global/157689be1dd9c492590f770201ab9e21dddd062d.pdf'),
 nl=('Northern Lights, phase 2', 'https://norlights.com/news/northern-lights-is-expanding-capacity-through-commercial-agreement/'),
 green=('Greensand Future', 'https://greensandfuture.com/news/ineos-has-opened-the-first-full-scale-co2-storage-site-in-the-eu'),
 porthos=('Porthos, questions and answers', 'https://www.porthosco2.nl/en/faq'),
 wind=('North Seas Energy Cooperation, progress report', 'https://www.bundeswirtschaftsministerium.de/Redaktion/DE/Downloads/M-O/nsec-kpi-report.pdf?__blob=publicationFile&v=8'),
 decom=('UK North Sea Transition Authority, decommissioning cost and performance 2026', 'https://www.nstauthority.co.uk/news-publications/ukcs-decommissioning-cost-and-performance-update-2026/'),
 ice=('Quaternary Science Reviews, retreat of the Barents Sea ice sheet', 'https://sciencedirect.com/science/article/pii/S0277379109003333'),
 storegga=('Communications Earth & Environment, the Storegga tsunami', 'https://www.nature.com/articles/s43247-023-00710-y'),
 meld=('Norwegian government, management plan for the Barents Sea', 'https://www.regjeringen.no/en/documents/meld.-st.-20-20142015/id2408321?ch=2'),
 nsidc=('US National Snow and Ice Data Center, November 2026', 'https://nsidc.org/sea-ice-today/analyses/november-drags-its-feet'),
 cod=('The Barents Observer, cod quota for 2027', 'https://www.thebarentsobserver.com/news/norway-and-russia-agree-to-increase-cod-and-haddock-quotas/460450'),
 shtopos=('Global Energy Monitor, position of Shtokman', 'https://www.gem.wiki/Shtokman_Gas_And_Condensate_Field_%28Russia%29'),
 prirpos=('Wikipedia, position of Prirazlomnoye', 'https://en.wikipedia.org/wiki/Prirazlomnoye_field'),
)

# key: name, kind, position, label side, year found, (unit, amount or range, how)
FN = dict(
 troll=('Troll', 'gas', (60.72, 3.70), 'r', 1979, ('bcm', 1474, 'rec')),
 stat=('Statfjord', 'oil', (61.26, 1.86), 't', 1974, ('gbbl', 3.7, 'rec')),
 eko=('Ekofisk', 'oil', (56.546, 3.217), 'r', 1969, ('gbbl', 3.3, 'rec')),
 ose=('Oseberg', 'oil', (60.538, 2.802), 'l', 1979, ('gboe', 3.6, 'rec')),
 sver=('Johan Sverdrup', 'oil', (58.83, 2.60), 'r', 2010, ('gbbl', 2.5, 'rec')),
 fort=('Forties', 'oil', (57.73, .92), 'l', 1970, ('gbbl', 2.8, 'prod')),
 brent=('Brent', 'oil', (61.07, 1.72), 'l', 1971, ('gbbl', 2.0, 'prod')),
 leman=('Leman', 'gas', (53.055, 2.223), 'r', 1966, ('bcm', 397, 'inplace')),
)
FB = dict(
 snow=('Snøhvit', 'gas', (71.67, 21.68), 'l', 1984, ('bcm', 227, 'rec')),
 cast=('Johan Castberg', 'oil', (72.45, 20.35), 'r', 2011, ('mboe', 600, 'rec')),
 gol=('Goliat', 'oil', (71.27, 22.29), 'r', 2000, ('mboe', 200, 'rec')),
 shto=({'en': 'Shtokman', 'fr': 'Chtokman', 'de': 'Schtokman', 'es': 'Shtokman', 'ar': 'شتوكمان'}, 'gas', (73.0004, 44.4964), 'b', 1988, ('tcm', 3.9, 'rec')),
 prir=({'en': 'Prirazlomnoye', 'fr': 'Prirazlomnoïe', 'de': 'Priraslomnoje', 'es': 'Prirazlómnoye', 'ar': 'بريرازلومنويه'}, 'oil', (69.2519, 57.3428), 'l', 1989, ('mt', 70, 'rec')),
)
# the same for projects; no year
UN = dict(
 ygg=('Yggdrasil', 'oil', (59.95, 2.50), 'r', ('mboe', 800)),
 fen=('Fenris', 'gas', (56.69, 3.12), None, ('mboe', 160)),
 sve=('Johan Sverdrup 3', 'oil', (58.83, 2.60), None, ('mboe', (40, 50))),
 ppf=('Ekofisk PPF', 'gas', (56.63, 2.99), 'l', ('mboe', (90, 120))),
 fram=('Fram Sør', 'oil', (61.03, 3.55), 'r', ('mboe', 116)),
 jack=('Jackdaw', 'gas', (56.92, 2.39), 'l', ('bcm', 10)),
 tyra=('Tyra North', 'gas', None, None, None),
 rose=('Rosebank', 'oil', (61.04, -3.76), 'b', ('mbbl', 300)),
)
UB = dict(
 wis=('Wisting', 'oil', (73.44, 24.34), 'r', ('mboe', 500)),
 snf=('Snøhvit Future', 'gas', (71.67, 21.68), None, None),
 gge=('Goliat Gas Export', 'gas', (71.27, 22.29), None, ('mboe', 112)),
 zag=('Zagato', 'oil', (71.35, 22.37), None, ('mboe', (21, 75))),
 shf=(FB['shto'][0], 'gas', (73.0004, 44.4964), None, ('tcm', 3.9)),
)
LEFT = ((1522, 545), (264, 2190))                    # million m³ oe: still to produce, not yet found
TEC_N = [('vik', 60.55, 2.5, 'c'), ('cen', 56.6, 2.65, 'c'), ('mor', 58.1, -.1, 'c'), ('uts', 59.0, 2.85, 'c'), ('esp', 60.45, -.35, 'c'), ('ndb', 57.35, 6.2, 'c'),
         ('rfh', 56.08, 6.7, 'c'), ('mid', 55.3, .7, 'c'), ('adb', 53.75, 2.05, 'c'), ('nodata', 54.4, 5.4, 'c')]
TEC_B = [('ham', 71.45, 21.2, 'c'), ('lop', 72.6, 22.3, 'c'), ('nkb', 72.2, 29.6, 'c'), ('sbb', 73.0, 45.6, 'c'), ('nbb', 77.3, 48, 'c'), ('fin', 70.95, 31.5, 'c'), ('bjb', 73.1, 17.2, 'c'),
         ('sta', 75.0, 18.2, 'c'), ('bpl', 74.3, 28.2, 'c'), ('fed', 72.1, 37, 'c'), ('lud', 75.35, 45.6, 'c')]


def num(lang, v):
    return FM.size(lang, v, 'bcm').split('\u00a0')[0] if lang not in ('es', 'fr') else spaced(lang, v)


def spaced(lang, v):
    t = f'{v:,.10g}'
    return t.replace(',', '' if lang == 'es' and v < 10000 else '\u202f').replace('.', ',')


class Page:
    WORDS, SRC, MAPS, PAGE, SHEET, SCRIPT = 'two_seas', SRC, MAPS, PAGE, '06.1', ''      # tools/mauritania-page.py sets its own
    NEXT = None                                      # the page the last link goes to, if not the usual one

    def __init__(self, lang):
        self.lang, self.used = lang, []
        self.root = '' if lang == 'en' else '../'
        mod = load(HERE / self.WORDS / f'{lang}.py', f'{self.WORDS}_{lang}')
        self.t, self.n = mod.T, mod.N
        self.go = 0

    # words ---------------------------------------------------------------
    def cite(self, s):
        def one(m):
            k = m.group(1)
            self.SRC[k]                              # a wrong key stops here
            if k not in self.used:
                self.used.append(k)
            i = self.used.index(k) + 1
            return f'<a class="cite" href="#s{i}" aria-label="{self.t["cite"].format(i)}">S{i}</a>'
        if self.lang == 'ar':                        # a full stop after a Latin name stays on the left
            s = s.replace('. [', '.\u200f [')
        return re.sub(r'\[([a-z0-9]+)\]', one, s)

    def name(self, v):
        return v[self.lang] if isinstance(v, dict) else v

    def amount(self, size):
        if not size:
            return self.t['none']
        unit, v = size[:2]
        if self.lang == 'es' and unit == 'gbbl' or self.lang == 'es' and unit == 'gboe':   # Spanish counts thousands of millions
            v = v * 1000
        n = '–'.join(num(self.lang, x) for x in (v if isinstance(v, tuple) else (v,)))
        if self.lang == 'ar' and '–' in n:
            n = f'\u2066{n}\u2069'
        s = self.t['units'][unit].format(n)
        return self.t[size[2]].format(s) if len(size) > 2 else s

    # blocks ---------------------------------------------------------------
    def head(self, k, h, p):
        t = self.t
        return f'<p class="mono">{t[k]}</p>\n   <h2 class="head2">{t[h]} <span class="pale">{t[p]}</span></h2>'

    def section(self, ident, body, chap=False):
        self.go += 1
        return f'<section class="band{" warm" if self.go % 2 else ""}" id="{ident}">\n <div class="wrap{" " + (chap if isinstance(chap, str) else "chap") if chap else ""}">\n{body}\n </div>\n</section>\n'

    def intro(self, s):
        return f'<p class="serif seas-intro">{self.cite(s)}</p>'

    def bullets(self, items):
        rows = [self.cite(i if isinstance(i, str) else f'<b>{i[0]}.</b> {i[1]}') for i in items]
        return '<ul class="bullets">' + ''.join(f'<li><span>{r}</span></li>' for r in rows) + '</ul>'

    def table(self, heads, rows, cls=''):
        """The first cell of a row is its heading."""
        out = ''.join(f'<th scope="col">{h}</th>' for h in heads)
        body = ''.join('<tr>' + f'<th scope="row">{r[0]}</th>' + ''.join(f'<td><span>{c}</span></td>' for c in r[1:]) + '</tr>\n' for r in rows)
        return f'<table class="rev stack seas {cls}"><thead><tr>{out}</tr></thead><tbody>\n{body}</tbody></table>'

    def note(self, s):
        return f'<p class="note">{self.cite(s)}</p>'

    # pictures ---------------------------------------------------------------
    def frame(self, pic, alt, inside, cls='', lazy=True):
        m = self.MAPS.FRAMES[pic]
        km = m.km * m.k
        y = m.H - 28
        inside += (f'<g class="key"><path d="M30 {y}H{30+km:g}"/></g><text class="scl" x="30" y="{y-14}">{m.km} km</text>')
        return (f'<div class="sat {cls}"><img src="{self.root}assets/img/fields/{pic}.webp" width="1800" height="{round(m.H*1.5)}"{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""} decoding="async" alt="{alt}">'
                f'<svg viewBox="0 0 1200 {m.H}" aria-hidden="true" focusable="false">{inside}</svg></div>')

    def text(self, m, la, lo, s, cls, side='c', gap=0):
        x, y = m.xy(la, lo)
        lines = s.split('|')
        if side == 'c':
            y -= (len(lines) - 1) * 13
            return f'<text class="{cls}" x="{x:g}" y="{y:g}" text-anchor="middle">{lines[0]}' + ''.join(f'<tspan x="{x:g}" dy="1.1em">{l}</tspan>' for l in lines[1:]) + '</text>'
        return FM.label(x, y, side, lines if len(lines) > 1 else s, cls, gap)

    def fields_map(self, pic, alt, old, new, lands, sea):
        m = MAPS.FRAMES[pic]
        out = ''.join(self.text(m, la, lo, self.t['lands'][k], 'land') for k, la, lo in lands) + self.text(m, *sea, 'sea')
        dots, names = '', ''
        for name, kind, pos, side, *_ in new.values():
            if pos and pos not in [v[2] for v in old.values()]:
                x, y = m.xy(*pos)
                dots += f'<circle cx="{x}" cy="{y}" r="9" fill="#06142e" stroke="#fff" stroke-width="5"/>'
                if side:
                    names += FM.label(x, y, side, self.name(name), 'nxt', 22)
        for name, kind, pos, side, *_ in old.values():
            x, y = m.xy(*pos)
            dots += f'<circle cx="{x}" cy="{y}" r="11" fill="{"#ff5600" if kind == "oil" else "#ffd23f"}" stroke="#fff" stroke-width="3"/>'
            names += FM.label(x, y, side, self.name(name), 'fld', 22)
        return f'<figure class="satmap seas-map">{self.frame(pic, alt, out + dots + names)}</figure>'

    def tectonic(self, pic, alt, names):
        m, t = MAPS.FRAMES[pic], self.t
        inside = ''.join(self.text(m, la, lo, self.n[k], 'tec' + (' on' if k in ('nodata',) else ''), side) for k, la, lo, side in names)
        if pic.startswith('bar'):
            x, y = m.xy(73.8, 29.67)
            inside += f'<circle cx="{x}" cy="{y}" r="{20*m.k:.1f}" class="ring"/><circle cx="{x}" cy="{y}" r="4" fill="#a01717"/>' + self.text(m, 73.8, 29.67, self.n['mjo'], 'tec', 'r', 22)
        kinds = [k for k in t['tec_key'] if k != 'fault' and not (k == 'volcanic' and pic.startswith('north'))]
        key = ''.join(f'<li><i style="background:{MAPS.COLOUR[k]}" aria-hidden="true"></i>{t["tec_key"][k]}</li>' for k in kinds)
        key += f'<li><i class="ln" aria-hidden="true"></i>{t["tec_key"]["fault"]}</li>'
        if pic.startswith('bar'):
            key += f'<li><i class="bd" aria-hidden="true"></i>{t["bnd"]}</li>'
        return f'<figure class="satmap seas-map">{self.frame(pic, alt, inside, "tect")}<figcaption><ul class="seas-key">{key}</ul></figcaption></figure>'

    def steps(self, steps, drawings):
        lis = ''.join(f'<li>{d}<p class="mono">{when}</p><h3>{h}</h3><p>{self.cite(p)}</p></li>' for (when, h, p), d in zip(steps, drawings))
        used = [k for k in self.t['key'] if any(f'u-{k}"' in d for d in drawings)]
        key = ''.join(f'<li><i class="k-{k}" aria-hidden="true"></i>{self.t["key"][k]}</li>' for k in used)
        return f'<ol class="seas-steps">{lis}</ol>\n  <ul class="seas-key">{key}</ul>'

    def place(self, pos, name):
        if not pos:
            return '—'
        return f'<a href="https://www.google.com/maps?q={pos[0]:.5f},{pos[1]:.5f}&amp;z=8&amp;t=k" {FM.EXT} aria-label="{self.t["go"]}: {name}">{self.t["go"]}</a>'

    def field_rows(self, data, say):
        return [[FM.dot(v[1]) + self.name(v[0]), v[4], self.amount(v[5]), self.cite(say[k]), self.place(v[2], self.name(v[0]))] for k, v in data.items()]

    def future_rows(self, data, say):
        return [[FM.dot(v[1]) + self.name(v[0]), self.cite(say[k][0]), self.amount(v[4]), self.cite(say[k][1]), self.place(v[2], self.name(v[0]))] for k, v in data.items()]

    def bars(self):
        t, rows = self.t, ''
        top = max(max(r) for r in LEFT)
        for j, head in enumerate((t['left_c1'], t['left_c2'])):
            rows += f'<h3>{head}</h3><div class="bars" role="list">'
            for name, vals in zip((t['north'], t['barents']), LEFT):
                rows += (f'<div class="bar-row" role="listitem"><span>{name}</span><span class="trk" aria-hidden="true"><span class="fill" style="width:{vals[j]/top*100:.1f}%"></span></span>'
                         f'<span class="val">{num(self.lang, vals[j])}</span></div>')
            rows += '</div>'
        return f'<figure class="chart seas-chart">{rows}<figcaption>{self.cite(t["left_cap"])}</figcaption></figure>'

    # page ---------------------------------------------------------------
    def top(self, pic, alt, inside, links, credit):
        """The first screen: words on one side, the map with its title block on the other."""
        t = self.t
        zones = re.search(r'  <div class="zones t".*?\n', self.shell).group(0)
        return f'''<div class="wrap">
 <div class="sheet">
{zones}  <header class="inner">
   <div class="copy">
    <p class="mono" style="margin:0">{t["kick"]}</p>
    <h1>{t["h1"]} <span class="pale">{t["p1"]}</span></h1>
    <p class="serif">{t["intro"]}</p>
    <div class="acts"><a class="btn p" href="#{links[0]}">{t["go_map"]}</a><a class="btn s" href="#{links[1]}">{t["go_next"]}</a></div>
   </div>
   <div class="draw">
    {self.frame(pic, alt, inside, "ov", False)}
    <div class="tb">
     <div><span>{t["proj"]}</span><b>Kerogenix</b></div>
     <div><span>{t["sheet"]}</span><b>{self.SHEET}</b></div>
     <div><span>{t["titleb"]}</span><b>{t["tb"]}</b></div>
     <div><span>{t["scale"]}</span><b>{t["tbs"]}</b></div>
    </div>
   </div>
  </header>
 </div>
 {credit}
</div>
'''

    def end(self):
        """The numbered sources and the links to the pages before and after."""
        t = self.t
        end = self.note(t['src_note'])
        lis = ''.join(f'<li id="s{i+1}"><span><a href="{self.SRC[k][1].replace("&", "&amp;")}" {FM.EXT} lang="en" dir="ltr">{self.SRC[k][0].replace("&", "&amp;")}</a></span></li>\n' for i, k in enumerate(self.used))
        out = self.section('sources', f'{self.head("src_k", "src_h", "src_p")}\n  <ol class="sources">\n{lis}</ol>\n{end}')
        unused = set(self.SRC) - set(self.used)
        assert not unused, f'{self.lang}: sources never cited: {unused}'
        nxt = f'  <a href="{self.NEXT or ("sustainability.html" if self.lang != "en" else "co2-and-oil.html")}" rel="next"><span class="mono">{t["next"]}</span><span class="nm">{t["nextn"]}</span></a>\n'
        return out + f'''<nav class="wrap" aria-label="{self.pn}" style="margin-top:56px">
 <div class="pn">
  <a href="countries.html" rel="prev"><span class="mono">{t["prev"]}</span><span class="nm">{t["prevn"]}</span></a>
{nxt} </div>
</nav>
'''

    def main(self):
        t = self.t
        ov = MAPS.OV
        inside = ''.join(self.text(ov, la, lo, t['lands'][k], 'land sn' if k in ('dk', 'nl', 'de', 'uk') else 'land') for k, la, lo in
                         (('uk', 53.6, -1.6), ('no', 61.3, 9.2), ('se', 60.2, 15.2), ('fi', 62.6, 26.6), ('ru', 60.5, 42), ('dk', 56.1, 9.3), ('de', 52.6, 11)))
        inside += self.text(ov, 78.3, 14.5, t['lands']['sv'], 'isl') + self.text(ov, 73.6, 58.5, t['lands']['nz'], 'isl')
        inside += self.text(ov, 56.6, 3.0, t['north'], 'big') + self.text(ov, 74.6, 36, t['barents'], 'big') + self.text(ov, 72.4, 35.2, t['bnd'], 'scl', 'r', 18)
        table = lambda rows: self.table([t['fact'], t['north'], t['barents']], [[a, self.cite(b), self.cite(c)] for a, b, c in rows], 'three')
        out = self.top('both-seas', t['ov_alt'], inside, ('tectonics-north', 'future'), self.note(t['credit']))
        # Sections follow the story: formation, tectonics, oil, fields, future, people, sea.
        out += self.section('numbers', self.head('numbers_k', 'numbers_h', 'numbers_p') + table(t['numbers']) + self.note(t['numbers_n']))
        for s in 'nb':
            out += self.section('formation-' + ('north' if s == 'n' else 'barents'), self.head(f'form_{s}_k', f'form_{s}_h', f'form_{s}_p') + self.intro(t[f'form_{s}'])
                                + self.steps(t[f'form_{s}_steps'], DRAW[s]) + self.note(t['form_note']))
            t[f'tec_{s}_k'] = t['tec_k'] + ' · ' + t['north' if s == 'n' else 'barents']
            pic = self.tectonic(*(('north-sea-tectonic', t['tec_n_alt'], TEC_N) if s == 'n' else ('barents-tectonic', t['tec_b_alt'], TEC_B)))
            words = f'<div>{self.head(f"tec_{s}_k", f"tec_{s}_h", f"tec_{s}_p")}{self.intro(t[f"tec_{s}"])}{self.bullets(t[f"tec_{s}_list"])}{self.note(t[f"tec_{s}_note"])}</div>'
            out += self.section('tectonics-' + ('north' if s == 'n' else 'barents'), words + '\n' + pic, 'chap' if s == 'n' else 'chap wide')
        out += self.section('oil', self.head('sys_k', 'sys_h', 'sys_p') + self.intro(t['sys']) + self.table([t['part'], t['north'], t['barents']], [[a, self.cite(b), self.cite(c)] for a, b, c in t['sys_rows']], 'three'))
        th = t['th']
        for s, data, new, lands, sea, pic in (('n', FN, UN, (('uk', 52.7, -1.2), ('no', 60.0, 8.7), ('dk', 56.0, 9.2), ('nl', 52.2, 5.6), ('de', 53.0, 8.6)), (55.4, 4.6, t['north']), 'north-sea-fields'),
                                         ('b', FB, UB, (('no', 69.3, 23.5), ('ru', 68.9, 35.5), ('sv', 78.4, 16), ('nz', 75.6, 50)), (75.4, 32, t['barents']), 'barents-fields')):
            out += self.section('fields-' + ('north' if s == 'n' else 'barents'),
                f'<div class="chap"><div>{self.head(f"f_{s}_k", f"f_{s}_h", f"f_{s}_p")}{self.intro(t[f"f_{s}"])}' + (self.note(t['f_note']) if s == 'n' else self.note(t['f_b_more'])) + '</div>\n'
                + self.fields_map(pic, t[f'f_{s}_alt'], data, new, lands, sea) + '</div>\n'
                + self.table([th['field'], th['found'], th['size'], th['what'], th['where']], self.field_rows(data, t[f'fields_{s}']), 'fl'))
        fut = [th['project'], th['what'], th['size'], th['status'], th['where']]
        out += self.section('future', self.head('fut_k', 'fut_h', 'fut_p') + self.intro(t['fut'])
            + f'<h3 class="seas-h3">{t["fut_n_h"]}</h3>' + self.table(fut, self.future_rows(UN, t['fut_n']), 'fu')
            + f'<h3 class="seas-h3">{t["fut_b_h"]}</h3>' + self.table(fut, self.future_rows(UB, t['fut_b']), 'fu') + self.note(t['fut_note']) + '<div class="seas-gap"></div>' + self.bullets(t['fut_more']))
        out += self.section('history', self.head('hist_k', 'hist_h', 'hist_p') + '<div class="seas-gap"></div>'
            + self.table([th['when'], th['sea'], th['event']], [[f'<bdi dir="ltr">{y}</bdi>', t['north' if s == 'n' else 'barents'], self.cite(x)] for y, s, x in t['hist']], 'hi'))
        out += self.section('borders', f'<div>{self.head("own_k", "own_h", "own_p")}{self.intro(t["own"])}</div>\n{self.bullets(t["own_list"])}', True)
        out += self.section('left', f'<div>{self.head("left_k", "left_h", "left_p")}{self.intro(t["left"])}{self.bullets(t["left_list"])}</div>\n{self.bars()}', True)
        out += self.section('after-oil', f'<div>{self.head("after_k", "after_h", "after_p")}</div>\n{self.bullets(t["after_list"])}', True)
        out += self.section('sea', f'<div>{self.head("life_k", "life_h", "life_p")}</div>\n{self.bullets(t["life_list"])}', True)
        out += self.section('takeaways', f'<div>{self.head("take_k", "take_h", "take_p")}</div>\n{self.bullets(t["take"])}', True)
        return out + self.end()

    def script(self):
        return f'<script src="{self.root}assets/js/{self.SCRIPT}" defer></script>\n' if self.SCRIPT else ''

    def build(self):
        t = self.t
        d = ROOT / ('' if self.lang == 'en' else self.lang)
        s = self.shell = (d / 'countries.html').read_text(encoding='utf-8')
        self.pn = re.search(r'<nav class="wrap" aria-label="([^"]+)"', s).group(1)
        head, rest = s.split('<main id="main">', 1)
        foot = rest.split('</main>', 1)[1].split('<script>', 1)[0]
        head = re.sub(r'<title>.*?</title>', lambda _: f'<title>{t["title"]} | Kerogenix</title>', head)
        head = re.sub(r'<meta name="description" content="[^"]*">', lambda _: f'<meta name="description" content="{t["desc"]}">', head, count=1)
        head = re.sub(r'(<link rel="alternate"[^>]*?)countries\.html', rf'\1{self.PAGE}', head)
        head = re.sub(r'<!-- seo:start -->.*?<!-- seo:end -->', '<!-- seo:start -->\n<!-- seo:end -->', head, flags=re.S)
        head = re.sub(r'<link rel="stylesheet" href="[^"]*logos\.css">\n', '', head)
        head = head.replace('world.css">', f'world.css">\n<link rel="stylesheet" href="{self.root}assets/css/pages/seas.css">')
        # the language links in the menu point to this page's twins
        head = re.sub(r'(<a [^>]*?href="(?:\.\./)?(?:(?:fr|de|es|ar)/)?)countries\.html("[^>]*?(?:hreflang|lang)=)', rf'\1{self.PAGE}\2', head)
        body = '<main id="main">\n' + self.main() + '</main>'
        cells = [(t['proj'], 'Kerogenix'), (t["sheet"], self.SHEET), (t['titleb'], t['tbf']), (t['rev'], 'A'), (t['asof'], t['date'])]
        five = ''.join(f'   <div><span>{a}</span><b>{b}</b></div>\n' for a, b in cells)
        foot = re.sub(r'(<div class="tb five"[^>]*>\n).*?(  </div>)', lambda m: m.group(1) + five + m.group(2), foot, flags=re.S)
        if self.lang == 'fr':                             # French marks never start a line
            body = re.sub(r'(?<=[\w)»]) (?=[:?!;%](?:[\s<]|$))', '\u00a0', body)
        if self.lang in ('de', 'es'):
            body = re.sub(r'(?<=\d) %', '\u00a0%', body)
        (d / self.PAGE).write_text(head + body + foot + self.script() + '</body>\n</html>\n', encoding='utf-8')


# Formation drawings: simple cross-sections, 300 by 170. Class u-<rock> gives the colour (seas.css).
def draw(*shapes):
    body = ''.join(s if s.startswith('<') else f'<path class="u-{s.split(" ", 1)[0]}" d="{s.split(" ", 1)[1]}"/>' for s in shapes)
    return f'<svg class="seas-dr" viewBox="0 0 300 170" aria-hidden="true" focusable="false">{body}</svg>'


def line(d, cls='f'):
    return f'<path class="{cls}" d="{d}"/>'


def arrow(x, y, dx, dy):                             # a red arrow from x,y
    import math
    a = math.atan2(dy, dx)
    tip = (x + dx, y + dy)
    w = [(tip[0] - 9 * math.cos(a + s), tip[1] - 9 * math.sin(a + s)) for s in (.5, -.5)]
    return f'<path class="ar" d="M{x} {y}L{tip[0]} {tip[1]}M{w[0][0]:.1f} {w[0][1]:.1f}L{tip[0]} {tip[1]}L{w[1][0]:.1f} {w[1][1]:.1f}"/>'


RIFT = 'old M0 70H70L92 112H122L132 134H178L188 112H214L236 70H300V170H0Z'
FAULTS = line('M70 70L104 150M122 112L138 150M178 134L164 150M214 112L198 150M236 70L200 150')
DRAW = dict(
 n=[draw('water M0 40H300V90H0Z', 'salt M0 58Q75 74 150 74T300 58V92Q225 104 150 104T0 92Z', 'sand M0 92Q75 104 150 104T300 92V118Q225 128 150 128T0 118Z', 'old M0 118Q75 128 150 128T300 118V170H0Z'),
    draw('water M0 40H300V134H0Z', 'source M92 104H122L132 122H178L188 104H214L206 113H188L178 135H132L122 113H94Z', RIFT, 'sand M20 60H70L74 70H0V60Z', 'sand M236 60H300V70H232Z', FAULTS, arrow(56, 24, -40, 0), arrow(244, 24, 40, 0)),
    draw('water M0 34H300V48H0Z', 'mud M0 46Q150 52 300 46V60Q150 78 0 60Z', 'chalk M0 58Q150 76 300 58V70H236Q150 100 70 70H0Z', 'mud M70 69Q150 99 236 69L214 112H188L178 134H132L122 112H92Z', 'source M92 104H122L132 122H178L188 104H214L206 113H188L178 135H132L122 113H94Z', RIFT, FAULTS, 'oil M84 70Q104 76 120 82L112 90Q96 84 80 79Z', arrow(150, 118, -34, -26), arrow(150, 8, 0, 20)),
    draw('ice M0 40Q90 6 190 34L206 48H0Z', 'water M206 46H300V60H206Z', 'mud M0 48H206V60H300V76Q150 94 0 76Z', 'chalk M0 75Q150 93 300 75V88H236Q150 114 70 88H0Z', 'mud M70 87Q150 113 236 87L214 124H188L178 142H132L122 124H92Z', 'source M94 118H122L132 134H178L188 118H212L206 125H188L178 143H132L122 125H96Z', 'old M0 87H70L92 124H122L132 142H178L188 124H214L236 87H300V170H0Z')],
 b=[draw('water M0 36H300V64H0Z', 'chalk M0 62H60Q80 50 100 62H190Q214 46 236 62H300V94H190L170 112H120L104 94H0Z', 'salt M104 94H190L172 112H122Z', 'old M0 93H104L122 111H172L190 93H300V170H0Z'),
    draw('water M0 40H214L228 52H0Z', 'old M0 70H222L206 140V170H0Z', 'old M228 52L250 16L268 34L284 12L300 30V170H0V140Q150 132 200 150Q222 120 228 52Z', 'sand M0 52H229Q226 92 206 128Q150 88 0 78Z', 'mud M0 77Q150 87 207 127L200 148Q150 128 0 118Z', 'chalk M0 117Q150 127 201 147L199 152Q150 136 0 134Z', 'salt M60 121L70 92Q74 86 78 92L88 125Z', arrow(218, 36, -46, 0)),
    draw('water M0 40H300V106H0Z', 'source M40 96H84L96 74H130V82H100L88 105H42Z', 'old M0 66H26L44 104H88L100 81H300V170H0Z', 'sand M130 62H300V82H124Z', 'mud M100 81H300V112H92Z', line('M26 66L58 150M100 81L74 150'), arrow(58, 24, -40, 0), arrow(130, 24, 40, 0)),
    draw('water M0 52H300V72H0Z', 'ice M96 42Q200 8 300 30V70H96Z', 'old M0 70H300V170H0Z', 'mud M0 70H60L88 92H40Z', 'sand M60 69H300V84H92L86 92Z', 'source M40 92H88L98 83H126L122 91H102L92 104H44Z', 'old M0 70L44 104H92L98 90L102 84H300V170H0Z', 'gas M150 71H196L188 79H158Z', 'oil M158 78H188L182 84H164Z', line('M0 70L36 150M98 83L74 150'), line('M178 70Q172 60 180 52T176 38', 'lk'), arrow(230, 160, 0, -44))],
)

def run(Page):
    """Checks that every language says the same things with the same sources, then writes the pages."""
    pages = [Page(l) for l in (sys.argv[1:] or FM.LANGS)]
    shape = lambda v: {k: shape(x) for k, x in v.items()} if isinstance(v, dict) else [shape(x) for x in v] if isinstance(v, (list, tuple)) else (sorted(re.findall(r'\[[a-z0-9]+\]', v)), v.count('{}')) if isinstance(v, str) else v
    base = Page('en')
    for p in pages:
        for a, b in ((base.t, p.t), (base.n, p.n)):
            assert set(a) == set(b), (p.lang, set(a) ^ set(b))
            for k in a:
                assert shape(a[k]) == shape(b[k]) or k == 'nextn', (p.lang, k)     # same parts, same sources, in every language
    for p in pages:
        p.build()
        print(p.lang, len(p.used), 'sources')


if __name__ == '__main__':
    run(Page)
