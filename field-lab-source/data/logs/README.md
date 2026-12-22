# data/logs: Volve well logs (G4.5c, seven wells since M2d)

Written by `pipeline/build_logs.py` from the 31 approved LAS files and the six approved DLIS files of F-14, F-4 and F-5 (listed with SHA-256 in `docs/field-lab/m2/dlis_hashes.csv`) (`python3 -I pipeline/build_logs.py $VOLVE_LAS data/logs`). Do not edit by hand.

The seven wells of the lab are exported. 15/9-F-12 and 15/9-F-4 (G4.5c) take their path from the G1 sample, the other five (M2d) from `../field.json`. F-12 keeps every curve; the other six keep only the curves a track draws (`curves_not_exported` in the meta names the rest). The other wellbores are audited in `../logs-checks.json` (with the reason each file is not exported) but have no files here.

The browser loads these files only through `src/data/access.ts`. `scripts/manifest.mjs` copies every file named by a meta into `public/data/` and registers it in `manifest.json` (keys `logs_f12`, `logs_f4`, `logs_f14`, `logs_f11b`, `logs_f15d`, `logs_f1c`, `logs_f5` for the metas, `logs/<file name>` for the arrays). The metas are registered in `src/data/meta.ts` (`LOGS_F12_VERSION`, `LOGS_F4_VERSION` and so on, one per well, are their SHA-256) and the data classes in the registry (`logs_measured_f12`, `logs_interpreted_f12`, `logs_measured_f4`, `logs_interpreted_f4`, `gr_well_path_f12`, and the same pattern for the five M2d wells). Every file here must be named by a meta, and every file a meta names must be here (the manifest script stops the build otherwise).

## Files

| Name | What |
|---|---|
| `<well>.meta.<hash16>.json` | One per exported wellbore: source files with SHA-256, datum record, interval ties (with the TVDSS difference where a survey exists), curve list (with `fill_nulled`), the `trajectory` check points, the default layer (`default_layer.curves`, and a `note` where there is no GR) |
| `<well>.<curve>.<hash16>.bin.gz` | One per curve: Float32 little-endian values, gzip |
| `<well>.DEPTH-<tag>.<hash16>.bin.gz` | Depth (MD RKB, metres) of one source file, shared by all curves of that file |
| `../logs-checks.json` | Per-file audit: header facts, datum gate, ties, null counts, fills, steps, sizes, budget; list of all outputs with SHA-256 |

There are no per-sample trajectory arrays (TVDSS, scene x, scene z). They were exported in an earlier build and are gone: the browser computes the position of each sample by interpolating the well points in `data/scene.json` (the F-12 minimum-curvature stations, linear in MD, the same stations the pipeline uses). Each file's `trajectory` in the meta is `{status, surveyed_md_range_m, check_points, check_columns, note}`: 25 check points per file, rows of `[md_rkb_m, tvdss_m, scene_x_m, scene_z_m]` from the pipeline, so a test can compare the browser's interpolation with the pipeline (largest difference 6.3 mm; the test tolerance is 0.02 m). Outside the surveyed MD range the position is NaN and nothing is drawn. `scene.json` holds F-12 only. The five M2d wells are tested the same way against `field.json`; F-4's check points against the pipeline's own path.

`<well>` is the wellbore with `/` and spaces replaced by `_` (15/9-F-1 A is `15_9-F-1_A`). `<tag>` is the source file kind: `input`, `output`, `cpi`, `klogh`, `composite`. `<curve>` is the source mnemonic, plus `.<tag>` when a wellbore has the same mnemonic in more than one file. `<hash16>` is the first 16 hex of the SHA-256 of the served `.gz` (the thickness convention). The meta keeps the SHA-256 and byte length of the decompressed bytes (`raw_sha256`, `raw_bytes`).

## Format

