from lib import *
from part1 import opener
from part3 import breadth, COLS, LANG
C = 'The position'
def posmap():
    b = breadth(); W, H, L, B = 600, 330, 56, 40
    X = lambda v: L + v / 14 * (W - L - 20); Y = lambda v: H - B - v / 5.6 * (H - B - 14)
    s = ''.join(f'<path d="M{X(i):.0f} 10V{H-B}" class="gr"/><text x="{X(i):.0f}" y="{H-B+17}" text-anchor="middle" class="t">{i}</text>' for i in range(0, 15, 2))
    s += ''.join(f'<path d="M{L} {Y(i):.0f}H{W-20}" class="gr"/><text x="{L-10}" y="{Y(i)+4:.0f}" text-anchor="end" class="t">{i}</text>' for i in range(1, 6))
    s += f'<path d="M{L} 10V{H-B}H{W-20}" fill="none" stroke="#14131a" stroke-width=".9"/><text x="{W-20}" y="{H-4}" text-anchor="end" class="t">Learning, practice and seeing features found, out of 14</text><text x="{L+6}" y="20" class="t">Languages</text>'
    off = {'Drilling Manual': (0, 20, 'middle'), 'PetroQube': (0, -12, 'middle'), 'PetroPrep': (0, -13, 'middle')}
    for n, x, y in zip(COLS, b, LANG):
        dx, dy, a = off.get(n, (12, 4, 'start')); k = n == 'Kerogenix'
        if k: dx, dy, a = -14, 5, 'end'
        s += f'<circle cx="{X(x):.1f}" cy="{Y(y):.1f}" r="{8 if k else 6}" fill="{"#ff5600" if k else "#0007cb"}" stroke="#fffdf8" stroke-width="2"/><text x="{X(x)+dx:.1f}" y="{Y(y)+dy:.1f}" text-anchor="{a}" class="l{" b" if k else ""}">{n}</text>'
    return f'<svg class="ch map2" viewBox="0 0 {W} {H}" role="img">{s}</svg>'
def gantt():
    R = [('Host logos and fonts on the site', 0, 1), ('Lighter home page, under 1 MB', 0, 2), ('Licence, introduction and link for the public code', 0, 1), ('Expert review, first 100 terms and all calculators', 1, 4), ('French and Arabic language review', 1, 4), ('Translate four lesson sheets', 2, 4), ('Prepare the pilot with one lecturer', 2, 4), ('Six-week pilot', 4, 6), ('Publish the result', 6, 7), ('Field Lab in French and Arabic', 6, 9), ('Second class, or a partner site', 8, 11), ('Yearly review: continue, change or stop', 11, 12)]
    W, L, h = 660, 292, 24; u = (W - L) / 12
    s = ''.join(f'<text x="{L+(i+.5)*u:.0f}" y="12" text-anchor="middle" class="t">{i+1}</text><path d="M{L+i*u:.1f} 20V{20+len(R)*h}" class="gr"/>' for i in range(12))
    for i, (n, a, b) in enumerate(R):
        y = 20 + i * h; c = '#ff5600' if 'pilot' in n.lower() or 'review' in n.lower() else '#0007cb'
        s += f'<text x="{L-10}" y="{y+16}" text-anchor="end" class="l">{n}</text><rect x="{L+a*u+1:.1f}" y="{y+6}" width="{(b-a)*u-2:.1f}" height="12" rx="2" fill="{c}"/>'
    return f'<svg class="ch" viewBox="0 0 {W} {22+len(R)*h}" role="img">{s}</svg>'
