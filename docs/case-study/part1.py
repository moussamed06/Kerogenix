from lib import *
import re, collections, os
HERE = os.path.dirname(os.path.abspath(__file__))
def logo():
    # the full logo from the repository root, inlined so that it prints as vectors with our fonts
    s = open(os.path.join(HERE, '..', '..', 'logo.svg')).read()
    s = re.sub(r'<metadata>.*?</metadata>|<!--.*?-->', '', s, flags=re.S).replace('#111111', '#14131a').replace('fill="#8a8a8a"', 'class="tag"')
    return s.replace('<svg ', '<svg class="logo" ', 1).replace('viewBox="0 0 420 112"', 'viewBox="8 4 412 108"')
def cover():
    pg('''<img class="bleed" src="img/d00.jpg" alt="Drawing of a drilling rig in a desert at sunrise"><div class="cv">''' + logo() + '''<h1>Where we stand.</h1><p class="sub">A case study of a free petroleum engineering platform: what it does, who else does it, and what should come next.</p><p class="date"><b>Moussa Mohamed Sid&rsquo;Ahmed</b><br>December 2026</p></div>''', cls='full cover')
def opener(n, img, title, text, cls='', id=''):
    pg(f'<img class="bleed" src="img/{img}.jpg" alt=""><div class="op"><p class="n">{n}</p><h1>{title}</h1><p>{text}</p></div>', cls='full open ' + cls, id=id)

def front():
    toc = [('The study in one page', 'sum'), ('How it was done', 'meth'), ('1&ensp;The need', 'c1'), ('2&ensp;The product, tested', 'c2'), ('3&ensp;The construction', 'c3'), ('4&ensp;The competition', 'c4'), ('5&ensp;The position', 'c5'), ('Sources', 'src')]
    pg(T('Contents') + '<nav class="toc">' + ''.join(f'<a href="#{i}"><span>{t}</span><b data-ref="{i}"></b></a>' for t, i in toc) + '</nav>' +
       '<div class="author"><img src="img/author.jpg" alt="Portrait of Moussa Mohamed Sid&rsquo;Ahmed"><div><p class="nm">Moussa Mohamed Sid&rsquo;Ahmed</p><p>Creator of Kerogenix and author of this study</p></div></div>' +
       '<div class="foot2">' + row(
        '<h3>The line at the edge</h3><p>The scale beside each page is a well. The orange mark goes deeper as you read, from the surface to 3,480 metres, the total depth of the well drawn on the Kerogenix home page. The thick ticks are its casing points.</p>',
        '<h3>Who wrote this</h3><p>The creator of Kerogenix wrote this study, with the help of AI tools. It is not an independent audit. To make up for that, each test is described, each outside figure has a numbered source, and the weak points are printed next to the strong ones.</p>') + '</div>', 'Contents')
    pg(T('The study in one page.', '', 'Kerogenix is a free website that teaches petroleum engineering and petroleum geology to students. We opened every page of it, tested its functions in a browser, and compared it with 14 other ways to learn the same subject.') +
       facts(('239', 'public pages, all opened on a phone-sized screen'), ('5', 'languages: English, French, Arabic, German, Spanish'), ('31', 'functions tested, all working'), ('14', 'alternatives studied')) +
       row('<h3>What we found</h3>' + '<ul>' + ''.join(f'<li>{x}</li>' for x in [
        '<b>The audience is real and is not where the industry is.</b> Africa holds 28% of the student members of the Society of Petroleum Engineers (SPE) but 10% of its professional members. [1]',
        '<b>Two free rivals are close.</b> Oil &amp; Gas Library teaches in Arabic, French and English. PetroPrep has 133 video lectures and 2,702 questions.',
        '<b>Kerogenix still has a place of its own.</b> Among the seven sites we compared feature by feature, we found a full field built from published data, a 510-page textbook, PetroBowl practice for two teams and pages that open offline only here. (Offline use was checked on five of the seven.)',
        '<b>Its largest weakness is trust, not technology.</b> No petroleum engineer has yet reviewed the content, and no class has yet used it. The code is public, but has no licence.']) + '</ul>',
        '<h3>What we recommend</h3>' + '<ol>' + ''.join(f'<li>{x}</li>' for x in [
        '<b>Get the content reviewed</b> by a petroleum engineer and a native speaker of each main language.',
        '<b>Test it with one class</b> for six weeks and publish the result, good or bad.',
        '<b>Do not compete on video.</b> Link to good lectures and build what a video cannot do.',
        '<b>Own three things:</b> real field data, team practice, and study without a connection.',
        '<b>Stay free for students.</b> Look for income from institutions, not from learners.']) + '</ol>') +
       '<p class="pull">The next step is not another feature. It is a reviewer and a classroom.</p>', 'Summary', id='sum')
    pg(T('How it was done.', 'Tests first, opinions last.', 'All tests and searches were made on 24 December 2026, on the public website, as a visitor would see it.') +
       table(['Step', 'What was done', 'Scale'], [
        ['Crawl', 'Every page of the public site map was requested, and every reference on it followed', '239 pages, 23,860 references, 473 internal addresses'],
        ['Phone sweep', 'Every page was opened in a browser at 390 pixels wide, to catch script errors, sideways scrolling, missing headings and broken images', '239 pages'],
        ['Function tests', 'Each function was used and its result checked: a value typed in, a card turned, an exam handed in', '31 functions'],
        ['Accessibility', 'An automated checker (axe-core, WCAG 2.1 A and AA rules) was run on eight kinds of page', '8 pages'],
        ['Rivals', 'Each site was opened, read and, where possible, measured with the same script and the same phone screen', '14 alternatives, 12 home pages measured'],
        ['Construction', 'The public repository was read, its history counted, and its tests run on a clean copy', '2,499 files, 548 tests'],
        ['Reading', 'Membership, access, job and learning figures were taken from their publishers', '37 numbered sources']], cols=[17, 55, 28]) +
       row('<h3>How sure we are</h3><p>Not every fact weighs the same, so this study keeps three kinds apart.</p>',
           '<p><b class="g t">Tested</b> We did it in a browser and saw the result.</p><p><b class="g p">Stated</b> The publisher says it on its own page. We did not check it.</p><p><b class="g x">Extract</b> We could read it only in a search result, because the page refused automated visits.</p>', cols='1fr 1.7fr', cls='gap') +
       '<h3>What this method cannot show</h3><p>It cannot show whether anyone learns more with Kerogenix. It says nothing about how many people use it: no audience figures are given here because none have been checked. A search can also miss a rival, so &ldquo;not found&rdquo; in this study means not found in the pages we opened, never that it does not exist.</p>', 'Method', id='meth')

