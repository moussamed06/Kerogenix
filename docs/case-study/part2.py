from lib import *
from part1 import opener
C = 'The product, tested'
REG = [
 ('Moving through the site', [
  ('The well on the home page', 'Scrolled from the surface to 3,480 m and back up, by day and by night', 'All scenes drawn, no script errors'),
  ('Auto-drill', 'Started it and measured the position four times', 'The page moves by itself'),
  ('Site search', 'Opened with Ctrl K, searched &ldquo;separator&rdquo;, opened the first result', '6 results, right page'),
  ('Light and dark', 'Switched on a specialty page, then reloaded', 'Changes, and is remembered'),
  ('Languages', 'Opened the calculators in four other languages', 'Translated; Arabic runs right to left'),
  ('Reduced motion', 'Asked the browser for less motion, on four pages', '0 animations running'),
  ('Keyboard entry', 'Pressed Tab, then Enter', '&ldquo;Skip to content&rdquo; appears and works')]),
 ('Practice', [
  ('Calculators', 'Hydrostatic pressure for 10 ppg mud at 10,000 ft', '5,200 psi, as worked by hand'),
  ('Unit switch', 'Changed oilfield units to metric', 'Inputs and results convert'),
  ('Flashcards', 'Turned a card, rated it &ldquo;Good&rdquo;', 'Next card shown, progress stored'),
  ('Career quiz', 'Answered all eight questions', 'A specialty and three first steps'),
  ('PetroBowl round', 'Buzzed in the middle of a question', 'Answer, source and self-marking'),
  ('PetroBowl for two teams', 'Started a match', 'Two buzzers, two scores'),
  ('PetroBowl bonus', 'Started a bonus round', 'A calculation question appears'),
  ('Mock exam', 'Handed in a paper of 20 questions', 'Score by part and by topic'),
  ('Exam code', 'Entered one paper&rsquo;s code in a second window', 'The same first question')]),
 ('Study', [
  ('Glossary search', 'Typed &ldquo;porosity&rdquo;', 'The list narrows to the matching terms'),
  ('Software list', 'Filtered 58 programs by &ldquo;open-source&rdquo;', '20 remain'),
  ('Book search', 'Searched the textbook for &ldquo;vitrinite&rdquo;', 'Finds text, tables and glossary'),
  ('Book pages', 'Opened a chapter and its figures', 'Figures and captions shown'),
  ('My progress', 'Read a page, then opened the progress page', 'Suggests finishing that page'),
  ('Offline, a page seen before', 'Cut the connection, opened the glossary', 'Opens, and its search works'),
  ('Offline, a page not seen', 'Opened another page without a connection', 'A clear &ldquo;No internet connection&rdquo; page')]),
 ('See', [
  ('Field Lab, 3D views', 'Overview, rig and subsurface', 'All three drawn'),
  ('Field Lab, tour', 'Started &ldquo;How a well is built&rdquo;', 'The first step opens'),
  ('Field Lab, well logs', 'Opened the panel for seven wells', 'Curves drawn'),
  ('Field Lab, production', 'Opened the history', 'Six quantities to choose from'),
  ('Field Lab, exercise', 'Opened &ldquo;Where would you shoot?&rdquo;', '18 blocks of rock to choose from'),
  ('3D journey, routes', 'Followed oil, gas and jet fuel', 'All three run'),
  ('3D journey, views', 'Close up, X-ray and ride along', 'All three run'),
  ('CO&#8322; and oil', 'Injected CO&#8322; with the pointer, opened a risk marker', 'The plume grows; text and source shown')])]
NF = sum(len(g[1]) for g in REG)
def reg_table(g): return f'<h2>{g[0]}</h2>' + table(['Function', 'What we did', 'What happened'], [[a, b, '<span class="ok"></span>' + c] for a, b, c in g[1]], 'reg', [25, 40, 35])

