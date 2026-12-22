# M2d report: log tracks for the seven wells

**Status (2026-12-22):** built, waiting for the owner's approval.
**Scope:** fourth step of Milestone 2 (order M2a-D2: casing, completions, logs).
**Data:** the 31 LAS files approved and copied at G4.5. Nothing new was downloaded.

## 1. What was built

The "Well logs" panel showed F-12 and F-4. It now shows **all seven wells**. New in the panel:

- **Hole size** (CALI, BS) and **drilling speed** (ROP) tracks for F-11 B, F-15 D and F-1 C.
- **Every Hugin crossing** in the picks file. F-11 B enters the Hugin seven times. Faulted picks carry a star; picks marked "not reached" are left out.
- **Perforated intervals** beside the depth axis, from the completion drawings: filled while open, outlined if shut off later.
- **A reading line.** A slider gives the value of every loaded curve at one depth, and the true depth below sea level.
- **A close-up** of 100 m around that line. The long wells need it.

The **3D view** now uses the same perforations as the completion drawings. Before, it used Equinor's perforation file, which has nothing for F-15 D and F-1 C and nothing after 2013. An interval appears in the month it was shot and turns dark in the month a plug or straddle shut it off.

## 2. What each well has

| Well | Curves on the page | Range along the well (m) | Loaded on opening (bytes, limit 400,000) |
|---|---|---|---|
| F-12 | as approved at G4.5c, files unchanged | 239.9 to 3,520.0 | 167,746 |
| F-11 B | 12: GR, CALI, BS, RHOB, NPHI, RT, RD, ROP; PHIF, SW, VSH, KLOGH | 188.5 to 4,770.2 | 252,159 |
| F-15 D | the same 12 | 145.9 to 4,684.9 | 276,043 |
| F-1 C | the same 12 | 145.9 to 4,093.9 | 237,917 |
| F-14 | KLOGH_NEW only | 3,000.5 to 3,208.2 | 11,338 |
| F-4 | KLOGH_NEW only, files unchanged | 3,249.2 to 3,423.9 | 10,051 |
| F-5 | KLOGH_NEW only | 3,473.1 to 3,713.3 | 13,022 |

GR to ROP are Measured; PHIF, SW, VSH and permeability are Interpreted by Equinor. Kerogenix computes none of them. BS is the nominal size of the bit used, not a measurement; the page says so. Curves that no track draws (for example ABDCQF01 to 04, PEF, RACEHM) are checked but not shipped for the new wells; the metadata lists them.

## 3. Checks

| Check | Result |
|---|---|
| Depth reference | F-11 B, F-15 D, F-1 C: the file headers state 54.9 m. F-14, F-5: not stated; the curve starts 0.12 m and 0.04 m from the Hugin top, so 54.9 m is kept as "inferred" |
| True depth | At 122 records (114 distinct) of formation tops the path gives Equinor's own true depth within 0.01 m |
| Hole depths | Bit size changes in the logs against the hole depths of the casing drawings (daily reports): within 2 m, one exception (section 4) |
| Shot intervals against the rock | Median shale content (VSH) of the perforated metres: 0.15 (F-11 B), 0.18 (F-15 D), 0.22 (F-1 C). Median porosity 0.23, 0.23, 0.22. This is consistent with holes in sand, not proof of their exact place: most of the interval is sand |
| Values | Each exported curve equals its LAS file, sample by sample, except the F-12 padding removed at G4.5c (4,448 GR samples). No gap filled, nothing resampled. For the drawing, samples that fall on the same half pixel are reduced to first, lowest, highest and last |
| F-12 and F-4 | Exported files byte for byte as before |

Test runs on the finished step: 252 of 252 page tests, 58 of 58 pipeline tests (with the LAS files), 16 of 16 registry tests, type check clean, build OK. Accessibility: 47 page states, no violation in the lab, keyboard checks passed; the lowest contrast of the log text is 5.93 to 1 (needed: 4.5).

**Independent review:** a separate reviewer recomputed the tables from the raw files with its own reader and found no wrong data value. It found 19 points, five of them important: "Full well" showed only the logged part of F-14, F-4 and F-5; the repeated resistivity value was not explained; the same perforations carried two data classes; the hole-size scale hid the upper hole sizes; and the slider redrew everything at each move. All 19 are corrected in the page or in this report.

## 4. Things to know

- **F-14, F-4 and F-5 have one curve.** Their approved LAS files hold nothing else. Judging by the file names, Equinor's full set for them is in six DLIS files (`WLC_PETRO_COMPUTED_INPUT_1` and `OUTPUT_1`), 6.5 MB together. They are not on the approved list, and nobody has opened them here. See decision D1.
- **F-11 B, 2,574 to 2,585 m:** the log's bit size reads 8.5 inches for 11 m between the 17.5 and 12.25 inch holes. The casing data puts the change at 2,577 m. The records read do not explain the 8.5; the curve is drawn as delivered.
- **Resistivity above the scale.** In F-11 B, F-15 D and F-1 C, RT repeats exactly 62,290.77 ohm.m in flat stretches up to 6.3 m long (477, 392 and 108 samples). It looks like a ceiling of the tool or the processing, but the file does not say so. The page tells readers not to take it as a value of the rock. Values above 2,000 are drawn at the edge of the track; the reading says "off the scale".
- **High gamma ray.** F-15 D has 1,323 samples above the track's 150 API, and F-1 C reaches 1,004 API at 3,212 m, just above the Hugin. They sit at the edge of the track.
- **F-14:** the curve covers the first pass through the Hugin only. The view still runs over all passes, so its perforations below 3,280 m are visible.
- A plug is taken to shut off everything below it, as in the completion drawings.
- F-12 exports some curves without a track, as before: sonic (DT), RS, BVW, the flags, and ROP5_RM, a drilling speed whose unit the file does not state.

## 5. Decision for the owner

**M2d-D1.** Copy the six DLIS files for F-14, F-4 and F-5 (6.5 MB, same Equinor licence) so that these wells get full tracks too? Reading DLIS needs a reader. I would use dlisio, on my side only: it is LGPL and would not enter the repository or the website. Recommended. The listing also has LAS files for these wells (for example two computed sets for F-4, 1.1 and 3.1 MB). They need no DLIS reader, but they are separate tool runs, not the joined interpretation set.

| File, under `Well_logs/05.PETROPHYSICAL INTERPRETATION/` | Bytes |
|---|---|
| `15_9-F-14/WLC_PETRO_COMPUTED_INPUT_1.DLIS` | 1,285,000 |
| `15_9-F-14/WLC_PETRO_COMPUTED_OUTPUT_1.DLIS` | 908,852 |
| `15_9-F-4/WLC_PETRO_COMPUTED_INPUT_1.DLIS` | 1,017,010 |
| `15_9-F-4/WLC_PETRO_COMPUTED_OUTPUT_1.DLIS` | 1,017,326 |
| `15_9-F-5/WLC_PETRO_COMPUTED_INPUT_1.DLIS` | 1,120,684 |
| `15_9-F-5/WLC_PETRO_COMPUTED_OUTPUT_1.DLIS` | 1,120,800 |

## 6. Where it is

Pipeline `field-lab-source/pipeline/build_logs.py`; data `data/logs/`, checks `data/logs-checks.json`; panel `src/app/logs.tsx`, `src/data/logs.ts`; 3D `src/scene/Wells.tsx`; tests `tests/logs.test.ts`, `pipeline/test_logs.py`.
