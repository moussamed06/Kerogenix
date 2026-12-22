"""Builds kerogenix-portfolio.html; make.mjs prints it to PDF. Run: python3 docs/portfolio/build.py && node docs/portfolio/make.mjs"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import figures as F

CSS = '''
@font-face { font-family: Inter; src: url(fonts/Inter-Regular.ttf) } @font-face { font-family: Inter; font-weight: 600; src: url(fonts/Inter-SemiBold.ttf) }
@font-face { font-family: 'Inter Display'; font-weight: 300; src: url(fonts/InterDisplay-Light.ttf) } @font-face { font-family: 'Inter Display'; src: url(fonts/InterDisplay-Regular.ttf) }
@page { size: 210mm 297mm; margin: 0 } * { box-sizing: border-box; margin: 0 }
body { font: 400 9.1pt/1.56 Inter, sans-serif; color: #1f1f1d; background: #fcfcfb; -webkit-print-color-adjust: exact;  }
.p { position: relative; width: 210mm; height: 297mm; padding: 30mm 18mm 22mm; overflow: hidden; break-after: page; background: #fcfcfb; display: flex; flex-direction: column }
.p:last-child { break-after: auto }
.hd { position: absolute; top: 12mm; left: 18mm; right: 18mm; display: flex; justify-content: space-between; font-size: 7.4pt; color: #5b5a55; border-top: .25mm solid #1f1f1d; padding-top: 1.8mm }
.hd b { color: #1f1f1d; font-weight: 600 } .ft { position: absolute; bottom: 10mm; right: 18mm; font-size: 7.4pt; color: #5b5a55 }
h1, h2 { font-family: "Inter Display", Inter, sans-serif; font-weight: 300; letter-spacing: -.021em; text-wrap: balance }
h2 { font-size: 27pt; line-height: 1.12; max-width: 160mm; margin-bottom: 6mm } b { font-weight: 600 } h3 { font-size: 9.1pt; font-weight: 600; margin-bottom: .8mm }
p + p { margin-top: 2.4mm } .two > p, .three > p { margin-top: 0 } .big { font-size: 8.8pt; line-height: 1.5 } .big td { padding: 2.5mm 4mm 2.5mm 0 } .two { display: grid; grid-template-columns: 1fr 1fr; gap: 9mm } .three { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7mm } .lead { font: 400 12pt/1.5 "Inter Display", Inter; max-width: 150mm; margin-bottom: 7mm; text-wrap: pretty }
figure { margin: 6mm 0 } figcaption { font-size: 7.4pt; line-height: 1.5; color: #5b5a55; margin-top: 2.2mm; max-width: 160mm } figcaption b { color: #1f1f1d; font-weight: 600 } .fig { display: block; font-family: Inter, sans-serif }
table { width: 100%; border-collapse: collapse; font-size: 8pt; line-height: 1.45 } th { text-align: left; font-weight: 600; border-bottom: .25mm solid #1f1f1d; padding: 0 3mm 1.4mm 0; vertical-align: bottom } td { border-bottom: .15mm solid #c9c7c0; padding: 1.7mm 3mm 1.7mm 0; vertical-align: top } .n { text-align: right; font-variant-numeric: tabular-nums } td:last-child, th:last-child { padding-right: 0 }
.nums { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0 6mm } .nums div { border-top: .25mm solid #1f1f1d; padding: 2mm 0 5mm } .nums b { display: block; font: 300 20pt/1.2 "Inter Display", Inter; letter-spacing: -.02em } .nums span { font-size: 7.8pt; line-height: 1.4; display: block; color: #5b5a55 }
.toc { font-size: 9.1pt } .toc { font-size: 8.4pt } .toc td { padding: 1.05mm 0 } .push { margin-top: auto } .shot { width: 100%; display: block } .cls td:first-child { width: 30mm; font-weight: 600 }
.cover { padding: 0; } .cover .t { padding: 16mm 18mm 0; height: 87mm } .cover h1 { font-size: 62pt; line-height: 1; letter-spacing: -.035em } .cover .s { font: 400 13.5pt/1.4 "Inter Display", Inter; margin-top: 5mm; max-width: 140mm } .cover .m { position: absolute; top: 72mm; left: 18mm; right: 18mm; display: flex; justify-content: space-between; font-size: 8pt; color: #5b5a55 } .cover svg { position: absolute; bottom: 0; left: 0 }
.src { font-size: 7.6pt; line-height: 1.5; columns: 2; column-gap: 9mm; padding-left: 5mm } .src li { break-inside: avoid; margin-bottom: 1.5mm; overflow-wrap: anywhere }
'''
pages, toc = [], []
def page(part, title, body, short=None):
    pages.append((part, title, body)); toc.append((short or title, len(pages) + 1))
fig = lambda s, cap: f'<figure>{s}<figcaption>{cap}</figcaption></figure>'
img = lambda *a: f'<img class="shot" alt="" src="{F.shot(*a)}">'
def tab(head, rows, num=(), cls=''):
    c = lambda i: ' class="n"' if i in num else ''
    return f'<table class="{cls}"><thead><tr>' + ''.join(f'<th{c(i)}>{h}</th>' for i, h in enumerate(head)) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td{c(i)}>{v}</td>' for i, v in enumerate(r)) + '</tr>' for r in rows) + '</tbody></table>'

G, E, D = 'The geology', 'The engineering', 'Position and direction'

page('The project', 'A guide, a textbook and a real oil field', f'''
<div class="two"><div><p>Kerogenix teaches petroleum engineering in four connected parts. The guide explains the profession. The textbook teaches the geology. The Digital Field Lab opens a real field. The journey follows the oil itself.</p>
<p>The field is Volve, an oil field in the Norwegian North Sea. It produced from 2008 to 2016. In 2018 its operator, Equinor, and the licence partners released about 40,000 files from it, so that students could train on real data [1, 2].</p>
<p>The files are open, but they are not easy to open. They come in the formats of professional software: survey databases, interpretation grids, well logs, and the binary output of a reservoir simulator. A student needs the software, and the experience, before seeing anything.</p>
<p>The Field Lab removes that step. It reads the source files, checks them, and puts the field in a web page. The student turns the reservoir, follows seven wells down to it, plays nine years of production month by month, and compares the operator’s simulation with what was measured.</p></div>
<div>{F.location()}<p style="font-size:7.4pt;line-height:1.5;color:#5b5a55;margin-top:2.2mm"><b style="color:#1f1f1d">Figure 1.</b> Location. Distances run to the nearest land, from the full coastline. WGS 84 / UTM 31N. Sources: Natural Earth; Norwegian Offshore Directorate.</p></div></div>
<div style="margin-top:7mm">{tab(['Part', 'What it is', 'State', 'Pages'], [['The guide', 'A public website: the profession, study tools, calculators, careers', 'Public', '4 to 7'], ['The textbook', '510 pages of petroleum geology, mineralogy and petrography', 'Public, first edition', '8'], ['The Digital Field Lab', 'The Volve field in 3D, from its open data', 'First milestone built and reviewed; not yet public', 'NUM_LAB0 to NUM_LAB1'], ['The journey', 'A 3D film the reader can stop and turn: from the drill to the car', 'All nine stops built; not yet public', 'NUM_JOURNEY, NUM_JOURNE2']], cls='cls')}</div>
<div class="push">{tab(['Volve in brief', ''], [['Position', '58.44° N, 1.89° E; 196.5 km from Norway, 234.2 km from the United Kingdom'], ['Water depth at the platform', '91 m'], ['Reservoir', 'Hugin Formation, sandstone; its top is 2,818 m below sea level at well F-12'], ['Production', '10.07 million Sm³ of oil by the regulator’s figures, 2008 to 2016'], ['Wells in the lab', 'Five oil producers and two water injectors, one of which also produced for 129 days in 2016']], cls='cls')}</div>''', 'The project and the field')


def plate(path, cap, box=None, w=1500, style='margin:0'):
    """A picture with its caption. Plates number themselves in reading order."""
    return f'<figure style="{style}">{img(path, box, w)}<figcaption><b>Plate @@.</b> {cap}</figcaption></figure>'
S = '../portfolio/shots/'
A = 'The guide'

page(A, 'A free guide that opens like a well', f'''
<div style="display:grid;grid-template-columns:74mm 1fr;gap:10mm;align-items:start;margin-bottom:8mm">{plate(S + 'home.jpg', 'The well of the home page near total depth: a typical one, drawn to explain. Its logs are illustrative. The perforations are drawn early, to mark the target; on a real well they come after drilling.', (18, 0, 758, 1136))}
<div><p>Kerogenix began on 4 December 2026 as a website for students who are choosing or starting petroleum engineering. It is public and free. It asks for no account and shows no advertising.</p>
<p>The pages read like a set of engineering drawings. Each has a sheet number and a title block, and each specialty opens with its own drawing.</p>
<p>The home page is a well. As the reader scrolls, the bit goes down, the casing strings are set, and a gamma ray and a resistivity log draw themselves beside the hole. Most chapters open at a casing shoe, one opens at the pay zone, and the last at total depth.</p>
<p>The idea is simple: a student who has scrolled through the site once has already seen the casing strings go in, from the widest to the narrowest, and where the pay zone lies.</p></div></div>
<div>{tab(['Contents', '', 'Page'], [
['Petroleum engineering', 'What it is, its history, and its seven specialties, each with its drawing, tasks, courses and employers', '5'],
['Study tools', '227 glossary terms with flashcards, a buzzer game for contests, a quiz to choose a specialty', '6'],
['Practice', 'Ten calculators, a study roadmap of 78 items, 17 professional credentials, 58 software tools', '7'],
['The industry', '40 companies, four country rankings, careers, sustainability, artificial intelligence, and what comes next', '7'],
['The book', 'A university textbook of petroleum geology, online and in print form', '8'],
], cls='cls')}</div>
<div class="three push"><div><h3>Five languages</h3><p>English, French, Arabic, German and Spanish. Arabic pages run from right to left. The book is in the first three.</p></div><div><h3>Sources in the open</h3><p>About 180 different source links are gathered on one page. The roadmap and the calculators show their own.</p></div><div><h3>Plain technology</h3><p>The guide is plain web pages. Search, quiz, cards and calculators all run in the reader’s browser.</p></div></div>''', 'The guide')

SPEC = [('geoscience', 'Geoscience and petrophysics', 'Seismic section tied to the logs of a well'), ('reservoir', 'Reservoir', 'An injector, a producer and the flood front between them'), ('drilling', 'Drilling', 'Well path in plan and in section, with casing'),
        ('completions', 'Completions and stimulation', 'Horizontal well with three fracture stages'), ('production', 'Production', 'Inflow against outflow, and the operating point'), ('midstream', 'Midstream and processing', 'Separator, compressor and distillation'), ('hse', 'Health, safety and environment', 'Bow-tie: threats, barriers, consequences')]
page(A, 'Petroleum engineering, explained from the rock up', f'''
<div class="two" style="grid-template-columns:76mm 1fr;align-items:start"><div><p>The guide starts with one definition: petroleum engineering applies engineering principles to find, evaluate, develop and produce oil and natural gas from reservoirs below ground.</p>
<p>It then shows why oil is there at all. Five things must come together: a source rock, a reservoir rock, a seal, a trap and a path for the oil to move. The well comes last. A student sees the geology before any machine.</p>
<p>A short history follows, from Drake’s well of 1859 to the oil shock of 1973. Its dates are still being checked against primary sources.</p></div>
{plate(S + 'what.jpg', 'The petroleum system in one drawing, from the page “What is petroleum engineering?” Drawn to explain; the well is wider than scale.')}</div>
<h3 style="margin:7mm 0 3mm">Seven specialties, each with its signature drawing</h3>
<div class="three" style="gap:6mm 7mm">{''.join(f'<figure style="margin:0"><img class="shot" alt="" src="{F.shot(S + "sp-" + k + ".jpg", (0, 12, 1100, 552), 760)}"><figcaption style="margin-top:1mm"><b>{n}.</b> {d}.</figcaption></figure>' for k, n, d in SPEC)}<div style="grid-column:span 2"><p>These are the drawings that engineers in each field use to think and to talk to each other. Every specialty page also gives a typical working week, the university courses to take, the software in use, the credentials to look up and the kind of employer.</p><p>Order follows the barrel: find it, reach it, produce it, move it. Safety runs across all of them, so it has a page and a drawing of its own.</p></div></div>
<p style="font-size:7.4pt;line-height:1.5;color:#5b5a55;margin-top:4mm"><b style="color:#1f1f1d">Plate @@.</b> The seven drawings as they stand on the site. All are illustrative.</p>''', 'Petroleum engineering explained')

page(A, 'Learning by recall, not by rereading', f'''
<div class="two"><p>The glossary holds 227 terms in plain words, each filed under a specialty or under general terms. The same terms make the flashcards. The student says the meaning aloud, turns the card, and rates the answer from “again” to “easy”.</p>
<p>The rating sets when the card returns. This is spaced repetition: the better a term is known, the longer the wait. The site names the levels after casing strings, so knowledge goes deeper like a well. The deepest level is the pay zone.</p></div>
{fig(F.recall(), '<b>Figure 2.</b> The seven levels of a flashcard and the days until it returns. A missed card comes back four cards later in the same session. Ten new cards a day by default. Values read from the program.')}
<div class="two" style="align-items:start;grid-template-columns:1fr 1fr">{plate(S + 'card.jpg', 'A card after it is turned. Progress stays in the reader’s own browser; nothing is sent anywhere.')}
<div><h3>The career quiz</h3><p>Eight short questions ask how the reader likes to work, where, and on what. The answers are scored together and point to one of the seven specialties, with first steps to take this week. The page calls it a starting point, not a verdict.</p>
<h3 style="margin-top:5mm">The glossary</h3><p>Terms can be searched, filtered by specialty and opened by letter. Almost all link to related terms, so a reader who looks up “basin” is led to “source rock”.</p></div></div>
<div class="push"><h3 style="margin-bottom:2.4mm">Practice for the PetroBowl</h3><div class="two"><p>PetroBowl is the student contest of the Society of Petroleum Engineers, where teams race to a buzzer. The practice page follows the 2025 rules: a toss-up can be interrupted, a right answer scores 10 and a wrong one costs 5. Bonus questions against the clock are extra practice; the current contest uses toss-ups only.</p>
<p>The game is finished: timing, scoring, one specialty or all seven, and rounds of up to 40 questions once the bank is large enough. Its question bank is not. The 30 questions in it now are placeholders to be replaced by written and checked ones. See page LIMITS.</p></div></div>''', 'Flashcards, quizzes and glossary')

page(A, 'From the formula to the first job', f'''
<div class="two"><p>Ten calculators cover the numbers a student meets most. Each one starts with a worked example, shows its formula and adds a tip from the field, so the method is learned with the answer. Units switch between oilfield and SI at any time.</p>
<p>They are for learning. The page tells the reader to check any field decision against the company’s own procedures.</p></div>
{plate(S + 'calc.jpg', 'Two of the ten calculators, with their worked examples. Below the result: the formula, its units and a field tip.', style='margin:6mm 0 5mm')}
{tab(['Group', 'Calculators'], [['Drilling and well control', 'Hydrostatic pressure; mud weight from pore pressure; equivalent circulating density; kill sheet; annular velocity'], ['Reservoir', 'Oil in place; gas in place; radial flow to a well by Darcy’s law'], ['Production and fluids', 'Decline by the Arps equations; API gravity']], cls='cls')}
<div class="three push"><div><h3>The roadmap</h3><p>78 items: ten foundations, three levels in each specialty, and twelve practice projects. 17 credentials are listed, with the cost where the provider states one.</p></div>
<div><h3>The software</h3><p>58 tools, in the order that data passes through them, from seismic to plant design. 20 of them are open source, so a student can start without paying for one.</p></div>
<div><h3>The industry</h3><p>40 companies by type; the leading producers and holders of reserves; internships, scholarships and student chapters. The energy transition has pages of its own.</p></div></div>''', 'Calculators, roadmap and industry')

page(A, 'A university textbook, written for the project', f'''
<div style="display:grid;grid-template-columns:52mm 1fr;gap:9mm"><figure style="margin:0"><img class="shot" alt="" src="{F.shot(S + 'book-cover.jpg')}"></figure>
<div><p style="font:400 12pt/1.45 'Inter Display',Inter">Petroleum Geology, Mineralogy and Petrography: An Integrated University Textbook</p><p>First edition, December 2026. Scientific direction: Moussa Mohamed Sid’Ahmed, University of Nouakchott.</p>
<p style="margin-top:4mm">It runs from the composition of petroleum to the wellsite: basins, source rocks, reservoirs, traps, migration, seismic, prospects, drilling, mud logging, rock description, logs, safety. The Atlantic margin of Mauritania and the North Sea carry the examples, from Chinguetti and Greater Tortue Ahmeyim to Brent and Johan Sverdrup.</p>
<p>Every figure carries a tag: original, hypothetical, real data, or adapted from a published source. Invented numbers are marked as invented.</p></div></div>
<div class="nums" style="margin-top:8mm"><div><b>510</b><span>pages in the print edition</span></div><div><b>23</b><span>chapters: 21 of text, one of exercises, one glossary</span></div><div><b>85</b><span>worked examples, with 98 numbered equations</span></div><div><b>734</b><span>glossary terms, English and French</span></div></div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6mm">{''.join(f'<img class="shot" alt="" style="border:.15mm solid #c9c7c0" src="{F.shot(S + "book-" + p + ".jpg", (0, 40, 900, 1080), 800)}">' for p in ('010', '303', '338'))}</div>
<p style="font-size:7.4pt;line-height:1.5;color:#5b5a55;margin-top:2.2mm"><b style="color:#1f1f1d">Plate @@.</b> Top: the cover. Below: pages from chapter 1, chapter 12 (seismic, the tuning curve of a thin bed) and chapter 14 (the pressure window of a well).</p>
<div class="three push"><div><h3>One source, two editions</h3><p>One shared text produces the printed PDF and the web edition. A correction is made once and both are built again.</p></div><div><h3>Three languages online</h3><p>The web edition reads in English, French and Arabic, with search, light and dark themes, and 972 linked cross-references.</p></div><div><h3>Its limits</h3><p>The text was produced with an AI system under the author’s direction. No outside academic has reviewed it, and one part of Chapter 5 is still to be written. See page LIMITS.</p></div></div>''', 'The textbook')
page(G, 'From an ancient coast to 2.8 kilometres down', f'''
<div class="two"><p>The Hugin Formation is dated from the early Bathonian to the early Oxfordian, about 168 to 158 million years ago [3]. At F-12 it is overlain by the Heather Formation, then by Cretaceous and Paleocene chalk, and by more than two kilometres of mostly shale and sand laid down since.</p>
<p>We computed how it was buried. Each younger layer is removed in turn and the rocks below are allowed to expand, using published porosity and depth constants for shale, sand and chalk [4]. The calculation returns today’s well picks within 0.15 m, which tests its bookkeeping, not its geology.</p></div>
{fig(F.burial(), '<b>Figure 3.</b> Left: units at F-12, to scale. Right: a computed scenario, not Volve data. Blue band: Hugin; grey lines: bases of the other units; depth below the sea floor of the time. Dots: sand. Dashes: shale. Bricks: chalk. It is a minimum-burial scenario: no erosion is modelled, and water depth, sea level and isostasy are left out. Grey lines start when a unit is complete. Class: computed by Kerogenix from interpreted picks (Equinor) and published ages [3].')}
<div class="two push"><div><h3>What it shows</h3><p>The reservoir stayed shallow for most of its life. In this scenario it was only 332 m deep 72 million years ago. Most of its burial came later, under the last of the chalk, the Paleocene sands and the thick Hordaland and Nordland groups.</p></div>
<div><h3>What was left out</h3><p>Gauges in the wells record today’s temperature, but no primary source was found for the heat flow or the thermal history. The lab therefore shows no maturity history and no migration path. Regional source-rock values are shown, and are named as regional [5].</p></div></div>''', 'Stratigraphy and burial')

page(G, 'The reservoir, its thickness and its faults', f'''
<div class="two"><p>Equinor mapped the top and the base of the Hugin on the same seismic grid, with a node every 12.5 m. Their difference is the reservoir’s vertical thickness. We subtract node by node, with no smoothing and no interpolation.</p>
<p>At 1,301 of the 36,875 nodes the base lies above the top, which is impossible in the ground. We did not hide it. For 1,264 of them the two horizons already cross in two-way time, so the cause is the interpretation near a fault. For the other 37, almost zero in time, the depth conversion tips the sign.</p></div>
{fig(F.thickness(), '<b>Figure 4.</b> True vertical thickness of the Hugin in the 2.4 km scene block, with fault traces and well paths seen from above. Red marks negative values, kept as they are. Not stratigraphic thickness. ED50 / UTM 31N; grid north is up. Class: interpreted (Equinor); difference, traces and paths computed by Kerogenix.')}
<div class="two push"><div><h3>Faults</h3><p>The fault file holds 1,767 sticks, the short lines an interpreter draws on seismic sections, under 66 fault names. The lab crosses each fault with the horizon in two-way time and reads the depth from the operator’s own depth grid. No velocity model has to be invented. The traces are labelled “not all faults are mapped”.</p></div>
<div><h3>Tie to the wells</h3><p>All 26 sound picks inside the block fall within 6.93 m of their surface. The test is a check of consistency and position, not independent proof: such surfaces are usually tied to the same picks. Picks marked as faulted or not reached miss by up to 71 m and are listed, never moved.</p></div></div>''', 'Thickness and faults')

page(G, 'Reading the rock along one well', f'''
<div class="two"><p>Well logs are the closest look at the reservoir. In F-12 the gamma ray drops in the clean sand, and the resistivity is high where oil fills the pores. The lab draws the measured curves and Equinor’s own interpretation side by side, and says which is which.</p>
<p>Kerogenix computes no porosity, saturation or permeability. A test scans the code for such formulas and fails if one appears. Interpreted curves are Equinor’s and carry that name.</p></div>
{fig(F.logs(), '<b>Figure 5.</b> F-12 through the Hugin, shaded. Depth in metres along the well (MD), from the drill floor at 54.9 m above sea level. Density and neutron scales run in opposite directions, as is usual. Resistivity above 2,000 ohm·m, just above the Hugin, runs off the scale. Classes: measured, and interpreted by Equinor, as marked above each track.')}
<div class="two push"><div><h3>A gate for depth</h3><p>A log is only as good as its depth reference. Two heights for the drill floor are in circulation for these wells, 54.0 and 54.9 m. Of 31 log files, 13 state 54.9 m, and 7 are inferred to use it, because they start within 0.15 m of their own Hugin pick. The other 11 stay out of the lab, because their reference is not known.</p></div>
<div><h3>False data found</h3><p>The gamma ray of F-12 ends with 4,448 samples of exactly 100.669 API, which run below the bottom of the well. That is padding, not rock. The pipeline finds such runs, blanks them and records what it removed. The lab tells the reader.</p></div></div>''', 'Well logs')

page(G, 'Nine years of production, well by well', f'''
<div class="two"><p>Two wells, F-12 and F-14, gave most of the oil. As water moved in, its share of the liquid rose, and the later wells F-11 B, F-15 D and F-1 C were drilled into what was left. Water was injected through F-4 and F-5 to hold the pressure.</p>
<p>In the lab one slider moves the whole field through these months: wells appear when completed and go when plugged, arrows show flow in or out, and the charts follow.</p></div>
{fig(F.production(), '<b>Figure 6.</b> Oil rate and water cut at surface conditions. Class: measured for the field; the split between wells is allocated by the operator. Source: Volve production data, Equinor; charts by Kerogenix.')}
<div class="push"><h3 style="margin-bottom:2.4mm">Checked against the regulator’s yearly figures</h3>{tab(['Difference, file against regulator', '2008', '2009', '2010', '2011', '2012', '2013', '2014', '2015', '2016'], [['Oil, %', '−0.09', '−1.13', '−0.02', '0.00', '0.00', '0.00', '0.00', '0.00', '0.00'], ['Gas, %', '<b>+13.72</b>', '−1.15', '−0.02', '0.00', '0.00', '0.00', '−0.61', '0.00', '−0.12']], num=range(1, 10))}
<p style="margin-top:3.4mm">The 2008 gas figure stands out and its cause is not known. The file’s gas-oil ratio is smooth through that year, which points to how start-up gas was booked, but that is not proven. In 2009 the missing gas and oil have the same ratio as the field, as if one producing well were absent. The likely candidate is F-15 C, which the regulator lists and the file does not. The lab shows both differences.</p></div>''', 'Production history')

page(G, 'The operator’s model against the measurements', f'''
<div class="two"><p>Equinor delivered a full reservoir simulation with the data. The lab shows it whole: 183,545 cells, three properties, 29 dates. It is always marked “Simulation model output, not measurement”.</p>
<p>The oil rate cannot be used to judge this model. Its producers are given the measured rates, combined into one reservoir-volume rate, so the simulated oil rate stays close by construction. Water cut, gas-oil ratio and pressure can differ, and those are what we compare.</p></div>
{fig(F.match(), '<b>Figure 7.</b> Five producers, monthly. Black: measured. Blue: simulated by Equinor’s model. Pressure is not like for like: the model gives it at a reference depth, the file does not state the depth of the gauges. Pressure axis cut at 100 and 400 bar. The F-12 gauge stops in October 2010.')}
<div class="push">{tab(['RMS difference, mean bias', 'F-12', 'F-14', 'F-11 B', 'F-15 D', 'F-1 C'], [['Water cut, fraction', '0.075, +0.013', '0.030, −0.022', '0.051, −0.001', '0.181, +0.137', '0.213, −0.163'], ['Gas-oil ratio, Sm³/Sm³', '10.4, −3.1', '12.8, −7.8', '26.3, −25.8', '27.2, −23.9', '6.1, −2.2'], ['Bottom-hole pressure, bar', '17.4, +12.9', '17.4, +13.1', '34.2, +12.2', '52.6, +40.8', '81.5, +81.0']], num=range(1, 6))}
<p style="margin-top:3.4mm">Water cut matches well in F-12, F-14 and F-11 B, and poorly in F-15 D and F-1 C. Simulated pressure is too high in all five. The lesson for a student: a model can follow a field’s history overall and still miss single wells.</p></div>''', 'Model against measurement')

page(G, 'A check that failed, and is shown', f'''
<div class="two"><p>Before the model went into the lab we set a condition: the top of its grid should match Equinor’s mapped Top Hugin, with a median difference of 10 m or less. It does not. The median size is 15.2 m.</p>
<p>The large differences are not scattered. They lie along the north-west, north and south edges and in the south-east corner. In the middle of the block the two mostly agree. Both surfaces are Equinor’s, and we do not say which is right, or why they differ.</p></div>
{fig(F.vd7_map(), '<b>Figure 8.</b> Model grid top minus the official Top Hugin surface, 2,333 grid columns. Red: the model is deeper. Blue: the model is shallower. White strips hold no column centre. ED50 / UTM 31N, metres. Simulation model against interpreted surface, both Equinor; comparison by Kerogenix. This map is also the cover.')}
<div class="two push"><div><h3>What follows from it</h3><p>The model was accepted with conditions. While it is on screen the lab hides the mapped surface, never calls the model’s top “Top Hugin”, and states the difference in the legend. The threshold was not moved to turn a failure into a pass.</p></div>
<div><h3>Why this page exists</h3><p>A display that looks exact is easily believed. In this project a failed check is published with its size and its place on the map, so that a reader can judge how far to trust the picture.</p></div></div>''', 'A failed check')

page(E, 'Every value can be traced to a file', f'''
<div class="two"><p>The lab is two programs. A Python pipeline runs on the source files and writes small, checked data files. A TypeScript application draws them in the browser. No server computes anything while the student works.</p>
<p>The rule between them is strict: the application may show only what the pipeline published, and each object on screen must name its entry in a register of data. If a name is missing, the tests fail.</p></div>
{fig(F.flow(), '<b>Figure 9.</b> The path of the data. A file’s name contains the hash of its content, so a changed or damaged file cannot pass for the original.')}
<h3 style="margin:4mm 0 2.4mm">Five classes of data, marked on screen by shape and word, never by colour alone</h3>
{tab(['Class', 'Meaning', 'Example at Volve'], [['Measured', 'Recorded by an instrument or in the accounts', 'Gamma ray; monthly oil volume'], ['Interpreted', 'A specialist’s reading of measurements', 'Top Hugin surface; formation picks; porosity'], ['Computed', 'Calculated by Kerogenix, method stated', 'Well paths; fault traces; burial scenario'], ['Simulated', 'Output of the operator’s reservoir model', 'Pressure and saturation in 183,545 cells'], ['Illustrative', 'Drawn to explain; not to be measured from', 'The line to the storage vessel']], cls='cls')}
<div class="two push"><div><h3>One frame of reference</h3><p>The files mix two geodetic datums, two depth references and two norths. The 3D scene uses one frame: ED50 / UTM 31N and metres below sea level. The transform to today’s datum moves the surface position of each of the 22 F wellbores to within 5.3 cm of the regulator’s own position. True north and grid north differ by 0.948° here. Ignoring that would shift the wells 5 to 11 m at reservoir depth.</p></div>
<div><h3>Well paths</h3><p>Paths are computed from the drilling surveys by the minimum-curvature method, written for this project. The result reproduces the operator’s stored depth and position at the bottom of eight wellbores to under one millimetre. This tests our calculation against theirs; it is not an independent survey.</p></div></div>''', 'Architecture and provenance')

page(E, 'Reading a reservoir simulator’s files from first principles', f'''
<div class="two"><p>The model was delivered as output of Eclipse, a commercial simulator. Open-source readers exist, but under GPL or LGPL licences, which this project avoids. We wrote the readers ourselves: one for the binary files, one for the input deck, one for the grid.</p>
<p>The binary format is a chain of big-endian records, each framed by its own length, first laid out for Fortran. The grid file stores 680,400 cells one by one. Read naively that is 1.36 million separate reads. Ours maps the file into memory once and views it as a single strided array.</p></div>
<div class="two" style="margin:7mm 0 3mm;align-items:center"><figure style="margin:0">{F.corner()}<figcaption><b>Figure 10.</b> A corner-point cell, drawn to explain. Eight corners slide along four sloping pillars, so cells can follow dipping layers and break across faults.</figcaption></figure>
<div><h3>From cells to a picture</h3><p>Most simulator grids are not boxes. Each cell has eight corners, each free to move along its pillar, and neighbours need not touch. The viewer leaves out the faces that two cells share, and builds a slice when the student cuts the model along I, J or K.</p><p>Corner positions are stored as 32-bit floats measured from a local origin, which keeps them precise. A reviewer compared every corner of every published cell with the raw file. The largest error was 0.1 mm.</p></div></div>
{fig(F.cells(), '<b>Figure 11.</b> Cells in Equinor’s model. Class: simulated; counts by Kerogenix from the grid, the deck and the results.')}
<div class="two push"><div><h3>The puzzle of the missing cells</h3><p>The deck marks 386,892 cells active, yet the run kept 183,545. Nothing in the output says why. Thickness explained part of it and left 43,014 cells open. So we rebuilt each cell’s pore volume from the deck: its porosity, the volumes of the corner-point cells, and the correction factors for two regions and 16 boxes.</p></div>
<div><h3>The answer</h3><p>All 203,347 dropped cells fall below the deck’s limit of 50 m³ of pore volume at reservoir conditions, and no kept cell does. There is no exception either way. On the kept cells, where the simulator reports its own pore volume, the median ratio of ours to theirs is 1.000000.</p></div></div>''', 'Simulator files and geometry')

page(E, 'A reservoir model that fits in a web page', f'''
<div class="two"><p>The lab must open on an ordinary laptop and on a phone. Each kind of cost therefore has a limit, and an automatic test rejects a build that draws more than 15% slower than the last approved one. Nothing in the model is thinned or averaged to meet them.</p>
<p>The whole model is 31.65 MB in 267 files, but it is never sent at once. The student chooses the wells, the block or the whole field, and sees the size before the download starts.</p></div>
{fig(F.budgets(), '<b>Figure 12.</b> Budgets on the desktop tier. Phones and small graphics chips have half the triangles and two thirds of the draw calls. Each was measured at the stage that built the part, with software rendering; the slowdown is a paired comparison on one machine, three runs each. The slowdown was measured without the reservoir model on screen. This build has not been timed on a real device; see page LIMITS.')}
<div class="three"><div><h3>Adapts to the device</h3><p>The page times itself as it opens and picks a quality tier. Weak devices see the whole model as slices.</p></div><div><h3>Works without 3D</h3><p>Every panel also runs beside a flat drawing. If the graphics fail, the content stays.</p></div><div><h3>Cleans up</h3><p>Ten rounds of loading and removing the model leave the same 40 geometries in memory as before.</p></div></div>
<figure class="push" style="margin-bottom:0">{img('g4.5d/conversion/shots/pressure-whole-2016.png', (0, 210, 1690, 1000))}<figcaption><b>Plate @1@.</b> The whole reservoir model in the browser, coloured by oil-phase pressure, August 2016. Class: simulated, Equinor’s model as delivered.</figcaption></figure>''', 'Performance')

page(E, 'The lab as the student sees it', f'''
<figure style="margin:0">{img('g5/shots/wells-2014.png', (0, 60, 1690, 1215))}<figcaption><b>Plate @2@.</b> From the platform to the Hugin, seven wells on their surveyed paths, June 2014. True vertical scale. Paths computed; reservoir surface interpreted; ship at its registered length and beam; rig hull size not confirmed.</figcaption></figure>
<div class="two" style="margin-top:6mm"><figure style="margin:0">{img('g4.5d/conversion/shots/water-block-2016.png', (0, 0, 1712, 960), 1000)}<figcaption><b>Plate @3@.</b> Water saturation in the scene block, August 2016. Simulated.</figcaption></figure><figure style="margin:0">{img('g5/shots/tour-model.png', (0, 0, 2324, 1302), 1200)}<figcaption><b>Plate @4@.</b> Step 7 of the guided tour, “From reservoir to tanker”. Ten steps lead from the sandstone to the storage vessel. Each has one thing to look for.</figcaption></figure></div>
<div class="three push"><div><h3>To explore</h3><p>Seven wells, a month slider, ten production charts, a thickness map, fault traces, well logs and the simulation.</p></div><div><h3>To understand</h3><p>Thirteen cards explain each component: what it is, why it is there, how it works, and the case at Volve.</p></div><div><h3>To check</h3><p>Three questions with reasons, a full list of sources, and a table of each well’s name in every file.</p></div></div>''', 'The lab in use')

page(E, 'The journey: from the drill to the car', f'''
<div class="two"><p>The Field Lab shows one field as it is. The journey explains what happens to the oil. It is a 3D story in nine stops: reservoir, drilling, production, separation, transport, refinery, conversion, distribution, car. The reader follows one orange parcel of oil, and can pause, turn the model or play it faster.</p>
<p>All nine stops are built. This page shows the first three, down to the reservoir and back. Casing, cement, blowout preventer, tubing and Christmas tree appear in the order used on a well.</p></div>
{plate(S + 'journey-trap.jpg', '<b>Stop 1, reservoir.</b> Oil leaves the source rock, rises through the water-filled sandstone and gathers under the cap rock.', (0, 170, 2000, 690), 1900, style='margin:5mm 0 4mm')}
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4mm 6mm">{''.join(f'<figure style="margin:0"><img class="shot" alt="" src="{F.shot(S + "journey-" + k + ".jpg", b, 1100)}"><figcaption style="margin-top:1mm"><b>{n}</b> {d}</figcaption></figure>' for k, b, n, d in [('pore', (200, 140, 1100, 560), 'Stop 1.', 'Oil between the grains, each with its film of water.'), ('drilling', (180, 325, 1080, 745), 'Stop 2.', 'Mud goes down the pipe and lifts the rock chips.'), ('perforations', (200, 170, 1100, 590), 'Stop 3.', 'Holes through steel and cement let the oil in.'), ('tree', (180, 20, 1080, 440), 'Stop 3.', 'The Christmas tree and its choke control the flow.')])}</div>
<p style="font-size:7.4pt;line-height:1.5;color:#5b5a55;margin-top:2mm"><b style="color:#1f1f1d">Plate @@.</b> Four views from stops 1 to 3. The whole journey is a simplified model, not to scale, and says so on screen. It is not the Volve field.</p>
<div class="three push"><div><h3>Parts explain themselves</h3><p>A click on the bit, the packer or the choke opens a short note: what it is, a typical value with its source where one was found, and the lesson that goes further.</p></div><div><h3>The rock is a formula</h3><p>The ground and its grains are computed for each pixel. The same formula runs in the tests, which check that the parcel moves through the pores and not through a grain.</p></div><div><h3>Light to carry</h3><p>The whole journey is one file of 0.7 MB. Its resolution drops by itself when a device is slow. It has not been timed on real devices.</p></div></div>''', 'The journey, stops 1 to 3')

page(E, 'The journey: separator to engine', f'''
<div class="two"><p>Six more stops follow the oil out of the field. Each main vessel is cut through its axis, so the reader sees what happens inside: the layers in the separator, the wheel of the pump, the electric grids of the desalter, the trays of the column, the catalyst of the reformer.</p>
<p>The journey says plainly that only part of each barrel becomes gasoline. Kerosene, diesel, residue and LPG leave on their own ways. The parcel ends in the cylinder of an engine, on the power stroke, and the car drives away.</p></div>
{plate(S + 'journey-separator.jpg', '<b>Stop 4, separation.</b> Gas rises, water sinks, and the oil spills over the weir into its own compartment.', (60, 125, 1960, 755), 1900, style='margin:5mm 0 4mm')}
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4mm 6mm">{''.join(f'<figure style="margin:0"><img class="shot" alt="" src="{F.shot(S + "journey-" + k + ".jpg", b, 1100)}"><figcaption style="margin-top:1mm"><b>{n}</b> {d}</figcaption></figure>' for k, b, n, d in [('tanker', (0, 200, 1800, 1040), 'Stop 5.', 'A crude oil tanker between two terminals.'), ('column', (0, 250, 1800, 1090), 'Stop 6.', 'Furnace, column, condenser and stabiliser.'), ('reformer', (0, 20, 1800, 860), 'Stop 7.', 'A heater stands before each reactor.'), ('engine', (0, 20, 1800, 860), 'Stop 9.', 'Injection during the intake stroke.')])}</div>
<p style="font-size:7.4pt;line-height:1.5;color:#5b5a55;margin-top:2mm"><b style="color:#1f1f1d">Plate @@.</b> Four views from stops 5 to 9. A simplified model, not to scale.</p>
<div class="three push"><div><h3>See inside</h3><p>In the X-ray view, steel turns to dim glass. The route of the oil becomes one lit line from the well to the engine.</p></div><div><h3>Numbers with sources</h3><p>The notes give a value only where a source was read, such as OSHA, the US energy statistics or Britannica. The rest stays out.</p></div><div><h3>Reviewed, then corrected</h3><p>An AI reviewer checked stops 4 to 9 as a petroleum lecturer would. It found three technical errors and 17 smaller points. All 20 were applied and checked again.</p></div></div>''', 'The journey, stops 4 to 9')

page(E, 'Tested by machines, then doubted by reviewers', f'''
<div class="two"><p>Each stage of the work ends at a gate: a written report, checks written down in advance with any later change recorded, and a review by a separate AI reviewer that did not do the work. In the later stages the reviewer also recomputes results with its own code. Approval is the author’s. For the last stages it was given in advance, with the reports as the record.</p>
<p>The reviews have earned their place. In the final stage of this milestone the reviewer found seven errors serious enough to stop it. All seven were fixed, and the report lists them.</p></div>
<div class="nums" style="margin-top:8mm"><div><b>225</b><span>tests of the viewer</span></div><div><b>103</b><span>tests of the data pipeline, with all source files present</span></div><div><b>38</b><span>page states audited for accessibility, no violation found in the lab</span></div><div><b>6 of 6</b><span>automatic jobs passed on the final code, 22 December 2026</span></div></div>
<h3 style="margin:3mm 0 2.4mm">Errors the process caught</h3>
{tab(['Found', 'What was wrong', 'What changed'], [['False well paths', 'The pilot joined each well’s completion cells in grid order, which made zigzags in near-horizontal wells', 'Separate dots, labelled as not the path'], ['Incomplete explanation', 'The first account of the dropped cells ignored the deck’s editing section and found exceptions that do not exist', 'Factors applied; no exception left'], ['A blind instrument', 'The accessibility script read some labels from the wrong pixels, and most passed anyway', 'Rewritten; stops if a label is not where it was measured'], ['A wrong sentence', 'The tour said nobody can measure between the wells. Seismic does', 'Now says pressure cannot be measured directly there'], ['A skipped test', 'A rule for “documents only” changes misread long lists, so the speed test did not run', 'Rule fixed; test run and passed']], cls='cls big')}
<div class="two" style="margin-top:9mm"><div><h3>Accessibility</h3><p>The lab is audited in light and dark, on desktop and phone, against the WCAG rules that software can test. All controls work from the keyboard. Charts have text versions. Motion stops for readers who ask for less of it.</p></div>
<div><h3>Security and licences</h3><p>Every dependency is checked against public advisories when the code changes, and serious ones stop the build. When a picture library received an advisory with no fix, it was removed and replaced by a small reader of our own; the output was identical. No code under a GPL or LGPL licence is used.</p></div></div>''', 'Verification')

page(D, 'How Kerogenix differs', f'''
<p class="lead">Kerogenix does not compete with professional software, which does far more. It answers a different question: how can a student meet a real field, with nothing to install and nothing hidden?</p>
{tab(['Work', 'What it is', 'What sets Kerogenix apart'], [
['Petrel, SLB [6]', 'A commercial platform for geoscience and reservoir engineering, from interpretation to simulation', 'It explains a finished case; it does not build or run models. It needs only a browser'],
['ResInsight [7]', 'Open-source, cross-platform viewer for Eclipse models, developed by Ceetron Solutions with Equinor. Offers flow diagnostics and completion modelling that Kerogenix does not', 'One field, already prepared and explained for beginners, with its geology, logs and production in place'],
['Webviz components, Equinor [8]', 'Open-source web components for subsurface grids, horizons, wells and logs. The closest technology we found', 'Webviz supplies building blocks for dashboards. Kerogenix is a finished lesson with its own sources and checks'],
['GeologiQ, InformatiQ [9]', '3D “field digital twin” built with game technology, reported in use on several Norwegian fields', 'Its users are field teams and their colleagues. Kerogenix is for students, on public data'],
['PetroQube [10]', 'Free 3D browser games on geosteering, reservoir management and more; states that they are not field models', 'Shares the browser and the audience. Kerogenix uses the data of a real field'],
['Research on Volve [11, 12]', 'Papers and theses that use the data to test methods, for example simulation and machine learning', 'They answer a research question. Kerogenix makes the field itself explorable'],
], cls='big')}
<div class="two" style="margin-top:9mm"><div><h3>What we found, and did not</h3><p>In a short web search on 22 December 2026 we found browser viewers, teaching games and studies of Volve. We found no public site that brings Volve’s geology, logs, production and full simulation model together in one teaching tool. The search was not a systematic review, and such a site may exist.</p></div>
<div><h3>The distinctive part</h3><p>Three habits, more than any single feature: each value carries its class and source; checks are written down before the work, and later changes to them are recorded with a reason; and failures are shown to the reader. These are ordinary in good engineering. They are less common in teaching material.</p></div></div>''', 'How Kerogenix differs')

page(D, 'What is not yet proven', f'''
<p class="lead">A technical reader should know where the ground is soft. These points are open today.</p>
{tab(['Open point', 'State', 'Who can close it'], [
['Petroleum engineering review', 'The cards, tour, journey and calculations have been checked by automated reviewers. No independent petroleum engineer has signed them off', 'A lecturer or practising engineer'],
['The textbook', 'No outside academic has reviewed it. Part 5B of Chapter 5 is not written, and 452 notes that marked a statement for checking were removed; those statements have not been checked again since', 'A geology lecturer; the author'],
['PetroBowl questions', 'The game works; its 30 questions are placeholders', 'The author, with a checker'],
['Use by students', 'No classroom trial yet. We make no claim that Kerogenix improves learning', 'A course or study group'],
['Speed on real devices', 'An earlier, lighter build held about 60 frames a second on an iPhone 17 and about 160 on a gaming laptop. The present build, with the reservoir model, has been timed only with software rendering. No low-end device has been tested', 'Anyone with a phone and the preview'],
['Screen readers', 'Automatic checks pass. VoiceOver and NVDA have not been tried by hand', 'A user of either'],
['Translations', 'The site exists in five languages and the book in three; no native speaker is on record as having checked them', 'Native speakers'],
['Gas in 2008', '13.7% above the regulator’s figure, cause unknown', 'The regulator’s monthly records'],
['Model against surface', 'Median difference 15.2 m against a limit of 10 m, cause unknown', 'Someone who knows the 2016 model'],
['Licence text', 'The grant of use is on record; the full licence page could not be saved by the tool used', 'The author'],
], cls='cls')}
<div class="two" style="margin-top:9mm"><div><h3>Limits by design</h3><p>The Field Lab covers one block, 2.4 by 2.4 km, and the wells of the final development. It shows no temperature or maturity history. It runs no simulation of its own. Its single forecast, a decline curve for F-14, is dashed, boxed and marked “not Volve data”.</p></div>
<div><h3>How the work was done</h3><p>Moussa Mohamed Sid’Ahmed directs the project: the aim, the scope, the rules and the approval of each stage. The website, the text and figures of the book, the code, the data pipeline, the reviews and this document were produced with Claude, an AI system made by Anthropic, under that direction. We state this so that the work can be judged for what it is.</p></div></div>''', 'Open points and method')

page(D, 'Where it is heading', f'''
<p class="lead">The guide and the book are public. The Field Lab has made one field visible and checkable. The main next steps go deeper into the wells, then let the student change something and see what follows.</p>
{tab(['Step', 'What it adds', 'What it depends on'], [
['<b>Release</b>', 'The Field Lab joins the public website, in the menu and the list of sources, in five languages', 'The author’s decision; the human checks'],
['<b>The journey</b>', 'Speed tests on real phones and laptops, a check by a petroleum engineer, then a place on the website', 'The author’s decision; the human checks'],
['<b>The guide and the book</b>', 'A real, checked PetroBowl question bank; the missing part of Chapter 5; an academic review of the text', 'A reviewer from a university'],
['<b>Milestone 2</b><br>Wells in depth', 'Well schematics with casing and completion; more log tracks; formation tops for each well; more guided tours', 'An inventory of the well technical data'],
['<b>Milestone 3</b><br>Engineering sandbox', 'Material balance, inflow and outflow of a well, and simple waterflood cases that the student can alter. All synthetic, and marked so', 'Closed-form solutions to test each one against'],
['<b>Milestone 4</b><br>Volumes and seismic', 'Property volumes and slices; a small part of the seismic survey; a newer graphics path with the present one as a fallback', 'A licence and cost decision for seismic: one survey alone is a 2.8 TB archive'],
['<b>Milestone 5</b><br>A second field', 'Huldra, a gas field, as a contrast to Volve. Built from regulator data, with its geology declared illustrative', 'Milestones 1 to 4'],
], cls='big')}
<div style="margin-top:11mm"><h3 style="margin-bottom:2.4mm">Where a university could help</h3><div class="three"><p><b>Review.</b> A petroleum geologist on one chapter of the book, or an engineer on the cards and the comparison on page MATCH.</p><p><b>Trial.</b> One class that uses the lab for a session, with questions before and after, so that its value can be measured and not assumed.</p><p><b>Direction.</b> Advice on which exercise in the Milestone 3 sandbox would serve a real course first.</p></div></div>''', 'Direction')

page(D, 'Sources and credits', '''
<ol class="src">
<li>Equinor. Volve field data set. equinor.com/energy/volve-data-sharing. Read 22 December 2026.</li>
<li>Equinor. Disclosing all Volve data. Press release, 14 June 2018. equinor.com/news/archive/14jun2018-disclosing-volve-data.</li>
<li>NW European Stratigraphic Lexicon, which reproduces the bulletins of the Norwegian Petroleum Directorate; Norwegian Offshore Directorate factpages; International Chronostratigraphic Chart, v2024-12.</li>
<li>Sclater, J. G. and Christie, P. A. F. (1980). J. Geophys. Res. 85(B7), 3711–3739. doi:10.1029/JB085iB07p03711. The constants were checked in secondary sources; the paper itself was not read.</li>
<li>Justwan, H. (2006). The Petroleum Systems of the South Viking Graben, Norway. PhD thesis, University of Bergen.</li>
<li>SLB. Petrel subsurface software, product page. slb.com. Read 22 December 2026.</li>
<li>ResInsight. About. resinsight.org/about. Read 22 December 2026.</li>
<li>Equinor. webviz-subsurface-components. github.com/equinor/webviz-subsurface-components. Read 22 December 2026.</li>
<li>Geo365. All you need is a Field Digital Twin. 14 March 2023. geo365.no.</li>
<li>PetroQube. Games. petroqube.com/games.html. Read 22 December 2026.</li>
<li>Data-Driven Reduced-Order Models for Volve Field Using Reservoir Simulation and Physics-Informed Machine Learning Techniques. SPE Reservoir Evaluation &amp; Engineering 26(03), 780. onepetro.org. Only its listing was read.</li>
<li>Reservoir Simulation of the Volve Oil field using AI-based Top-Down Modeling Approach. Dissertation, West Virginia University. researchrepository.wvu.edu. Only its listing was read.</li>
<li>Society of Petroleum Engineers. PetroBowl rules, 2025 edition, as followed by the practice page.</li>
<li>SLB. Oilfield Glossary and Oilfield Review, for typical values in the journey’s notes, which link every source they use.</li>
</ol>
<div class="two" style="margin-top:9mm"><div><h3>Data</h3><p>Volve data © Equinor and the former Volve licence partners, used under the Equinor Open Data Licence. Regulator’s data: Norwegian Offshore Directorate, NLOD 2.0. Coastline: Natural Earth, public domain. Seabed in Plates @2@ and @4@: EMODnet Bathymetry Consortium, CC BY 4.0.</p></div>
<div><h3>Independence</h3><p>Kerogenix is an independent student project. Neither Equinor nor any other company or authority named here has sponsored, reviewed or endorsed it. Product names belong to their owners and are used only to identify them.</p></div></div>
<div class="two" style="margin-top:7mm"><div><h3>Evidence</h3><p>Figures for the checks come from the project’s gate reports G1 to G5, kept with the code. Counts for the guide and the book were taken from the site’s own files on 22 December 2026. Figures 1 to 9, 11 and 12 are drawn by a script from the published data files, the site’s own program and those reports, so they can be made again.</p></div>
<div><h3>Units</h3><p>Sm³: cubic metre at standard surface conditions. mD: millidarcy. MD: depth measured along the well. TVT: true vertical thickness. RMS: root mean square. Ma: million years ago.</p></div></div>
<div class="push" style="border-top:.25mm solid #1f1f1d;padding-top:3mm;display:flex;justify-content:space-between;font-size:8pt"><span><b style="font-weight:600">Kerogenix</b><br>Moussa Mohamed Sid’Ahmed</span><span style="text-align:right">kerogenix.vercel.app<br>December 2026</span></div>''', 'Sources and credits')

n0 = 2  # cover and summary come first
num = {t: i + 1 for t, i in toc}
summary = f'''<h2>From the first lesson to a real oil field</h2>
<p class="lead">Kerogenix is a free teaching project for petroleum engineering: a guide in five languages, a university textbook, and a Digital Field Lab that turns the open data of a real field into a 3D model in which every value shows where it came from.</p>
<div class="nums"><div><b>510</b><span>pages of textbook, in 23 chapters</span></div><div><b>227</b><span>terms to learn with flashcards</span></div><div><b>10</b><span>calculators, each with its method</span></div><div><b>5</b><span>languages on the site, three for the book</span></div>
<div><b>7</b><span>real wells on their surveyed paths</span></div><div><b>183,545</b><span>cells of the operator’s reservoir model, none thinned</span></div><div><b>112</b><span>months of field history, 2007 to 2016</span></div><div><b>328</b><span>automated tests of the Field Lab</span></div></div>
<div class="two" style="margin-top:3mm"><div><h3>How to read this document</h3><p>The first part presents the guide and the textbook, which are public today. The Field Lab and the journey are not public yet. The second is geology: the age and burial of a real reservoir, its faults, logs and production, and how well the operator’s model matches it. The third is engineering: how the files were read, checked, compressed and drawn for an ordinary browser, and the 3D journey that follows the oil.</p>
<p>It is written for engineers and lecturers. It also states what failed, what is unproven, and what comes next.</p></div>
<table class="toc"><tbody>TOC</tbody></table></div>'''
allp = [('Summary', None, summary)] + pages
rows, part = '', ''
for i, (t, _) in enumerate(toc): rows += f'<tr><td>{t}</td><td class="n">{i + 3}</td></tr>'
at = lambda t: 3 + [x for x, _ in toc].index(t)
ref = {'LIMITS': 3 + [t for t, _ in toc].index('Open points and method'), 'MATCH': 3 + [t for t, _ in toc].index('Model against measurement')}
html = f'''<!doctype html><html lang="en"><meta charset="utf-8"><title>Kerogenix: a petroleum engineering guide, a textbook and a real oil field</title><style>{CSS}</style><body>
<section class="p cover"><div class="t"><h1>Kerogenix</h1><p class="s">A petroleum engineering guide, a university textbook and a real oil field rebuilt from its own data, made for the browser</p></div><div class="m"><span>Moussa Mohamed Sid’Ahmed</span><span>December 2026</span></div>{F.cover()}</section>'''
for i, (part, title, body) in enumerate(allp):
    for k, v in ref.items(): body = body.replace(f'page {k}', f'page {v}')
    body = body.replace('TOC', rows) if i == 0 else f'<h2>{title}</h2>{body}'
    html += f'<section class="p"><div class="hd"><b>Kerogenix</b><span>{part}</span></div>{body}<div class="ft">{i + 2}</div></section>'
import re
for k, v in {'LAB0': at('Stratigraphy and burial'), 'LAB1': at('The lab in use'), 'JOURNE2': at('The journey, stops 4 to 9'), 'JOURNEY': at('The journey, stops 1 to 3')}.items(): html = html.replace(f'NUM_{k}', str(v))
nth = iter(range(1, 99)); old = {}
def number(m):  # plates count themselves in reading order; @2@ in running text refers back to a named one
    n = next(nth)
    if m[1]: old[m[1]] = n
    return f'Plate {n}.'
html = re.sub(r'Plate @(\d?)@\.', number, html)
html = re.sub(r'@(\d)@', lambda m: str(old[m[1]]), html)
html = re.sub(r'\bF-(?=\d)', 'F\u2011', html)  # keep well names on one line
Path(__file__).with_name('kerogenix-portfolio.html').write_text(html + '</body></html>')
print(len(allp) + 1, 'pages')
