# Open subsurface framework: design for version 0.1

28 December 2026. Status: draft for the owner's decision. The 3D viewer and two proofs run; the framework around them does not exist yet.

## Goal

A free framework that joins open tools into complete workflows, with the potential to be **better than paid software**, written in Python wherever Python is good enough.

"Better" must be measured, never only claimed. The framework does not try to beat every feature of Petrel, Techlog or Eclipse. It aims to win on the points below and to state plainly where it loses.

## Where it can win

| Aim | Why paid suites are open to it | Target for 0.1 |
|---|---|---|
| **Uncertainty as the default** | Concurrent runs can need extra licences: SLB's Intersect 2017.1 notes ask for one `ix_mr` licence per running realization | Every forecast is a range from at least 100 cases, not one line |
| **Repeatable** | Work done by hand in a desktop project is hard to repeat exactly | One command rebuilds the study; same machine and versions give the same numbers |
| **Traceable** | Method and version are often lost between programs | Every number in the report leads to its input file, method, tool version and data class |
| **Checked in public** | Users cannot read closed code | Each method is published with its reference test and its known error |
| **Linked pictures** | Maps, forecasts and inputs often sit in separate windows or programs | Choosing a case in one view changes every view; the study is one web page that opens with no software |
| **Open to change** | Extensions depend on the vendor's interface and licence | A new method is one Python function and one test |
| **No lock-in** | Projects sit in vendor formats | Open formats only; results still open without the framework |

## Where it will not win soon

- Seismic interpretation and faulted 3D modelling by hand, as in Petrel.
- Image logs and special logging tools, as in Techlog.
- Vendor support, training, certification and decades of field use.
- Raw simulator speed: not measured against Eclipse or Intersect, so no claim is made.

## First evidence

Run on 28 December 2026 with [`evidence/ensemble.py`](evidence/ensemble.py): 100 waterflood cases in OPM Flow 2026.10, installed with pip and run from Python, on 4 processor cores.

| | Result |
|---|---|
| Cases finished | 100 of 100 |
| Total time | 73 s in the first run; 65 s in a second run that also saved monthly maps |
| Oil after 1,800 days, 10th / 50th / 90th percentile | 138,466 / 152,164 / 160,453 Sm³ |

Limits: a small synthetic model (20 × 20 × 1 cells), 30-day steps, with only a permeability multiplier and porosity varied. It shows that the method works without licences. It says nothing about speed on a real field, and it is not a comparison with a paid simulator.

## Where Python fits

Python does the project format, methods, workflows, checks and reports. NumPy and SciPy are fast enough for logs, fluids, wells and economics. Heavy solvers stay in the compiled code of existing tools (OPM Flow is C++), started from Python. Rewriting them in Python would be slower and less proven.

## Design

```
 project folder  ->  workflow  ->  adapters  ->  tools (lasio, OPM Flow, ...)
       ^                |
       +--- results + provenance ---> report, website viewer
```

**1. Project folder.** Plain files: `project.toml` (units, coordinate system, depth reference), `data/` (originals, never changed), `results/` (Parquet tables and Eclipse files) and `provenance.jsonl`. A missing unit or depth reference stops the run. The seven data classes of ADR-E3 carry over. Internal units follow ADR-E5.

**2. Adapters.** One small module per tool, all with the same three functions: `check()` (is the tool installed, which version), `run(inputs)` and `read(outputs)`. Tools can then be swapped and compared.

**3. Workflows.** Ordered steps in Python. A step reruns only if its inputs, settings or tool version changed.

**4. Uncertainty.** Any input may be a value or a distribution, with a fixed seed. A failed case is reported, never dropped in silence.

**5. Trust report.** For each result: inputs, method, source, version, test evidence, limits.

**6. Visualization.** See the next section.

### Licences

Our code: Apache-2.0 proposed. Tools under GPL (OPM Flow, ResInsight, OpendTect) run as **separate programs** that exchange files; they are neither copied nor bundled. The evidence script imports OPM's Python module directly, so it is a test only: the real adapter must start the separate `flow` program. LGPL libraries (dlisio, XTGeo) are optional installs. A lawyer should confirm this before anything is sold.

## Visualization

Pictures are part of every step, not an export at the end. There are three levels, all fed by the same project folder:

| Level | For | Built with |
|---|---|---|
| **1. Study page** | Reading and sharing: forecasts, maps, inputs, logs | One HTML file written by Python; opens offline in a browser |
| **2. Notebook** | Working: a `plot()` for each result | The same charts, inside Jupyter |
| **3. 3D model** | Grids, faults, wells, comparing runs | Our own browser viewer, [`viewer/`](viewer/); ResInsight stays an option for what ours lacks |

| Data | Views in 0.1 | Later |
|---|---|---|
| Logs | Log tracks with net pay and data class | Crossplots, well correlation |
| Forecast | Range of all cases with one case on top | Comparison of plans |
| Reservoir | 3D grid with slices, filters and a date slider; **chance map** over all cases | Sections along any line or well |
| Inputs | Which input drives the result | Full sensitivity ranking |
| Wells, tests, seismic | none | Well and pressure plots; seismic stays in OpendTect |

Rules: every chart states its unit and data class; an uncertain result is drawn as a range; colours are safe for colour-blind readers; each chart has a table or a text reading.

**Working proof.** [`evidence/view.py`](evidence/view.py) turns the 100 cases into one 4 MB page with no paid or outside software. It links the forecast range, the map over time, the chance that water has arrived, and the two inputs. It draws one layer only. The notebook level and the log tracks are not built.

### The 3D viewer against ResInsight

Goal set by the owner: at least a competitor of ResInsight. The first version runs. It covers the daily work of looking at simulation results, but **not yet all of ResInsight**. The ResInsight column comes from its public documentation (v2026.11.1); the two were not run side by side.

