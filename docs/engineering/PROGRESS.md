# Progress: engineering workspace

- **Done:** milestones 1 to 4.
- **In progress:** milestone 5, module B (flow).
- **Next step:** the Flow page and its browser checks.
- **Known problems:** none open.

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