SRC = [
 ('Society of Petroleum Engineers (SPE), membership demographics, 2025 year end', 'https://www.spe.org/en/about/demographics/'),
 ('ITU, Facts and Figures 2025: Internet use, 15 October 2025', 'https://www.itu.int/itu-d/reports/statistics/2025/10/15/ff25-internet-use/'),
 ('ITU, press release on Facts and Figures 2026, 3 November 2026', 'https://www.itu.int/en/mediacentre/Pages/PR-2026-11-03-Facts-and-Figures.aspx'),
 ('ITU, Facts and Figures 2025: affordability', 'https://www.itu.int/itu-d/reports/statistics/facts-figures-2025/'),
 ('DataReportal, Digital 2027: Mauritania', 'https://datareportal.com/reports/digital-2027-mauritania'),
 ('US Bureau of Labor Statistics, Petroleum Engineers', 'https://www.bls.gov/ooh/architecture-and-engineering/petroleum-engineers.htm'),
 ('Journal of Petroleum Technology, on petroleum engineering enrolment, December 2023', 'https://jpt.spe.org/more-students-going-into-petroleum-engineering-programs-as-research-work-tilts-to-alternative-energy'),
 ('bp, Mauritania and Senegal report 2025', 'https://www.bp.com/content/dam/bp/country-sites/en_mr/mauritania/home/pdf/m-and-s-2025-report-english.pdf'),
 ('World Bank, completion report on gas project support, 24 December 2025', 'https://documents1.worldbank.org/curated/en/099122425102033363/pdf/BOSIB-d9db563b-f43c-4b71-a2c2-039a3ff9c9cb.pdf'),
 ('Le Soleil (Senegal), agreement to train local skills in oil, gas and mining', 'https://lesoleil.sn/actualites/economie/hydrocarbures-et-mines-une-convention-tripartite-pour-former-des-competences-locales'),
 ('Adesope and others, Rethinking the Use of Tests, 2017', 'https://journals.sagepub.com/doi/10.3102/0034654316689306'),
 ('Review of spaced retrieval practice, Educational Psychology Review, 2020', 'https://link.springer.com/article/10.1007/s10648-020-09572-8'),
 ('D&rsquo;Angelo and others, Simulations for STEM Learning, SRI, 2014', 'https://www.sri.com/wp-content/uploads/2021/12/simulations-for-stem-learning-brief.pdf'),
 ('Freeman and others, Active learning increases student performance, PNAS, 2014', 'https://www.pnas.org/doi/full/10.1073/pnas.1319030111'),
 ('Review of testing and spacing in classrooms, Educational Psychology Review, 2026', 'https://link.springer.com/article/10.1007/s10648-026-10225-5'),
 ('Oil &amp; Gas Library', 'https://oilgaslibrary.com/en/'), ('PetroPrep', 'https://petroprep.app/'), ('PetroQube', 'https://petroqube.com/'),
 ('Drilling Manual, calculators', 'https://www.drillingmanual.com/drilling-calculators/'), ('Drilling Formulas', 'https://www.drillingformulas.com/'),
 ('SLB Energy Glossary', 'https://glossary.slb.com/en/'), ('PetroWiki', 'https://petrowiki.spe.org/PetroWiki'),
 ('The Way Ahead (SPE), on PetroWiki, 2016', 'https://jpt.spe.org/twa/petrowiki-spes-digital-knowledge-sharing-platform-continues-grow-information-and-use'),
 ('OpenLab Drilling, prices', 'https://openlab.app/pricing'), ('IFP School, online course', 'https://www.ifp-school.com/en/programs/mooc'),
 ('Class Central, record of the IFP School course', 'https://www.classcentral.com/course/independent-mooc-oil-and-gas-from-exploration-to-distribution-4587'),
 ('Penn State, PNG 520', 'https://www.e-education.psu.edu/png520/'),
 ('Alison, principles of petroleum engineering (French page)', 'https://alison.com/fr/cours/principes-et-concepts-du-genie-petrolier'),
 ('IHRDC, Petroleum Online', 'https://ihrdc.com/product-category/e-learning-solutions/petroleum-online/'),
 ('Oilfield Basics', 'https://www.oilfieldbasics.com/'), ('Uptainers, courses', 'https://www.uptainers.com/courses.php'),
 ('SPE, student membership (search extract)', 'https://www.spe.org/join/'),
 ('Equinor, Volve data sharing', 'https://www.equinor.com/energy/volve-data-sharing'),
 ('Examples of other work on Volve data', 'https://github.com/AndrzejTunkiel/VolveDataExploration'),
 ('Kerogenix, The code behind Kerogenix, counted 24 December 2026', 'https://www.kerogenix.site/code'),
 ('Kerogenix, public repository on GitHub, read 24 December 2026', 'https://github.com/moussamed06/kerogenix'),
 ('GitHub Docs, Licensing a repository', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository')]

def position():
    opener(5, 'd62', 'The position', 'Where Kerogenix stands, what it should refuse to do, and what to do next.', 'ink o4', 'c5')
    pg(T('Broad, in more languages.', 'Not the deepest in any one part.') + '<h2>Breadth and languages, seven comparable sites</h2>' + posmap() +
       '<p class="note">Breadth is the sum of the learning, practice and seeing rows of the feature table: 1 for found, 0.5 for in part. Languages are counted on the site; Kerogenix has some pages in English only. This map measures range, not quality, and we chose the rows.</p>' +
       row('<h3>Ahead</h3><ul><li>One path from an idea to a test: read it, see it, practise it, check it.</li><li>A real field with guided exercises.</li><li>A full textbook beside the tools.</li><li>Team practice for PetroBowl.</li><li>Pages that reopen offline, and no account.</li></ul>',
           '<h3>Level</h3><ul><li>Price: all close rivals are free.</li><li>French and Arabic: Oil &amp; Gas Library has both.</li><li>Flashcards and mock exams: PetroPrep has both.</li><li>Weight of the home page: in the middle of the group.</li></ul>',
           '<h3>Behind</h3><ul><li>Video lectures: none, against 133.</li><li>Questions: 263 in all, against 2,702.</li><li>Calculators: 10, against 101.</li><li>Certificates: none.</li><li>Known audience and reviewers: none.</li></ul>') +
       '<p class="note">263 questions: 193 in the mock exam (127 definitions, 56 short answers, 10 calculations) and 70 for PetroBowl.</p>', C)
    sw = [('Strengths', 's', ['Range of tools that share one vocabulary', 'Real field data, with sources on the page', 'Five languages, Arabic laid out properly', 'Works offline; no account, no advertising', 'Low running cost: the pages are static files']),
          ('Weaknesses', 'w', ['No outside expert has checked it', 'No measured audience or learning result', 'Best tools are in English only', 'Heavy home page; logos loaded from other sites', 'Depends on very few people; public code has no licence']),
          ('Opportunities', 'o', ['28,600 SPE student members in Africa, the Middle East and North Africa', 'New producers with training plans', 'Universities that need free practice material', 'Partners with video but without field data', 'PetroBowl teams looking for practice']),
          ('Threats', 't', ['Free rivals growing quickly', 'General AI assistants that answer any question', 'Fewer petroleum students when prices fall', 'One serious technical error, shared widely', 'Rules on the use of logos and data'])]
    pg(T('Four sides of the same project.') + '<div class="swot">' + ''.join(f'<section class="{c}"><h2>{h}</h2><ul>' + ''.join(f'<li>{x}</li>' for x in L) + '</ul></section>' for h, c, L in sw) + '</div>' +
       row('<h3>Using strengths on opportunities</h3><p>Offer lecturers what they lack: a real field, answer keys, and one code that gives a class the same exam.</p>', '<h3>Closing weaknesses first</h3><p>The first expert review removes the largest weakness and the largest threat at once. Nothing else in the plan does both.</p>') +
       '<h3>About AI assistants</h3><p>A student can now ask an assistant for any definition. A glossary alone is therefore worth less each year. What keeps its value is what an answer in text cannot give: a field to explore, a decision to defend, a team to beat, and a source that someone has checked.</p>', C)
    pg(T('The position we recommend.') + '<p class="state">For petroleum students who learn with a phone, a weak connection and little money, Kerogenix is the free place to <em>see</em> a real field, <em>practise</em> on it and <em>test</em> themselves, alone or as a team.</p>' +
       table(['Who', 'What they need', 'What Kerogenix offers them', 'Where to send them instead'], [
        ['First-year student', 'To understand the whole chain', 'Home page, 3D journey, specialties, glossary', 'Oil &amp; Gas Library for lectures in Arabic'],
        ['Student before an exam', 'Practice with answers', 'Flashcards, mock exam, calculators', 'PetroPrep for well control certificates'],
        ['PetroBowl team', 'Matches', 'Two-team mode, sources for each answer', 'The SPE for rules and entry'],
        ['Lecturer', 'Ready material that can be trusted', 'Lesson sheets, exam codes, teacher mode', 'OpenLab for drilling simulation'],
        ['Future student', 'To choose a path', 'Career quiz, roadmap, three energy futures', 'A university adviser']], cols=[17, 22, 33, 28]) +
       row('<h3>What to refuse</h3><ul><li>Copying the rivals: a video library, a CV builder, a hundred calculators.</li><li>Certificates that no authority stands behind.</li><li>Accounts, advertising or paid access for students.</li><li>Any claim to be the first, the only or the best.</li></ul>',
           '<h3>What to own</h3><ul><li><b>Real data.</b> Exercises based on published fields.</li><li><b>Team practice.</b> Matches a chapter can run in a room.</li><li><b>Study without a connection.</b> Pages, sheets, and the book as a file.</li></ul>') + '<p class="pull small">Where another site serves a student better, Kerogenix should send the student there.</p>', C)
    pg(T('What could go wrong.', 'And what to do about it.') +
       table(['Risk', 'Likely?', 'Harm', 'What reduces it'], [
        ['A technical error misleads a student', 'Medium', 'High', 'Expert review; a visible way to report an error; a date and a source on each page'],
        ['A translation gives the wrong term', 'Medium', 'High', 'Review by native speakers who know the subject; French and Arabic first'],
        ['The project depends on one person', 'High', 'High', 'A second maintainer; a written guide to the code, which already exists'],
        ['Nobody uses it', 'Medium', 'High', 'A pilot with one lecturer before any new feature'],
        ['An owner objects to the use of a logo', 'Low', 'Medium', 'Check each owner&rsquo;s rules; replace with the name in text where unclear'],
        ['The site seems endorsed by a company or society', 'Medium', 'Medium', 'Keep the notice of independence on every page that shows a logo'],
        ['The data licence is broken by a paid product', 'Low', 'High', 'The Volve terms allow commercial use but not selling the data. Take legal advice before any paid edition'],
        ['A rival adds the same features', 'High', 'Low', 'Good for students. Offer to share and link']], cols=[29, 11, 11, 49]) +
       row('<h3>How to read this</h3><p>&ldquo;Likely&rdquo; and &ldquo;harm&rdquo; are our judgement, not a calculation. An outside reader should challenge them.</p>', '<h3>The one to watch</h3><p>Dependence on one person is the risk that good design hides best. It is also the one that a university or an association can reduce most easily.</p>') +
       fig('bowtie', 'Risk work in the industry follows the same rule: name it, rank it, put a barrier in front of it.', style='height:62mm'), C)
    pg(T('Twelve months.', 'Trust first, then reach.') + '<h2>Plan by month</h2>' + gantt() + '<p class="note">Orange: review and evidence. Blue: work on the site. Month 1 starts when a reviewer or a lecturer agrees to take part.</p>' +
       table(['Measure', 'Today', 'After 12 months', 'How it is checked'], [
        ['Content reviewed by an engineer', 'None', 'All calculators, 100 terms, one Field Lab tour', 'Signed review notes, published'],
        ['Languages reviewed', 'None', 'French and Arabic', 'Reviewer&rsquo;s list of corrections'],
        ['Classes that used it', 'None', 'Two', 'Lecturer&rsquo;s report'],
        ['Learning result', 'Unknown', 'One published comparison', 'Test before and after'],
        ['Home page on a phone', '2.2 MB', 'Under 1 MB', 'Same script as in this study'],
        ['Cookies from other sites', 'Up to 6', '0', 'Same script']], cols=[27, 14, 31, 28]) +
       '<p class="note">These are targets proposed by the project. They are not forecasts.</p><p class="pull small">If month 12 brings no evidence of use or of learning, the right decision is to change course, not to add features.</p>', C)
    pg(T('A pilot small enough to happen.', '', 'One lecturer, one topic, six weeks. The aim is an honest answer to one question: do students who practise with Kerogenix do better on that topic than those who do not?') +
       table(['Week', 'What happens', 'Time in class'], [
        ['0', 'The lecturer checks the material and corrects it. All students take a short test', '20 minutes'],
        ['1 to 4', 'Half of the class uses Kerogenix for practice; the other half uses its usual exercises. Lectures are the same for all', '30 minutes a week'],
        ['5', 'All students take a second test, set and marked by the lecturer', '30 minutes'],
        ['6', 'The groups change over, so nobody is left without. Students answer five questions about use', '15 minutes']], cols=[12, 66, 22]) +
       row('<h3>What to measure</h3><ul><li>Gain between the two tests, by group</li><li>How many students came back in their own time, as they report it</li><li>Which errors the lecturer found</li><li>Phone, connection and language used</li></ul>',
           '<h3>Fair rules</h3><ul><li>Taking part is voluntary and never affects a grade.</li><li>No names are collected; the site asks for no account.</li><li>The question and the measure are written down first.</li><li>The result is published even if there is no gain.</li></ul>',
           '<h3>Limits</h3><p>One class cannot prove an effect. With 30 students a side, only a large difference would show clearly. The pilot is there to find problems, to test the method, and to decide whether a larger trial is worth the effort.</p>') +
       fig('lab5', 'A possible topic: reading well logs, with the Field Lab and its printed sheet.', 'mid', style='height:66mm'), C)
    pg(T('What a partner could do.', 'And what it would cost them.') +
       table(['A partner', 'Could give', 'Would receive'], [
        ['A university department', 'A few hours of a lecturer&rsquo;s time to review; one class for the pilot', 'Free material adapted to its course; a published result; a real project for its students'],
        ['An incubator or youth programme', 'Advice, legal help, contacts, visibility', 'A working product with users to win, and a clear plan to follow'],
        ['A student chapter', 'Players, testers, questions', 'Practice matches and a question bank it can add to'],
        ['A company or a foundation', 'Expert review; support for hosting and translation', 'Public recognition, with no control over content']], cols=[24, 36, 40]) +
       row('<h3>How it could pay for itself</h3><p>Three options fit the position. None has been tested with a buyer, so no income figure is given here.</p><ul><li><b>Grants</b> for open education or for skills in new producing countries.</li><li><b>Services</b> for institutions: adapted sheets, workshops, a private question set.</li><li><b>Sponsorship</b> of a language or a topic, named on one page only.</li></ul>',
           '<h3>What must stay true</h3><ul><li>Students never pay and never see advertising.</li><li>A sponsor never edits content.</li><li>Everything open today stays open.</li><li>Data licences are respected, above all the rule not to sell the Volve data.</li></ul><p>The first year needs time and expertise more than money.</p>') +
       '<p class="state small">We ask for three things: <em>one&nbsp;reviewer</em>, <em>one&nbsp;class</em>, and <em>six&nbsp;weeks</em>.</p>', C)
    def lst(a, b): return f'<ol class="src" start="{a+1}">' + ''.join(f'<li id="s{i+1}"><b>{n}</b><a href="{u}">{u.replace("https://", "").replace("www.", "")[:74] + ("&hellip;" if len(u) > 86 else "")}</a></li>' for i, (n, u) in list(enumerate(SRC))[a:b]) + '</ol>'
    pg(T('Sources.', 'Read between 23 and 24 December 2026.') + row(lst(0, 17), lst(17, 37)) +
       '<p class="note">SPE student fees come from a search extract, because the page refused automated visits. Everything said about Kerogenix comes from our own tests on the live site and from its source code. Names of companies, societies and sites belong to their owners. They are used here only to identify them. None of them has reviewed or approved this study. PetroBowl is a trademark of the Society of Petroleum Engineers. Volve data: Equinor and the former Volve licence partners.</p>', 'Sources', 'srcp', id='src')
    pg('<img class="bleed" src="img/n97.jpg" alt=""><div class="cv end"><img class="qr" src="qr.svg" alt="QR code that opens www.kerogenix.site"><h1>See it for yourself.</h1><p class="sub"><a href="https://www.kerogenix.site">www.kerogenix.site</a><br>Free, open, no account.</p><p class="date">Moussa Mohamed Sid&rsquo;Ahmed</p></div>', cls='full back')