| | ResInsight | Our viewer |
|---|---|---|
| Start | Download and install on a computer | **Open a web page**; also on a phone |
| Share a model | The other person needs ResInsight and the files | **One HTML file** (Norne: 4.4 MB) that works offline |
| Eclipse and OPM grids, properties, dates | Yes | Yes, unformatted EGRID, INIT, UNRST |
| Faults, slices, value filter, picking a cell | Yes | Yes; one filter at a time |
| Well curves with history | Yes, with a full plot editor | Yes, one curve at a time |
| Many runs | Yes, strong ensemble tools | Chance, average, spread and difference in 3D; all runs on one curve plot |
| Export | Many formats | Picture and CSV |
| Python | Controls the program | Makes the page; no control of an open page |
| Sections along a line or well, contour maps | Yes | **No** |
| Local grid refinements, dual porosity | Yes | **No**; the viewer says so |
| Well paths from surveys, completions, fractures | Yes | **No**; wells are drawn through their connected cells |
| Flow diagnostics, geomechanics, seismic | Yes | **No** |

**Tested on** 28 December 2026 in Chromium only:

| Test | Result |
|---|---|
| Geometry, against XTGeo | 300 cells and all fault faces of three fields agree (Norne, Reek, one Intersect model) |
| Values, against resfo | Pressure, permeability, change, filter and chance over 100 runs agree |
| Files from Eclipse 100, Eclipse 300, Intersect and OPM Flow | Open correctly; dual-porosity files are refused with a message |
| Norne, 44,431 active cells, 65 dates, 303 MB | A new date takes about 20 ms, without drawing time |
| Synthetic grid, 2 million cells | Opens in 1.9 s; slices and filters take 0.8 to 2.3 s |
| 100 small runs | Open in 7 s |
| Two full Norne runs, second with 40% lower permeability | Pressure difference agrees with the raw files; oil total 5% lower |

Not tested: Firefox, Safari, a real phone, drawing speed on a real graphics card, more than 2 million cells.

**Norne in OPM Flow.** The full nine years ran in 7.5 minutes. The simulated oil total is 67.2 million Sm³ against 72.5 million Sm³ in the recorded history, 7% low. Water is 43% high.

Next, in this order: sections along a line or well; local grid refinements; several filters together; well paths from surveys; flow diagnostics.

### Python and tools inside the viewer

The viewer now holds a Python editor and eight tools, all working on the open model. One Python file serves both the browser and the computer version. OPM Flow runs only in the computer version. How to run both: [`viewer/README.md`](viewer/README.md).

| Check, 28 December 2026 | Result |
|---|---|
| Log methods against the website's TypeScript, 600 combinations | Same to 12 digits |
| Gas factor and cash flow against scipy | Same |
| Tubing pressure against exact friction | Within 0.2% |
| Cell centres against XTGeo, Norne | Same |
| Every tool and example, browser and computer version | Run without errors in Chromium |
| OPM Flow started from the viewer | SPE1 only, a 300-cell test case |

Not tested: Firefox, Safari, Windows, macOS, NeqSim, and Python inside a claude.ai page. The tools have not been reviewed by a petroleum engineer.

## Version 0.1: one chain on Volve

> logs → net pay → simple grid → OPM Flow → forecast range → economics → report

| Step | Source | Work |
|---|---|---|
| Logs, net pay | `engineering-source/src/petro/` | Port to Python; the existing reference values become its tests |
| Grid | new | Box grid from well averages; no faults |
| Simulation | `engineering-source/reference/make_opm.py` | Turn into an adapter |
| Economics | `engineering-source/src/econ/dcf.ts` | Port; test against numpy-financial |
| Report and pictures | `evidence/view.py`, new log tracks | Study page with the trust report |

The model is simplified. It is not a history-matched Volve model, and the report must say so.

### Accepted when

1. A clean Linux machine installs it and runs the study by following only the README.
2. Two runs on that machine give identical tables.
3. The Python port matches the TypeScript results on the same inputs to 1 part in 10⁶.
4. The forecast uses at least 100 cases, and failed cases are listed.
5. Every number in the report has a provenance record.
6. The study page opens offline, on a computer and a phone, and its maps match the simulator files.
7. A petroleum engineer outside the project has reviewed the method and the report.

Windows is tested after 0.1; OPM Flow's Windows route has not been checked.

## After 0.1

Each step names what it must be compared with. Published cases come first; results from paid software are used only where someone with a licence whose terms allow it provides them.

| Version | Adds | Compared with |
|---|---|---|
| 0.2 | Well and pipeline flow (Marlim3, NeqSim) | Published flow measurements |
| 0.3 | Well tests; history matching with ERT | Published examples; Volve production |
| 0.4 | Geological model to simulation grid (GemPy, XTGeo) | Volve's published model |
| Later | Seismic (OpendTect, segyio) | To be decided |

The step in 0.4 is the hardest and the biggest gap in the free tools.

## Risks

- **Permeability is weak:** our log estimate is 1 to 9 times too high against Equinor's curves. In 0.1 it enters as a wide distribution, and core data should narrow it.
- **Volve only:** one field proves little. Norne, now running in OPM Flow, can be the second.
- **Tools change or stop:** versions are pinned and each adapter has its own test.
- **Upkeep:** each adapter costs time for ever, so few and well tested beats many.

## Decisions for the owner

1. **Repository:** a separate one (recommended, so that engineers can install it without the website) or a folder here.
2. **Licence:** Apache-2.0 (recommended: free for all, including companies) or GPL (changes that are distributed must stay open).
3. **Name.**
4. **Reviewer:** which petroleum engineer checks 0.1.
