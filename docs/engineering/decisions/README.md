# Decision records: engineering workspace

**ADR-E1, separate page, shared data.** Source in `engineering-source/`, built page in `engineering/`. It reads the Volve files already published in `field-lab/data/` through their manifest and checks each file's SHA-256. *Why:* nothing is added to the Field Lab's download, and no data is stored twice. *Cost:* the page depends on the Field Lab's manifest format; a test reads the real manifest.

**ADR-E2, calculations in TypeScript, Python only as a referee.** The engine is plain functions with no interface code. Python (SciPy, lasio, CoolProp, numpy-financial, OPM Flow) produces reference values stored as small JSON files with the script that made them. *Why:* no server, works offline, and an independent check. OPM is GPL: neither its code nor its binaries enter the repository.

**ADR-E3, data classes.** The five approved classes are kept (measured, interpreted, computed, simulated, illustrative). Two are added: *estimated* (a correlation or a guess stands between the data and the value, for example permeability from porosity) and *not stated* (a file from a student that does not say). On screen, "illustrative" is written "synthetic", the word used in the mission.

**ADR-E4, two runtime packages.** React and React DOM, at the Field Lab's versions. Charts are our own SVG and canvas code. No 3D: the views here are logs, maps and curves, which read better flat.

**ADR-E5, internal units.** m, bar, mD, mPa·s (cP), Sm³/d, °C. Field units exist only at the edge (display and input). Correlations published in field units convert inside their own function.

**ADR-E6, grid model.** Two phases (oil and water), 2D areal, finite volumes, implicit pressure and explicit saturation. Phase masses are updated from the fluxes, so mass is conserved to rounding. No free gas, no gravity, no capillary pressure: the model stops being valid below the bubble point and says so.

**ADR-E7, no AI in the engine.** Every number comes from the functions above.