def product(langs):
    opener(2, 'd20', 'The product, tested', 'Every page opened. Every main function used. Faults included.', 'wh', 'c2')
    pg(T('One site, five ways in.', 'Learn, practise, see, look around, take it with you.', 'Kerogenix began on 4 December 2026. The first question for a visitor is where to begin, so the site is described here in the order a student uses it.') +
       '<div class="map">' + ''.join(f'<section><h3>{h}</h3><ul>' + ''.join(f'<li>{x}</li>' for x in L) + f'</ul></section>' for h, L in [
        ('Learn', ['What petroleum engineering is', 'Seven specialties', 'Glossary, 227 terms', 'Textbook, 21 chapters', 'Software list, 58 programs', 'Learning roadmap']),
        ('Practise', ['10 calculators', 'Flashcards', 'Mock exam', 'PetroBowl, 70 questions', 'Career quiz', 'My progress']),
        ('See', ['Digital Field Lab', '3D journey', 'CO&#8322; and oil, three scenes', 'The code behind the site', 'The well on the home page']),
        ('Look around', ['Countries', '40 companies', 'Three energy futures', 'Influence, sustainability', 'AI in the industry', 'Careers and opportunities', 'All sources']),
        ('Take it', ['Offline pages', 'Lesson sheets with answers', 'Textbook as a PDF', 'Code guide as a PDF', 'Light and dark'])]) + '</div>' +
       '<h2>How much is in each language</h2>' +
       table(['Pages', 'English', 'French', 'Arabic', 'German', 'Spanish'], langs, 'num', [35, 13, 13, 13, 13, 13]) +
       '<p class="note">Pages in the public site map. The Field Lab, its lesson sheets, the CO&#8322; scenes and the code page are in English only. The online textbook is in English, French and Arabic; its PDF edition has 510 pages.</p>', C, id='c2b')
    pg(T('The home page is a well.', 'You drill it by scrolling.', 'Most subject sites open with a menu. Kerogenix opens with the thing itself: a rig, a drill bit, and 3,480 metres of rock.') +
       '<div class="strip">' + ''.join(fig(a, b) for a, b in [('h-l00', 'Surface. The rig stands in a desert'), ('h-l01', '73 m. The first, widest pipe'), ('h-l02', '1,159 m. Casing holds weak shale'), ('h-l05', '3,407 m. The well is lined'), ('h-l06', '3,185 m. Oil between sand grains'), ('h-l07', 'Oil rises to the surface')]) + '</div>' +
       row('<h3>What it teaches</h3><p>The order of the work: conductor, casing, open hole, perforation, flow. The depths, pipe sizes and names on the way are the ones used in the trade. Each stop leads to one part of the site.</p>',
           '<h3>What it costs</h3><p>It is the heaviest page: 2.2 MB on a phone, more than twice the home page of either close rival. A student on a slow connection meets the heaviest page first. This is the most useful speed work left to do.</p>'), C)
    pg(T('Learn:', 'seven specialties, one shared vocabulary.') +
       '<div class="grid7">' + ''.join(fig('sp-' + a, b) for a, b in [('geoscience', 'Geoscience'), ('reservoir', 'Reservoir'), ('drilling', 'Drilling'), ('completions', 'Completions'), ('production', 'Production'), ('midstream', 'Midstream'), ('hse', 'Health, safety, environment')]) +
       '<div class="say"><p>Each specialty opens with its own painted scene, then daily work, tools, first steps and sources.</p></div></div>' +
       row('<h3>Glossary</h3><p>227 terms in plain words, searchable, linked to each other and used again by the flashcards and the exam.</p>', '<h3>Software list</h3><p>58 programs by specialty and licence. 20 are open source, so a student without a budget can begin.</p>', '<h3>Roadmap</h3><p>10 foundations, three levels for each specialty, and 17 credentials with a note on what costs money.</p>') +
       fig('tools', 'The software list, filtered to open source. A student can copy the install command.', style='height:66mm'), C)
    pg(T('A 510-page textbook,', 'free, and open to search.', '&ldquo;Petroleum Geology, Mineralogy and Petrography&rdquo; has 21 chapters, exercises and a glossary. It is a book to read online and a PDF to keep.') +
       row(fig('book-010', 'A chapter opening, PDF edition', 'sheet'), fig('book-303', 'A worked figure with its margin terms', 'sheet'), fig('book-338', 'Planning a well', 'sheet')) +
       row('<h3>Why it matters here</h3><p>A site of short pages can look thin to a lecturer. The book gives it depth: basins, source rocks, petrography, seismic data, logs, well planning and case studies, with references at the end of each chapter.</p>',
           '<h3>What it still needs</h3><p>An outside reader. The book has not been reviewed by a geologist who did not work on it. Until that happens it should be offered as reading support, not as a course text.</p>') +
       fig('book-search', 'Searching the whole book for &ldquo;vitrinite&rdquo;: the results come from the text, the tables and the glossary.', style='height:60mm'), C)
    pg(T('Practise:', 'ten calculators that show their working.') +
       fig('calc-kill', 'Equivalent circulating density and kill mud weight. The chart moves with the numbers, so the student sees why the answer changes.', style='height:98mm') +
       row('<h3>What they cover</h3><p>Hydrostatic pressure, mud weight, circulating density, kill sheet, annular velocity, oil and gas in place, radial flow, production decline and API gravity.</p>',
           '<h3>What makes them useful</h3><p>Each shows the formula, the units, a field tip and a live chart. Oilfield and metric units switch at one touch. They keep working offline.</p>',
           '<h3>Where rivals do more</h3><p>PetroQube lists 101 calculators and Drilling Manual 75. Ten is enough to teach the ideas. It is not enough to be a working reference.</p>') + '<p class="pull small">0.052 &times; 10 ppg &times; 10,000 ft = 5,200 psi. We worked it by hand, and the site gave the same answer.</p>', C)
    pg(T('From a card a day', 'to a full mock exam.') +
       row(fig('flash-back', 'Flashcards: 227 terms, each back after 1 to 90 days', style='height:51.4mm'), fig('exam', 'Mock exam: definitions, short answers, calculations, with a clock', style='height:51.4mm')) +
       row('<h3>Flashcards</h3><p>The student rates each answer. A missed card returns the same day; a known one moves down through 3, 7, 16, 35 and 90 days. Each level is drawn as a casing point in a well.</p>',
           '<h3>Mock exam</h3><p>The site builds a paper from the topics chosen, marks it, and lists what to read again. A short code recreates the same paper on any device.</p>') +
       fig('exam-result', 'After the exam: the score by part, by topic, and what to read again. We chose the first option each time, on purpose.', style='height:72mm') +
       '<p class="pull small">A lecturer can write one code on the board and give the whole room the same paper. No account is needed.</p>', C)
    pg(T('PetroBowl practice,', 'alone or team against team.', 'PetroBowl is the student quiz competition of the SPE. Kerogenix offers independent practice for it: 56 toss-up questions and 14 bonus questions, with a source for each answer.') +
       row(fig('bowl2', 'A match for two teams on one screen. The question is read out word by word, and either team can buzz.', style='height:56mm'), fig('bowl-answer', 'After the buzz: the answer, other accepted answers, the reason and the source.', style='height:56mm')) +
       row('<h3>Career quiz</h3><p>Eight questions with no right answer lead to one of seven specialties, with a typical day and three first steps. The page says it is a starting point, not a verdict.</p>',
           '<h3>My progress</h3><p>The pages a student has read drill a small well. It is kept on the student&rsquo;s own device and can be erased there. The site has no accounts to lose or to protect.</p>') +
       row(fig('quiz', 'Quiz result', style='height:51.4mm'), fig('progress', 'Progress as a well', style='height:51.4mm')), C)
    pg(T('See: a real oil field', 'in three dimensions, from its own data.', 'Volve is a North Sea oil field that produced from 2008 to 2016. Its operator published about 40,000 files so that students could work on a real case. [33] The Digital Field Lab puts a part of them in a browser.') +
       fig('lab2', 'The top of the Volve reservoir and the wells that reach it, built from the published data. Colour shows depth.', style='height:96mm') +
       row('<h3>What is in it</h3><ul><li>Seven wells, their paths and their logs</li><li>Eight years of monthly production</li><li>The operator&rsquo;s simulation model, 183,545 active cells</li><li>Tours of the field, a well and its logs</li></ul>',
           '<h3>How it is honest</h3><ul><li>Each item is marked as measured, interpreted, simulated or drawn.</li><li>Sources and assumptions are listed on the page.</li><li>One of its own checks does not pass, and the page says so.</li></ul>',
           '<h3>Who else shows Volve</h3><p>Others have built production dashboards and 3D plots from the same data, mostly as code for engineers. [34] We found no other guided lesson for students, but we may have missed one.</p>'), C)
    pg(T('You make the call.', 'The exercise that uses all of it.', 'It is early 2008. Well F-12 is lined with steel, and no oil can get in yet. The student reads the real logs and decides where to shoot holes through the pipe.') +
       fig('lab5', 'Real logs of the well through the reservoir sandstone. The student ticks blocks of rock, then compares the choice with what the operator did.', style='height:104mm') +
       table(['Log', 'What the student looks for'], [['Gamma ray', 'Low values: clean sand. High values: shale, which hardly lets fluid through'], ['Resistivity', 'High values in clean sand suggest oil. Salt water conducts and reads low'], ['Porosity and water', 'Much pore space with little water in it'], ['Permeability', 'How easily fluid will flow to the well']], cols=[27, 73]) +
       row('<h3>Why it matters</h3><p>It asks for a decision, not a definition. The student has to weigh shale, water, porosity and flow together, as an engineer does, and can then see what was really done.</p>',
           '<h3>In a classroom</h3><p>Four printable sheets with answer keys go with the Field Lab: the field, the well, the logs and this exercise. A fifth goes with the 3D journey. They need one screen for a whole class.</p>'), C)
    pg(T('From the drill to the car.', 'One parcel of oil, followed without a cut.') +
       fig('j-separator', 'Inside the separator: gas above, oil in the middle, water below. The student&rsquo;s own drop of oil glows orange from rock to engine.', style='height:88mm') +
       '<div class="row4">' + ''.join(fig(a, b) for a, b in [('j-pore', 'Between the grains'), ('j-perforations', 'Into the well'), ('j-column', 'Refinery column'), ('j-engine', 'Engine')]) + '</div>' +
       row('<h3>Five routes</h3><p>Oil in nine stops, gas in eight, water in three, jet fuel in five and diesel in five.</p>', '<h3>Four ways to look</h3><p>The whole journey, close up, X-ray, or riding along inside the pipe.</p>', '<h3>Made for teaching</h3><p>Teacher mode shows large text and a question at each stop. The journey runs in all five languages.</p>'), C)
    pg(T('Two more things to look at,', 'and eight pages around the subject.') +
       row(fig('co2-1', 'CO&#8322; and oil: the pointer injects gas and the oil moves', style='height:51.4mm'), fig('code', 'The code page: a block of rock drawn from the site&rsquo;s own code', style='height:51.4mm')) +
       row('<p>Three scenes show what CO&#8322; injection can do, what it can store, and seven risks of oil, each with its source. A site about oil that shows a burning flare and a spill earns more trust than one that does not.</p>',
           '<p>The code page explains the 35 tools and libraries behind the site, for students who want to build. It has a PDF guide in a light and a dark edition.</p>') +
       '<div class="row4 r8">' + ''.join(fig('pg-' + a, b) for a, b in [('what-is', 'What it is'), ('countries', 'Countries'), ('leaders', 'Companies'), ('future', 'Three futures'), ('influence', 'Influence'), ('sustainability', 'Sustainability'), ('ai', 'AI'), ('sources', 'Sources')]) + '</div>' +
       '<p>The industry pages share one form: a technical drawing first, then the facts with their dates, then what to remember. The page of sources lists the links behind the site&rsquo;s data files, by file and by date.</p>', C)
    pg(T('Five languages, two lights.', 'The same page, made to belong.') +
       row(phone('ka', 'Arabic: the page mirrors, and the drawings are labelled again'), phone('kc', 'English, the same page'), phone('kj', '3D journey on a phone'), phone('kf', 'Field Lab on a phone')) +
       row(fig('spec-light', 'Light', style='height:51.4mm'), fig('spec-dark', 'Dark: not inverted, but redrawn as night', style='height:51.4mm')) +
       row('<h3>Done well</h3><p>Arabic is laid out from right to left, including its drawings. The same address exists in each language, so a class can switch without getting lost.</p>', '<h3>Not yet done</h3><p>No native speaker has checked the translations. In a technical subject, one wrong term can mislead. The Field Lab is still in English only.</p>'), C)
    pg(T('Effects and animations.', 'Each one, and the reason for it.', 'Motion is easy to add and hard to justify. We listed each effect we saw and asked what a student gets from it.') +
       table(['Effect', 'Where', 'What it is for'], [
        ['Scroll drills the well', 'Home', 'Turns depth into something you feel; shows the order of the work'],
        ['Rig in true perspective, by day and by night', 'Home', 'The derrick turns and grows as you approach'],
        ['Zoom into the pores', 'Home', 'Corrects a common mistake: oil lies between grains, not in a lake'],
        ['Moving header drawings', 'Specialties', 'A small scene for each job; decoration, kept slow'],
        ['Moving logo bands', 'Home', 'Decoration, but also the heaviest link to outside sites'],
        ['Decoding text and a character-drawn rock', 'Code page', 'Shows that a picture can be built from code'],
        ['Buzzer ring and word-by-word reading', 'PetroBowl', 'Recreates the pressure of a match'],
        ['Live charts', 'Calculators', 'Shows the cause and the result together'],
        ['CO&#8322; plume that follows the pointer', 'CO&#8322; and oil', 'The student causes the effect'],
        ['Flow through the wells, month by month', 'Field Lab', 'Eight years of production in a minute'],
        ['Glowing parcel, X-ray, ride along', '3D journey', 'Keeps one thing in view through a complex plant'],
        ['A well that deepens as you read', 'My progress', 'A reason to come back'],
       ], cls='tight', cols=[33, 17, 50]) +
       row('<h3>Verdict</h3><p>Ten of the twelve teach something or guide the student. Two are decoration. That is a good balance, and the logo bands are the ones to change.</p>', '<h3>For people who want less motion</h3><p>When the browser asks for reduced motion, we measured no running animation on the four pages tested. The home page then works as a page to read.</p>'), C)
    pg(T('Function register.', f'{NF} functions, used one by one.') + reg_table(REG[0]) + reg_table(REG[1]), C, 'dense')
    pg(T('Function register,', 'continued.') + reg_table(REG[2]) + reg_table(REG[3]) +
       '<p class="note">Not tested: how smooth the 3D pages are on a cheap phone, other browsers than Chromium, a screen reader used by a person, and the water and diesel routes of the journey.</p>', C, 'dense')
    pg(T('What the audit found wrong.', 'Nothing broken, four things to fix.', 'All 239 pages opened without a script error, a broken image of the site&rsquo;s own, or sideways scrolling on a phone. One page timed out under load and opened when tried alone. The faults are of another kind.') +
       table(['Finding', 'Why it matters', 'What to do'], [
        ['<b>Other sites set cookies through Kerogenix.</b> Company and tool logos are loaded from outside servers. The home page contacted 15 of them, and they set up to 6 cookies.', 'The site counts visits without cookies and says so. That is true, but a visitor still receives cookies from others. This weakens a real strength.', 'Store the logos on the site itself. Check each owner&rsquo;s logo rules first.'],
        ['<b>The home page is heavy.</b> 2.2 MB and over 110 requests on a phone.', 'Those with the slowest connections wait longest.', 'Load the logo bands and far scenes only when needed. Aim for less than 1 MB.'],
        ['<b>Most depth is in English.</b> The Field Lab and the lesson sheets have no French or Arabic edition.', 'The best part is closed to many of the students it is for.', 'Translate the four lesson sheets first, then the tours.'],
        ['<b>No outside review.</b> No petroleum engineer, no native speaker, no class.', 'No lecturer can recommend content on design alone.', 'See the plan in chapter 4.']], cls='soft', cols=[38, 32, 30]) +
       row('<h3>Outside links</h3><p>Of 189 links to other sites, 158 answered normally. 22 refused our automated visit, as many large sites do. The other nine were two font addresses that are not pages, servers that failed or timed out, and one refusal of another kind. We could not confirm those 31 by script; they need a click by hand.</p>',
           '<h3>Accessibility</h3><p>Seven of eight pages had no automated finding. The home page had one, on contrast. We measured the pixels: the text stands at least 8.7 to 1 against the drawn sky, well above the 4.5 required. The tool had read the wrong background. Automated checks find only part of the barriers people meet.</p>') + '<p class="pull small">None of the four needs a new feature.</p>', C, id='wrong')
