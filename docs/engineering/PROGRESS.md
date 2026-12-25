# Progress: engineering workspace

- **Done:** milestones 1 to 7. See [`closing-report.md`](closing-report.md).
- **Decided by the owner on 23 December 2026:** open a pull request, add the menu link, publish in all five languages, and let a petroleum engineer check it before it is published.
- **23 December 2026:** pull request 74 was merged before the engineer's check. Pull request 75 took the page offline until the check is done.
- **25 December 2026:** the owner asked for the pull request that publishes the page again. It was merged the same day (pull request 86), with the engineer's check still open, so Flow and Decide now carry a notice that says so.
- **Next step:** the engineer's check ([`engineer-check.md`](engineer-check.md)), then the notice is removed.
- **Known problems:** none open. Limits are listed in `closing-report.md`.

## Milestone 2, done 23 December 2026

- `engineering-source/` (source) and `engineering/` (built page). Units, dataset model, checks, statistics, registry of methods, exports, study files.
- Readers: LAS 1.2/2.0, CSV, Eclipse/OPM summary, the published Volve files. They run in a worker.
- Complete slice: load F-12 or a file, read the checks, view the logs, compute shale, porosity, water and net pay, print the report.
- Checked against: lasio, numpy, scipy, resfo; published worked examples; Equinor's own F-12, F-11 B, F-4 and F-1 C water saturation (middle difference below 0.01) and porosity.
- Finding: of the two Volve permeability equations quoted in the literature, 10^(2+8φ−5Vsh) is far too high against the published KLOGH. The page uses 10^(−0.7+17.3φ−5Vsh), which gives 1 to 9 times the published value.
- `reference/make_opm.py` runs OPM Flow 2026.10 on a small waterflood: the referee for the grid model of milestone 5.

## Milestones 3 and 4, done 23 December 2026

- Module A (Data): logs, production histories, simulator summaries, crossplots, histograms, checks, CSV export. Module C (Rock): shale, porosity, water, permeability, lithology, net pay, core against logs, synthetic pore view, comparison with Volve.
- An independent reviewer checked the methods and found 15 faults, all fixed. The ones with a calculation behind them have a test in `tests/review.test.ts`. The most serious: readings in the wrong unit could become net pay, a wrapped LAS file with one missing value shifted every later row, and hours were read as days.
- Evidence: 60 unit tests for these modules; 30 of 30 browser checks in Chromium, light and dark accessibility included.

## Milestones 5 and 6, done 23 December 2026

- Module B (Flow): fluid correlations, tank balance, inflow and tubing, Buckley-Leverett, and a two-phase grid model in a worker with maps, time slider and forecasts. Net pay, porosity, water saturation and permeability pass over from Rock.
- Module D (Decide): up to eight plans side by side, cash flow, net present value, rate of return, oil price needed, tornado chart (money and rock), CO₂ with cited factors. Study files hold flow, plans and money inputs.
- A second independent review found 15 faults and none in the core of the solver. All are fixed; the calculation faults have tests. The most serious: the barrier map swallowed the default injector, the report could credit a well for values it did not give, and a late result could land on the wrong plan.
- Two faults were caught by outside references before the review: the rate-of-return search failed when a closing cost was present (numpy-financial), and the first OPM comparison run had time steps that were too long to be a fair referee (now 2 days).
