from lib import *
from part1 import opener
C = 'The construction'
def days():
    # commits on the main branch by day, 4 to 24 December 2026 (git log origin/main)
    D = {4: 2, 6: 5, 7: 6, 8: 2, 11: 37, 12: 14, 13: 1, 19: 7, 22: 77, 23: 48, 24: 5}; assert sum(D.values()) == 204
    W, H, u = 660, 176, 660 / 21; s = ''
    for d in range(4, 25):
        x = (d - 4) * u; v = D.get(d, 0); h = v / 77 * 118; s += f'<text x="{x+u/2:.1f}" y="{H-6}" text-anchor="middle" class="t">{d}</text>'
        if v: s += f'<rect x="{x+4:.1f}" y="{150-h:.1f}" width="{u-8:.1f}" height="{h:.1f}" rx="2" fill="#0007cb"/><text x="{x+u/2:.1f}" y="{144-h:.1f}" text-anchor="middle" class="v">{v}</text>'
    return f'<svg class="ch" viewBox="0 0 {W} {H}" role="img" aria-label="Recorded changes by day">{s}<path d="M0 150H{W}" stroke="#14131a" stroke-width=".8"/></svg>'
def flow():
    L = [('Ask', 'The owner says', 'what is needed'), ('Branch', 'Work happens on', 'a separate copy'), ('Check', 'Tests run,', 'pages are viewed'), ('Preview', 'A private address', 'shows the result'), ('Approve', 'The owner accepts', 'or sends it back'), ('Live', 'The public site', 'is updated')]
    s = ''
    for i, (a, b, c) in enumerate(L):
        x = i * 110; hot = a in ('Ask', 'Approve'); col = '#ff5600' if hot else '#0007cb'
        s += f'<circle cx="{x+9}" cy="14" r="6" fill="{col}"/>' + (f'<path d="M{x+20} 14H{x+110}" stroke="#14131a" stroke-width=".8"/>' if i < 5 else '') + f'<text x="{x+3}" y="42" class="l" style="font-weight:600">{a}</text><text x="{x+3}" y="58" class="t">{b}</text><text x="{x+3}" y="71" class="t">{c}</text>'
    return f'<svg class="ch" viewBox="0 0 660 76" role="img" aria-label="The path of a change, from request to live site">{s}</svg>'
