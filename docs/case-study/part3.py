from lib import *
from part1 import opener
C = 'The competition'
# 1 found, .5 in part, 0 not found, None not checked
COLS = ['Kerogenix', 'Oil &amp; Gas Library', 'PetroPrep', 'PetroQube', 'Drilling Manual', 'SLB Glossary', 'OpenLab']
M = [
 ('Learning', [
  ('Lessons or explanations to read', [1, 1, .5, 1, 1, 0, .5]),
  ('Video lectures', [0, 1, 1, .5, 0, 0, 0]),
  ('Glossary', [1, 1, 1, 0, None, 1, 0]),
  ('Complete textbook', [1, .5, 0, 0, 0, 0, 0]),
  ('Career guidance', [1, 0, 1, 0, .5, 0, 0])]),
 ('Practice', [
  ('Calculators', [1, 1, 1, 1, 1, 0, 0]),
  ('Practice questions', [1, 1, 1, .5, 1, 0, 0]),
  ('Timed or full mock exam', [1, 0, 1, 0, .5, 0, 0]),
  ('Spaced review', [1, 0, 1, 0, 0, 0, 0]),
  ('Team match on one screen', [1, 0, 0, 0, 0, 0, 0]),
  ('Certificate of completion', [0, 1, 1, 0, 0, 0, 0])]),
 ('Seeing and doing', [
  ('3D scenes', [1, 0, .5, 1, 0, 0, .5]),
  ('Equipment or drilling simulator', [0, 1, 1, .5, 0, 0, 1]),
  ('A real field, from published data', [1, .5, 0, 0, 0, 0, 0])]),
 ('Access', [
  ('Free to use', [1, 1, 1, 1, 1, 1, .5]),
  ('Most functions without an account', [1, 1, .5, 1, 1, 1, 0]),
  ('A page seen before opens offline', [1, 0, .5, 0, None, 0, None]),
  ('Full site in more than one language', [.5, 1, .5, 0, 0, 1, 0])])]
LANG = [5, 3, 1, 1, 1, 2, 1]
def dot(v):
    if v is None: return '<span class="nc" title="not checked">&ndash;</span>'
    return {1: '<span class="d f" title="found"></span>', .5: '<span class="d h" title="in part"></span>', 0: '<span class="d" title="not found"></span>'}[v]
def matrix():
    h = '<table class="mx"><thead><tr><th></th>' + ''.join(f'<th scope="col"{" class=me" if i == 0 else ""}><span>{c}</span></th>' for i, c in enumerate(COLS)) + '</tr></thead>'
    for g, rows in M:
        h += f'<tbody><tr class="g"><th colspan="8">{g}</th></tr>' + ''.join(f'<tr><th scope="row">{a}</th>' + ''.join(f'<td{" class=me" if i == 0 else ""}>{dot(x)}</td>' for i, x in enumerate(v)) + '</tr>' for a, v in rows) + '</tbody>'
    return h + '</table>'
def breadth():  # learning, practice and seeing rows only; None counts as 0
    return [sum((r[1][i] or 0) for g in M[:3] for r in g[1]) for i in range(7)]
def bench(B, keys, k, unit, **kw):
    d = sorted([(n, B[i][k]) for n, i in keys], key=lambda x: x[1]); return bars(d, max(x[1] for x in d) * 1.05, unit, hi=('Kerogenix',), rh=20, w=300, lab=104, **kw)

