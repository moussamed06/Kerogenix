# Engineering workspace: implementation roadmap

Order and rules come from [`mission-prompt.md`](mission-prompt.md), section 5. State is kept in [`PROGRESS.md`](PROGRESS.md).

| # | Milestone | Main risk | How it is proved |
|---|---|---|---|
| 1 | Audit, roadmap, decisions | none | this folder |
| 2 | Shared core and one complete slice: Volve F-12 or a LAS file → checks → logs → shale volume, porosity, saturation, net pay → report | Wrong units | Unit tests; published examples; comparison with Equinor's curves |
| 3 | A. Data workspace: LAS, CSV, SMSPEC/UNSMRY, checks, charts, crossplots, statistics, exports | Messy files | Bad-file tests; lasio and OPM output as references |
| 4 | C. Petrophysics and core laboratory | Judgement presented as fact | Class labels; reference on every method |
| 5 | B. What-if simulator: material balance, inflow, Buckley-Leverett, then the 2D grid model | Numerical error | Mass balance, closed-form solutions, OPM Flow |
| 6 | D. Decision simulator: scenarios, costs, NPV, sensitivity, emissions | Invented prices | Editable inputs marked illustrative; numpy-financial |
| 7 | Accessibility, phone, performance, closing report | | axe, browser runs |
