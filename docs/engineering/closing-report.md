# Engineering workspace: closing report

23 December 2026. Branch `claude/eager-babbage-b288gm`. Pull request 74 put the workspace, its menu link and its five languages on the live site on that day. Pull request 75 took it offline; the pull request of 25 December 2026 publishes it again. See [How to take it offline](#how-to-take-it-offline).

- Audit: [`audit.md`](audit.md). Roadmap: [`roadmap.md`](roadmap.md). Decisions: [`decisions/`](decisions/README.md). Use: [`usage.md`](usage.md).
- The page: `engineering/index.html`, and in French, German, Spanish and Arabic `fr/`, `de/`, `es/` and `ar/engineering/index.html`. Its source: `engineering-source/`.

## What works

One page with five parts that share units, data, methods and exports. A student can load a well, find its net pay, carry thickness, porosity, water saturation and permeability into a small flow model (its other inputs start as example values), compare development plans, and print a summary.

| Part | State | What it does |
|---|---|---|
| Data | Ready, not yet judged by an outside engineer | Opens LAS 1.2/2.0, CSV, Eclipse/OPM summary files and the Volve examples. Checks, logs, histories, crossplots, statistics, CSV export. |
| Rock | Ready, not yet judged by an outside engineer | Five shale-volume methods, porosity, Archie and two shaly-sand equations, permeability, rock type, net pay, core against logs, comparison with Equinor's curves. The core and the pore picture are synthetic and say so. |
| Flow | Educational model | Fluid correlations, tank balance, inflow and tubing, Buckley-Leverett, and an oil-water grid model with maps and forecasts. |
| Decide | Educational model, illustrative prices | Up to eight plans side by side: cash flow, net present value, rate of return, oil price needed, sensitivity, CO₂. |
| Report | Ready | Prints one well's checks and rock results, the last run of the field model and the table of plans, with inputs, equations, sources and limits. No log plots, sensitivity chart or yearly cash flow. Study files save the inputs, not the results. |

## Test evidence

All of this was run on 23 December 2026 in the build container. The GitHub workflow (`.github/workflows/engineering.yml`) has not been run.

- **119 unit tests pass**, the type check passes, and the committed page is identical to a fresh build.
- **Most methods, and all the main ones, are compared with an outside answer:** a published example, an exact solution, or other software (lasio, scipy, CoolProp, numpy-financial, resfo, OPM Flow).
- **These have only internal checks:** oil viscosity, neutron and density-neutron porosity, water resistivity against temperature, the rock-type rule, and the core shift and core porosity-permeability line. The CO₂ figures are a multiplication without a test of their own.
- **138 browser checks pass in Chromium 159.** They include the main tasks from Rock to Report at phone width, and automatic accessibility rules (WCAG 2.2 A and AA, by axe) on the workspace in light and dark. Nobody has tested it with a screen reader, and only parts of it were tried by keyboard.
- **Languages:** every text has a translation with the same numbers and values, the four language pages give the same results as the English one, a study saved in one language opens in another with the same results, and the same accessibility rules pass on them. These checks cannot judge the wording.
- **A fault found late:** the synthetic pore picture was drawn completely black in every version before this one. It is fixed, and a check now compares its colours with the stated shares.
- **Two independent reviews**, one for Data and Rock and one for Flow and Decide, found 15 faults each. All 30 are fixed. Most faults in the calculations have their own test in `tests/review.test.ts`; the interface faults were checked in the browser or by reading.

| Check | Result |
|---|---|
| Porosity in the reservoir against Equinor's curves, the page's starting values | middle difference 0.0003 or less in six wells: the page uses the equation Equinor published |
| Water saturation, the same | middle difference 0.003 to 0.005 in four wells, 0.011 in F-15 D, 0.037 in F-1 C |
| Permeability against Equinor's curves | 1 to 9 times too high at the middle sample: weak, and stated on the page |
| Grid model, balance of oil and water | error below 1 part in 10⁹ |
| Grid model against exact Buckley-Leverett recovery | error 0.0097, 0.0026, 0.0006 pore volumes with 25, 100, 400 cells |
| Grid model against the exact pressure of a well in a closed square | within 1% |
| Grid model against OPM Flow 2026.10, five-year flood, two cases | total oil within 0.1%; pressure in each cell within 0.1 bar at the end; during water arrival, average pressure within 1.3 bar and water cut within 0.034 |
| Cash flow against numpy-financial, six cases | equal to 8 decimals (million USD), with early stopping and the CO₂ price switched off. Early stopping has its own test and is on by default |
| Third-party packages | 92, no blocked licence; `npm audit` finds nothing |

## Performance

Measured in Chromium on the build container (4 processor cores), pages served locally, with `engineering-source/scripts/perf.mjs`.

| Action | Time |
|---|---|
| Page ready | 0.8 s; 1.1 s with the processor slowed 4 times |
| Load the F-12 logs | 0.3 s; 1.3 s slowed |
| Calculate and draw Rock | 0.2 s; 1.0 s slowed |
| Open a LAS file of 200,000 rows (6.5 MB) | 0.9 to 2.7 s, longer when other checks ran at the same time |
| Grid model, 15 years, 15 / 25 / 40 cells a side | 0.2 / 1.0 to 1.4 / 5.5 to 8.5 s |

The page's own script is 382 kB, 128 kB when compressed; its two workers add 34 kB and its style sheet 11 kB. A translated page also loads its dictionary, 92 to 109 kB, about 34 kB when compressed. The Volve examples are downloaded only when chosen. High rates on a fine grid can take much longer than the table shows: the reviewer saw 18 s for one run. Runs can be stopped, and a case that needs more than 60,000 steps is refused.

## Browser compatibility

- **Chromium:** tested as above.
- **Firefox and Safari: not tested.** They were not available in the build container. The style sheet is built for Chrome 123, Firefox 120 and Safari 17.5 or newer.
- No test was made on a real phone. The phone checks used a 390-pixel window.

## Not built, and limits

- The grid model has one flat layer, oil and water only. It has no gas, gravity, capillary pressure or faults. Below the bubble point it is not valid, and the page says so.
- The water already in the rock at the start is taken as water that cannot move.
- Economics: money of today, one simple royalty and tax. Prices and costs are invented for practice, not market data.
- The CO₂ factors are averages from Offshore Norge and the US EPA, not values for the plan.
- LAS 3.0, LAS files indexed by time, DLIS, and Eclipse grid files are not read.
- Volve's own core measurements are not published on this site, so core work uses the student's file or a synthetic core.
- The Volve petrophysical report itself was not read. Its equations are quoted from later publications, named on the page.
- Rock type is a simple rule, not a mineral analysis.
- Study files do not hold results, core shifts or unit conversions made under Data.
- Unclear input is read by a rule, with a note: depths without a unit as metres, unclear CSV dates as day before month.
- The French, German, Spanish and Arabic texts were written by AI and checked by AI. No native speaker has read them.
- No petroleum engineer or student has used it yet. The reviews were made by an AI reviewer, not by a person.

## Changes outside the workspace

- An “Engineering” entry in the menu of the site's pages, in all five languages. The longer menu needs a wider window before it is shown in one row: about 1,740 pixels in English and 1,980 in Spanish. Narrower windows get the menu button, as they did before at smaller widths.
- `sitemap.xml` lists the five pages. `vercel.json` and `.vercelignore`: the new folders are served, the source is not, and a short address without a final slash leads to the page.
- One workflow file, and one line in `docs/ROADMAP.md`.

All of it reached the live site with pull request 74.

## How to take it offline

This is what pull request 75 did, and what the pull request of 25 December 2026 undoes. Reverting that one takes the page offline again.

- `vercel.json`: two redirects send the page's addresses to the home page, on the live addresses only. Previews of a branch still show the page. The redirects are temporary, so browsers do not remember them.
- `assets/css/petropath.css`: the last rule hides the menu entry.
- `tools/seo.py` and `sitemap.xml`: the five addresses are taken out.

## Ideas for later

Possible uses of AI, none built: explaining in plain words why a check failed, suggesting which method fits a rock, and questioning a student about a finished study. In each, the numbers would still come from the tested functions, never from the AI.

## Waiting for the owner

Decided on 23 December 2026: a pull request, a menu link, all five languages, and a check by a petroleum engineer before publishing. Still open:

1. The engineer's check of Flow and Decide: [`engineer-check.md`](engineer-check.md).
2. Native speakers for the four translations.
3. A run in Firefox and Safari.
4. Merging the pull request that publishes the page again. Only the owner decides that.
