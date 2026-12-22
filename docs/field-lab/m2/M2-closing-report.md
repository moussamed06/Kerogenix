# Milestone 2 closing report: wells in depth

**Date:** 22 December 2026. **Asked by the owner:** "finish milestone 2".

## 1. The plan against what was built

The Phase 0 report planned four things for Milestone 2 (`../phase0-report.md`, section "Milestones"). All four are built.

| Planned | Built | Report | Approved |
|---|---|---|---|
| Well schematics (completion strings) | Casing drawings and completion drawings for all seven wells, with the date of every perforation job and later plug | [M2b](M2b-casing-report.md), [M2c](M2c-completion-report.md) | 22 Dec |
| Log tracks | Tracks for all seven wells, with a reading line, a close-up and the holes that were shot | [M2d](M2d-log-tracks-report.md) | 22 Dec |
| Formation tops per well | In the well panel, for all seven wells | [M2a](M2a-inventory-report.md) | Merged 22 Dec |
| More tours | "How a well is built (F-14)" and "Reading the logs (F-12)" | [M2e](M2e-guided-tours-report.md) | Merged 22 Dec |

Three ideas chosen by the owner were added:

| Added | Report | State |
|---|---|---|
| Exercise "You make the call" (F-12) | [M2f](M2f-you-make-the-call-report.md) | Merged 22 Dec |
| Four lesson sheets with answer keys | [M2g](M2g-lesson-sheets-report.md) | Merged 22 Dec |
| PetroBowl for two teams on one screen (site, not Field Lab) | [`petrobowl-questions.md`](../../petrobowl-questions.md) | Merged 22 Dec |

New Volve files copied for Milestone 2: the 1,027 of the approved list and the six DLIS files of decision M2d-D1, no others. Files approved earlier (at G1 and G4.5) were used as well.

## 2. Closed with this report

- **The logs tour gave away the exercise.** The column "Holes shot" stood beside the logs in all seven steps, and the 3D view drew the holes too, although "You make the call" and lesson sheet 4 ask the visitor to guess exactly that. The first six steps now leave both out and say so. Step 6 offers the exercise first, and closing it returns to the tour. The last step shows the holes, as before.
- **PetroBowl had 16 toss-ups,** too few for a match of 20. It now has 56, seven in each of eight categories, each with a source, in five languages.
- **The 3D perforations** were listed as a later step in M2c. They were done in M2d; the M2c report now says so.
- **The roadmap** had several lines from before the merges. They are corrected.

## 3. Checks on 22 December, after these changes

| Check | Result |
|---|---|
| Type check and build of the Field Lab | pass |
| Page tests | 280 of 280 |
| Data pipeline tests | 95 pass, 19 skipped (they need the raw Volve files, which are not in the repository) |
| Lesson pages against the data | 9 of 9 |
| Accessibility run, 56 page states, with one new state for step 6 | no violations in the Field Lab. axe could not decide the contrast of some text over drawings, as before |
| Both well tours by keyboard; the holes stay hidden until the last step; the exercise opens and returns | pass |
| PetroBowl: 70 questions, complete in five languages; scoring tests | pass; 4 of 4 |
| PetroBowl in a browser at 360 px, five languages: solo, extra and two-team games | no page errors, nothing wider than the screen |
| Site search data and sitemap | 214 pages, none out of date |

**Independent review of the 40 questions.** A separate reviewer checked facts, sources and translations. It found one question built on a false statement (that WTI is never delivered in Texas), several accepted answers that were wrong or missing, translations that gave their own answer away, and claims that the cited page did not support. All of its 31 points were dealt with, in its wording or ours.

GitHub's own checks have not run on this work. GitHub says that a payment failed or the spending limit was reached. Only the owner can solve that.

## 4. What the data cannot tell

These limits stay on the pages where they apply.

- The records are the operator's own. That they agree shows careful copying, not separate measurements.
- F-15 D's completion depths are planned depths. F-12's packer depth is in no record and is drawn dashed.
- Porosity, water saturation, shale content and permeability are interpretation, not measurement. F-14 has no porosity and no water saturation.
- The files do not say why the good sand near 3,190 m in F-12 was left closed.
- For F-14, F-4 and F-5 the depth reference of the logs is inferred and checked, not stated in the files.
- The two versions of Equinor's permeability (KLOGH and KLOGH_NEW) often differ by ten times or more. The files do not say which one Equinor preferred.
- Four well reports used for the casing are scans, read only at the cited pages. A cement top could be missing.
- The plugging of the wells in 2016 is not drawn.

## 5. Left for people

| What | Who |
|---|---|
| Pay or raise the limit for GitHub's checks (Settings, "Billing & plans") | the owner |
| Read the tours, cards, exercise, lesson sheets and PetroBowl questions as an expert | a petroleum engineer |
| Listen to the pages with VoiceOver and NVDA | someone who uses a screen reader |
| Frame rate, and a two-team match, on real phones | anyone with a phone |
| Read the French, German, Spanish and Arabic questions | native speakers |
| Try a lesson sheet with a class | a teacher |

| Print a lesson sheet from Safari and Firefox (tried only in Chromium) | anyone |
| Decide on an updated university PDF: it still says that the Field Lab and the journey are not public and that the PetroBowl questions are placeholders | the owner |

None of these stops the pages from working. They are the checks that a program cannot do.

## 6. Next

Milestone 3 is the engineering sandbox: material balance, inflow and nodal analysis, and waterflood what-ifs, all marked as synthetic. It does not start until the owner says so.
