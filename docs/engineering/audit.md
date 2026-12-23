# Engineering workspace: repository audit

**Date:** 23 Dec 2026. **Scope:** what exists, what can be reused, what is missing. Mission: [`mission-prompt.md`](mission-prompt.md).

## 1. What exists

| Part | How it is built | Reuse for the workspace |
|---|---|---|
| Site pages, `assets/css/petropath.css`, `assets/js/petropath.js` | Static HTML, no build | Page frame, menu, colours, dark mode |
| 10 calculators (`calculators.html`, `assets/js/calc.js`) | Plain JavaScript inside one closed function; single-value formulas in field units | Stay as they are. Their formulas are used as a cross-check in tests (OOIP, Darcy). They cannot be imported as a library without changing a live page |
| Field Lab (`field-lab-source/` → `field-lab/`) | Vite, TypeScript, React, Three.js; 38 MB of published data | **Data reused in place**: the workspace reads `field-lab/data/` through its manifest, so nothing is copied |
| Field Lab log tracks and charts (`src/app/logs.tsx`, `simcharts.tsx`) | Drawn for fixed Volve curves and tied to its registry of approved values | Not reusable for files a student brings; new, general charts are needed |
| Data classes (`docs/field-lab/g4.5-data-governance-schema.md`) | measured, interpreted, computed, simulated, illustrative | Same classes and symbols, plus "estimated" and "not stated" (ADR-E3) |
| Python readers (`eclbin.py`, `ecldeck.py`, `simgrid.py`, `dlis_reader.py`) | Offline pipeline | The Eclipse binary layout guides a browser reader |
| Tests and checks | Vitest, axe, licence allow-list, "committed build matches source" | Same pattern |

**Volve data already published and usable:** logs of seven wells (measured GR, RHOB, NPHI, RT; Equinor's VSH, PHIF, SW, KLOGH), monthly production and injection 2007 to 2016, well paths, formation tops.

## 2. What is missing

1. Reading a student's own LAS, CSV or simulator files.
2. A general dataset model with units, checks and data classes for unknown files.
3. Any calculation beyond single-value formulas: curves, material balance, displacement, a grid simulator, economics.
4. A way to save, compare and export scenarios.
5. Core data: none is approved for publication. The core example must be synthetic and say so.

## 3. Constraints and risks

| Topic | Finding | Consequence |
|---|---|---|
| Hosting | Static files, no server | Everything runs in the browser |
| Performance | A Volve log has up to 45,818 samples per curve; the grid model needs many linear solves | Logs drawn on canvas with min/max thinning; the simulator runs in a Web Worker with a size limit |
| Scaling | No server load; the limit is the student's device | Size limits on files and grids, stated on the page |
| Maintenance | Two React versions of the site would be costly | Same pinned versions as the Field Lab; two runtime packages only (React, React DOM) |
| Security | Files from students are untrusted | Text is never inserted as HTML, size limits, safe CSV export, content security policy, no uploads |
| Backward compatibility | New folder only | One new pattern in `vercel.json`; one line in `.vercelignore` |
| CI | GitHub checks have been failing since 22 Dec (billing limit reported) | All checks run locally in this session; a workflow file is still added |
| Licences | OPM is GPL, MRST needs MATLAB or Octave | Offline checks only, nothing in the repository (ADR-E2) |

## 4. Technology findings

- **OPM Flow 2026.10** installs from the Python package index and runs in this container. It is used offline to check the grid model.
- **MRST:** GPL-3 and written for MATLAB or Octave. Neither is installed here, so it was not run. It cannot run in a browser. OPM Flow covers the same check.
- **NeqSim:** Java. CoolProp (MIT) was enough for the gas check, so NeqSim was not needed.
- **lasio, Welly, SciPy:** installed offline for reference values.
