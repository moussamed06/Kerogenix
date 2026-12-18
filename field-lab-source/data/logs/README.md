# data/logs: Volve well logs (G4.5c)

Written by `pipeline/build_logs.py` from the 31 approved LAS files (`python3 -I pipeline/build_logs.py $VOLVE_LAS data/logs`). Do not edit by hand. Nothing here is registered in `src/data/meta.ts` or the manifest yet.

## Files

| Name | What |
|---|---|
| `<well>.meta.<hash16>.json` | One per wellbore: source files with SHA-256, datum record, interval ties, curve list, default layer, trajectory arrays |
| `<well>.<curve>.<hash16>.bin.gz` | One per curve: Float32 little-endian values, gzip |
| `<well>.DEPTH-<tag>.<hash16>.bin.gz` | Depth (MD RKB, metres) of one source file, shared by all curves of that file |
| `<well>.TVDSS-<tag>`, `SCENE_X-<tag>`, `SCENE_Z-<tag>` | Only for wellbores with a G1-sample survey (15/9-F-12, 15/9-F-4): TVDSS (m below MSL, positive down) and scene x (east) / z (south), same length as the depth array |
| `../logs-checks.json` | Per-file audit: header facts, datum gate, ties, null counts, steps, sizes, budget; list of all outputs with SHA-256 |

`<well>` is the wellbore with `/` and spaces replaced by `_` (15/9-F-1 A is `15_9-F-1_A`). `<tag>` is the source file kind: `input`, `output`, `cpi`, `klogh`, `composite`. `<curve>` is the source mnemonic, plus `.<tag>` when a wellbore has the same mnemonic in more than one file. `<hash16>` is the first 16 hex of the SHA-256 of the served `.gz` (the thickness convention). The meta keeps the SHA-256 and byte length of the decompressed bytes (`raw_sha256`, `raw_bytes`).

## Format

- Float32, little-endian, one value per source depth sample; a curve and its depth array have the same length.
- Gzip level 9, mtime 0, no file name: the same input gives the same bytes.
- Null (header NULL, -999.25 in every file) is NaN. Nulls are never 0, nothing is interpolated or resampled; every source depth is kept, including files with `STEP 0.0` (irregular depths).
- Depths are metres. A file in feet would be converted with 0.3048 (none is).
- Every curve keeps its source mnemonic, unit and source description. `alias` comes from `pipeline/log_mnemonics.json` (`unmapped` where the file does not say what a curve is).
- `class`: `interpreted` (interpreter Equinor) for every curve of a CPI, `PETRO_COMPUTED_OUTPUT` or `KLOGH_NEW` file and for flags and parameter curves; `measured` for wireline/LWD input curves. No porosity, saturation or permeability is computed here.

## Datum and ties

MD is RKB with Equinor's 54.9 m above MSL. `datum.status` is `header` when the file states a drill-floor/kelly-bushing elevation (checked to 54.9 +/- 0.05 m; a different value excludes the file), otherwise `inferred: Equinor 54.9 m (G2)`; the evidence is the `tie` block (first and last non-null depth against the nearest unflagged pick, with the pick name and the difference in MD).

## Budget

`default_layer` lists the arrays of the layer that loads first (GR and its depth array, plus one interpreted curve and its depth array if present) and its gzipped size against 400 KB. Trajectory arrays and all other curves load on demand.
