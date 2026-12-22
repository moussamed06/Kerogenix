# M2d report: log tracks for the seven wells

**Status (2026-12-22):** approved by the owner on 22 Dec, with decision M2d-D1. The six DLIS files are read and on the page (section 5).
**Scope:** fourth step of Milestone 2 (order M2a-D2: casing, completions, logs).
**Data:** the 31 LAS files approved and copied at G4.5. Nothing new was downloaded for sections 1 to 4; section 5 adds six DLIS files. Sections 2 to 4 describe the page before those six.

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

- **F-14, F-4 and F-5 had one curve at this point.** Their approved LAS files hold nothing else. Judging by the file names, Equinor's full set for them is in six DLIS files (`WLC_PETRO_COMPUTED_INPUT_1` and `OUTPUT_1`), 6.5 MB together. They were not on the approved list then. Since solved: section 5.
- **F-11 B, 2,574 to 2,585 m:** the log's bit size reads 8.5 inches for 11 m between the 17.5 and 12.25 inch holes. The casing data puts the change at 2,577 m. The records read do not explain the 8.5; the curve is drawn as delivered.
- **Resistivity above the scale.** In F-11 B, F-15 D and F-1 C, RT repeats exactly 62,290.77 ohm.m in flat stretches up to 6.3 m long (477, 392 and 108 samples). It looks like a ceiling of the tool or the processing, but the file does not say so. The page tells readers not to take it as a value of the rock. Values above 2,000 are drawn at the edge of the track; the reading says "off the scale".
- **High gamma ray.** F-15 D has 1,323 samples above the track's 150 API, and F-1 C reaches 1,004 API at 3,212 m, just above the Hugin. They sit at the edge of the track.
- **F-14:** the curve covers the first pass through the Hugin only. The view still runs over all passes, so its perforations below 3,280 m are visible.
- A plug is taken to shut off everything below it, as in the completion drawings.
- F-12 exports some curves without a track, as before: sonic (DT), RS, BVW, the flags, and ROP5_RM, a drilling speed whose unit the file does not state.

## 5. The six DLIS files (decision M2d-D1, approved 22 Dec)

The owner approved the log tracks and the copy of six DLIS files for F-14, F-4 and F-5. Exactly these six were copied; sizes equal the listing, and the SHA-256 values are in `dlis_hashes.csv`. The three wells now have full tracks.

| Well | New curves on the page | Range along the well (m) | Loaded on opening (bytes, limit 400,000) |
|---|---|---|---|
| F-14 | GR, RHOB, NPHI, RT, RD; VSH, KLOGH (its file holds no porosity or water saturation) | 172.5 to 3,740.0 | 257,574 |
| F-4 | GR, RHOB, NPHI, RT, RD; PHIF, SW, VSH, KLOGH | 232.6 to 3,499.1 | 209,994 |
| F-5 | GR, CALI, RHOB, NPHI, RT, RD; PHIF, SW, VSH, KLOGH | 960.3 to 3,782.3 | 192,174 |

KLOGH_NEW stays in all three. None of these files has the bit size or the drilling speed. GR to RD (and CALI) are Measured, the rest Interpreted by Equinor.

**Reader.** The plan was to use dlisio (LGPL) outside the repository. Instead the pipeline has its own small reader, written from the published standard (`dlis_reader.py`), so the data can be rebuilt from the repository alone. dlisio was run once, outside the repository, as a check: all values of all channels in the six files are equal.

**Depth reference.** The headers give no usable drill-floor height ("0.0", datum MSL); under the G4.5c rule that alone excludes a file. They were accepted on other evidence: their permeability (KLOGH) was compared with the KLOGH_NEW file of the same well, accepted earlier, while sliding one along the other.

| Well | Best agreement at | Correlation there | Correlation 0.9 m away |
|---|---|---|---|
| F-14 | -0.05 m | 0.653 | 0.486 |
| F-4 | -0.05 m | 0.720 | 0.516 |
| F-5 | -0.05 m | 0.651 | 0.554 |

0.9 m is the distance between the two datums found in the Volve files (54.0 and 54.9 m). One sample is 0.15 m. This shows that the new files share the depths of KLOGH_NEW, whose own datum is inferred (section 3). More direct evidence, found by the reviewer: KLOGH in the new files changes at the Hugin top itself, within 0.07 m (F-14), 0.09 m (F-4) and 0.16 m (F-5) of the depth in Equinor's picks. Some other formation tops are less sharp, with steps 1 to 3 m away.

**Padding.** The files hold long stretches of one repeated value, for example F-5 gamma ray at exactly 11.04 from 421 to 1,334 m. Fourteen such stretches are set to "no value" and listed on the page: 100 or more equal samples in a row, or 20 or more at an end of a curve. Shorter repeated stretches are left in, for example 69 equal gamma ray samples in F-14 (984 to 995 m).

**Shot intervals against the rock.** Median shale content of the perforated metres: 0.25 (F-14), 0.22 (F-4), 0.22 (F-5). As above, this is consistent with holes in sand, not proof.

**Inside steel pipe.** Some readings were taken before the tool left the casing, and do not describe the rock. In F-5: density and neutron from 2,851 to the shoe at 2,921 m, and RT from 960 to 1,404.7 m and from 2,907 to 2,921 m. In F-14: RT from 1,038 to 1,076.9 m, density, neutron and RD from 2,778 to 2,783.5 m. In F-4: RT from 1,340 to 1,351.9 m, density, neutron and RD from 2,741 to 2,760.5 m. The data is kept; the page lists these ranges, and the reading line says "inside pipe" there. Shoe depths are those of the casing drawings. None of this is in the reservoir.

**Things to know.** RT never exceeds 5,000 ohm.m and RD never exceeds 200 in these files: limits, not rock values. F-5 RT also repeats 4,790.6 in 174 samples, all inside pipe. RD has no stated unit. KLOGH and KLOGH_NEW are two versions of the permeability and often disagree: where both are above 0.01 mD, they differ ten times or more in 49% of the F-14 samples, 8% in F-4 and 28% in F-5 (71% in F-12). KLOGH_NEW is usually the higher one: by a median of about 9 times in F-14, 3.7 in F-5 and 1.3 in F-4. The files do not say which one Equinor preferred; both are drawn. A few NPHI values (10 samples in F-14, 8 in F-4) are below zero, to -4.95. They look like faults in the file, not measurements, and sit at the edge of the track.

**Test runs with the six files:** 253 of 253 page tests, 66 of 66 pipeline tests (with the raw files), 16 of 16 registry tests, type check clean, build OK. Accessibility: 47 page states, no violation in the lab; lowest contrast of the log text 5.93 to 1. These ran on the working machine. GitHub's own checks did not start on 22 Dec: it reported a payment or spending limit on the account.

**Independent review of this section:** no wrong exported value and no fault in the reader. It found 14 points, three of them important: readings taken inside steel pipe carried no warning; a second repeated RT value in F-5 was not named; and the test results were missing here. All 14 are corrected.

## 6. Where it is

Pipeline `field-lab-source/pipeline/build_logs.py` and `dlis_reader.py`; data `data/logs/`, checks `data/logs-checks.json`; panel `src/app/logs.tsx`, `src/data/logs.ts`; 3D `src/scene/Wells.tsx`; tests `tests/logs.test.ts`, `pipeline/test_logs.py`.
