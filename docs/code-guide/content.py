"""The words and code samples of the code guide. One source for the web page (code.html) and the PDF.

T(...) is one tool. Its sample is real code from this repository: build.py stops if a piece of it is no longer in the
file it names. In a sample, a line that is only "…" marks left-out code, and line breaks may differ from the file.
`notes` explain sample lines: (first line, last line, text). Links in `see` are pages of the live site."""

GROUPS = [('page', 'The page', 'What every website is made of'), ('app', 'Apps and 3D', 'The Field Lab and the oil journey'),
          ('data', 'Data', 'From raw oil field files to clean numbers'), ('build', 'Build and test', 'Turning code into a site we can trust'),
          ('media', 'Book, film and checks', 'The tools around the site')]
TOOLS = []
def T(id, name, group, icon, kind, lead, what, use, ours, file, code, notes, see, doc, demo=None):
    TOOLS.append(dict(id=id, name=name, group=group, icon=icon, kind=kind, lead=lead, what=what, use=use, ours=ours, file=file, code=code.strip('\n'), notes=notes, see=see, doc=doc, demo=demo))

FL, JO, CA = ('Digital Field Lab', 'field-lab/index.html'), ('Oil journey', 'journey/index.html'), ('Calculators', 'calculators.html')
BK = ('The book', 'book.html')

# ---------------------------------------------------------------- the page
T('html', 'HTML', 'page', 'html5', 'Language', 'The structure of a page.',
  'HTML marks what each piece of a page is: a heading, a paragraph, a link, a table, a button. The browser reads the marks, called tags, and builds the page from them.',
  'Every web page. It also tells search engines and screen readers what they are looking at.',
  'Every Kerogenix page is an HTML file. The main text sits in the HTML itself, so most of the guide can be read before any program runs.',
  'tools.html', '''
<label class="mono" for="q">Search by name, vendor or purpose
</label>
<input type="search" id="q" autocomplete="off"
 placeholder="for example: seismic">
''', [(1, 2, 'A label with its text. for="q" ties it to the box whose id is q, so a screen reader reads them together.'), (3, 3, 'The search box. type="search" gives phones the right keyboard.'), (4, 4, 'The grey hint shown while the box is empty.')],
  [('Tools by specialty', 'tools.html')], 'https://developer.mozilla.org/en-US/docs/Web/HTML', 'layers')
T('css', 'CSS', 'page', 'css', 'Language', 'The look of a page.',
  'CSS says how the HTML should look: colours, type, spacing, and how the layout changes between a phone and a wide screen. A rule picks some elements and sets their properties.',
  'Design, layout, dark mode, print styles and most small animations.',
  'One shared stylesheet gives all pages the engineering-drawing look. The colours are named once, each with a light and a dark value.',
  'assets/css/petropath.css', '''
:root{color-scheme:light dark;
…
--ink:light-dark(#111111,#f2f1ee);
…
--orange:#ff5600;
…
.btn.p{background:var(--ink);color:var(--bg)}
''', [(1, 1, 'The page supports a light and a dark theme.'), (3, 3, 'A named colour, called a variable: near-black on light, near-white on dark.'), (5, 5, 'Our orange. In the drawings it always marks the target.'), (7, 7, 'The main button uses the names, so it follows the theme by itself.')],
  [('Theme switch, on any page', 'index.html')], 'https://developer.mozilla.org/en-US/docs/Web/CSS', 'css')
T('js', 'JavaScript', 'page', 'javascript', 'Language', 'The behaviour of a page.',
  'JavaScript is the programming language that browsers run. It reacts to clicks and typing, calculates, and changes the page without loading it again.',
  'Menus, search, forms, games, charts, and whole applications inside a browser tab.',
  'The calculators, flashcards, quiz, PetroBowl game and mock exam are plain JavaScript, with no library.',
  'assets/js/calc.js', '''
hydrostatic:{grp:'drill',
…
 f:function(v){return {
   p:0.052*v.mw*v.tvd,
   g:0.052*v.mw,
   sg:v.mw/8.33}}},
''', [(1, 1, 'One calculator, filed under the drilling group.'), (3, 3, 'A function: numbers go in through v, results come out.'), (4, 4, 'Hydrostatic pressure in psi: 0.052 × mud weight in ppg × true vertical depth in feet.'), (5, 5, 'The pressure gradient, in psi per foot.'), (6, 6, 'Specific gravity: mud weight divided by that of fresh water, 8.33 ppg.')],
  [CA, ('Flashcards', 'flashcards.html'), ('Mock exam', 'exam.html')], 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'js')
