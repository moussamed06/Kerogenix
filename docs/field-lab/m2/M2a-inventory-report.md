# M2a report: inventory for Milestone 2, "Wells in depth" (no download)

**Status (2026-12-22):** approved by the owner on 22 Dec 2026 ("Approve all files"). All 1,027 files are copied and hash-checked (`inventory/hashes.csv`). Next step: [`M2b-casing-report.md`](M2b-casing-report.md).
**Scope:** the first step of Milestone 2 in [`ROADMAP.md`](../../ROADMAP.md): what the Volve share holds for well drawings (casing, cement, completion), more log tracks and formation tops.
**Wells:** the seven of the Field Lab: 15/9-F-1 C, F-4, F-5, F-11 B, F-12, F-14 and F-15 D.
**Evidence:** `inventory/` and `scripts/`.

## 1. What was read

- Folder `Well_technical_data`: all names, sizes and dates (5,474 files, 0.41 GB, none skipped), and the first 1 KB of each file to confirm its type (`signatures.csv`). No file was saved.
- Folder `Reports`: names only (2 files).
- `Well_logs/14.DIV. REPORTS`: names and sizes from the G4.5a listing. What a report contains is judged by its name only.
- The EDM well database (`Volve F.edm.zip`). It is not new: it is in the approved G1 download.

## 2. What is already on hand

| Need | Source on hand | State |
|---|---|---|
| Formation tops | `Well_picks_Volve_v1.dat` (G1) | All seven wells. **Now in the well panel**, with the file's marks (faulted, not reached, not logged and so on) |
| Casing and liner shoes | EDM (G1) | **One actual set per well** (section 3), to be confirmed |
| Perforations | `Well_perforations_Volve.dat` (G1) | F-4, F-5, F-11 B, F-12 and F-14. None for F-1 C and F-15 D. The intervals of F-1 B and F-15 C belong to other bores and are not carried over |
| Well paths | EDM surveys | In the Field Lab |
| Logs | 31 LAS files (G4.5a), copied in Databricks | F-12 and F-4 are in the lab. The other wells wait on their depth reference (G4.5c) |

## 3. Main finding: the database holds one actual casing set per well

The casing records alone are ambiguous. Of 2,755 casing, liner, conductor, tubing and tieback records, 684 are marked prototype, 7 plan, and 2,064 have no mark. F-12's 9 5/8 in casing, for example, appears with 10 different depths, from 2,940 to 3,234 m.

The link that settles it is the *scenario*: each of the seven wells has exactly one scenario marked ACTUAL, and it points to one string per size (`scripts/casing_edm.py`, `inventory/casing_edm_actual_scenario.csv`).

Shoe depths in metres along the well, from the drill floor (EDM value + 54.9 m):

| Well | 30 in | 20 in | 14 or 13 3/8 in | 10 3/4 in | 9 5/8 in | 7 in | Total depth |
|---|---|---|---|---|---|---|---|
| F-1 C | – | 1,348.4 | 2,507.7 | – | 3,047.0 | 4,087.0 | 4,094.0 |
| F-4 | 251.2 | – | 1,351.9 | – | 2,760.5 | 3,508.0 | 3,510.0 |
| F-5 | 220.8 | – | 1,404.7 | – | 2,921.0 | 3,790.1 | 3,792.0 |
| F-11 B | 202.0 | 1,357.7 | 2,570.7 | – | 3,192.4 | 4,768.0 | 4,770.0 |
| F-12 | 251.0 | 1,357.0 | 2,506.0 | – | 3,113.0 | 3,519.0 | 3,520.0 |
| F-14 | 196.8 | 1,076.9 | 2,275.4 | 1,604.0 | 2,783.5 | 3,695.0 | 3,750.0 |
| F-15 D | – | 1,368.4 | 2,612.0 | – | 3,294.7 | 4,683.6 | 4,685.0 |

**Checks.** The +54.9 m conversion reproduces the known total depth of all seven wells to the decimetre. The last string ends 1 to 7 m above total depth, except on F-14 (55 m).

**Limits.** These are engineering-model records, not running tallies. They are *candidate as-built depths*, to be confirmed against a daily or well report before they are shown as measured. Cement tops are empty. F-1 C and F-15 D have no 30 in string in the set. F-14's 10 3/4 in depth is shallower than its 14 in shoe, so it is probably the upper part of a tapered string (our inference).

## 4. What the proposed files add

1. **Daily drilling reports, XML version** (996 files, 13.0 MB): one WITSML file per day, for the seven wells and the parent bores that hold their upper casing (F-1, F-11, F-11 T2, F-15). They should give the date each string was set and a second source for its depth. Whether Volve's files fill the casing fields is not confirmed, because only their first 1 KB was read. The PDF and HTML versions carry the same names and are not proposed.
2. **Well summaries** (6 PDFs, 0.4 MB) from `WellWellbore`. There is none for F-1. The rest of that folder is survey listings, which the EDM already gives, and planned or relief wells.
3. **Well reports** (25 files by name, 409 MB): drilling, completion and end-of-well reports. These should hold cement, tubing, packers and screens. Risks seen in the listing:
   - **F-12 has no completion report of its own by name.** Its folder holds three completion reports with the same names and sizes as F-11 B's. They look like misfiled copies. F-12's `DRILLING_REPORT_1.PDF` is small (1.3 MB) and may be a contractor report.
   - F-15's final drilling report exists there only as a shortcut. A 5.3 MB `COMPLETION_REPORT_1.PDF` repeated in the folders of F-15 A, B and C may be that report; one copy is on the list.
   - F-15 D's `COMPLETION_REPORT_1.PDF` has the same size as F-15 C's workover report, so it may describe F-15 C.

Not proposed: the other wells and side-tracks, and 8 StressCheck and 3 WellCat files (licensed software). `CasingSeat`, `CasingWear`, `Compass` and `WellPlan` are empty.

## 5. What Milestone 2 can promise

- **Formation tops in the well panel:** done in this step.
- **Casing drawings for seven wells:** can start from the EDM; the daily reports confirm them. A depth without a second source is labelled so.
- **Completion drawings:** per well, only where a report is readable. F-12 is at risk.
- **More log tracks:** no new download proposed. The open question is still the depth reference of five wells.

**Privacy rule:** daily reports and the EDM can carry names of staff. No personal name, user ID or free-text comment goes into the website; only equipment, depths, dates and sources.

## 6. Decisions for the owner

| ID | Decision | Proposal |
|---|---|---|
| M2a-DL1 | Daily reports and well summaries: 1,002 files, 13.3 MB | Approve |
| M2a-DL2 | Well reports: 25 files, 409 MB | Approve |
| M2a-D1 | Where the raw files live | As in G4.5a: copied inside the owner's Databricks to a new volume `kerogenix_m2`, with SHA-256 hashes. Sessions read them there. Only small derived tables go into the repository |
| M2a-D2 | Order of work | Casing, then completions, then logs. Each step ends with a report and an independent review |

The full list is `inventory/download-list-proposed.csv` (1,027 files, 422 MB).

## 7. Independent review

A separate reviewer recomputed the first draft and rejected it: the draft said that the database could not tell which casing was run. The reviewer found the scenario link of section 3. We re-derived it with our own script and got the same depths. The reviewer also had 170 files of unrelated wells removed, and the folder `WellWellbore`, F-15 D's end-of-well report and the F-15 copies added or explained. The corrected text has not had a second review.
