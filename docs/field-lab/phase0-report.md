# Kerogenix Digital Field Lab: Phase 0 report

Research, architecture and technical planning · 16 December 2026 · Planning only: no project files were changed.

**How this was researched.** I read the Kerogenix repository at commit `d11d944` (branch `claude/nice-goodall-8gvdoe`, 93 commits, last commit 13 Dec 2026). I checked every library's licence and latest release on the npm and PyPI registries on 16 Dec 2026, read the source and README of the most relevant repositories, and read the field facts on the Norwegian government's norskpetroleum.no and sodir.no pages. I also read Equinor's Volve licence PDF in full.

**Gaps you should know about.**
- The GitHub API in this session only reaches the Kerogenix repository, so I could not collect star counts or issue statistics for other repositories. I judged maturity from release cadence and from documentation and code I read directly.
- The petromind.ai 3D application is behind a login, so I only studied its public landing page.
- I did not download the Volve dataset itself (about 5 TB, now distributed through a Databricks Marketplace listing).

Claims marked **(verify)** must be confirmed against the primary file during Phase 1.

---

## 1. Executive summary

**Feasible, with conditions.** A convincing first prototype of an educational offshore digital twin can be built in the browser by a small team.

**Main recommendation: use Volve rather than Huldra.** Volve is the only Norwegian field whose complete subsurface and production data was released publicly by the operator: about 40,000 files, under a licence that allows reuse with attribution. That lets every curve, well path and horizon in the lab point back to a real source. Huldra has good regulator facts but no open subsurface data, so most of its geology would have to be invented, which is the failure mode the brief warns against.

**Recommended architecture: an isolated sub-project inside the same repository, following the precedent `book-source/` already set.** `book-source/` is a separately built sub-project whose generated output (`book/`) is committed and served as static files, while `.vercelignore` keeps the source off the live site. The Field Lab would work the same way:
- `field-lab-source/`: Vite + TypeScript + React + React Three Fiber.
- It builds into `field-lab/`, which is served at `/field-lab/`.
- The existing site's no-build, no-framework rule stays intact everywhere else.
- Vercel deployment needs no configuration change.
- A failed lab build cannot break the live site.

**Node.js: yes as build tooling, no as a server.** No Milestone 1 requirement needs a backend: there are no accounts, the data is static, and the calculations are small enough to run in the browser. Introduce a backend only when user progress or authenticated features are approved (Milestone 4 or later).

**Deliberately excluded from Milestone 1:**
- volumetric or seismic rendering (VTK.js);
- globe-scale geospatial (Cesium);
- WebGPU-only features;
- CAD import;
- a reservoir simulator;
- accounts;
- real-time data;
- the four non-English languages.

---

## 2. Existing Kerogenix architecture audit (verified)

| Area | Finding | Evidence |
|---|---|---|
| Type | Static multi-page site: plain HTML, CSS and vanilla JavaScript. **No root `package.json`, no bundler, no framework.** | repo root; spec `docs/superpowers/specs/2026-12-05-petropath-design.md` ("Static site… no build step"; anti-goal "no frameworks") |
| Size | 615 tracked files. 15 numbered "sheets", plus specialty pages, glossary, quiz, PetroBowl, flashcards, calculators and the book | `index.html` nav, `PP.SHEETS` in `assets/js/petropath.js` |
| Languages | English at the root; full copies in `ar/` (right-to-left), `fr/`, `de/`, `es/`. Arabic and French also have book editions | directory tree; `assets/css/rtl.css` |
| Shared JS | `assets/js/petropath.js` (52 KB): IIFE namespace `window.PP`. Provides i18n `PP.pick`/`PP.t`, `PP.esc` (escaping), `PP.load` (bundled JSON with a fetch fallback), `PP.sources`, the `PP.confirm` "to confirm" tag, nav, stack tables and the theme | file read |
| Data | `data/*.json` is the source of truth. Each fact carries `source_name`, `source_url`, `as_of` and `verified`. `tools/build-data.py` bundles it into `assets/js/data*.js` (256–313 KB per language) | `data/countries.json`, `tools/build-data.py` |
| Provenance culture | Already strong: the "to confirm" tag for unverified items, a sources page, "as of" dates in title blocks, and CI that fails on placeholder content (`.github/workflows/petrobowl-check.yml`) | files read |
| Design system | Engineering drawing-set metaphor: each page is a "sheet" with zone markers and a title block. CSS tokens use `light-dark()`: white or warm `#faf9f6`, ink `#111`, blue `#0007cb` and orange `#ff5600` used as small markers. Fonts are Inter 400, Source Serif 4 300 and IBM Plex Mono (Google Fonts). Theme labels are "Gas: light mode" and "Oil: dark mode", stored in `localStorage['pp-theme']` | `assets/css/petropath.css`, `docs/brief/visual-identity-reference.md` |
| Owner's taste | **The owner rejected the first sample as "so ai" and chose "real engineering drawings."** No photos, no paid image generation, SVG engineering drawings. Anti-goals: gradient blobs, identical cards, glossy templates | `docs/brief/BRIEF.md` |
| Existing engineering logic | `assets/js/calc.js` has 10 calculators, including Arps decline (with chart), Darcy radial flow, OOIP/OGIP and API gravity, all in oilfield or SI units | `assets/js/calc.js` lines 47–61 |
| Build sub-project precedent | `book-source/` uses a Node toolchain (`tools/package.json`: Fontsource, MathJax) plus Python and Playwright. It builds into the committed `book/`, and `.vercelignore` excludes `book-source`, `docs`, `marketing`, `/tools` and `/_template.html` | `book-source/README.md`, `.vercelignore` |
| QA tooling | Python checks (`check-sheets.py`, `check-petrobowl.py`, `seo.py`), a Node test (`tools/test-flashcards.js`) and Playwright screenshots in `book-source/scripts/shoot.py` | `tools/`, `book-source/scripts/` |
| Deployment | Vercel serving static files (no `vercel.json`). `.nojekyll` means it is also compatible with GitHub Pages. Canonical URLs point at `kerogenix.vercel.app` | head tags, `robots.txt` |
| State management | None beyond `localStorage` for the theme. Each page script is self-contained | JS files |
| Performance stance | Homepage target under about 600 KB. Data is pre-bundled to avoid runtime requests. Note: `assets/video/kerogenix-promo.mp4` (7.6 MB) is present, so a page that plays it is exempt from that budget in practice | spec; `assets/video/` |

**What this means for the Field Lab**

- **Reuse:**
  - the CSS tokens and fonts, by linking `../assets/css/petropath.css` directly so the themes stay in sync;
  - the nav and theme behaviour from `petropath.js`;
  - the `source_name`/`source_url`/`as_of`/`verified` provenance conventions;
  - the glossary (`data/glossary.json`) for term links;
  - Arps and Darcy as reference implementations, to port to TypeScript with tests that check the results match `calc.js`.
- **Leave unchanged:** every existing page, the data bundles, the CI workflow, and Vercel configuration.
- **Extend:**
  - `.vercelignore` (add `field-lab-source`);
  - `sitemap.xml`;
  - one nav or tools link, added at integration and in English only;
  - `sources.html` (Volve attribution).
- **Integration risks:**
  - The sheet-count system: adding a numbered sheet touches all five language homepages and `check-sheets.py`. Recommendation: do not make the lab a numbered sheet in Milestone 1; link to it as a tool.
  - The fact that WebGL plus React break the site's "no framework" norm. Contain this by isolating the lab.
  - Arabic right-to-left support, deferred.