- Float32, little-endian, one value per source depth sample; a curve and its depth array have the same length.
- Gzip level 9, mtime 0, no file name: the same input gives the same bytes.
- Null (header NULL, -999.25 in every LAS file; the DLIS files use the same value without stating it) is NaN. Nulls are never 0, nothing is interpolated or resampled; every source depth is kept, including files with `STEP 0.0` (irregular depths).
- Depths are metres. A file in feet would be converted with 0.3048 (none is).
- Every curve keeps its source mnemonic, unit and source description. `alias` comes from `pipeline/log_mnemonics.json` (`unmapped` where the file does not say what a curve is).
- `class`: `interpreted` (interpreter Equinor) for every curve of a CPI, `PETRO_COMPUTED_OUTPUT` or `KLOGH_NEW` file and for flags and parameter curves; `measured` for wireline/LWD input curves. No porosity, saturation or permeability is computed here.

## Fill

A trailing run of 100 or more identical non-null values in a measured curve (bit size `BS` excepted, which is constant by nature) is padding, not a measurement. The pipeline sets that run to NaN and records it as `fill_nulled` (`value`, `n_samples`, `from_md_m`, `to_md_m`, `rule`) on the curve in the meta, on the file in `../logs-checks.json` and in `summary.fills_nulled`. On the real files this finds two runs: the F-12 input GR (4,448 samples of 100.669 API from 3,509.01 to 4,186.73 m MD, so the exported GR ends at 3,509.0 m) and the CALI of the 15/9-19 SR composite (not exported). The browser shows such a run as a gap and says so.

The DLIS files hold padding inside the curves too. There, 100 or more identical values in a row, or 20 or more at either end of a curve, are set to NaN in GR, CALI, RHOB, NPHI, RT, RD and VSH. `fill_nulled` is then a list with one entry per run (14 runs in all, counted in `summary.dlis_flat_runs_nulled` and listed per file under `dlis_files`; `summary.fills_nulled` holds the LAS fills only). Shorter repeated stretches are left in. A run at the largest value a resistivity curve can hold (RT 5,000, RD 200) is a limit, not padding, and is kept.

## Datum and ties

MD is RKB with Equinor's 54.9 m above MSL. `datum.status` is one of:

- `header`: the file states a drill-floor/kelly-bushing elevation. It must be 54.9 +/- 0.05 m; a different value fails the gate and the file is excluded.
- `inferred` (`inferred: Equinor 54.9 m (G2)`): the file states none, no `ELZ`, `APD` or `EPD` field states a value other than 54.9 +/- 0.05 m, and the file's own data support 54.9 m: an end within 0.45 m of a pick of the same wellbore (the `tie` block: first and last non-null depth against the nearest unflagged pick, with the pick name and the difference in MD and TVDSS), or a first sample at the seabed MD of 145.9 m (91.0 m water + 54.9 m) within 0.15 m.
- `matched` (DLIS files only): the header gives no usable elevation (`ELZ` 0.0, `PDAT` MSL), and the file's KLOGH lies at the same depths as the accepted KLOGH_NEW file of the same well: best agreement within 0.15 m, and clearly worse 0.9 m away (`match` in `../logs-checks.json`, under `dlis_files`).
- `unknown`: not exported. The 15/9-19 exploration wells (drilled before the F template; datum not stated); files with no stated elevation whose header says another reference (the F-1, F-1 A and F-1 B files state `ELZ` 0.0 m, permanent datum MSL); files with no stated elevation and no supporting evidence.

On the real data (LAS): 13 files `header`, 7 `inferred` (all `KLOGH_NEW` files), 11 `unknown`, none failed. DLIS: 6 `matched`.

## Budget

`wellbores[].default_layer.budget` in `../logs-checks.json` (not in the meta, which would have to count its own size) counts what is served: the `.bin.gz` arrays plus the meta JSON at gzip level 9 (`meta_gz_bytes`), against 400,000 bytes (decimal) per wellbore, for each default load state: `panel_default` (the curves in `default_layer.curves`, GR and one interpreted curve where present, with their depth arrays), `layer_3d_gr` (GR and its depth array, for the 3D layer; the page draws that layer for F-12 only) and `panel_default_plus_3d`. `all_curves_opt_in` is reported, not budgeted: every curve and depth array, loaded one track at a time on request. Each state has `bytes`, `files`, `budgeted` and `pass`; `budget.pass` is true when every budgeted state passes.