def build():
    opener(3, 'd45', 'The construction', 'How the site was made, how it explains itself, and what the public can inspect.', 'ink o1', 'c3')
    pg(T('A site that explains', 'how it was made.', 'The Code page takes Kerogenix apart in front of the student. It is written for petroleum students who have never programmed. [35]') +
       fig('code-lab', 'The student changes the code on the left; the page on the right follows. The example is a mud pressure calculator.', 'top') +
       row('<h3>What is on the page</h3><ul><li>35 languages, libraries and programs in five layers, each with what it is, what it is for, and what it does here.</li><li>Real lines from the project, explained one by one.</li><li>A small editor, five quick questions, and advice on where to start.</li></ul>',
           '<h3>Why it matters here</h3><p>An engineer who can read a little code can check what a program does. The examples are ones a petroleum student knows: hydrostatic pressure, well paths, logs.</p><p>The same content is a 100-page PDF guide, in a light and a dark edition. Both are in English only.</p>') +
       fig('code-steps', 'What happens when a page opens, drawn as five seismic signals.', 'top'), C)
    pg(T('Twenty-one days,', '204 recorded changes.', 'The project keeps a dated record of every change. These figures were counted from it on 24 December 2026. [36]') +
       '<h2>Changes by day, December 2026</h2>' + days() +
       table(['Date', 'What was added'], [
        ['4 to 8', 'The first site, then French, German, Spanish and Arabic; site search; ten calculators'],
        ['11 to 13', 'The name Kerogenix; the textbook; PetroBowl practice; flashcards; the book in French and Arabic'],
        ['19 to 22', 'The Digital Field Lab; the 3D journey; the mock exam'],
        ['23 to 24', 'New home page; offline pages; jet fuel and diesel routes; the Code page']], cols=[17, 83]) +
       '<h2>The path of a change</h2>' + flow() +
       row('<h3>Who did what</h3><p>Moussa Mohamed Sid&rsquo;Ahmed set the goals, chose the content and the design, and accepted or refused each result. The code was written with Claude, an AI system made by Anthropic, under that direction. The Code page says so in public.</p>',
           '<h3>What this means for a reader</h3><p>AI explains the speed. It does not prove that the content is right. That is why this study puts expert review first, and why the tests on the next pages matter.</p>'), C)
    pg(T('From source files', 'to a finished page.', 'About 42,000 lines were written for the project. Data, translations, built files and copied libraries are not counted. [35]') +
       '<h2>Lines of source by language</h2>' + bars([('TypeScript', 13422, '13,422'), ('Python', 11778, '11,778'), ('JavaScript', 7874, '7,874'), ('HTML', 5425, '5,425'), ('CSS', 3480, '3,480')], 13422) +
       table(['Part', 'Built with', 'What the student receives'], [
        ['Main pages', 'HTML, CSS and plain JavaScript; facts kept in JSON files', 'Pages that work without an account or an app'],
        ['Digital Field Lab', 'TypeScript, React and Three.js', 'A field in 3D, in a browser tab'],
        ['Oil journey', 'TypeScript and Three.js; shaders draw rock, oil and gas', 'Five routes through the industry'],
        ['Textbook', 'One manuscript, turned by Python into a website and a PDF', 'The same 510 pages, online or saved'],
        ['Hosting', 'Files served by Vercel; no server program and no database', 'Nothing about the student is stored by us']], cols=[20, 43, 37]) +
       '<h2>How raw field data becomes a lesson</h2>' +
       row('<h3>1. Read</h3><p>Python programs open the published Volve files: well paths, logs, production tables and the reservoir model.</p>',
           '<h3>2. Test</h3><p>Results are compared with values in the files. Data is never adjusted to look better; any exaggeration is stated on screen.</p>',
           '<h3>3. Seal</h3><p>Each prepared file gets a digital fingerprint. The browser checks it after the download and refuses a damaged file.</p>',
           '<h3>4. Show</h3><p>Every object in the scene has an entry that says what kind of data it is, and where it came from.</p>') +
       '<p class="pull small">No accounts and no database: there is no student record to lose.</p>', C)
    pg(T('Open to inspection.', 'Not yet ready to be reused.', 'The whole project is in a public repository on GitHub. Anyone can read each file and see its history. [36]') +
       facts(('2,499', 'files on the main branch'), ('76', 'proposals accepted into the main version'), ('548', 'automated program tests run for this study, all passed'), ('4', 'sets of checks that start on their own')) +
       table(['Folder', 'What a visitor finds'], [
        ['Top level, and fr, ar, de, es', 'The website itself, page by page, in five languages'],
        ['data', 'Glossary, tools, companies, questions and sources, as plain text files'],
        ['field-lab-source, journey-source', 'The source of the 3D parts, with their tests'],
        ['book-source', 'The manuscript of the textbook and the programs that print it'],
        ['tools, docs', 'Checks for the study tools; reports, decisions and evidence']], cls='tight', cols=[36, 64]) +
       '<h2>What a stranger finds</h2>' +
       table(['Finding', 'Why it matters', 'What to do'], [
        ['<b>No licence.</b>', 'Others may read the code, but have no permission to copy or adapt it. [37]', 'Choose one for the code and one for the content.'],
        ['<b>The front page is one line.</b>', 'A visitor cannot tell what the project is.', 'Write a short introduction.'],
        ['<b>The site does not link to it.</b>', 'Students are not told that they can read the rest.', 'Add a link on the Code page.'],
        ['<b>Two of four checks show red.</b>', 'One did not start: GitHub reports a payment or spending limit. The other found four built pages with an older menu.', 'Settle the account limit; rebuild the four pages.']], cls='soft tight', cols=[25, 42, 33]) +
       '<p class="note">Tests run on a copy of the main branch, 24 December 2026: 280 for the Field Lab, 54 for the journey, 119 for a calculation workspace in development, 95 for the data programs (19 more were skipped). The site&rsquo;s seven test scripts also passed. A scan for common types of password and key found none.</p>', C)