def need():
    opener(1, 'd10', 'The need', 'Who studies petroleum engineering, how they connect, and what helps them learn.', 'ink o1', 'c1')
    pg(T('Many of the students are in Africa and Asia.', 'Most of the professionals are not.', 'At the end of 2025 the SPE counted 66,879 student members in 128 countries, in 428 student chapters. It counted 63,029 professionals. [1]') +
       '<h2>Share of SPE members by region, end of 2025</h2>' +
       pairs([('Asia Pacific', 28.91, 15.83), ('Africa', 28.33, 9.84), ('Middle East, North Africa', 14.45, 23.76), ('North America', 9.05, 34.62), ('Latin America, Caribbean', 7.38, 4.40), ('Europe', 6.87, 9.78), ('Russia and Caspian', 5.01, 1.77)], 40, 'Students', 'Professionals') +
       '<p class="note">Source: SPE 2025 year-end membership summary. [1] Membership is a guide to the student population, not a count of it: many students never join.</p>' +
       row('<h3>What it means</h3><p>Africa, the Middle East and North Africa together hold 43% of student members, about 28,600 people. French and Arabic are languages of study in many of these countries. A free site in both speaks to them directly.</p>',
           '<h3>What it does not mean</h3><p>These students are not waiting for Kerogenix. They already have lecturers, video channels and phone apps. The need is for practice, data and clear explanations that a crowded lecture cannot give.</p>'), 'The need')
    pg(T('A connection is not a given.', 'A site for these students must work without one.') +
       '<h2>People using the internet</h2>' +
       bars([('World, 2026', 76), ('World, 2025', 74), ('Mauritania, 2026', 45.8), ('Africa, 2025', 36)], 100, '%', hi=('Africa, 2025',)) +
       '<p class="note">Sources: ITU for the world and Africa [2, 3]; DataReportal for Mauritania [5], one example of a new gas producer. The 2025 world figure is ITU&rsquo;s revised one.</p>' +
       row('<p>Price matters as much as coverage. In 2025 a basic mobile data plan cost 5.3% of average income per person in Africa. [4] The world median reported in 2026 is 1.2%. [3]</p><p>For a student who pays by the megabyte, a course made of 167 hours of video and a page of text are not the same offer, even when both are free.</p>',
           '<h3>What the site must therefore do</h3><ul><li>Open again without a connection.</li><li>Ask for no payment and no account.</li><li>Keep pages light. <b>Kerogenix does this unevenly:</b> its glossary weighs 0.4 MB on a phone, but its home page weighs 2.2 MB.</li><li>Print well, for classes with one computer.</li></ul>') + fig('offline', 'The Kerogenix glossary with the connection cut. The black bar says so, and the search still works.', 'low'), 'The need')
    pg(T('The jobs are fewer than the headlines.', 'The skills travel further.') +
       row('<h3>A careful view of demand</h3><p>Petroleum engineering is a small, cyclical profession. In the United States the government counts 18,500 jobs in 2025 and expects 2% growth by 2035, with about 1,000 openings a year. [6]</p><p>Student numbers follow the oil price. A yearly survey of US programmes counted 2,615 final-year students at the peak in 2017 and 660 in 2023, though the first years were filling again. [7]</p><p>A responsible site says this to students. Kerogenix has a page on three energy futures, not one.</p>',
           '<h3>New producers, new training</h3><p>Off Mauritania and Senegal, the GTA gas project exported its first cargo in April 2025 and 18 cargoes by the end of that year. [8] Senegal&rsquo;s first offshore oil field, Sangomar, began producing in June 2024. [9]</p><p>Training follows. The operator of GTA reports that 45 national trainee technicians continued their training there in 2025. [8] Senegal&rsquo;s training fund announced a goal of 1,000 young people in 2025 and 2026 and 15,000 by 2029, for oil, gas and mining trades. [10]</p>') +
       fig('j-tree', 'A wellhead from the Kerogenix 3D journey. In a new producing country, many students meet this equipment on a screen long before they meet it on a site.', style='height:88mm'), 'The need')
    pg(T('What the research supports.', 'And how far it goes.', 'Kerogenix is built around practice and simulation. Both have good evidence behind them. None of that evidence was collected on Kerogenix.') +
       '<h2>Average effect found in reviews of many studies</h2>' +
       bars([('Spaced self-testing', .74, '0.74 [12]'), ('Computer simulations', .62, '0.62 [13]'), ('Practice tests', .61, '0.61 [11]'), ('Active learning in science', .47, '0.47 [14]'), ('Testing, real classrooms', .37, '0.37 [15]'), ('Spacing, real classrooms', .20, '0.20 [15]')], .85, hi=('Testing, real classrooms', 'Spacing, real classrooms')) +
       '<p class="note">Standardised mean differences. As a rough guide, 0.2 is small, 0.5 is medium and 0.8 is large. The reviews compare different things, so the bars should not be ranked against each other. Orange: results from ordinary classrooms.</p>' +
       table(['Finding', 'Where Kerogenix uses it'], [
        ['Testing yourself helps you remember more than reading again [11]', 'Flashcards, mock exam, PetroBowl, book exercises'],
        ['Tests spread over days work better than tests in one sitting [12]', 'Flashcards come back after 1, 3, 7, 16, 35 and 90 days'],
        ['Interactive simulations help in science and engineering [13]', 'Calculators with live charts, Field Lab, 3D journey'],
        ['Students in lecture-only classes were 1.5 times more likely to fail [14]', 'Lesson sheets and team matches a teacher can run in class']], cols=[55, 45]) +
       '<p class="pull small">The smaller classroom effects are the honest ones to plan with. Expect a modest gain, and know that one class may be too small to show it.</p>', 'The need')
