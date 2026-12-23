# Progress: engineering workspace

- **Done:** milestone 1 (audit, roadmap, decisions).
- **In progress:** milestone 2, shared core and first slice in `engineering-source/`.
- **Next step:** units, dataset model, LAS reader, petrophysics methods with tests.
- **Known problems:** none yet.

## Milestone 2, done 23 December 2026

- `engineering-source/` (source) and `engineering/` (built page). Units, dataset model, checks, statistics, registry of methods, exports, study files.
- Readers: LAS 1.2/2.0, CSV, Eclipse/OPM summary, the published Volve files. They run in a worker.
- Complete slice: load F-12 or a file, read the checks, view the logs, compute shale, porosity, water and net pay, print the report.
- Checked against: lasio, numpy, scipy, resfo; published worked examples; Equinor's own F-12, F-11 B, F-4 and F-1 C water saturation (middle difference below 0.01) and porosity.
- Finding: of the two Volve permeability equations quoted in the literature, 10^(2+8φ−5Vsh) is far too high against the published KLOGH. The page uses 10^(−0.7+17.3φ−5Vsh), which gives 1 to 9 times the published value.
- `reference/make_opm.py` runs OPM Flow 2026.10 on a small waterflood: the referee for the grid model of milestone 5.
