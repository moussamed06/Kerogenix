# Kerogenix engineering workspace: overnight mission (edited version)

**Owner's request:** 22 Dec 2026. **Starts:** 23 Dec 2026, 03:00 Africa/Nouakchott. **Branch:** `claude/eager-babbage-b288gm`.
This is the owner's prompt "Engineering Intelligence Expansion", edited to fit this repository. By asking for it, the owner starts Milestone 3 (engineering sandbox) of `docs/ROADMAP.md`, widened to the four modules below.

## 1. Goal

Build one engineering environment in which students load real datasets, run real calculations, explore reservoir behaviour and compare engineering decisions. It has four connected modules on one shared core, not four separate apps. Build engineering software, not a demonstration that only looks good.

Work as software architect and petroleum engineer. Audit first, then implement in the same run. Do not stop at a proposal.

## 2. Facts about this repository that decide the design

- The site is static HTML on Vercel, with **no backend**. Do not add one.
- The Field Lab (`field-lab-source/`: Vite, TypeScript, React, Three.js) builds into the committed folder `field-lab/`. The journey follows the same pattern. Follow it here too.
- Already present, to reuse and not rebuild: Volve logs for seven wells, production history, simulation results, log tracks, charts, the data classes and registry, 10 calculators (`calculators.html`, `assets/js/calc.js`), and offline Python readers (`eclbin.py`, `simgrid.py`, `ecldeck.py`, `dlis_reader.py`).
- Already decided: `docs/field-lab/ADR-002-architecture-and-physics.md`, the data governance schema, and section 4 of the roadmap.

**What this means for the technology list**

| Candidate | Use |
|---|---|
| TypeScript in the browser | All calculations the student runs, in Web Workers when they are heavy |
| NumPy, SciPy, lasio, Welly | Offline only: produce reference values that the tests compare with |
| OPM Flow | Offline only, if it installs here: run a small case and compare. GPL, so no code or binary enters the repository |
| MRST | Investigate and write the finding down. It needs MATLAB or Octave and is GPL, so it cannot run in the site |
| NeqSim | Optional offline check of fluid properties |
| Three.js | Only where a 3D view explains more than a chart |

Any new dependency needs a permissive licence that passes the allow-list, an exact version, and a line in the decision record.

## 3. Shared core (build first)

- **Units:** explicit units on every quantity, with field and metric display, and tested conversions.
- **Dataset model:** curves, tables, wells and scenarios, each value labelled measured, interpreted, calculated, estimated or synthetic, mapped onto the existing data classes.
- **Calculation registry:** each method has its equation, inputs with units, valid range, reference and limitations. The interface and the reports read from this registry.
- **Scenario model:** inputs, results and assumptions that can be saved, compared, exported and imported as JSON.
- **Charts and exports** used by all modules. Results pass between modules: for example, net pay from module C feeds modules B and D.

Calculations are pure functions, separate from the interface.

## 4. The four modules

**A. Reservoir engineering workspace**
- Import LAS (1.2 and 2.0) and CSV. Import Eclipse/OPM summary output (SMSPEC with UNSMRY) where feasible; larger grid files come last.
- Check each file: missing values, inconsistent or missing units, depth order and gaps, duplicates, out-of-range or suspicious readings. Flag them; never change data silently.
- Show well logs and production histories, crossplots and statistical summaries.
- Export the processed data as CSV and the analysis as a printable report.
- Offer the committed Volve data as a ready example, with its credit.

**B. Reservoir what-if simulator**
- Inputs: porosity, permeability, reservoir pressure, fluid properties, water saturation, production constraints, well operating conditions.
- Start with models that can be proved: material balance, inflow performance, Buckley-Leverett. Then a small two-phase (oil and water) finite-volume grid in a Web Worker.
- Show pressure and saturation maps, production forecasts that the model supports, and scenario comparison.
- State the assumptions beside every result. Always call it an educational model, never a validated full-field simulation.

**C. Digital core and petrophysics laboratory**
- Uses the LAS import and log display of module A.
- Shale volume (linear, Larionov, Clavier, Steiber); density, neutron and density-neutron porosity; water saturation (Archie, then Simandoux or Indonesia for shaly sand); permeability (Timur, Coates or similar published correlations); net-to-gross with adjustable cutoffs; lithology interpretation.
- Crossplots: density-neutron and Pickett.
- Core-log integration: import core CSV, depth shift, comparison with logs. If no approved core data exists, provide a clearly marked synthetic example.
- A synthetic geological and petrophysical view, marked as synthetic.
- Compare the results with Volve's own interpreted PHIF, SW and VSH curves, and report the differences honestly.