T('json', 'JSON', 'page', 'json', 'Data format', 'Facts, kept apart from code.',
  'JSON is a plain text format for data: names, values and lists. It is not a programming language. People can read it, and nearly every language can load it.',
  'Moving data between programs, and storing settings and content.',
  'The glossary, tools, companies and quiz questions are JSON files. A fact can be corrected without touching any program. Each translation is its own file.',
  'data/glossary.json', '''
{
 "term": "Porosity",
 …
 "specialty": "reservoir",
 "see": [
  "Permeability",
  "Net pay"
 ]
''', [(2, 2, 'A name and its value. The definition follows it in the real file.'), (4, 4, 'The specialty the glossary filter uses.'), (5, 8, 'A list. These become the “see also” links.')],
  [('Glossary', 'glossary.html')], 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/JSON')
T('draw', 'SVG, Canvas and Web Audio', 'page', 'svg', 'Built into browsers', 'Drawing and sound, with nothing to install.',
  'Browsers come with drawing and sound tools. SVG describes shapes that stay sharp at any size. Canvas is a sheet of pixels that code paints. Web Audio makes and mixes sound.',
  'Diagrams, icons and charts (SVG); animations with many moving parts (Canvas); effects and music (Web Audio).',
  'The drawings on the sheets are SVG. The home page rig is painted on Canvas. The journey makes its wind, pump and engine sounds from noise and simple waves, with no recordings.',
  'journey-source/src/sound.ts', '''
const o = c.createOscillator(), g = c.createGain();
o.type = type; o.frequency.value = f; g.gain.value = v;
o.connect(g).connect(p); o.start()
''', [(1, 1, 'An oscillator makes a wave. A gain is a volume knob.'), (2, 2, 'Choose the shape of the wave, how fast it swings, and how strong it is.'), (3, 3, 'Plug one into the next, like cables, and switch it on.')],
  [('Home page rig', 'index.html'), JO], 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API')
T('sw', 'Service worker', 'page', 'pwa', 'Built into browsers', 'Pages that open without internet.',
  'A service worker is a small script that stands between the page and the network. It can keep copies of files and answer with them when the connection is gone.',
  'Offline use, and pages that survive a weak connection.',
  'Kerogenix keeps a copy of the pages a student has opened. The internet always comes first; the copy is only the spare.',
  'sw.js', '''
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(BASE);
 await c.addAll(['offline.html',
  'assets/css/petropath.css','assets/css/rtl.css']
''', [(1, 1, 'When the browser installs the script, run the steps that follow.'), (2, 2, 'Open a store on the student’s own device.'), (3, 4, 'Save the offline page and the styles it needs.')],
  [('Offline page', 'offline.html')], 'https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API')

# ---------------------------------------------------------------- apps and 3D
T('ts', 'TypeScript', 'app', 'typescript', 'Language', 'JavaScript that checks itself.',
  'TypeScript is JavaScript with types: you state what kind of value each name holds. A checker reads the code and reports mistakes before anyone runs it. Browsers then receive ordinary JavaScript.',
  'Larger programs, where one wrong name or a missing number is easy to overlook.',
  'The Field Lab, the oil journey and the engineering workspace are written in TypeScript. A missing well parameter is reported before the page is published.',
  'engineering-source/src/res/ipr.ts', '''
export interface WellIn { k: number; h: number; mu: number;
  bo: number; re: number; rw: number; skin: number }
…
export const pi = (w: WellIn): number =>
  (2 * Math.PI * DARCY * w.k * w.h) /
  (w.mu * w.bo * (Math.log(w.re / w.rw) - 0.75 + w.skin))
''', [(1, 2, 'The inputs of a well, each a number: permeability, thickness, viscosity, volume factor, two radii and skin.'), (4, 4, 'pi, the productivity index, takes a WellIn and must return a number.'), (5, 6, 'Darcy’s law for flow towards a well, in semi-steady state.')],
  [FL, JO], 'https://www.typescriptlang.org/docs/', 'ts')
T('react', 'React', 'app', 'react', 'Library · TypeScript', 'Screens that follow their data.',
  'React builds a screen from components, which are functions that return a piece of the page. Each can hold state: values that may change. When state changes, React updates the parts of the screen that depend on it.',
  'Apps with many controls that must agree with each other.',
  'The Field Lab panels are React components. One slider changes one value, and the wells, the rock and the labels all follow.',
  'field-lab-source/src/app/App.tsx', '''
const [ve, setVe] = useState(1)
…
<input type="range" min={1} max={5} step={1} value={ve}
  onChange={(ev) => setVe(Number(ev.target.value))}
''', [(1, 1, 'State: ve is the vertical exaggeration, starting at 1. setVe changes it.'), (3, 3, 'The slider always shows the current value.'), (4, 4, 'Moving it calls setVe, and React redraws what uses ve.')],
  [FL], 'https://react.dev/learn')
T('three', 'Three.js', 'app', 'threedotjs', 'Library · JavaScript', '3D in a browser tab.',
  'Three.js draws 3D scenes with the graphics chip. You give it shapes, materials, lights and a camera. Every shape becomes triangles.',
  'Product viewers, games, maps, and models of machines or rock.',
  'It draws the Volve wells and reservoir, and the whole journey from the rig to the car.',
  'field-lab-source/src/scene/Wells.tsx', '''
const vecs = (p: ArrayLike<number>[], ve: number) =>
  p.map((q) => new THREE.Vector3(
    q[0], exaggerate(q[1], ve), q[2]))
const tube = (p: THREE.Vector3[], r: number, per: number,
  radial = 6) => new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(p, false, 'centripetal'),
''', [(1, 3, 'Turn each survey point of a well into a 3D point, stretched vertically if the reader asks.'), (4, 5, 'Make a tube of radius r with 6 sides, unless told otherwise.'), (6, 6, 'Pass a smooth curve through the points for the tube to follow.')],
  [FL, JO], 'https://threejs.org/docs/', 'three')
T('fiber', 'React Three Fiber and drei', 'app', 'fiber', 'Libraries · TypeScript', 'Three.js, written as React.',
  'React Three Fiber lets you write a 3D scene as React components. drei is a set of ready parts for it, such as camera controls.',
  '3D scenes that share state with buttons, sliders and panels.',
  'In the Field Lab, a well is a component. Clicking it in 3D opens its panel.',
  'field-lab-source/src/scene/Wells.tsx', '''
return <mesh geometry={geom}
  onClick={(e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation(); onSelect(well.id) }}>
  <meshStandardMaterial color={colour} roughness={0.5} />
</mesh>
''', [(1, 1, 'A mesh is a shape plus a material. The shape is the tube of one well.'), (2, 3, 'A click selects this well, and nothing behind it.'), (4, 4, 'The surface: its colour, and how matt it is.')],
  [FL], 'https://r3f.docs.pmnd.rs/')
T('glsl', 'GLSL shaders', 'app', 'webgl', 'Language', 'Small programs for the graphics chip.',
  'GLSL is the language of shaders. A vertex shader places every corner of a shape. A fragment shader colours every pixel. The chip runs thousands of them side by side.',
  'Water, light, smoke, and data coloured directly on a 3D surface.',
  'The sea in the Field Lab moves in a shader. On the web page of this guide, another one flies thousands of characters of the page’s own source into place.',
  'field-lab-source/src/scene/Objects.tsx', '''
float h(vec2 p){ return sin(p.x*0.012+uTime*0.6)*0.9
  + sin(p.y*0.017-uTime*0.45)*0.7
  + sin((p.x+p.y)*0.006+uTime*0.3)*1.2; }
''', [(1, 1, 'h gives the height of the sea at a point p. The first wave runs along x.'), (2, 2, 'A second wave runs along y, at another speed.'), (3, 3, 'A third runs diagonally. Added together, they look like a calm sea. uTime makes them move.')],
  [FL], 'https://thebookofshaders.com/', 'glsl')

# ---------------------------------------------------------------- data
T('python', 'Python', 'data', 'python', 'Language', 'The language of data work.',
  'Python is a general programming language that reads almost like English. Scientists and engineers use it widely because of its libraries.',
  'Data cleaning, calculations, automation and machine learning.',
  'Python turned the raw Volve files into the small files the browser loads. It also builds the book and this guide.',
  'field-lab-source/pipeline/wellpath.py', '''
for i in range(1, len(md)):
    dmd = md[i] - md[i - 1]
    …
    b = math.acos(max(-1, min(1, cosb)))
    rf = 1 if b < 1e-9 else 2 / b * math.tan(b / 2)
    …
    tvd.append(tvd[-1] + dmd / 2 *
      (math.cos(inc[i - 1]) + math.cos(inc[i])) * rf)
''', [(1, 1, 'Go through the survey stations of a well, one after another.'), (2, 2, 'The length drilled between two stations.'), (4, 5, 'The bend between them (the dogleg), and the ratio factor of the minimum curvature method.'), (7, 8, 'Add the vertical part. The list tvd ends up holding the true vertical depth at each station.')],
  [FL], 'https://docs.python.org/3/tutorial/')
T('numpy', 'NumPy', 'data', 'numpy', 'Library · Python', 'Whole columns of numbers at once.',
  'NumPy adds arrays: long rows or tables of numbers handled in one step. You write the rule once and it applies to every value.',
  'Nearly all scientific work in Python. Many other libraries, pandas and SciPy among them, are built on it.',
  'Log curves, horizon grids and simulator output are NumPy arrays before they become files for the site.',
  'field-lab-source/pipeline/build_logs.py', '''
data = np.where(
    np.isclose(data, null, rtol=0, atol=1e-9),
    np.nan, data)
depth = data[:, 0] * factor
''', [(1, 1, 'Choose, for every value in the table at once.'), (2, 3, 'Where it equals the file’s “no reading” number, put “not a number”. Otherwise keep it.'), (4, 4, 'Take the first column, the depths, and convert all of it to metres.')],
  [FL], 'https://numpy.org/doc/stable/user/absolute_beginners.html', 'numpy')
T('pandas', 'pandas', 'data', 'pandas', 'Library · Python', 'A spreadsheet you can program.',
  'pandas works with tables that have named columns. It reads Excel and CSV files, filters, groups, sums and joins.',
  'Production data, survey results, accounts: anything with rows and columns.',
  'We added up the daily Volve production by year and compared it with the figures of the Norwegian regulator.',
  'docs/field-lab/g1/scripts/reconcile.py', '''
d = pd.read_excel(path, sheet_name="Daily Production Data")
…
d["Year"] = d["DATEPRD"].dt.year
…
dy = d.groupby("Year")[["BORE_OIL_VOL", "BORE_GAS_VOL"]].sum()
''', [(1, 1, 'Load one sheet of the Excel file as a table.'), (3, 3, 'Make a new column: the year of each production day.'), (5, 5, 'Group the days by year and add up oil and gas.')],
  [FL], 'https://pandas.pydata.org/docs/getting_started/')
T('openpyxl', 'openpyxl', 'data', 'sheet', 'Library · Python', 'Excel files, cell by cell.',
  'openpyxl opens Excel workbooks and reads or writes their cells. Excel itself is not needed.',
  'Reading reports, filling templates, and large sheets read row by row.',
  'It reads the Volve production workbook for the Field Lab, one day of one well at a time.',
  'field-lab-source/pipeline/build_field.py', '''
it = openpyxl.load_workbook(xlsx, read_only=True,
    data_only=True)["Daily Production Data"]
    .iter_rows(values_only=True)
c = {h: i for i, h in enumerate(next(it))}
''', [(1, 1, 'Open the workbook for reading only, which saves memory.'), (2, 2, 'Take results instead of formulas, from one sheet.'), (3, 3, 'Hand over the rows one at a time.'), (4, 4, 'Read the header row and remember which column holds what.')],
  [FL], 'https://openpyxl.readthedocs.io/')
T('scipy', 'SciPy', 'data', 'scipy', 'Library · Python', 'Ready-made scientific methods.',
  'SciPy adds methods to NumPy: interpolation, solving equations, statistics, signal filters, and fast search for the nearest point.',
  'Any calculation found in a numerical methods course.',
  'It gives the depth of the reservoir top between the measured points, and finds the nearest grid point to each fault.',
  'field-lab-source/pipeline/build_sim.py', '''
from scipy.interpolate import LinearNDInterpolator
…
surf = LinearNDInterpolator(top[sel, 2:4], top[sel, 4])
…
s_ = float(surf(e_, n_))
''', [(1, 1, 'Bring in one tool from the library.'), (3, 3, 'Give it the known points: positions, then depths. It joins them with flat triangles.'), (5, 5, 'Ask for the depth at any place in between.')],
  [FL], 'https://docs.scipy.org/doc/scipy/tutorial/')
T('pyproj', 'pyproj', 'data', 'globe', 'Library · Python', 'The right place on the map.',
  'pyproj converts coordinates between map systems, such as GPS latitude and longitude and the metre grids that surveyors use.',
  'Maps, surveying, and joining data from different sources.',
  'The seabed data uses one system and the Volve wells use another. Without this step the seabed would sit about 117 m out of place.',
  'field-lab-source/pipeline/build_scene_data.py', '''
t = next(x for x in TransformerGroup("EPSG:4326",
         "EPSG:23031", always_xy=True).transformers
         if "ED50 to WGS 84 (1) " in x.description)
E, N = t.transform(LON, LAT)
''', [(1, 2, 'List the ways from world coordinates (WGS 84) to the North Sea grid (ED50, UTM zone 31N).'), (3, 3, 'Choose the one named in the source data, not simply the first.'), (4, 4, 'Convert the whole seabed grid at once.')],
  [FL], 'https://pyproj4.github.io/pyproj/stable/')
T('lasio', 'lasio', 'data', 'log', 'Library · Python', 'Well logs, opened.',
  'lasio reads and writes LAS files, a standard text format for well logs. A LAS file holds a header, a list of curves and the readings by depth.',
  'Petrophysics: gamma ray, density, neutron and resistivity curves.',
  'It opens the Volve log files. Our code then checks the units and the depth reference before anything is shown.',
  'field-lab-source/pipeline/build_logs.py', '''
las = lasio.read(str(path), engine="normal",
    null_policy="none")
null = _num(las.well["NULL"]) if "NULL" in las.well else None
…
unit = str(las.curves[0].unit).strip().upper()
if unit in ("M", "METRES", "METERS"):
''', [(1, 2, 'Read the file and leave every number as it is.'), (3, 3, 'Find the number that this file uses for “no reading”.'), (5, 6, 'Check whether depths are in metres. Feet are converted, and any other unit is refused.')],
  [FL, ('Log lesson sheet', 'lessons/logs.html')], 'https://lasio.readthedocs.io/')
T('struct', 'struct and our own readers', 'data', 'bytes', 'Part of Python', 'Files that are only bytes.',
  'Some files are not text. They are raw bytes, and you must know the layout to read them. struct is the part of Python that turns bytes into numbers.',
  'Simulator output, instruments, images, and old formats.',
  'We wrote our own readers for Eclipse simulator files and for DLIS well logs, so the project needs no outside reader for them.',
  'field-lab-source/pipeline/eclbin.py', '''
(n,) = struct.unpack(">i", head)
data = f.read(n)
tail = f.read(4)
if len(data) != n or tail != head:
    raise ValueError(
      f"record framing broken at byte {f.tell()}")
''', [(1, 1, 'Four bytes become one whole number: the length of the record. “>” means the largest byte comes first.'), (2, 3, 'Read that many bytes, then the length again. Eclipse writes it on both sides.'), (4, 6, 'If the two lengths differ, stop. A damaged file is refused, never guessed.')],
  [FL], 'https://docs.python.org/3/library/struct.html', 'bytes')
T('databricks', 'Databricks', 'data', 'databricks', 'Online service', 'A workshop for files too big for a laptop.',
  'Databricks stores large data and runs Python notebooks next to it, on rented computers.',
  'Companies use it for data that does not fit on one machine.',
  'The Volve release is far too large for this project to copy whole. We listed it there, then took only the files we needed.',
  'docs/field-lab/g4.5a/scripts/walk.py', '''
def walk(p):
    for e in ls(p):
        if e["is_directory"]: walk(e["path"])
        else: files.append((e["path"],e.get("file_size",0),
''', [(1, 2, 'Look at everything inside the folder p.'), (3, 3, 'If it is a folder, walk into it too. The function calls itself.'), (4, 4, 'If it is a file, note its path and its size.')],
  [FL], 'https://docs.databricks.com/')

# ---------------------------------------------------------------- build and test
T('node', 'Node.js and npm', 'build', 'nodedotjs', 'Program', 'JavaScript outside the browser.',
  'Node.js runs JavaScript on a computer, without a browser. npm comes with it and installs libraries, with the version of each written down.',
  'Build tools, scripts and servers.',
  'Node runs our build and test scripts. This one gives each data file a fingerprint, which the browser checks after the download.',
  'field-lab-source/scripts/manifest.mjs', '''
const buf = readFileSync(new URL(name, SRC)), sha256 =
  createHash('sha256').update(buf).digest('hex')
…
writeFileSync(new URL(path, OUT), buf)
''', [(1, 1, 'Read a data file from the disk.'), (2, 2, 'Calculate its SHA-256 fingerprint. One changed byte gives a different one.'), (4, 4, 'Save the file under a name that contains the fingerprint.')],
  [FL], 'https://nodejs.org/en/learn')
T('vite', 'Vite', 'build', 'vite', 'Tool', 'From many source files to a fast page.',
  'Vite shows your changes at once while you work. For publishing, it joins all the source files and libraries into a few small ones.',
  'Projects in TypeScript or React, which browsers cannot read directly.',
  'It builds the Field Lab, the journey and the engineering workspace. The guide’s own pages are plain files and need no build.',
  'journey-source/vite.config.ts', '''
import { defineConfig } from 'vite'
export default defineConfig({ base: './',
  build: { outDir: 'dist', assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900 } })
''', [(1, 1, 'Load Vite’s settings helper.'), (2, 2, 'Use relative addresses, so the page works in any folder.'), (3, 3, 'Put the result in dist, with every asset as its own file.'), (4, 4, 'Warn when a script passes 900 kB.')],
  [JO], 'https://vite.dev/guide/')
T('vitest', 'Vitest', 'build', 'vitest', 'Library · TypeScript', 'Tests for the TypeScript code.',
  'A test runs a piece of code and compares the result with the right answer. Vitest finds all the tests, runs them and shows what broke.',
  'Any program that will change again, which is all of them.',
  'The engineering formulas are tested against worked examples from textbooks. This one is Vogel’s inflow curve.',
  'engineering-source/tests/res.test.ts', '''
for (const [pw, r] of [[2200, 218.2], [1500, 631.7],
    [1000, 845.1], [500, 990.3], [0, 1067.1]])
  expect(vogel(q, p, pw)).toBeCloseTo(r, 0)
''', [(1, 2, 'Pairs from Ahmed’s Reservoir Engineering Handbook: a flowing pressure and the rate it should give.'), (3, 3, 'Our function must give the same rate, to within half a unit.')],
  [], 'https://vitest.dev/guide/')
T('pytest', 'pytest', 'build', 'pytest', 'Library · Python', 'Tests for the Python code.',
  'pytest does the same job for Python. A test is a function whose name starts with test_, and assert states what must be true.',
  'Scientific code, where a wrong number looks just like a right one.',
  'It guards the data pipeline: units, depth references, missing values and file formats.',
  'field-lab-source/pipeline/test_logs.py', '''
def test_vc3_feet_converted_with_international_foot():
    r = bl.read_las(FIX / "feet.las")
    assert r["depth_unit"] == "FT"
    assert np.allclose(r["depth"],
      np.array([1000.0, 1000.5, 1001.0, 1001.5]) * 0.3048,
      atol=1e-9)
''', [(1, 1, 'The name says what is being checked.'), (2, 3, 'Read a small log made for this test and confirm that its depths are in feet.'), (4, 6, 'Each depth must come back multiplied by 0.3048, correct to a billionth of a metre.')],
  [], 'https://docs.pytest.org/')
T('playwright', 'Playwright and axe', 'build', 'eye', 'Libraries · JavaScript', 'A robot that uses the site.',
  'Playwright opens a real browser and clicks, types and takes screenshots by itself. axe looks at the open page and lists accessibility problems, such as weak contrast.',
  'Checking pages on a phone and a wide screen, and printing web pages to PDF.',
  'Together they inspect the Field Lab at phone and desktop sizes, in light and dark. Playwright also printed the PDF of this guide.',
  'field-lab-source/scripts/a11y.mjs', '''
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa',
…
const r = await page.evaluate((tags) =>
  window.axe.run(document, {
    runOnly: { type: 'tag', values: tags } }), TAGS)
''', [(1, 1, 'The accessibility rules to test, from the WCAG standard.'), (3, 4, 'Inside the open page, let axe inspect everything.'), (5, 5, 'Test only the rules in the list.')],
  [], 'https://playwright.dev/docs/intro')
T('git', 'Git and GitHub', 'build', 'git', 'Tool', 'The memory of the project.',
  'Git records every change: what, when and why. Work happens on a branch, a separate copy, and joins the main version once it is ready. GitHub stores the project online.',
  'Nearly every software project, including those with one author.',
  'Each new part of Kerogenix is built on its own branch and reviewed before it goes live. This file tells Git what not to record.',
  'field-lab-source/.gitignore', '''
node_modules/
pipeline/raw/
*.log
…
public/data/
''', [(1, 1, 'Installed libraries. Anyone can download them again.'), (2, 2, 'The raw Volve files, which are far too large for Git.'), (3, 5, 'Log files, and copies that the build makes again each time.')], [], 'https://git-scm.com/book/en/v2')
T('actions', 'GitHub Actions and YAML', 'build', 'githubactions', 'Service and format', 'Checks that run by themselves.',
  'GitHub Actions runs commands whenever code changes. The commands are listed in a YAML file, a plain format where indentation shows what belongs to what.',
  'Testing, building and publishing without anyone having to remember.',
  'Changes to the Field Lab, the journey and the engineering workspace are tested this way.',
  '.github/workflows/journey.yml', '''
- run: npm ci
- run: npm audit --audit-level=high
- run: npm run typecheck
- run: npm test
- run: npm run site
''', [(1, 1, 'Install the exact library versions.'), (2, 2, 'Stop if one has a serious known security problem.'), (3, 4, 'Check the types, then run the tests.'), (5, 5, 'Build the page. A later step confirms that it matches the published one.')],
  [], 'https://docs.github.com/en/actions')
T('vercel', 'Vercel', 'build', 'vercel', 'Online service', 'From files to a public address.',
  'Vercel is a host: it keeps the files of a site and sends them to visitors. When the main version changes on GitHub, it publishes the new one.',
  'Putting a website online without running your own server.',
  'It serves www.kerogenix.site. Each branch also gets its own preview address. This setting keeps other sites from framing our pages.',
  'vercel.json', '''
"source": "/(.*)",
"headers": [
 { "key": "X-Content-Type-Options", "value": "nosniff" },
 { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
''', [(1, 1, 'For every page of the site.'), (3, 3, 'Tell browsers not to guess file types.'), (4, 4, 'Allow only our own pages to show a page inside a frame.')],
  [('www.kerogenix.site', 'index.html')], 'https://vercel.com/docs')
T('bash', 'Bash and FFmpeg', 'media', 'gnubash', 'Language and program', 'Commands, in order.',
  'Bash is the language of the terminal: a script lists commands to run one after another. FFmpeg is a command-line program that converts and joins video and sound.',
  'Repeating a chain of steps exactly the same way each time.',
  'This script joins the picture and the music of our short films.',
  'marketing/source/inside-v2/bin/mux.sh', '''
set -e; i=$1;
…
-map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t 30
''', [(1, 1, 'Stop at the first error. Take the film number from the command line.'), (3, 3, 'Take video from the first file and sound from the second. Copy the picture untouched, compress the sound, and end at 30 seconds.')],
  [], 'https://www.gnu.org/software/bash/manual/')

# ---------------------------------------------------------------- media and checks
T('mathjax', 'MathJax', 'media', 'sigma', 'Library · JavaScript', 'Equations that look like a textbook.',
  'MathJax turns equations written in TeX, the notation of science publishing, into clean symbols on a page.',
  'Course notes, papers and any page with formulas.',
  'Every equation of the geology book is drawn once, as a picture that stays sharp. The reader’s browser has nothing to calculate.',
  'book-source/scripts/tex2svg.js', '''
const tex = new TeX({packages: ['base', 'ams',
…
const svg = new SVG({fontCache: 'none'});
const doc = mathjax.document('', {InputJax: tex,
  OutputJax: svg});
''', [(1, 1, 'The reader: it understands TeX and its mathematics extensions.'), (3, 3, 'The writer: it produces SVG drawings.'), (4, 5, 'Join the two: TeX goes in, SVG comes out.')],
  [BK], 'https://docs.mathjax.org/')
T('pdf', 'Beautiful Soup, pypdf and friends', 'media', 'doc', 'Libraries · Python', 'One text, two books.',
  'Beautiful Soup reads and edits HTML. pypdf and pikepdf work on finished PDF files. qrcode draws QR codes.',
  'Reports, books, and any document made by a program.',
  'The geology book has one source. These tools make its web pages, its print edition with bookmarks, and the QR code on its cover.',
  'book-source/scripts/build.py', '''
soup = BeautifulSoup(ch["raw"], "html.parser")
art = soup.find("article")
…
r = pypdf.PdfReader(str(p2));
w = pypdf.PdfWriter(clone_from=r)
w.add_metadata({"/Title": BOOK["title"],
''', [(1, 2, 'Read a chapter and find its main part.'), (4, 5, 'Open the finished PDF and make a copy that can be changed.'), (6, 6, 'Write the title into the file, where PDF readers look for it.')],
  [BK], 'https://pypdf.readthedocs.io/')
T('pillow', 'Pillow', 'media', 'image', 'Library · Python', 'Pictures, changed by the hundred.',
  'Pillow opens, resizes, crops and saves images.',
  'Preparing many pictures in the same way.',
  'It makes the small copies of the home page pictures, so that a cheap phone does not run out of memory.',
  'landing-source/small.py', '''
i = Image.open(p)
if p.endswith('-p.webp'): size, out = (720, 1440),
…
i.resize(size, Image.LANCZOS).save(out, quality=82, method=5)
''', [(1, 1, 'Open a picture.'), (2, 2, 'Tall pictures, for phones held upright, become 720 by 1440 pixels.'), (4, 4, 'Shrink it with a high-quality method and save it.')],
  [('Home page', 'index.html')], 'https://pillow.readthedocs.io/')
T('gsap', 'GSAP and HyperFrames', 'media', 'gsap', 'Library and tool', 'Films made of code.',
  'GSAP moves things on a page along a timeline. HyperFrames records an animated web page as a video file.',
  'Titles, transitions and explainer films.',
  'The seven short films on the site are web pages, animated with GSAP and then recorded.',
  'marketing/source/inside-v2/f1/index.html', '''
const tl = gsap.timeline({ paused: true });
…
tl.to(hw, { opacity: 0, filter: 'blur(8px)', y: -18,
  duration: 0.18, ease: 'power2.in', stagger: 0.035 }, 2.06);
''', [(1, 1, 'A timeline that waits, so that the recorder can step through it frame by frame.'), (3, 3, 'Make the opening words fade, blur and rise.'), (4, 4, 'Each takes 0.18 seconds and starts just after the one before. The move begins at 2.06 seconds.')],
  [('Sustainability film', 'sustainability.html')], 'https://gsap.com/docs/v3/')
T('checkers', 'CoolProp, OPM Flow and friends', 'media', 'scale', 'Outside checks', 'Asking someone else’s program.',
  'CoolProp knows the properties of fluids. OPM Flow is an open reservoir simulator. numpy-financial does cash-flow sums, and pygplates moves tectonic plates back in time.',
  'Checking your own result against a program that shares no code with it.',
  'We ran them once and kept the answers. Our tests compare with those numbers. None of them is part of the site.',
  'engineering-source/reference/make_res.py', '''
"z": PropsSI("Z", "P", p*1e5, "T", t+273.15, "Methane")}
  for p in (20, 100, 200, 350, 500)
  for t in (40, 80, 120, 160)
''', [(1, 1, 'Ask CoolProp for the gas factor z of methane. It wants pascals and kelvins, so we convert.'), (2, 3, 'Do so for 20 cases, from 20 to 500 bar and from 40 to 160 °C. Our own formula must stay within 3% of them.')],
  [], 'http://www.coolprop.org/')
T('rapier', 'Rapier and cannon-es', 'media', 'cube', 'Libraries · JavaScript', 'Physics we tried and kept for later.',
  'These are physics engines. They work out how solid things fall, slide and collide.',
  'Games, and simple simulations of machines.',
  'We compared them by dropping up to 400 joints of casing on a pipe deck. Rapier was chosen, but it is not in any published page yet.',
  'field-lab-source/prototypes/physics/scenario.mjs', '''
export const ASSUMPTIONS = { od_m: 0.1778, kg_per_m: 43.2,
  length_m: 12.0, friction: 0.4, restitution: 0.1,
  g: 9.81, dt: 1 / 60 }
''', [(1, 1, 'A joint of 7-inch casing: its outer diameter in metres, and its weight per metre.'), (2, 2, 'Its length. Friction and bounce are assumed, and the file says so.'), (3, 3, 'Gravity, and a time step of one sixtieth of a second.')],
  [], 'https://rapier.rs/docs/')

# ---------------------------------------------------------------- register: name, version, licence, what for. Versions are checked where a file states them.
REGISTER = [
 ('React and React DOM', '19.3.1', 'MIT', 'Field Lab, engineering workspace'), ('Three.js', '0.187.0', 'MIT', 'Field Lab, oil journey'),
 ('React Three Fiber', '9.8.2', 'MIT', 'Field Lab'), ('drei', '10.7.9', 'MIT', 'Field Lab: camera controls'),
 ('TypeScript', '7.0.2', 'Apache-2.0', 'Field Lab, journey, workspace'), ('Vite', '8.4.4', 'MIT', 'Building all three'), ('Vitest', '5.1.2', 'MIT', 'Testing all three'),
 ('axe-core', '4.14.1', 'MPL-2.0', 'Accessibility tests only'), ('Rapier', '0.21.0', 'Apache-2.0', 'Prototype only'), ('cannon-es', '0.20.0', 'MIT', 'Prototype only'),
 ('GSAP', '3.15.1', 'GSAP standard', 'Short films'), ('HyperFrames', '0.10.63', 'Apache-2.0', 'Recording the films'), ('MathJax', '3.2.2', 'Apache-2.0', 'Equations of the book'),
 ('NumPy', '2.5.3', 'BSD-3-Clause', 'Data pipeline'), ('pandas', '3.0.5', 'BSD-3-Clause', 'Production check'), ('SciPy', '1.18.1', 'BSD-3-Clause', 'Data pipeline, music'),
 ('pyproj', '3.8.0', 'MIT', 'Map coordinates'), ('lasio', '0.34', 'MIT', 'Well logs'), ('openpyxl', '3.1.5', 'MIT', 'Production workbook'), ('pytest', '9.1.1', 'MIT', 'Testing the pipeline'),
 ('Beautiful Soup, pypdf, pikepdf, qrcode', 'not fixed', 'Open source', 'Building the book'), ('Pillow', 'not fixed', 'MIT-CMU', 'Pictures'), ('Playwright', 'not fixed', 'Apache-2.0', 'Browser tests, PDF printing'),
 ('CoolProp', '8.1.0', 'MIT', 'Check only'), ('OPM Flow', '2026.10', 'GPL-3.0', 'Check only'), ('numpy-financial', 'not fixed', 'BSD-3-Clause', 'Check only'), ('pygplates', '1.1.0', 'GPL-2.0', 'One offline calculation'),
]

# ---------------------------------------------------------------- web development
WEB = ('Web development is the work of making websites and web apps: programs that open in a browser, with nothing to install.',
 [('The front end', 'What runs on your device: the text, the look, the buttons, the 3D. Kerogenix is nearly all front end.'),
  ('The back end', 'What runs on a server: accounts, payments, a database. Kerogenix has none. It hands out files, and your progress stays in your own browser.')])
TRIP = [('Ask', 'You open www.kerogenix.site. The browser asks the internet which computer holds that name.', 'GET /tools.html'),
        ('Answer', 'The server sends back the HTML file. It is text.', '200 OK · text/html'),
        ('Build', 'The browser reads the HTML from top to bottom and builds the page. It finds links to more files and asks for those too.', '<link rel="stylesheet" …>'),
        ('Paint', 'The CSS arrives. The browser works out where everything goes and colours the pixels.', '.btn.p{background:var(--ink)…'),
        ('Run', 'The JavaScript starts. Now the page can search, calculate and answer you.', 'addEventListener(…)')]
USES = [('Publish knowledge', 'Pages anyone can read on any device.', 'Guide in five languages', 'what-is.html', 'HTML · CSS'),
        ('Calculate', 'Engineering formulas with sliders and graphs.', 'Ten calculators', 'calculators.html', 'JavaScript'),
        ('Teach and test', 'Cards, quizzes and exams that mark themselves.', 'Mock exam', 'exam.html', 'JavaScript · JSON'),
        ('Show data', 'Production, logs and simulation, drawn from real files.', 'Digital Field Lab', 'field-lab/index.html', 'React · Python'),
        ('Tell a story in 3D', 'Move through a machine that nobody can open.', 'Oil journey', 'journey/index.html', 'Three.js · GLSL'),
        ('Work offline', 'Keep reading when the connection drops.', 'Saved pages', 'offline.html', 'Service worker')]
START = [('HTML and CSS', 'Make one page about a rock you like. No program is needed beyond a text editor and a browser.', 'html'),
         ('JavaScript or Python', 'Pick one. JavaScript if you want to see results in a browser, Python if you want to work with data.', 'python'),
         ('One real file', 'Take a public well log or a production table. Plot it. Most of the learning is in the cleaning.', 'lasio'),
         ('Git', 'Record your steps from the first day. Your project then becomes something you can show.', 'git')]
QUIZ = [('Which language decides that a button is orange?', ['HTML', 'CSS', 'Python'], 1, 'CSS sets the look. HTML only says that the button exists.', 'css'),
        ('A log file uses −999.25 for “no reading”. What should the program do with it?', ['Plot it as a value', 'Replace it with zero', 'Mark it as missing'], 2, 'Zero is a value too, so it would be a false reading. We turn it into “not a number”.', 'numpy'),
        ('What does TypeScript add to JavaScript?', ['Types that are checked before running', '3D graphics', 'A database'], 0, 'It finds a missing or wrong value before the page is published.', 'ts'),
        ('Why does a tube with more sides look rounder but cost more?', ['It has more colours', 'It has more triangles', 'It needs more memory cards'], 1, 'Every shape is made of triangles, and the graphics chip draws each one.', 'three'),
        ('Left alone, the seabed would sit about 117 m out of place. Which library prevents that?', ['pandas', 'pyproj', 'Pillow'], 1, 'The two data sets used different map systems. pyproj converts between them.', 'pyproj')]
