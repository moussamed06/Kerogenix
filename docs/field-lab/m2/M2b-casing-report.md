# M2b report: casing drawings of the seven wells

**Status (2026-12-22):** built; see section 7 for the review. Waits for the owner's approval.
**Scope:** second step of Milestone 2 (owner's order M2a-D2: casing, then completions, then logs).
**Data:** the 1,027 files the owner approved on 22 Dec 2026 (M2a-DL1, M2a-DL2). All are copied to the Databricks volume `kerogenix_m2`, with SHA-256 in `inventory/hashes.csv`. No other file was downloaded.

## 1. What was built

In the Field Lab's well panel ("The seven wells"), each well has a **casing drawing**: pipes, shoes, liner tops, size changes, drilled hole, cement where a top is on record, and Top Hugin. Below it are a table of the same depths, a table of the steel, and notes. Depth is to scale along the well. Widths are drawn far too wide, and the caption says so.

- Data: `field-lab-source/data/casing.json`, written by `pipeline/build_casing.py`.
- Hand-read facts: `pipeline/casing_reports.json`, each with its document.
- Drawing: `src/app/casing.tsx`. Tests: `tests/casing.test.ts`.
- The file loads only when a visitor opens the drawing.

## 2. Where the numbers come from

| Fact | Source | Class shown |
|---|---|---|
| Size, top, shoe, steel | Pipe lists in the daily drilling reports (WITSML), joints of one size joined | Measured |
| The two strings without a pipe list | Text of the daily reports: F-12's tie-back and F-11 B's 10 3/4 x 9 5/8 in. The depth of the size change is worked out from the length run, and marked "about" | Measured, with the note |
| Shoe, second and third record | "Last casing" depth in the daily reports; the EDM's ACTUAL scenario (sea level, so 54.9 m added) | Check only |
| Hole depth | Deepest depth reported in that hole size up to the day of the string | Measured |
| Cement top | Final well reports, read by hand | Interpreted |

There are 34 strings. Of these, 33 have their shoe in the daily "last casing" depth. The EDM confirms 31 of the 33; it lacks the 30 in conductors of F-15 and F-1. The largest difference is 0.7 m (F-11 B, 7 in); the limit was set at 1 m. F-12's tie-back rests on the daily report text alone.

**These are not independent measurements.** All come from the operator's own tally. Their agreement shows careful copying, no more. The page says this.

## 3. The strings

Depths in metres along the well from the drill floor (54.9 m above sea level). Document codes: section 5.

| Well | Pipe (in) | Kind | Set in bore | Top | Shoe | Daily "last casing" | EDM + 54.9 | Hole | Cement top |
|---|---|---|---|---|---|---|---|---|---|
| F-12 | 30" | conductor | F-12 | 140 | 251 | 251 | 251 | 258 | none reported |
| F-12 | 20" | casing | F-12 | 145 | 1357 | 1357 | 1357 | 1369 | none reported |
| F-12 | 14" | casing | F-12 | 140 | 2506 | 2506 | 2506 | 2572.5 | none reported |
| F-12 | 9 5/8" | liner | F-12 | 2404.4 | 3113 | 3113 | 3113 | 3114 | none reported |
| F-12 | 7" | liner | F-12 | 3023 | 3519 | 3519 | 3519 | 3520 | none reported |
| F-12 | 10 3/4" x 9 5/8" (change at about 1604) | tie-back | F-12 | 140.1 | 2401.7 | – | – | – | not in this record |
| F-14 | 30" | conductor | F-14 | 140.1 | 196.8 | 196.8 | 196.8 | 204 | 145, reported (F14D, p. 53) |
| F-14 | 20" | casing | F-14 | 138.9 | 1076.9 | 1076.9 | 1076.9 | 1083 | 145, reported (F14D, p. 54) |
| F-14 | 14" | casing | F-14 | 140.5 | 2275.4 | 2275.4 | 2275.4 | 2281 | 1701, calculated (F14D, p. 57) |
| F-14 | 10 3/4" x 9 5/8" (change at 1604.4) | casing | F-14 | 140.5 | 2783.5 | 2783.5 | 2783.5 | 2788 | 2383, calculated (F14D, p. 59) |
| F-14 | 7" | liner | F-14 | 2616 | 3695 | 3695 | 3695 | 3750 | 2616, reported (F14C, p. 53) |
| F-11 B | 30" | conductor | F-11 | 140.1 | 202.3 | 202.3 | 202 | 208 | 146, reported (F11, p. 125) |
| F-11 B | 20" | casing | F-11 T2 | 139.2 | 1357.7 | 1357.7 | 1357.7 | 1365 | 140.1, reported (F11, p. 127) |
| F-11 B | 14" | casing | F-11 T2 | 140.4 | 2570.7 | 2570.7 | 2570.7 | 2577 | 2270, calculated (F11, p. 130) |
| F-11 B | 10 3/4" x 9 5/8" (change at about 629) | casing | F-11 B | 140 | 3192.5 | 3192.5 | 3192.4 | 3197 | 2679, logged (F11, p. 135) |
| F-11 B | 7" | liner | F-11 B | 3094.7 | 4768.7 | 4768.7 | 4768 | 4770 | 3099, reported (F11, p. 137) |
| F-15 D | 30" | conductor | F-15 | 139.7 | 220.6 | 220.6 | – | 226 | 144, calculated (F15C, p. 68) |
| F-15 D | 20" | casing | F-15 | 139.7 | 1368.4 | 1368.4 | 1368.4 | 1378 | 145, reported (F15C, p. 69) |
| F-15 D | 13 3/8" | casing | F-15 D | 140.4 | 2612 | 2612 | 2612 | 2618 | 2312, calculated (F15D, p. 73) |
| F-15 D | 10 3/4" x 9 5/8" (change at 602.1) | casing | F-15 D | 138.9 | 3294.7 | 3294.7 | 3294.7 | 3299 | 2999, calculated (F15D, p. 77) |
| F-15 D | 7" | liner | F-15 D | 3172.5 | 4683.6 | 4683.6 | 4683.6 | 4685 | 3198, calculated (F15D, p. 81) |
| F-1 C | 30" | conductor | F-1 | 139.8 | 220.9 | 220.9 | – | 226 | none reported |
| F-1 C | 20" | casing | F-1 | 139.1 | 1348.4 | 1348.4 | 1348.4 | 1355 | 140, calculated (F1, p. 95) |
| F-1 C | 13 3/8" | casing | F-1 C | 140.4 | 2507.7 | 2507.7 | 2507.7 | 2514 | 2207, calculated (F1C, p. 59) |
| F-1 C | 10 3/4" x 9 5/8" (change at 637.3) | casing | F-1 C | 140.1 | 3047 | 3047 | 3047 | 3056 | 2747, calculated (F1C, p. 63) |
| F-1 C | 7" | liner | F-1 C | 2927.3 | 4087.1 | 4087.1 | 4087 | 4094 | 2940, calculated (F1C, p. 68) |
| F-4 | 30" | conductor | F-4 | 139.7 | 251.2 | 251.2 | 251.2 | 256.5 | 145, reported (F4, p. 51) |
| F-4 | 13 3/8" | casing | F-4 | 139.7 | 1351.9 | 1351.9 | 1351.9 | 1360 | 145, reported (F4, p. 53) |
| F-4 | 10 3/4" x 9 5/8" (change at 593.3) | casing | F-4 | 139.7 | 2760.5 | 2760.5 | 2760.5 | 2770 | 2361, reported (F4, p. 56) |
| F-4 | 7" | liner | F-4 | 2660.8 | 3508 | 3508 | 3508 | 3510 | none reported |
| F-5 | 30" | conductor | F-5 | 139.7 | 220.8 | 220.8 | 220.8 | 226 | 145.9, reported (F5, p. 40) |
| F-5 | 13 3/8" | casing | F-5 | 165.7 | 1404.7 | 1404.7 | 1404.7 | 1415 | 145, reported (F5, p. 42) |
| F-5 | 10 3/4" x 9 5/8" (change at 604) | casing | F-5 | 140.3 | 2921 | 2921 | 2921 | 2927 | 2521.2, reported (F5, p. 45) |
| F-5 | 7" | liner | F-5 | 2809.5 | 3790.1 | 3790.1 | 3790.1 | 3792 | 2809, calculated (F5C) |

## 4. Cement: how sure is each top?

Of 33 cemented strings, 26 have a top on record:

- **1 logged:** F-11 B, 9 5/8 in. The cement log found the top at 2,679 m. The calculated top was 2,792 m, so the calculation was 113 m out.
- **13 reported:** the report fills in an "evaluated" top. It is nearly always the calculated figure repeated, and no cement log is named.
- **12 calculated:** from the volume pumped, never checked.
- **7 with none:** all five of F-12, F-1's conductor and F-4's 7 in liner. The daily reports show that cement was pumped, but give no top. The drawing leaves the space empty.

The one checked top differs from its calculation by more than 100 m. A visitor should read the other tops as estimates; the key and the table say so.

## 5. Documents used for cement

- **F1**: `Well_logs/14.DIV. REPORTS/15_9-F-1/FWR_DRILLING_NO 15_9-F-1 F-1 A and F-1 B.pdf`
- **F1C**: `Well_logs/14.DIV. REPORTS/15_9-F-1 C/COMPLETION_REPORT_1.PDF`
- **F4**: `Well_logs/14.DIV. REPORTS/15_9-F-4/COMPLETION_REPORT_1.PDF`
- **F5**: `Well_logs/14.DIV. REPORTS/15_9-F-5/COMPLETION_REPORT_1.PDF`
- **F5C**: `Well_logs/14.DIV. REPORTS/15_9-F-5/15_9_F_5_FWR_Completion.doc`
- **F11**: `Well_logs/14.DIV. REPORTS/15_9-F-11 B/COMPLETION_REPORT_2.PDF`
- **F14D**: `Well_logs/14.DIV. REPORTS/15_9-F-14/FWR_Drilling_F14.pdf`
- **F14C**: `Well_logs/14.DIV. REPORTS/15_9-F-14/FWR_Completion_F14.pdf`
- **F15C**: `Well_logs/14.DIV. REPORTS/15_9-F-15 C/COMPLETION_REPORT_1.PDF`
- **F15D**: `Well_logs/14.DIV. REPORTS/15_9-F-15 D/COMPLETION_REPORT_1.PDF`

## 6. Disagreements in the records

| Where | What | What we show |
|---|---|---|
| F-15, 30 in shoe | F-15's final report gives 274.6 m; daily reports 220.6 m. The gap is 54.0 m, the drill-floor height, which looks to have been added twice | 220.6 m, with a note |
| F-15 D, 13 3/8 in shoe | The completion report's drawing shows 2,685 m; pipe list, daily reports and EDM give 2,612 m | 2,612 m, with a note |
| F-11 B, size change | Final report draws it at about 600 m; the pipe run gives 629 m | About 629 m, with a note |
| F-4 and F-5, 7 in liner top | Drawings give 2,662.85 and 2,812 m; pipe lists 2,660.8 and 2,809.5 m | Pipe lists |
| F-5, 13 3/8 in top | Pipe list starts at 165.7 m, because the joints above are 20 in | 165.7 m, with a note |
| F-4 final report, p. 58 | A cement chart dated 19 Aug 2007 matches F-12's liner job, not F-4's | Not used |

**Left out on purpose:** the pipes between seabed and platform, the production tubing (next step), the plugs set in 2016, and the pipes of older side branches that F-1 C, F-11 B and F-15 D did not reuse. No staff name, user ID or free-text comment is in the data.

## 7. Checks and review

REVIEW

## 8. Decisions for the owner

| ID | Decision | Proposal |
|---|---|---|
| M2b-A1 | Accept the casing drawings | Approve |
| M2b-A2 | Next step: completion drawings (tubing, packers, safety valves, screens), from the files already copied | Start. No new download |