**D. Engineering decision simulator**
- Well placement, production strategy and field-development scenarios, driven by module B's models.
- Recovery factor, development costs, discounted cash flow, NPV, and sensitivity (tornado chart).
- Environmental figures, such as emissions, only with a cited factor or a value the student types in.
- Default prices and costs are editable and either sourced with a date or marked illustrative.
- Compare scenarios side by side with all assumptions visible.

## 5. Order of work

Each milestone ends with tests, a code review, fixes, documentation, a commit and a push.

1. **Audit and roadmap:** `docs/engineering/audit.md` and `docs/engineering/roadmap.md`: what exists, gaps, performance, scaling, maintenance, security, priorities. Keep it short.
2. **Core plus one complete slice:** load F-12 or a LAS file, check it, view the logs, compute shale volume, porosity, saturation and net pay, export the report.
3. **Module A** completed.
4. **Module C** completed.
5. **Module B:** proved models first, then the grid model.
6. **Module D**.
7. **Final checks** and closing report.

Finishing fewer modules properly is better than starting all four badly. Do not begin a module while the one before it has failing tests or known wrong results.

## 6. Proof that the numbers are right

- Each method is tested against a published worked example, a closed-form solution or an independent Python calculation. Record the source and the tolerance.
- The grid model must conserve mass, approach the Buckley-Leverett solution as the grid is refined, match a known pressure solution, and stay stable across its allowed inputs. Refuse inputs outside that range with a clear message.
- Test bad files: empty, wrong units, wrapped LAS, wrong separators, null values, very large.
- Never invent simulation output, geological observations, measurements, references or test results. If a source cannot be confirmed, leave the value out or mark it illustrative.

## 7. Product and safety rules

- Student files stay in the browser. Nothing is uploaded, and the page says so. Treat every file as untrusted: size limits, no inserted HTML, no code evaluation, CSV exports safe from formula injection, and the same kind of content security policy as the Field Lab.
- No AI feature in this run. The engine works without AI; list possible AI uses as later ideas.
- English only for now, plain language, usable by keyboard and on a phone.
- Existing pages, addresses and calculators keep working. The new page is separate, so it adds nothing to the Field Lab's download size.
- Add the new source folder to `.vercelignore` and the new address to the `vercel.json` redirects. Do not add a menu link on the live pages; leave that to the owner.
- No new data downloads (Volve or others). No raw Volve files in the repository. Credit Equinor and the former Volve licence partners.

## 8. Working without the owner

**Do without asking:** ordinary reversible choices. Record the important ones as short decision records in `docs/engineering/decisions/`.

**Never do in this run:** open or merge a pull request, push to `main` or any other branch, force-push, delete existing features or data, change the live site, spend money, add accounts or a backend, handle tokens, start paid Databricks work.

**If something blocks you:** build the parts that do not depend on it, write the blocker down, move on. After three failed attempts at the same problem, choose a simpler approach or defer it.

**Avoid clashes:** at the start, fetch `main` and merge it into the branch if it has moved. Leave `index.html`, `landing-source/`, `journey/` and `journey-source/` alone, because other sessions work on them.

**Checks:** GitHub checks currently fail on `main` as well (a billing limit was reported on 22 Dec), so run everything here: type check, tests, build, licence and dependency checks, accessibility, and a browser run of the main tasks at desktop and phone size. Run the existing Field Lab tests if any of its files change.

**Helpers:** Haiku or Sonnet subagents for routine work. Engineering methods, decisions and reviews stay with the main model. One independent review of each module's methods and of the closing report.

**Interruptions:** keep `docs/engineering/PROGRESS.md` current at every commit: done, in progress, next step, known problems. If the run is cut off, restart from that file and `git log`, without redoing finished work.

## 9. Finished when

- Milestones 1 to 7 are done, or what remains is truly blocked and documented.
- All tests pass, the committed build matches its source, and everything is pushed.
- `docs/engineering/closing-report.md` exists and covers: the audit and roadmap links, what works, test evidence, performance (load size, calculation times) and browser compatibility, how to use it, which parts are ready, prototype or educational approximation, and an explicit list of unfinished features and limitations.
- `docs/ROADMAP.md` is updated.

Then send the owner one short summary: what works, what does not, where to see it, and the decisions waiting for them.