- **Separate module or separate app?** A separate app in the same repository, served under the same domain (Section 9).

---

## 3. Offshore field selection

Field facts below are from norskpetroleum.no (Norwegian Ministry of Energy and Norwegian Offshore Directorate), pages modified Nov 2026.

| Criterion | **Huldra** (northern North Sea) | **Volve** (central North Sea, block 15/9) | **Edvard Grieg** (Utsira High) |
|---|---|---|---|
| Status | Produced 2001–2014; facility removed 2019 | Produced 2008–2016; facility removed 2018 | Producing since 2015 |
| Concept | Unmanned wellhead platform with simple processing, remotely operated from Veslefrikk B. Water depth 125 m | Jack-up drilling and processing unit, plus the storage vessel *Navion Saga*. Water depth 80 m | Fixed steel jacket with full processing; jack-up for drilling; power from shore since 2022. Water depth 110 m |
| Reservoir | Gas/condensate in Middle Jurassic Brent Group. Rotated fault block, 3,500–3,900 m. HPHT, many small faults, two segments without pressure communication | Oil in Middle Jurassic Hugin Formation sandstone, 2,700–3,100 m. Western part heavily faulted; communication across faults uncertain | Undersaturated oil in Triassic to Early Cretaceous sandstone and conglomerate at about 1,900 m, plus fractured basement |
| Drive / recovery | Pressure depletion; low-pressure production after 2007 | Water injection for pressure support. Recovery factor 54% (Equinor's dataset listing) | Water injection |
| Export | Wet gas to Heimdal; condensate to Veslefrikk | Oil by shuttle tanker; rich gas to Sleipner A | Oil to the Grane pipeline and then the Sture terminal; gas to SAGE (UK) |
| Public production data | Field-level monthly data from the regulator, under the Norwegian open data licence (NLOD) | **Daily and monthly data per well** (7 wellbores in the production file **(verify)**), plus the regulator's field-level data | Field-level monthly data from the regulator only |
| Public subsurface data | Regulator well and discovery facts only | **Complete:** well logs for 3 exploration and 21 production/injection wells, deviation surveys, formation tops, 2002 and 2010 ocean-bottom-cable 3D/4D seismic, RMS geomodels (2005 and 2014), Eclipse simulation model, completion designs, reports | Operator-proprietary |
| Infrastructure documentation | Press releases and decommissioning articles | Regulator facts, Equinor dataset page, PDO references inside the dataset **(verify)**, public photos of the rig | Operator and regulator pages |
| Reconstruction feasibility | Platform can be built from photos; reservoir geometry would be invented | Rig and vessel can be built from public photos and specs. **Reservoir surfaces and well paths come from real data** | Jacket from photos; reservoir would be invented |
| Educational value | High for gas depletion and HPHT, and for the satellite-to-host concept | High: waterflood, voidage replacement, water-cut growth, decline, faulted reservoir, offloading to a tanker, and a famous open training dataset students meet again in courses and on Kaggle | High for a classic integrated platform and electrification |
| Prototype size | Small | Small: 1 unit, 1 vessel, about 7–10 wells | Medium, with tie-backs adding scope |
| Licence for derived content | NLOD (open, attribution) | Equinor Open Data Licence: CC BY 4.0-based, **commercial and non-commercial use allowed, adaptation allowed, no selling, attribution and link to the terms required, no misleading or distorted presentation, no use of Equinor or partner names to endorse** | NLOD for regulator data; nothing else open |

**Recommendation: Volve.** It is the only candidate where geology, wells and production can all be shown as historical or documented data rather than reconstruction. That directly serves the project's first priority, engineering correctness, and its provenance rules.

The licence's "no distorted presentation" clause also aligns with the provenance strategy in Section 11: vertical exaggeration and simplifications must be labelled as such.

**Huldra** remains an excellent second field (Milestone 5) for a gas-depletion comparison, built from regulator data, with its geology clearly declared illustrative.

**Edvard Grieg** is not recommended: its subsurface data is proprietary.

**Conditions and risks for Volve:**
1. **Acquisition.** The download route has moved to a Databricks Marketplace listing and its availability window has changed before. Phase 1 task T1 is a go/no-go gate. If the official copy cannot be obtained, fall back to regulator NLOD data and declare all geometry illustrative.
2. **The jack-up is not a "classic platform".** That is an educational strength (an early-production, low-cost concept), but the UI must explain it.
3. **No company branding.** Name the rig and vessel as facts; use no Equinor or Maersk logos.
4. **Depth figures differ slightly between sources:** 2,700–3,100 m (regulator) and 2,750–3,120 m TVD subsea (Equinor listing). This is a good live example for the provenance panel. Show both with their sources.

---

## 4. Public technical data availability

| Dataset | Source | Class | Units / resolution | Licence | Known limitations |
|---|---|---|---|---|---|
| Field facts (development, reservoir, drive, export) | norskpetroleum.no/en/facts/field/volve/ | Documented | Text | Government site; underlying data under NLOD | Summary level |
| Field monthly production and reserves | factpages.sodir.no (CSV, XLS, XML) and the REST API at factmaps.sodir.no/api/rest (the older `/arcgis/rest` address is retired) | Historical | Sm³ per month, field level | NLOD 2.0 | Field totals only |
| Field outline, facility points, main pipelines, wellbore points | sodir.no open data (Shape and CSV with WKT geometry) | Historical / documented | ED50 UTM 31/32 and WGS84; "position accuracy approx. ±0–300 m" | NLOD 2.0 | Infield lines not included |
| Production per well, daily and monthly (oil, gas, water, injection, on-stream hours, pressures and choke **(verify columns)**) | Volve production file (Equinor) | Historical | Sm³ per day; bar; % | Equinor Open Data Licence | About 15,600 daily rows, 7 wellbores (per the published file description) **(verify)** |
| Deviation surveys and well trajectories | Volve well technical data | Historical | MD, inclination, azimuth; ED50 UTM **(verify zone)** | Equinor ODL | Convert to XYZ with minimum curvature |
| Formation tops | Volve geology and well picks | Documented interpretation | m MD and TVDSS | Equinor ODL | Interpretation, not measurement |
| Horizon surfaces and fault sticks | Volve RMS exports and geophysical interpretations | Documented interpretation | Grids, m | Equinor ODL | Large; decimate. Faults simplified for display |
| Well logs (GR, resistivity, density, neutron) | Volve LAS/DLIS | Historical | API, ohm·m, g/cm³ | Equinor ODL | For a 2D log track (Milestone 2) |
| Completion string design | Volve well design | Documented | in, m | Equinor ODL | For well schematics (Milestone 2) |
| Seismic (3D/4D, ocean-bottom cable) | Volve seismic | Historical | SEG-Y, multi-GB | Equinor ODL | Milestone 4+ only (volumetric) |
| Bathymetry | EMODnet Bathymetry DTM 2024 (Greater North Sea tile F6) | Historical (compiled) | About 115 × 115 m grid | EMODnet terms; CC BY 4.0 for contributed data **(verify exact attribution text)** | Coarse but sufficient for a seabed around an 80 m water depth |
| Facility geometry (rig legs, hull, derrick, vessel) | Public photographs and published rig and vessel specifications | **Reconstructed** | m | Facts are not copyrightable. **Photos are; do not copy textures from photos** | Leg count, dimensions and module layout must each cite a source; otherwise mark them "illustrative" |
| HDRI sky and PBR textures | Poly Haven, ambientCG | Asset | — | CC0 | None |

---

## 5. Digital twin capabilities: feasibility for Milestone 1

| Module | Milestone 1 scope | Feasibility | Notes |
|---|---|---|---|
| A. 3D field environment | Ocean surface, sky, underwater view, seabed, rig, storage vessel, risers and flowline, orbit/zoom/pan, selection with an outline, four camera views (Surface, Underwater, Subsurface, Process) with animated transitions | High | three.js `Water`/`Sky` add-ons ship with three (verified in r187: `Water.js`, `WaterMesh.js`, `Sky.js`, `SkyMesh.js`); camera transitions with `camera-controls` |
| B. Geology | Top-reservoir horizon and 1–2 other horizons as meshes, simplified fault planes, a cut-away "layer cake" with a clipping plane, well trajectories with formation-top markers, a vertical exaggeration control (labelled), and a 2D SVG cross-section in Kerogenix drawing style | High for surfaces; medium for faults (they need simplification) | **Volumetric rendering is not needed for Milestone 1** |
| C. Production system | Reservoir → perforations → tubing → wellhead/Xmas tree → process module (separation, simplified) → stabilised oil to the storage vessel → tanker offload; gas → export line to Sleipner A (shown as a direction arrow off-map); water injection path | Medium | Flow shown as animated dashed lines whose speed is proportional to the historical rate, never "particles of oil". The process train is a schematic (PFD) view, not invented equipment detail |
| D. Production dashboard | Per-well and field oil, gas and water rates; water cut; GOR; injection; cumulatives; time scrubber synchronised with the 3D view; Arps fit on a chosen window, styled as a **scenario** | High | uPlot handles roughly 15k–30k points easily |
| E. Educational interaction | About 12 clickable components, each with a card (what it is, why it exists, how it works, Volve specifics with sources, glossary links); one guided tour "From reservoir to tanker" (8–10 steps); 3 short check questions | High | Content effort is the bottleneck, not code |

---

## 6. Recommended technology stack

| Layer | Essential (Milestone 1) | Optional / later |
|---|---|---|
| Language and build | TypeScript, **Vite 8** (MIT, released 15 Dec 2026), Node as **build tooling only** | — |
| UI | **React 19** (MIT) | — |
| 3D | **three r187** (MIT, 30 Oct 2026) via **React Three Fiber 9.8** (MIT) and **drei 10.7** (MIT); WebGL2 renderer | WebGPU renderer (Milestone 4+, with WebGL fallback) |
| State | **zustand 5.1** (MIT); one store for selection, view, time cursor and scenario | — |
| Validation | **zod 4** (MIT): dataset schemas checked in tests and in dev builds | — |
| Charts | **uPlot 1.6** (MIT; 40 KB gzipped measured; fast time series) | Observable Plot (ISC, 67 KB gzipped) for static explanatory plots |
| Camera | **camera-controls 3.1** (MIT) through drei's `CameraControls` | — |
| Picking at scale | three-mesh-bvh (MIT, released 9 Dec 2026) if raycasting dense meshes gets slow | — |
| Post-processing | None by default; maybe an `Outline` effect for selection | pmndrs `postprocessing` (Zlib) |
| Device tiering | drei `PerformanceMonitor`/`AdaptiveDpr` | `detect-gpu` (MIT; last release Feb 2025, so slowing) |
| Wellbore components | Own `TubeGeometry` along a minimum-curvature path, **or** `@equinor/videx-3d` if the spike in task T4 passes | — |
| Assets | **glTF Transform 4.5** CLI (MIT) for meshopt/Draco compression and KTX2 textures; procedural geometry for most objects | Blender (optional, never required) |
| Data pipeline | **Python 3** (consistent with `tools/`): pandas (BSD-3), openpyxl (MIT), lasio (MIT) | welly (licence field empty on PyPI: **check before use**) |
| Tests | **Vitest 5** (MIT), **Playwright** (Apache-2.0; already installed in this environment and used by `book-source`) | — |
| Scientific visualization | — | VTK.js (BSD-3) for seismic and property volumes, Milestone 4+ |
| Backend | — | Fastify 5 + zod + PostgreSQL only when accounts are approved |

**Why React Three Fiber over vanilla three.js, Babylon.js or Threlte.**
- **Vanilla three.js** would match the site's no-framework ethos, but the lab is an *application*: synchronised panels, an inspector, a dashboard, tours and a shared time cursor. With React, each 3D object, its card and its chart are components bound to one store. Vanilla three.js would mean reinventing that.
- **R3F has no runtime cost over three.js.** It renders through the same three objects.
- **R3F gives access to drei** (controls, outlines, HTML labels, performance helpers) and to Equinor's subsurface components, which are R3F-only.
- **Babylon.js** (Apache-2.0, very active) is excellent but would isolate the project from the R3F/drei/videx ecosystem, and its React binding is less mature.
- **Threlte** (Svelte) is good but has a smaller ecosystem and no subsurface libraries.
- **One engine only:** three.js.

**Measured bundle sizes (gzip -9, npm tarballs, 16 Dec 2026):**
- `react-dom` client: 107 KB
- uPlot: 40 KB
- Observable Plot: 67 KB
- **ECharts: 359 KB** (avoid)
- **Cesium: 1.74 MB for the main build, 81 MB package** (avoid)
- three r187 and R3F now ship unminified builds. The real minified, tree-shaken size must be measured in task T2.

---

## 7. GitHub repository research

Release data comes from the npm and PyPI registries on 16 Dec 2026. Star counts were not collected (GitHub API not reachable from this session).

### ADOPT (direct dependency)

| # | Repository | URL | Purpose | Licence / commercial use | Maintenance (latest release) | Maturity signals | Docs | Kerogenix fit and integration | Reused functionality | Limitations |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | three.js | github.com/mrdoob/three.js | WebGL/WebGPU 3D engine | MIT, no restrictions | r187, 30 Oct 2026; monthly cadence | 315 npm versions; industry standard | Excellent | Core. Low complexity | Renderer, `Water`/`Sky` add-ons, clipping planes, `TubeGeometry`, `InstancedMesh`, loaders | API churn between releases; pin the version |
| 2 | React Three Fiber | github.com/pmndrs/react-three-fiber | React renderer for three | MIT | 9.8.2, 14 Oct 2026 | 418 versions | Good | Shell of the app. Medium complexity | Declarative scene, events, `useFrame`, on-demand rendering | Adds React; React 19 needs v9 |
| 3 | drei | github.com/pmndrs/drei | R3F helpers | MIT | 10.7.9, 25 Sep 2026 | 954 versions | Good | High fit | `CameraControls`, `Html` labels, `Outlines`, `Bvh`, `PerformanceMonitor`, `useGLTF` with meshopt | Large surface; import selectively |
| 4 | zustand | github.com/pmndrs/zustand | State | MIT | 5.1.0, 6 Nov 2026 | Mature | Good | High fit | Store shared across 3D, UI and charts | — |
| 5 | zod | github.com/colinhacks/zod | Schema validation | MIT | 4.6.7, 12 Oct 2026 | 1,013 versions | Good | Data contracts | Provenance envelope and dataset schemas | Bundle cost if used at runtime: validate in tests and dev only |
| 6 | glTF Transform | github.com/donmccurdy/glTF-Transform | glTF processing CLI and library | MIT | 4.5.1, 28 Sep 2026 | 223 versions; maintained by a Khronos contributor | Excellent | Asset pipeline (build time only) | `optimize`, `meshopt`, `draco`, `ktx2`/`webp`, `dedup`, `prune`, `instance` | KTX2 encoding needs the external `toktx` binary |
| 7 | meshoptimizer | github.com/zeux/meshoptimizer | Mesh compression and optimisation | MIT | 1.3.0, 25 Sep 2026 | Used by three, Babylon, glTF Transform | Good | Via glTF Transform plus three's `MeshoptDecoder` | Geometry compression with a tiny decoder | — |
| 8 | uPlot | github.com/leeoniya/uPlot | Time-series charts | MIT | 1.6.32, 14 Mar 2025 (stable, slowing) | 63 versions | Adequate | Dashboard | Fast canvas time series, sync cursors | Manual accessibility work (add a data-table alternative); slower release cadence |
| 9 | camera-controls | github.com/yomotsu/camera-controls | Camera rig | MIT | 3.1.2, 17 Nov 2025 | 145 versions | Good | Through drei | Smooth `setLookAt` transitions between views | — |
| 10 | Vite / Vitest | github.com/vitejs/vite | Build and tests | MIT | 8.4.4 (15 Dec 2026) / 5.1.2 | Mature | Excellent | Build only | Code splitting, hashed assets, workers | — |
| 11 | Playwright | github.com/microsoft/playwright | End-to-end tests and screenshots | Apache-2.0 | 1.66, 10 Dec 2026 | Mature | Excellent | Already used by `book-source` | Interaction tests, screenshot baselines, WebGL smoke test | Software WebGL in CI differs from real GPUs |

### ADOPT conditionally / ADAPT

| Repository | URL | Facts | Decision |
|---|---|---|---|
| **@equinor/videx-3d** | github.com/equinor/videx-3d | MIT; 3.4.5, released 4 Dec 2026; 22 versions; peer dependencies three ≥0.179, R3F ≥8, drei ≥9, React ≥18, comlink. Components (read from the README): wellbore trajectories, casings, completion tools, formations, shoes, horizons/surfaces, pointer events, a label system, and an HTML well-map schematic. Architecture: a `Store` interface plus generator functions, designed to run in Web Workers | **ADOPT if task T4 passes; otherwise ADAPT.** It is the only maintained open-source library built specifically for subsurface wells in R3F, by an operator. Risk: the worker/store abstraction is sized for many wells; for 7–10 wells it may be overkill, and its visual language must be restyled to Kerogenix's. The spike decides |
| **three.js `examples/jsm/objects/Water.js`, `Sky.js`** | in the three repo | MIT; bundled with three | **ADAPT.** Use as-is for the ocean and sky, then tune shaders (colour palette, wave scale) |
| **@equinor/esv-intersection** | github.com/equinor/esv-intersection | MIT; 5.0.10, 4 Dec 2026; built on pixi.js 8 (a second renderer) | **STUDY.** Excellent reference for well-intersection (cross-section) layout and layering. Do not adopt: Kerogenix should draw its cross-section in SVG to match its drawing style |

### STUDY (architecture or implementation references)

| Repository | URL | Licence | Why study it |
|---|---|---|---|
| Babylon.js | github.com/BabylonJS/Babylon.js | Apache-2.0; 9.40, 14 Dec 2026 | Inspector and picking user experience; not used, to avoid a second engine |
| deck.gl | github.com/visgl/deck.gl | MIT; 9.4.2 | Map-view layering of fields and pipelines; Equinor's webviz uses it |
| equinor/webviz, webviz-subsurface-components | github.com/equinor/webviz | open source **(verify licence)** | How a real operator structures subsurface visualisation applications |
| That Open Engine (`@thatopen/components`) | github.com/ThatOpen/engine_components | MIT; 3.6.1 | Industrial digital-twin patterns: a component registry, selection, properties panels, model trees |
| pmndrs/postprocessing | github.com/pmndrs/postprocessing | Zlib | Selection outlines if drei's `Outlines` is not enough |
| Poly Haven, ambientCG | polyhaven.com, ambientcg.com | CC0 | HDRI and texture sources |

### POSTPONE

| Repository | URL | Licence / status | When |
|---|---|---|---|
| VTK.js | github.com/Kitware/vtk-js | BSD-3; 38.2.20, 14 Dec 2026; very active; 20 MB package | Milestone 4: seismic slices and property volumes. Can share a WebGL context only with effort; keep it in a separate canvas or view |
| ParaView / trame | github.com/Kitware/ParaView | BSD-3 | Offline preprocessing of grids into surfaces; not in the browser |
| loaders.gl | github.com/visgl/loaders.gl | MIT; 5.0.10 | If browser-side LAS or other format parsing is needed (Milestone 2+) |
| @takram/three-atmosphere | github.com/takram-design-engineering/three-geospatial | MIT; 0.19.1 | Physically based sky if the `Sky` add-on looks weak |
| detect-gpu | github.com/pmndrs/detect-gpu | MIT; Feb 2025 | Only if `PerformanceMonitor` tiering proves insufficient |
| Fastify, Drizzle, PostgreSQL | github.com/fastify/fastify; github.com/drizzle-team/drizzle-orm | MIT; Apache-2.0 | Milestone 4 accounts and progress |
| lasio | github.com/kinverarity1/lasio | MIT | Milestone 2 log tracks (pipeline side) |

### AVOID

| Repository | Reason |
|---|---|
| CesiumJS (Apache-2.0) | A globe-scale engine. 1.74 MB gzipped for the main build. Duplicates three. Wrong scale for a single field |
| xeokit-sdk | **AGPL-3.0:** copyleft obligations for the whole application |
| OpenCascade.js | LGPL-2.1; latest npm release **2020** (1.1.1); WebAssembly binaries are huge. No CAD files are needed |
| web-ifc | MPL-2.0; IFC (building information) format, irrelevant to offshore oil and gas |
| ECharts | 359 KB gzipped; unnecessary given uPlot |
| Recharts | SVG at about 20k points is slow; React-only |
| gltfjsx | Last release Nov 2024. Code generation is optional: load GLBs with `useGLTF` |
| r3f-perf | Last release Nov 2024. Use `stats-gl` (MIT, Jul 2026) during development instead |
| segyio | LGPL-3.0, and seismic is out of scope for Milestone 1 |
| `xlsx` (SheetJS on npm) | The npm build is stuck at 0.18.5 from 2022. Read Excel in Python with openpyxl |

---

## 8. Claude Code skills and development tools

Do not install anything now. Phase 1 recommendations:

| Tool | Link | Purpose | Licence | Maintenance | Benefit | Decision |
|---|---|---|---|---|---|---|
| Playwright (library, already installed here) | playwright.dev | Screenshots, end-to-end tests, WebGL smoke tests | Apache-2.0 | 1.66, Dec 2026 | Already in this environment and used by `book-source/scripts/shoot.py`. **No MCP server needed** | **Adopt** (as a test dependency) |
| Chrome DevTools MCP | github.com/ChromeDevTools/chrome-devtools-mcp | Performance traces, console, network, memory | Apache-2.0 | 1.16.0, 9 Dec 2026 | Frame-time and GPU-memory diagnosis during the performance task (T13) | **Adopt for T13 only**, then remove |
| Playwright MCP | github.com/microsoft/playwright-mcp | Agent-driven browsing | Apache-2.0 | 0.0.87, Dec 2026 | Overlaps with scripted Playwright | Skip |
| cloudai-x/threejs-skills | github.com/cloudai-x/threejs-skills | Three.js knowledge targeting r186, R3F 9.8, drei 10.7, gltf-transform 4.5 | MIT | 2026 | Reduces API mistakes from three.js churn (renamed loaders and so on) | **Adopt (project-scoped `.claude/skills/`) after a read-through**, pinned to a commit |
| EnzeD/r3f-skills | github.com/EnzeD/r3f-skills | 11 focused R3F skills (verified fixtures: R3F 9.7, drei 10.7.8) | **No LICENSE file found** | 2026 | Good content | **Avoid copying** (all rights reserved by default); read only |
| impertio-studio/three.js-claude-skill-package | github.com/impertio-studio/three.js-claude-skill-package | 24 three.js skills | MIT (per its README badge) **(verify)** | — | Overlaps with cloudai-x | Skip; one skill pack is enough |
| Built-in skills in this session | — | `superpowers:writing-plans`, `subagent-driven-development`, `using-git-worktrees`, `verification-before-completion`, `code-review`, `frontend-design`, `dataviz` | — | — | Plan to spec, isolated worktrees, review gates, chart rules | **Use**, already available |
| glTF Validator | github.com/KhronosGroup/glTF-Validator | Validates GLB assets | Apache-2.0 | npm 2.0.0-dev.3.10 (Oct 2024) | Catches broken assets in CI | Adopt in the asset pipeline (`gltf-transform validate` wraps it) |

Avoid accumulating MCP servers. Only Chrome DevTools MCP earns a temporary place.

---

## 9. Proposed application architecture

### Placement options

| Option | Advantages | Disadvantages |
|---|---|---|
| Inside the existing static pages (vanilla JS on one `.html`) | No new tooling | No TypeScript, tests or asset pipeline; one huge script; breaks the norms of `petropath.js` |
| **Separate app in the same repository, built output committed (recommended)** | Mirrors the proven `book-source` → `book/` pattern. Same domain, theme and nav. Vercel unchanged. Main site cannot be broken by a lab build | Built files in git diffs. Mitigate with a CI freshness check and by reviewing source diffs, not `field-lab/` |
| Separate deployment (subdomain or another Vercel project) | Full independence | Second deployment to maintain; cross-origin theme and fonts; splits SEO; overkill now |

### Layered architecture (Milestone 1)

```
Browser only
┌──────────────────────────────────────────────────────────────────────┐
│ App shell (React): Kerogenix nav + title block · views · inspector   │
│        │ reads/writes                                                │
│ State (zustand): selection · view · timeCursor · scenario · tour     │
│   │              │                    │                │             │
│ Scene (R3F)   Subsurface (R3F)   Dashboard (uPlot)  Learn (tours,    │
│ ocean/sky/    horizons/faults/   historical vs      cards, glossary) │
│ facilities    wells              scenario series                     │
│   │              │                    │                              │
│ Sim (pure TS, no three/React): decline fit · VRR · water cut · units │
│   │                                                                  │
│ Data layer: typed loaders + zod schemas + provenance registry        │
└───────────────────────│──────────────────────────────────────────────┘
                        │ static JSON / GLB (hashed, cached)
Build time (Node + Python, never on the server)
  pipeline/*.py  →  data/*.json (with provenance envelopes)
  gltf-transform →  assets/*.glb (meshopt, KTX2/WebP)
```

**Boundaries:**
- `sim/` imports nothing from `three` or `react`, so it is unit-testable and portable to a Web Worker or a server later.
- `subsurface/` and `facilities/` share only the coordinate convention and the object-ID registry.
- Educational content lives in `content/*.json`, keyed by object ID, so it can be edited and translated without touching code.

### Proposed directory structure (based on the actual repository)

```
Kerogenix/
├── field-lab/                    # BUILT. Served at /field-lab/. Do not edit by hand (like book/)
├── field-lab-source/             # Source. Added to .vercelignore (like book-source)
│   ├── CLAUDE.md                 # Agent rules: provenance, ownership, budgets, commands
│   ├── README.md
│   ├── package.json  vite.config.ts  tsconfig.json  index.html
│   ├── docs/                     # SPEC.md, ADRs, coordinate-convention.md, data-provenance.md
│   ├── pipeline/                 # Python: volve_production.py, wells.py, surfaces.py, bathymetry.py
│   │   └── raw/                  # .gitignored: downloaded originals (never committed)
│   ├── data/                     # Derived JSON with provenance envelopes (committed, small)
│   ├── content/en/               # Component cards, tour steps, questions (by object ID)
│   ├── assets-src/               # Optional authored GLB sources, HDRI (CC0)
│   ├── src/
│   │   ├── app/                  # Shell, layout, views, Kerogenix chrome, routing (hash)
│   │   ├── state/                # zustand stores
│   │   ├── data/                 # loaders, zod schemas, provenance registry, units
│   │   ├── scene/                # Canvas, cameras, lighting, environment/{ocean,sky,underwater,seabed}
│   │   ├── facilities/           # jackup/, storage-vessel/, risers/, flowlines/ (procedural)
│   │   ├── subsurface/           # horizons/, faults/, wells/, section-svg/
│   │   ├── production/           # flow paths, process schematic (SVG)
│   │   ├── dashboard/            # uPlot wrappers, time scrubber
│   │   ├── learn/                # inspector cards, tour engine, glossary links
│   │   ├── sim/                  # pure functions + tests
│   │   └── i18n/                 # string catalogue (English in Milestone 1)
│   └── tests/                    # vitest unit tests; playwright e2e + screenshots; provenance audit
└── .github/workflows/field-lab.yml   # build, test, check that field-lab/ is up to date
```

**Theme and nav reuse:** link `../assets/css/petropath.css` and `../assets/js/petropath.js` from the built page so the "Gas/Oil" theme and the nav stay identical, and the theme choice carries over via `localStorage['pp-theme']`.

---

## 10. 3D asset strategy

| Category | Approach | Rationale |
|---|---|---|
| Jack-up rig (legs, hull, derrick, process modules, helideck, flare boom) | **Procedural** in TypeScript (lattice legs as instanced members, box hull, module blocks), with **dimensions cited** from public specifications **(verify each)**, otherwise labelled "illustrative" | Recognisable engineering geometry; zero licence risk; tiny download; parametric, so it is easy to correct |
| Storage vessel (*Navion Saga*) | Procedural hull from published length, beam and draft **(verify)** | Same reasons |
| Risers, flowlines, export line, injection line | Procedural tubes along polylines | Exact control; animated flow material |
| Wells | Tubes along minimum-curvature trajectories from surveys (or videx-3d) | Historical data |
| Wellhead / Xmas tree, separator (cut-away), pump | **Simplified custom models** (procedural or a small Blender GLB, under about 5k triangles each) for inspection close-ups | Educational close-ups need labelled internals; the drawing style tolerates simplicity |
| Seabed | Height-field mesh from EMODnet DTM, decimated, with a CC0 sand texture | Real bathymetry |
| Horizons / faults | Meshes from decimated RMS exports (pipeline) | Documented interpretation |
| Sky / ocean / underwater | three `Sky` + `Water` add-ons, CC0 HDRI, fog plus a simple caustics projection | Convincing at low cost |

**Avoid:**
- Sketchfab or other marketplace models unless the licence is CC0 or CC BY and verified, with attribution recorded.
- Any model that carries company branding.

**Blender is optional, never mandatory:** procedural code covers everything in Milestone 1.

**Conventions:**
- Units are metres, SI internally. Display units can be toggled (oilfield or SI), like `calc.js`.
- The scene uses a local east-north-up frame with its origin at the rig's surface location. three is y-up; depth is negative y. Projected source coordinates are ED50 UTM **(verify zone)**, converted in the pipeline and never in the browser.
- **Vertical exaggeration is a store value** applied to subsurface groups only, and always shown on screen ("V.E. 2×"), which the licence's "no distorted presentation" clause effectively requires.
- Object IDs follow `fac.jackup.derrick`, `well.15_9-F-12`, `hz.hugin_top`. Every renderable carries `userData.id`, which joins to `content/` and `data/`.
- Each GLB gets a metadata sidecar: source, class, licence and author.

**Pipeline:** `gltf-transform optimize in.glb out.glb --compress meshopt --texture-compress webp` (KTX2 only if texture memory becomes a problem), then `gltf-transform validate`.

---

## 11. Engineering simulation and data strategy

**Five data classes.** Each is enforced in the schema and visible in the UI:

| Class | Meaning | UI treatment (drawing-set conventions) |
|---|---|---|
| `historical` | Measured, recorded data, unchanged except units and aggregation | Solid line, small solid square marker, "Historical · Source · as of" |
| `documented` | Published facts and interpretations (regulator text, formation tops, horizons) | Solid line, outlined square, "Documented interpretation" |
| `reconstructed` | Geometry built from documented facts plus judgement (rig model, simplified faults) | Hatched marker, "Reconstructed: see notes" |
| `synthetic` | Educational scenarios (forecasts, what-if) | **Dashed line, orange marker, "Scenario: not field data"**, never on the same visual weight as history |
| `assumed` | Simplifying assumptions (constant formation volume factor, etc.) | Listed in each calculation's "Assumptions" block |

**Provenance envelope** (zod schema, an extension of the existing `source_*`/`as_of`/`verified` pattern):

`{ id, title, class, sources:[{name,url,licence,retrieved,as_of}], units, resolution, transform:[steps], limitations, verified }`

Every number on screen resolves to a dataset `id`. A CI test fails if any rendered metric lacks one (a "provenance audit", in the spirit of the existing `check-petrobowl.py`).

**Calculations in Milestone 1** (browser, pure TypeScript, unit-tested, small enough to need no Web Workers):
- Water cut, GOR, cumulative oil, gas and water per well and for the field (derived from historical data, so shown as `historical`).
- **Voidage replacement ratio** from injection versus production volumes, which needs reservoir-condition conversion. The formation volume factors would be `assumed` unless found in the dataset **(verify)**. It is the core teaching point for a waterflood.
- **Arps decline fit** (exponential, hyperbolic, harmonic) on a user-chosen window, with the forecast as `synthetic`. Port `calc.js`'s Arps logic to TypeScript with tests checking the outputs match.
- **Historical playback:** a time cursor drives well colours or flow speed and the chart cursor.

**Excluded:** reservoir simulation, material balance with PVT (Milestone 3), and an IPR/Vogel nodal sandbox (Milestone 3, all `synthetic`).

**Web Workers:** not needed in Milestone 1. Introduce them for surface triangulation or log parsing if those move into the browser, or with videx-3d's generator pattern.

**The backend boundary:**
- All Milestone 1 data is static JSON produced at build time.
- Node.js services appear only for user state, which needs authentication and storage.
- Heavy computation, such as running the Eclipse deck, stays offline in the pipeline forever.

---

## 12. Performance and mobile strategy

**Budgets for the Milestone 1 lab route** (desktop, 1080p, mid-range integrated GPU such as Intel Iris Xe or Apple M1):

| Metric | Budget |
|---|---|
| Initial JS (gzip) | ≤ 450 KB, with dashboard and subsurface code-split ≤ 150 KB each |
| Initial data + GLB + textures | ≤ 3 MB transferred; ≤ 8 MB total after all views are opened |
| Time to first interactive frame (fast 4G, cold cache) | ≤ 4 s |
| Frame rate | ≥ 50 fps median on the reference integrated GPU; ≥ 30 fps on a 2018-class integrated GPU at reduced tier |
| Draw calls | ≤ 150 per frame (instancing for lattice members) |
| Triangles | ≤ 600k visible |
| GPU texture memory | ≤ 128 MB |
| JS heap after 5 min of interaction | ≤ 250 MB, no growth when switching views 20 times (dispose check) |
| The Kerogenix homepage | **Unchanged.** The lab adds 0 bytes to any existing page |

**Techniques:**
- Render on demand (`frameloop="demand"` except while water animates or a tour transitions).
- Adaptive device pixel ratio.
- Instancing; meshopt compression.
- Lazy views (subsurface and dashboard are dynamically imported).
- Water reflection at half resolution, switched off at low tier.
- Dispose on unmount.

**Mobile and fallback:**
- **Tier 1** (desktop): full experience.
- **Tier 2** (tablets, recent phones): no reflections, lower DPR, simplified seabed, panels as bottom sheets.
- **Tier 3** (no WebGL2, or `prefers-reduced-motion`, or failing the frame-rate test): a **"drawing mode"**, which is static SVG sheets (field plan, cross-section, PFD) with the full dashboard and cards. All educational content remains reachable.

WebGPU is not assumed. Test Safari/iOS WebGL2 explicitly.

**Vercel:** static hosting; hashed assets get immutable caching by default. Keep the repository small: no raw Volve files and no textures over 2 MB. No Git LFS needed.

---

## 13. Security and licensing

**Licences.** All proposed dependencies are MIT, Apache-2.0, BSD, ISC or Zlib: permissive and compatible. Avoid AGPL (xeokit) and LGPL WebAssembly (OpenCascade.js).

**Volve attribution.** A visible credit to "Equinor and the former Volve licence partners" with a link to the terms, on the lab and on `sources.html`.
- No Equinor or partner names used to endorse or market.
- Never sell the data.
- Derived data is shared under terms that do not stop users complying.
- No misleading presentation, which is why vertical exaggeration is labelled and scenarios are dashed.

**Other attributions.**
- NLOD attribution for regulator data.
- EMODnet attribution **(verify the wording)**.
- CC0 assets need no attribution, but record them in a `CREDITS.md`.

**Disclaimer.** Add an "Educational reconstruction, not an operational model" line in the lab's title block.

**Application security.**
- No backend means no attack surface beyond static files.
- Keep `PP.esc`-style escaping. Educational content is rendered as text or trusted build-time Markdown, never runtime HTML from data.
- No API keys and no environment variables.

**Supply chain.**
- Commit `package-lock.json` and use `npm ci` in CI.
- Pin three, R3F and drei exactly.
- Run `npm audit` in CI as a warning.
- Use Dependabot for `field-lab-source/`.
- Review any skill pack before installing; pin it to a commit.

**Future backend (Milestone 4).** Fastify with zod validation, rate limiting (`@fastify/rate-limit`), managed authentication, secrets in Vercel environment variables, PostgreSQL with least-privilege roles.

---

## 14. Parallel development strategy

**Five agents is too many for Milestone 1.** Integration overhead and repeated context-loading would cost more than parallelism saves.

Recommended: **one lead (the main session, acting as architect, integrator and QA) plus two worktree agents**, with a third only for the content-heavy phase:

| Agent | Owns (exclusive write) | Reads | Phase |
|---|---|---|---|
| **Lead** | `src/app/`, `src/state/`, `src/data/schemas`, `docs/`, `CLAUDE.md`, CI, `vite.config.ts`, the integration PR | everything | Throughout; serial foundation in T2–T4 |
| **A: Scene** | `src/scene/`, `src/facilities/`, `assets-src/` | schemas, store, object IDs | T5–T6 |
| **B: Subsurface and data** (research, data and petroleum combined) | `pipeline/`, `data/`, `src/subsurface/`, `src/sim/`, `src/production/` | schemas, store | T1, T7–T9 |
| **C: Learning UI and content** (after T10 exists) | `src/learn/`, `src/dashboard/`, `content/` | everything | T11–T12 |

**Rules:**
- Contracts first. The lead merges schemas, store shape, the object-ID registry and the coordinate document before any agent starts; agents may not change them without a lead-approved PR.
- Branches use the pattern `claude/field-lab-<stream>`, each in its own worktree (`superpowers:using-git-worktrees`).
- Merge into an integration branch after `npm run check` (types, lint, unit tests, build, provenance audit) passes.
- Communication goes through files: each agent appends to `docs/HANDOFF.md` (what changed, which IDs were added, open questions).
- Review: the lead runs `/code-review` at medium effort per merge. A scientific-correctness review (units, sign conventions, data classes) checks B's outputs against the source files.

**Token efficiency:**
- One persistent `field-lab-source/CLAUDE.md` plus `docs/SPEC.md`, so agents never re-explore the 615-file main site.
- Agents get their owned directories plus contracts, not the whole repository.
- Raw data is never read into context: pipeline scripts summarise it.
- Fixed checks (schemas, the provenance audit, screenshot diffs) replace long manual reviews.
- No agent is spawned for tasks under about an hour.

---

## 15. Implementation roadmap

| Milestone | Content | Depends on |
|---|---|---|
| **M1: First functional prototype** | Volve: rig and storage vessel, ocean, underwater view, seabed, 3 horizons, faults (simplified), production and injection wells, flowlines, about 12 inspectable components, dashboard (history plus one scenario), one guided tour, drawing-mode fallback, English | Phase 0 approval; Volve data gate (T1) |
| M2: Wells in depth | Well schematics (completion strings), log tracks (GR, resistivity), formation tops per well, more tours | M1 data pipeline |
| M3: Engineering sandbox | Material balance and PVT, IPR and nodal analysis, waterflood what-ifs (all synthetic, clearly marked); Web Workers if needed | M1 sim layer |
| M4: Advanced visualisation and accounts | Seismic slices and property volumes (VTK.js in a separate view), WebGPU path; optional Fastify backend for progress | M2; owner decision on accounts |
| M5: Second field | Huldra (gas depletion, HPHT, satellite-to-host) for comparison; regulator data only; geology declared illustrative | M1 architecture proves field-agnostic |
| M6: Languages | French, Arabic (right-to-left), German, Spanish string catalogues and content | M1 i18n catalogue; Translator workflow already used by the book |

---

## 16. Complexity and risk assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Volve files unobtainable or changed | Medium | High | T1 go/no-go gate; NLOD fallback; store derived extracts with retrieval dates |
| Misreading data (units, Sm³ versus bbl, cumulative versus rate, MD versus TVD) | Medium | High | Schema units, pipeline unit tests, a petroleum review of every dataset, a cross-check of field totals against the regulator's monthly data |
| Faults and horizons too heavy or too complex | Medium | Medium | Decimate offline; simplify faults to planes and label them "reconstructed" |
| "So AI" glossy look rejected by the owner | Medium | High | Early design spike (T2b) approved by the owner before scene polish; drawing-set chrome, restrained palette, annotation labels |
| Frame rate on integrated GPUs | Medium | Medium | Budgets enforced in T13; tiers; demand rendering |
| Scope creep toward an industrial twin | High | High | Section 20A exclusions; acceptance criteria are the scope |
| Built output in git causes merge conflicts | Low | Low | Only the lead builds and commits `field-lab/`; CI freshness check |
| Library churn (three monthly releases) | Medium | Low | Pin versions; upgrade deliberately; threejs-skills pinned to r186/187 |
| Agent overlap or rework | Medium | Medium | Exclusive ownership, contracts first, at most 2–3 agents |
| Licence non-compliance (attribution, branding) | Low | High | `CREDITS.md`, attribution component, no logos, review checklist |

---

## 17. First prototype acceptance criteria

1. At `/field-lab/` on Chrome, Edge, Firefox and Safari (latest), the scene loads within budget and orbit, zoom and pan work with a mouse and with the keyboard (arrow keys and +/−).
2. The four views (Surface, Underwater, Subsurface, Process) switch with animated transitions in ≤ 1.2 s.
3. At least 12 components are selectable. Each opens a card with "what / why / how / at Volve" plus sources and glossary links.
4. Wells follow the real survey trajectories. A spot check of 3 wells against the source file shows positions within 1 m in TVD and 5 m laterally of the minimum-curvature computation.
5. The dashboard shows per-well history for all production-file wellbores. Field totals match the regulator's monthly field data within 2% per year **(the tolerance itself to be confirmed in T7)**.
6. The scenario forecast is visually distinct (dashed, orange marker, "Scenario" label) and never shown without its assumptions.
7. One guided tour of at least 8 steps can be completed start to finish with the keyboard only.
8. The provenance audit passes: 100% of displayed metrics and geometries carry a class and a source.
9. Budgets in Section 12 are met on the reference hardware (Chrome DevTools trace attached to the PR).
10. Drawing mode works with WebGL disabled.
11. Light and dark ("Gas/Oil") themes and `prefers-reduced-motion` are respected.
12. WCAG 2.1 AA contrast is met on all panels.
13. No existing Kerogenix page changes except the agreed link, sitemap entry, `.vercelignore` line and sources entry. `check-sheets.py` and `check-petrobowl.py` still pass.

---

## 18–19. (Deliverables mapping)

Sections 1–17 above cover required deliverables 1–17. The three required conclusions follow.

---

## 20A. Final technical recommendation

- **Field:** **Volve.** It is the only candidate with complete, openly licensed subsurface and per-well production data, so nothing about the field needs to be invented. Huldra is the Milestone 5 comparison field.
- **Technologies:** TypeScript, Vite, React 19, three r187 through React Three Fiber 9 and drei, zustand, zod, uPlot, camera-controls; glTF Transform plus meshopt for assets; a Python pipeline (pandas, openpyxl, lasio); Vitest and Playwright.
- **Node.js now?** **As build tooling, yes. As a backend, no.** No Milestone 1 requirement needs a server. Revisit when accounts or progress are approved, then use Fastify + zod + PostgreSQL.
- **R3F or another approach?** **R3F.** It costs nothing at runtime over three.js, suits an application with many synchronised panels, and unlocks drei and Equinor's videx-3d. Babylon.js and Threlte are good engines but leave that ecosystem; two engines is never justified here.
- **Scientific visualisation tools worth adopting:** for Milestone 1, **videx-3d (if the spike passes)** and three's own clipping and tube geometry. VTK.js only from Milestone 4, for volumes. ParaView only offline. Cesium, never.
- **Repositories to reuse:** three.js (`Water`/`Sky` add-ons), R3F, drei, zustand, zod, glTF Transform, meshoptimizer, uPlot, camera-controls, Vite/Vitest, Playwright; videx-3d conditionally; esv-intersection and That Open Engine as references.
- **Architecture:** `field-lab-source/` builds into the committed `field-lab/`, mirroring `book-source/` → `book/`. It is static, browser-only and reuses Kerogenix's CSS, nav and theme. Data is build-time JSON with provenance envelopes, and calculations are pure TypeScript.
- **Deliberately excluded from Milestone 1:**
  - backend, accounts, databases;
  - real-time data;
  - seismic and volume rendering;
  - WebGPU-only paths;
  - CAD import;
  - reservoir simulation and PVT;
  - multiplayer;
  - additional fields;
  - non-English languages;
  - post-processing beyond selection outlines;
  - photoreal textures or branded models.

---

## 20B. Implementation blueprint (Phase 1 specification)

| # | Task | Objective | Depends on | Deliverable | Expertise | Owner | Validation |
|---|---|---|---|---|---|---|---|
| T0 | Decision record | Freeze the Phase 0 decisions | Approval | `docs/ADR-001…005` (field, stack, placement, no-backend, provenance classes) | Architecture | Lead | Owner sign-off |
| T1 | **Volve data gate** | Obtain the official production file, surveys, formation tops, 3 horizon exports, licence text; confirm columns and coordinate system | T0 | `pipeline/raw/` (git-ignored) plus `docs/data-inventory.md` listing each file with size, units and CRS | Petroleum data | B | Go/no-go recorded; fallback plan triggered if no-go |
| T2 | Scaffold | Vite + TypeScript + React + R3F app inside the Kerogenix chrome (linked `petropath.css`/`.js`), builds into `field-lab/`, CI workflow, `.vercelignore` entry | T0 | Empty lab page live on a preview deployment; `field-lab-source/CLAUDE.md` | Frontend | Lead | Build passes; existing checks pass; bundle size measured |
| T2b | **Design spike** | One still frame plus panel mock in the Kerogenix drawing language | T2 | Screenshot set at 1280 and 1920, light and dark | Design | Lead | **Owner approves the look before T5 polish** |
| T3 | Contracts | zod schemas (provenance envelope, time series, trajectory, surface grid, component metadata), store shape, object-ID registry, `coordinate-convention.md` | T1, T2 | `src/data/schemas.ts`, `src/state/`, docs | Architecture | Lead | Type-checks; sample fixtures validate |
| T4 | Rendering spikes | (a) videx-3d versus own tubes for 7 wells; (b) `Water`+`Sky` frame time on an integrated GPU; (c) real bundle size | T2, T3 | Spike report plus decision | 3D | Lead | Numbers recorded against Section 12 budgets |
| T5 | Environment | Ocean, sky, underwater (fog, caustics), seabed from EMODnet, lighting for both themes | T3, T4 | `src/scene/` | 3D / shaders | A | 50 fps on reference hardware; screenshots approved |
| T6 | Facilities | Procedural jack-up, storage vessel, risers, flowlines, wellhead/Xmas tree and separator close-ups; selection outlines | T3 | `src/facilities/` plus dimension sources in `content/` | 3D + petroleum | A | Each dimension cited or marked illustrative; ≤ 150 draw calls overall |
| T7 | Data pipeline | Daily → monthly per well; surveys → ENU XYZ (minimum curvature); tops; surface decimation; bathymetry crop; provenance envelopes | T1, T3 | `pipeline/*.py`, `data/*.json`, pytest | Petroleum data | B | Unit tests; regulator cross-check (criterion 5); trajectory check (criterion 4) |
| T8 | Subsurface | Horizons, faults, wells, perforations, clipping cut-away, vertical exaggeration control, SVG cross-section | T4, T7 | `src/subsurface/` | 3D + geology | B | Geometry matches data; vertical exaggeration always labelled |
| T9 | Simulation | Water cut, GOR, cumulatives, voidage replacement ratio, Arps fit (port from `calc.js`), units | T3, T7 | `src/sim/` plus tests | Reservoir engineering | B | Outputs match `calc.js` for its examples; 100% branch coverage on `sim/` |
| T10 | App shell and inspector | Views, transitions, inspector with provenance badge, keyboard navigation, URL hash state | T3, T5 | `src/app/` | Frontend + accessibility | Lead | Keyboard-only walk-through; axe check passes |
| T11 | Dashboard | uPlot rate, cumulative and pressure charts, time scrubber synced to 3D, historical-versus-scenario styling, data-table alternative | T9, T10 | `src/dashboard/` | Data visualisation | C | Follows the `dataviz` skill rules; screen reader table present |
| T12 | Learning content | About 12 component cards, the "From reservoir to tanker" tour, 3 check questions, glossary links | T6, T8, T10 | `content/en/*.json`, `src/learn/` | Petroleum education | C (+ petroleum review by B) | Every claim sourced; no unsourced numbers |
| T13 | Performance and fallback | Tiers, demand rendering, disposal, drawing-mode SVG fallback, mobile layout | T5–T11 | Performance report with DevTools traces | Performance | Lead | Section 12 budgets met |
| T14 | QA | Playwright end-to-end and screenshot baselines, provenance audit, accessibility, cross-browser, licence and credits review | T13 | `tests/`, `CREDITS.md` | QA | Lead | All acceptance criteria pass |
| T15 | Integration | Link from Kerogenix (tools page and nav, English), sitemap, `sources.html` attribution | T14 + owner approval | PR to `main` | Integration | Lead | Existing CI and `check-sheets.py` pass; no other page diffs |

**Critical path:** T0 → T1 → T3 → T4 → (T5 ∥ T7) → T8 → T10 → T11/T12 → T13 → T14 → T15.

Parallel windows: A (T5–T6) runs alongside B (T7–T9); C starts after T10.

---

## 20C. Definition of done

**Functional**
- [ ] All 13 acceptance criteria in Section 17 pass in CI or on recorded manual runs.
- [ ] No console errors on load or across a full tour in 4 browsers.

**Scientifically responsible**
- [ ] 100% of on-screen numbers and geometries have a provenance class and source (automated audit).
- [ ] Synthetic scenarios are dashed and labelled, with assumptions listed; no synthetic value is labelled "Volve".
- [ ] Field totals reconcile with the regulator's data within the agreed tolerance; 3 trajectories verified against source.
- [ ] Vertical exaggeration is always displayed; the "educational reconstruction" disclaimer is present.
- [ ] A petroleum-engineering review sign-off is recorded in `docs/`.

**Educationally useful**
- [ ] ≥ 12 component cards answer what, why, how and "at Volve".
- [ ] One tour of 8 or more steps connects the reservoir to export, completable by keyboard.
- [ ] Terms link to the Kerogenix glossary; a first-year student test reader can explain water injection and decline after the tour (informal check with 2–3 students).

**Visually impressive (in Kerogenix's own language)**
- [ ] The owner approves the T2b design spike and the final screenshots: drawing-set chrome, annotation labels, restrained blue/orange markers, both themes.
- [ ] Ocean, underwater and seabed views look convincing at 1080p without post-processing tricks.

**Technically maintainable**
- [ ] TypeScript strict mode; `sim/` has no three or React imports; exclusive module ownership respected.
- [ ] `CLAUDE.md`, `SPEC.md`, ADRs and the data inventory are current; the pipeline re-runs from raw files with one command.
- [ ] Dependencies pinned; lockfile committed; CI builds and checks that `field-lab/` is up to date.

**Performance-conscious**
- [ ] Section 12 budgets met on reference hardware with traces attached; no heap growth across 20 view switches.
- [ ] Drawing-mode fallback works without WebGL; tier 2 is usable on a mid-range phone.

**Compatible with Kerogenix**
- [ ] Uses `petropath.css` tokens, fonts, nav and `pp-theme`; looks like a Kerogenix sheet.
- [ ] Zero bytes added to existing pages; existing CI checks pass; `.vercelignore` excludes the source.

**Ready for integration**
- [ ] Volve and NLOD attribution on the lab and `sources.html`; `CREDITS.md` complete; no third-party logos.
- [ ] The integration PR touches only the agreed files outside `field-lab*/`, and the owner approves it.

---

*End of Phase 0. No implementation, installs, repository changes, worktrees or agents were started. Awaiting approval.*
