# M2c report: completion drawings of the seven wells

**Status (2026-12-22):** approved by the owner on 22 Dec 2026.
**Scope:** third step of Milestone 2 (owner's order M2a-D2: casing, then completions, then logs).
**Data:** only files the owner approved on 22 Dec 2026 (M2a-DL1, M2a-DL2) and files already in the project. Nothing new was downloaded.

## 1. What was built

In the well panel ("The seven wells"), under the casing drawing, each well has a **completion drawing**:

- the whole well: tubing, safety valve, packers, gauge and other parts inside the casing, to scale in depth;
- closer up, the perforated part: every interval with the month it was shot, and the plugs and straddles set later. Hollow marks are intervals that were shut off;
- a table of the parts and a table of the intervals, each depth with the kind of record it comes from, and notes where records differ.

Widths and small parts are drawn far too large, and the caption says so.

- Data: `field-lab-source/data/completion.json`, written by `pipeline/build_completion.py`.
- Hand-read facts: `pipeline/completion_reports.json`. The script finds every daily entry again in its report file and stops if the words or depths are not there. The date shown is the day of the work, taken from that entry (the day before the date in the file name).
- Drawing: `src/app/completion.tsx`. Tests: `tests/completion.test.ts`.

## 2. How good the records are

| Kind of record | Wells | Meaning |
|---|---|---|
| Parts list of the finished well | F-14, F-4, F-5 | Each part with top and bottom. Best |
| Well drawing made after the tubing was in | F-11 B, F-1 C | One depth for each part |
| Planned drawing | F-15 D | Dated 29 Dec 2013; the tubing went in from 31 Dec 2013 to 3 Jan 2014. Round numbers. The lengths run into the hole agree to within about 15 m. Shown as "about", and the caption says "Planned depths", not "Measured" |
| Daily reports only | F-12 | There is no completion report in the files. The packer's depth is in no record: it lies between the sliding joint (2,972 m) and a test plug (about 3,014 m), and is drawn dashed. The place cleaned for it was 2,980 to 3,000 m. The chemical injection port was put together with the gauge, so it is drawn there |

## 3. Parts

Depths in metres along the well from the drill floor (54.9 m above sea level). Document codes: section 6.

| Well | Part | Depth | Kind of record | Source |
|---|---|---|---|---|
| F-12 | Safety valve | about 492 to 498 | daily report | `F_12_2009_03_16` |
| F-12 | Chemical injection | about 2929 | worked out | `F_12_2008_01_26` |
| F-12 | Gauge | about 2929 | daily report | `F_12_2009_03_16` |
| F-12 | Sliding joint | about 2972 | daily report | `F_12_2008_02_01` |
| F-12 | Packer | between 2972 to 3014 | worked out | `F_12_2008_01_25` |
| F-12 | Tubing, lower end | about 3030.6 | daily report | `F_12_2008_01_29` |
| F-14 | Safety valve | 489.98 to 492.21 | parts list | F14C, p. 57 |
| F-14 | Upper packer with valve | 509.16 to 516.48 | parts list | F14C, p. 57 |
| F-14 | Side pocket | 1364.79 to 1367.97 | parts list | F14C, p. 57 |
| F-14 | Chemical injection | 2533.75 to 2535.06 | parts list | F14C, p. 57 |
| F-14 | Gauge | 2541.12 to 2542.94 | parts list | F14C, p. 57 |
| F-14 | Sliding joint | 2583.58 to 2592.02 | parts list | F14C, p. 57 |
| F-14 | Packer | 2596.05 to 2597.59 | parts list | F14C, p. 57 |
| F-14 | Tubing, lower end | 2619.6 | parts list | F14C, p. 57 |
| F-11 B | Safety valve | about 503.27 | well drawing | F11, p. 163 |
| F-11 B | Gauge | 3033.2 | well drawing | F11, p. 163 |
| F-11 B | Packer | 3064.39 | well drawing | F11, p. 163 |
| F-11 B | Tubing, lower end | 3098.2 | daily report | `F_11_B_2013_07_06` |
| F-15 D | Safety valve | about 500 | planned drawing | F15D, p. 46 |
| F-15 D | Gauge | about 2940 | planned drawing | F15D, p. 46 |
| F-15 D | Packer | about 3140 | planned drawing | F15D, p. 46 |
| F-15 D | Tubing, lower end | about 3175 | daily report | `F_15_D_2014_01_04` |
| F-1 C | Safety valve | about 483 to 490 | daily report | `F_1_C_2016_06_19` |
| F-1 C | Gauge | 2684 | well drawing | F1C, p. 80 |
| F-1 C | Packer | 2894 | well drawing | F1C, p. 80 |
| F-1 C | Tubing, lower end | 2930.9 | daily report | `F_1_C_2014_04_06` |
| F-4 | Safety valve | 495.93 to 498.45 | parts list | F4C, p. 49 |
| F-4 | Packer | 2630 to 2631.48 | parts list | F4C, p. 49 |
| F-4 | Tubing, lower end | 2665.23 | parts list | F4C, p. 49 |
| F-5 | Safety valve | 508.47 to 511 | parts list | F5C, section 8.10 |
| F-5 | Packer | 2782.23 to 2783.77 | parts list | F5C, section 8.10 |
| F-5 | Tubing, lower end | 2815.98 | parts list | F5C, section 8.10 |

F-1 C's valve: the drawing says 500 m, a round number. Cable tools met it at 483 m in 2014 and 2016, and the length of tubing run agrees with that, so 483 to 490 m is used.

Check: in every well the tubing ends 2 to 8 m inside the top of the 7 inch liner of the casing step, which was read from other records.

## 4. Perforations

59 intervals. In the daily reports, 54 are found one by one, and the five F-12 intervals of 2008 only as one span; 25 are also in Equinor's perforation file, `Well_perforations_Volve.dat`. The file has nothing for F-15 D and F-1 C, and nothing shot after 2013.

| Well | Top | Base | Shot on | Daily report | Also in | Shut off later |
|---|---|---|---|---|---|---|
| F-12 | 3126.2 | 3130.7 | 2014-11-26 | `F_12_2014_11_27` | – | no |
| F-12 | 3130.68 | 3147.08 | 2008-02-11 | `F_12_2008_02_12` (one span) | perforation file | no |
| F-12 | 3160.48 | 3180.48 | 2008-02-11 | `F_12_2008_02_12` (one span) | perforation file | plug at 3150, 2014-11-26 |
| F-12 | 3219.48 | 3230.68 | 2008-02-11 | `F_12_2008_02_12` (one span) | perforation file | plug at 3210, 2010-09-23 |
| F-12 | 3235.68 | 3242.68 | 2008-02-11 | `F_12_2008_02_12` (one span) | perforation file | plug at 3210, 2010-09-23 |
| F-12 | 3247.68 | 3280.68 | 2008-02-11 | `F_12_2008_02_12` (one span) | perforation file | plug at 3210, 2010-09-23 |
| F-14 | 3005 | 3020.2 | 2008-07-09 | `F_14_2008_07_10` | perforation file, final well report | no |
| F-14 | 3021 | 3036.2 | 2008-07-09 | `F_14_2008_07_10` | perforation file, final well report | no |
| F-14 | 3044 | 3059.2 | 2008-07-08 | `F_14_2008_07_09` | perforation file, final well report | plug at 3040, 2012-01-30 |
| F-14 | 3287 | 3296.2 | 2008-07-07 | `F_14_2008_07_08` | perforation file, final well report | plug at 3274.8, 2010-09-19 |
| F-14 | 3312 | 3321.2 | 2008-07-06 | `F_14_2008_07_07` | perforation file, final well report | plug at 3274.8, 2010-09-19 |
| F-14 | 3345 | 3354.2 | 2008-07-05 | `F_14_2008_07_06` | perforation file, final well report | plug at 3274.8, 2010-09-19 |
| F-11 B | 3475 | 3481 | 2016-04-17 | `F_11_B_2016_04_18` | – | straddle at 3473, 2016-04-23 |
| F-11 B | 3675 | 3684 | 2016-04-17 | `F_11_B_2016_04_18` | – | straddle at 3674.4, 2016-04-22 |
| F-11 B | 3910 | 3919 | 2015-11-02 | `F_11_B_2015_11_03` | – | no |
| F-11 B | 3960 | 3969 | 2015-11-01 | `F_11_B_2015_11_02` | – | no |
| F-11 B | 4031 | 4043 | 2013-07-20 | `F_11_B_2013_07_21` | perforation file, final well report | no |
| F-11 B | 4063 | 4075 | 2013-07-20 | `F_11_B_2013_07_21` | perforation file, final well report | no |
| F-11 B | 4268 | 4280 | 2013-07-19 | `F_11_B_2013_07_20` | perforation file, final well report | no |
| F-11 B | 4286 | 4295 | 2013-07-18 | `F_11_B_2013_07_19` | perforation file, final well report | no |
| F-11 B | 4304 | 4316 | 2013-07-17 | `F_11_B_2013_07_18` | perforation file, final well report | no |
| F-11 B | 4355 | 4367 | 2013-07-14 | `F_11_B_2013_07_15` | perforation file, final well report | no |
| F-11 B | 4488 | 4500 | 2013-07-12 | `F_11_B_2013_07_13` | perforation file, final well report | no |
| F-11 B | 4527 | 4539 | 2013-07-11 | `F_11_B_2013_07_12` | perforation file, final well report | no |
| F-15 D | 3483 | 3491 | 2015-08-14 | `F_15_D_2015_08_15` | – | no |
| F-15 D | 3508 | 3517 | 2015-08-14 | `F_15_D_2015_08_15` | – | no |
| F-15 D | 3540 | 3552 | 2015-08-13 | `F_15_D_2015_08_14` | – | no |
| F-15 D | 3748 | 3766 | 2015-08-12 | `F_15_D_2015_08_13` | – | no |
| F-15 D | 3825 | 3831 | 2014-01-14 | `F_15_D_2014_01_15` | final well report | no |
| F-15 D | 3853 | 3859 | 2014-01-13 | `F_15_D_2014_01_14` | final well report | no |
| F-15 D | 3890 | 3902 | 2014-01-12 | `F_15_D_2014_01_13` | final well report | no |
| F-15 D | 4022 | 4034 | 2014-01-12 | `F_15_D_2014_01_13` | final well report | no |
| F-15 D | 4110 | 4122 | 2014-01-11 | `F_15_D_2014_01_12` | final well report | no |
| F-15 D | 4524 | 4536 | 2014-01-10 | `F_15_D_2014_01_11` | final well report | no |
| F-15 D | 4582 | 4594 | 2014-01-09 | `F_15_D_2014_01_10` | final well report | no |
| F-1 C | 3545 | 3554 | 2014-04-19 | `F_1_C_2014_04_20` | final well report | no |
| F-1 C | 3579 | 3588 | 2014-04-19 | `F_1_C_2014_04_20` | final well report | no |
| F-1 C | 3600 | 3609 | 2014-04-18 | `F_1_C_2014_04_19` | final well report | no |
| F-1 C | 3640 | 3658 | 2014-04-17 | `F_1_C_2014_04_18` | final well report | no |
| F-1 C | 3715 | 3724.6 | 2014-12-04 | `F_1_C_2014_12_05` | – | no |
| F-1 C | 3733 | 3742.6 | 2014-12-03 | `F_1_C_2014_12_04` | – | no |
| F-1 C | 3768 | 3786 | 2014-04-16 | `F_1_C_2014_04_17` | final well report | no |
| F-1 C | 3786 | 3804 | 2014-04-16 | `F_1_C_2014_04_17` | final well report | no |
| F-1 C | 3817 | 3835 | 2014-04-15 | `F_1_C_2014_04_16` | final well report | no |
| F-1 C | 3852 | 3870 | 2014-04-13 | `F_1_C_2014_04_14` | final well report | no |
| F-1 C | 3870 | 3888 | 2014-04-12 | `F_1_C_2014_04_13` | final well report | no |
| F-1 C | 3888 | 3906 | 2014-04-11 | `F_1_C_2014_04_12` | final well report | no |
| F-1 C | 3918 | 3936 | 2014-04-11 | `F_1_C_2014_04_12` | final well report | no |
| F-1 C | 3936 | 3954 | 2014-04-10 | `F_1_C_2014_04_11` | final well report | no |
| F-1 C | 3973 | 3991 | 2014-04-10 | `F_1_C_2014_04_11` | final well report | no |
| F-4 | 3395 | 3408.5 | 2008-04-21 | `F_4_2008_04_22` | perforation file, final well report | no |
| F-4 | 3408.5 | 3422 | 2008-04-20 | `F_4_2008_04_21` | final well report | no |
| F-5 | 3474 | 3492 | 2016-04-19 | `F_5_2016_04_20` | – | no |
| F-5 | 3501 | 3510 | 2016-04-19 | `F_5_2016_04_20` | – | no |
| F-5 | 3605 | 3608 | 2008-10-17 | `F_5_2008_10_18` | perforation file | plug at 3592, 2016-04-18 |
| F-5 | 3619 | 3622 | 2008-10-16 | `F_5_2008_10_17` | perforation file | plug at 3592, 2016-04-18 |
| F-5 | 3651.5 | 3670 | 2008-08-25 | `F_5_2008_08_26` | perforation file, final well report | plug at 3592, 2016-04-18 |
| F-5 | 3682 | 3700.5 | 2008-08-25 | `F_5_2008_08_26` | perforation file, final well report | plug at 3592, 2016-04-18 |
| F-5 | 3704 | 3712 | 2008-08-24 | `F_5_2008_08_25` | perforation file, final well report | plug at 3592, 2016-04-18 |

Where records differ:

- **Dates.** The final well reports sometimes give a day more or less than the daily reports (F-14, F-4, F-1 C, F-15 D). F-14's gives one day, 9 July 2008, for all six. The day of the daily report is used.
- **F-4, second interval.** The file gives 3,422 m as a top, without a base. The final well report and the daily report show that it is the base of 3,408.5 to 3,422 m.
- **F-1 C, run 5.** The daily report repeats run 4 (3,888 to 3,906 m). The final well report says 3,870 to 3,888 m; used.
- **F-11 B, run 7.** The daily report says 4,065 m; the file and the final well report say 4,063 m; used.
- **F-11 B, run 4.** The file says 19 July 2013, the daily report 17 July; the daily report is used.
- **F-15 D, 3,508 m.** Base 3,517 m in the entry on placing the gun, 3,518 m in the next entry; the first is used.
- **F-12, 2014.** Base 3,139.7 m in the day's summary, 3,130.7 m in the entry on placing the gun; the entry is used.
- **F-12, 2008.** One long set of guns was fired. The daily report gives only 3,130 to 3,281 m; the five intervals are those of the file.

## 5. What is not shown, and limits

- "Shut off" means that a plug or straddle was reported as set above or across the interval. How well it sealed is not checked. "No" means only that the daily reports mention no plug or straddle.
- F-12: the guns fired in 2008 stayed in the well; in 2009 their top was met at 3,260.5 m, inside the lowest interval. F-1 C: in November 2014 tools stopped at 3,931 m, so the lowest interval, and the end of the next one, may have been covered. Both are noted on the page.
- F-5: water was pumped in at high pressure on 10 and 11 October 2008 to crack the rock. After the second try the daily report says it did not crack. Noted on the page.
- The 2016 plugging is not drawn. The tubing was then pulled, in whole (F-12) or in part after a cut (the other six). The page says so.
- **The 3D view still uses the perforation file only.** It shows fewer intervals than the drawings, and none for F-15 D and F-1 C. The row in the well table now says so. Bringing the 3D view into line was left for later, and was done the same day (M2d, section 1).
- F-12: a place for a second packer was cleaned at 500 to 520 m in January 2008, but no report says that one was installed. None is drawn.
- The records are all the operator's own. That they agree shows careful copying, not separate measurements.
- No names of people and no comments from the reports are in the website's data.

## 6. Documents

- F4C: `Well_logs/14.DIV. REPORTS/15_9-F-4/FWR_completion.pdf`
- F14C: `Well_logs/14.DIV. REPORTS/15_9-F-14/FWR_Completion_F14.pdf`
- F5C: `Well_logs/14.DIV. REPORTS/15_9-F-5/15_9_F_5_FWR_Completion.doc`
- F11: `Well_logs/14.DIV. REPORTS/15_9-F-11 B/COMPLETION_REPORT_2.PDF`
- F11P: `Well_logs/14.DIV. REPORTS/15_9-F-11 B/COMPLETION_REPORT_3.PDF`
- F15D: `Well_logs/14.DIV. REPORTS/15_9-F-15 D/FWR_Completion_NO 15-9-F-15 D.pdf`
- F15P: `Well_logs/14.DIV. REPORTS/15_9-F-15 D/COMPLETION_REPORT_2.PDF`
- F1C: `Well_logs/14.DIV. REPORTS/15_9-F-1 C/COMPLETION_REPORT_1.PDF`
- F1CP: `Well_logs/14.DIV. REPORTS/15_9-F-1 C/COMPLETION_REPORT_2.PDF`

## 7. Checks

- Tests: 244 of 244 pass. Type check clean.
- All seven wells looked at on screen (light and dark), and one at phone width; no sideways scroll of the page.
- Accessibility check (axe and keyboard, 44 states): 0 problems found.
- Independent review: done by a separate reviewer against the source files on 22 Dec 2026. No wrong depth and no missing run was found. It found five important points, all corrected:
  1. F-15 D's seven intervals of January 2014 are also in its final well report; the table said they were not.
  2. The page said that F-12's tubing was cut in 2016; it was pulled whole.
  3. F-12's chemical injection port was missing.
  4. "All 59 in the daily reports" was too strong for F-12's five intervals of 2008.
  5. F-15 D's planned depths carried the label "Measured".

  Of the smaller points, steel grades, notes, dates and ranges were corrected as well.