def rivals(B):
    opener(4, 'd30', 'The competition', 'Fourteen other ways to learn the same subject, from free to several thousand dollars.', 'wh', 'c4')
    pg(T('Fourteen alternatives in five groups.', '', 'A student does not choose between websites only. A video, a paid course and a phone app all compete for the same evening.') +
       table(['Group', 'Who', 'What they do best', 'Price to a student'], [
        ['Free learning platforms', 'Oil &amp; Gas Library [16]<br>PetroPrep [17]<br>PetroQube [18]', 'Teach step by step, with simulators, questions or calculators', 'Free'],
        ['Reference works', 'SLB Energy Glossary [21]<br>PetroWiki, by the SPE [22, 23]<br>Drilling Manual [19]<br>Drilling Formulas [20]', 'Answer one question quickly and with authority', 'Free'],
        ['Open courses', 'IFP School online course [25]<br>Penn State open courses [27]<br>Alison [28]', 'A university or a course company behind the content', 'Free to study; Alison sells certificates'],
        ['Simulator', 'OpenLab Drilling, by NORCE [24]', 'Research-grade drilling simulation in a browser', 'Free for 15 minutes; more on request'],
        ['Paid training', 'IHRDC [29]<br>Oilfield Basics [30]<br>Uptainers [31]', 'Structured courses and certificates for working people', '$99 to $499 a course; Uptainers prices in local currency']], cols=[17, 30, 31, 22]) +
       row('<h3>How they were chosen</h3><p>We searched in English, French and Arabic for free and paid ways to learn petroleum engineering, and kept those a student could begin today or would meet first in a search. Six of the most comparable are set beside Kerogenix feature by feature.</p>',
           '<h3>Left out on purpose</h3><p>Professional software such as reservoir simulators, which are work tools and not lessons. Phone apps and card decks were seen in the search but not tested, and private channels and groups cannot be compared fairly.</p>') + '<h2>Languages offered, seven comparable sites</h2>' + bars(sorted(zip(COLS, LANG), key=lambda x: -x[1]), 5.5, hi=('Kerogenix',), rh=20) + '<p class="note">Kerogenix offers some pages in English only: see page <b data-ref="c2b"></b>. PetroPrep adds Arabic terms to an English glossary.</p>', C)
    pg(T('Oil &amp; Gas Library.', 'The closest rival, and a good one.', 'A free platform run by an independent team in Algeria. It grew from a video channel and now teaches in Arabic, French and English. [16]') +
       row(phone('og', 'Home page, in English'), phone('oj', 'The separator simulator'),
           facts(('37', 'long lessons, with 61 short videos'), ('6', 'operational simulators, from the wellhead to coiled tubing'), ('101', 'free books and references'), ('44', 'glossary terms, English and Arabic')) , cols='1fr 1fr 1.55fr', cls='prof') +
       row('<h3>Better than Kerogenix</h3><ul><li>Real operating simulators: start the flow, jam a valve, watch the pressure respond.</li><li>Teachers&rsquo; voices, in Arabic, on video.</li><li>An audience: it states over 200,000 followers and 14,096 visitors from 133 countries.</li><li>Tools that open a student&rsquo;s own well log file.</li></ul>',
           '<h3>Where Kerogenix has more</h3><ul><li>Depth in geology: a complete textbook and 227 terms against 44.</li><li>A guided real field, and a journey from rock to engine.</li><li>A full mock exam and team play.</li><li>German and Spanish. Pages that open offline: its glossary did not in our test.</li></ul>') +
       '<p class="pull small">It rules out any claim that Kerogenix is alone in teaching this subject free, in Arabic and French. It is also the most natural partner: its strength is video and simulators, ours is data, geology and practice.</p>', C)
    pg(T('PetroPrep.', 'The strongest at exam practice.', 'A free English-language platform of video courses, question banks and career tools, aimed first at Egypt, where its company directory is. [17]') +
       row(phone('pp', 'Home page'), phone('pl', 'Labs and simulators'),
           facts(('133', 'video lectures, 167 hours in five courses'), ('2,702', 'practice questions'), ('468', 'glossary terms, with the Arabic term'), ('12', 'labs, all open without an account')), cols='1fr 1fr 1.55fr', cls='prof') +
       row('<h3>Better than Kerogenix</h3><ul><li>Complete video courses, with a quiz after each lecture.</li><li>Well control practice in the style of the IWCF certificate, with timed mocks.</li><li>A career centre: CV builder, hiring tests, interview practice.</li><li>A lighter home page: 0.8 MB against 2.2 MB on a phone.</li></ul>',
           '<h3>Where Kerogenix has more</h3><ul><li>Everything is open without an account. PetroPrep asks for one, free, for most lectures, its training bank and review cards.</li><li>Five languages.</li><li>A real field, a textbook, team matches.</li><li>Offline reading. PetroPrep&rsquo;s page opened without a connection but its terms did not load.</li></ul>') +
       '<p class="pull small">A student preparing for a well control certificate should use PetroPrep. Kerogenix should say so, and link to it.</p>', C)
    pg(T('Reference works and calculators.', 'Hard to beat at one thing each.') +
       table(['Name', 'What it offers', 'Against Kerogenix'], [
        ['SLB Energy Glossary [21]', 'More than 4,800 definitions, in English and Spanish, published by a large service company', '21 times more terms, and far more authority. Ours are shorter and connected to practice.'],
        ['PetroWiki [22, 23]', 'Built on the SPE&rsquo;s seven-volume handbook. More than 2,000 pages in 2016, with 225,000 visitors a month then. Now a reference-only part of OnePetro', 'The authority for working engineers. It explains; it does not train or test.'],
        ['PetroQube [18]', '101 calculators, five 3D browser games, news and live channels', 'Ten times more calculators. The games are simplified models, not real data.'],
        ['Drilling Manual [19]', '75 calculation sheets, field guides, 234 well control questions', 'Deeper on drilling. No other specialty at the same level. 76 cookies on the first page.'],
        ['Drilling Formulas [20]', 'A long-running blog and a free spreadsheet of formulas', 'Written by people who work on rigs, which Kerogenix cannot say.']], cols=[22, 42, 36]) +
       '<h2>Number of glossary terms</h2>' + bars([('SLB Energy Glossary', 4800, '4,800+'), ('PetroPrep', 468), ('Kerogenix', 227), ('Oil &amp; Gas Library', 44)], 4800, hi=('Kerogenix',)) +
       '<p class="note">Numbers stated by each site, except Kerogenix, which was counted.</p>' +
       '<h3>The lesson</h3><p>Size is already won by others. A Kerogenix glossary of 5,000 terms would be a worse copy. A glossary of 227 terms that is clear in five languages and feeds the cards, the exam and the book is a different product.</p>', C)
    pg(T('Open courses and a simulator.', 'Strong names, narrow doors.') +
       table(['Name', 'What it offers', 'Limits for a student today'], [
        ['IFP School, &ldquo;Oil and Gas: from exploration to distribution&rdquo; [25, 26]', 'A free four-week course with a certificate. Nearly 70,000 people from more than 150 countries took it in 2015, 2016 and 2017', 'A course directory lists it as not currently offered'],
        ['Penn State open courses [27]', 'University course notes, free to read and reuse under a licence, such as PNG 520 on fluid behaviour', 'Text at graduate level, in English. The course we opened is marked archived'],
        ['Alison [28]', 'A free introduction to petroleum engineering of 6 to 10 hours; 11,690 people enrolled', 'Taught in English. The certificate is sold'],
        ['OpenLab Drilling [24]', 'Simulates a well with professional models, with links to Python and MATLAB. Used in lectures in Norway', '15 minutes free; an academic offer of three hours through a contact form']], cols=[27, 41, 32]) +
       row('<h3>What they prove</h3><p>The French school&rsquo;s course is the best evidence of demand in this study. Tens of thousands of people wanted a free, clear introduction to oil and gas, taught in English with French subtitles.</p>',
           '<h3>What they leave open</h3><p>A course that runs in sessions ends. A simulator that needs a contract is used by a few. A site that is always open, and needs nothing, fills the time in between.</p>') +
       fig('j-tanker', 'The IFP School course ran from exploration to distribution. The Kerogenix journey covers the same chain and does not close.', style='height:80mm'), C)
    pg(T('What it costs to learn.', 'Free is now normal. That is not an advantage.') +
       '<h2>Price of one course or one year, in US dollars</h2>' +
       bars([('Kerogenix', 0, 'free'), ('Oil &amp; Gas Library', 0, 'free'), ('PetroPrep', 0, 'free'), ('PetroQube', 0, 'free'), ('SPE student membership', 25, '5 to 25 a year [32]'), ('Oilfield Basics, Midstream 101', 99, '99 [30]'), ('IHRDC, one online course', 125, '125 [29]'), ('Oilfield Basics, Upstream 101', 499, '499 [30]')], 520, hi=('Kerogenix',), lab=215) +
       '<p class="note">Prices for one person, read on 24 December 2026. The SPE fee depends on the country and comes from a search extract. Classroom courses for professionals cost thousands of dollars and are not drawn: we could not open their price pages.</p>' +
       row('<h3>What people pay for</h3><p>The paid providers do not sell information, which is free everywhere. They sell a certificate an employer knows, a teacher who answers, and a timetable. Kerogenix offers none of the three.</p>',
           '<h3>What follows from that</h3><p>&ldquo;Free&rdquo; is the price of entry, not a reason to choose. Any income should come from services to institutions, where paying is normal, and never from closing what is open to students.</p>') +
       table(['If a student wants', 'The best choice we found'], [
        ['A certificate for well control', 'An accredited training centre, after practice on PetroPrep'],
        ['A lecture in Arabic', 'Oil &amp; Gas Library'],
        ['A formula at the rig site', 'Drilling Manual, PetroQube'],
        ['The accepted definition of a term', 'SLB Energy Glossary, PetroWiki'],
        ['To understand a whole field and test themselves in a team', 'Kerogenix']], cols=[45, 55]), C)
    pg(T('Feature by feature.', 'Seven comparable sites.') + matrix() +
       '<div class="key mk"><span><span class="d f"></span>Found</span><span><span class="d h"></span>In part</span><span><span class="d"></span>Not found in the pages opened</span><span><span class="nc">&ndash;</span>Not checked</span></div>' +
       '<p class="note"><b>In part</b> means: a player for others&rsquo; videos (PetroQube); links to books and a viewer for the student&rsquo;s own logs (Oil &amp; Gas Library); an account needed for many functions, Arabic terms only, a page that opens offline without its content, one 3D object (PetroPrep); games instead of simulators (PetroQube); tests with a score (Drilling Manual); some pages in English only (Kerogenix). PetroWiki refused our browser, so it is not here.</p>' +
       '<p class="note"><b>Read with care.</b> We chose the rows. We kept those where Kerogenix has nothing, but a rival would choose others, such as hours of video or number of questions.</p>', C)
    K = [('Kerogenix', 'kerogenix'), ('Oil &amp; Gas Lib.', 'ogl'), ('PetroPrep', 'petroprep'), ('PetroQube', 'petroquble'), ('SLB Glossary', 'slb'), ('Penn State', 'psu'), ('Uptainers', 'uptainers'), ('IHRDC', 'ihrdc'), ('Oilfield Basics', 'oilfieldbasics'), ('OpenLab', 'openlab'), ('Drilling Manual', 'drillingmanual'), ('Drilling Formulas', 'drillingformulas')]
    pg(T('The same phone, the same script.', 'Twelve home pages measured.', 'Each home page was opened once on a phone-sized screen with nothing accepted or refused. The figures change from day to day; the order of size matters more than the digits.') +
       row('<h2>Data loaded, KB</h2>' + bench(B, K, 'kb', ''), '<h2>Servers contacted</h2>' + bench(B, K, 'hosts', '')) +
       row('<h2>Cookies before any choice</h2>' + bench(B, K, 'cookies', ''), '<h2>Accessibility rules failed</h2>' + bench(B, K, 'axeRules', '')) +
       row('<h3>What it shows</h3><p>Kerogenix is in the middle for weight and in the lower half for servers, behind both close rivals on each. PetroPrep sets no cookie and contacts four servers: it is the one to match.</p>',
           '<h3>What it does not show</h3><p>Automated rules find only part of what makes a page hard to use, and the one failure counted for Kerogenix was a false alarm (see page <b data-ref="wrong"></b>). Others may have false alarms too. We did not check theirs.</p>'), C)
