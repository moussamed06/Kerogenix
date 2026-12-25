# Kerogenix: whole-project roadmap

**Updated:** 22 Dec 2026. **Owner:** Moussa. **Builder:** Claude (director's role, under the owner's delegation of 5 Dec 2026).
**Latest closed milestone:** [`field-lab/m2/M2-closing-report.md`](field-lab/m2/M2-closing-report.md).

## 1. What Kerogenix is

A free website for every petroleum engineering student. It has two parts:
1. **The site:** the landing page (scroll down a real well), the chapters, the study tools and the book. It is static HTML, in 5 languages.
2. **The Digital Field Lab:** a 3D, data-true model of the Volve field (Equinor open data) at `/field-lab/`, built from `field-lab-source/`.

## 2. The site: done and open

**Done (on `main`):**
- **Landing page** `index.html`: the well-descent journey with a depth counter, casing shoes as chapters and the log track drawing itself (brief: `docs/brief/BRIEF.md`).
- **Chapters:**
  - what-is;
  - specialties: 7 pages, plus an index;
  - opportunities, tools, leaders, countries, influence;
  - future, sustainability, ai.
- **Study tools:** glossary, flashcards, quiz, calculators (sliders and a graph on each; `tools/test-calculators.js`), PetroBowl (alone or two teams on one screen), mock exam (definitions, short answers, calculations; `docs/exam-mode.md`), roadmap page, sources. On phones the long lists of the roadmap and tools pages are folded (`assets/js/folds.js`, `tools/test-folds.js`).
- **Book:** *Petroleum Geology, Mineralogy, Petrography*, in HTML chapters and a PDF; French and Arabic editions merged.
- **Languages:** English, French, Arabic, German and Spanish page sets (`fr/`, `ar/`, `de/`, `es/`).
- **Fact corrections against primary sources**, merged (PR 39).
- **Marketing kit** (`marketing/`): posters, video, captions.

**Open site items:**

| Item | State | When |
|---|---|---|
| PetroBowl questions | Solved 22 Dec: 70 real questions with sources (56 toss-ups, 14 bonus), in five languages. The format is in `docs/petrobowl-questions.md` | a petroleum engineer and native speakers still have to check them |
| Sidebar tile contrast (site-wide) | Solved 22 Dec: the tiles are darker, at least 4.9:1 | done |
| `sources.html` entries for the Field Lab | Live in five languages since 22 Dec | done |
| Merge the Field Lab branch into `main` | Merged 22 Dec: G5 and the journey, then Milestone 2: up to the log tracks (PR 56), the tours (PR 57), the F-12 exercise (PR 59), the lesson sheets (PR 61), the two-team PetroBowl match (PR 62) | 40 more PetroBowl questions and the closing report follow in the next pull request |
| Dependabot on the Field Lab lockfile | Running: update pull requests are open | once GitHub's checks run again (owner: billing) |
| Field Lab link in the site navigation, five languages | Live on 131 pages since 22 Dec | translations need a native check |

## 3. The Field Lab: milestones

The Phase 0 report (`field-lab/phase0-report.md`, section "Milestones") set six milestones; the sixth, the Field Lab in French, Arabic, German and Spanish, is not scheduled yet. G4.5 has since pulled some Milestone 2 and 4 work forward. This is the current plan.

### Milestone 1: Volve in 3D, data-true (done: merged and live, 22 Dec 2026)

| Gate | What | State |
|---|---|---|
| G1 | Data acquisition: 36 files, 132 MB, checksums, reconciled with the regulator | Approved 16 Dec |
| G2 | Petroleum and coordinate checks (CRS, datums, wellheads, trajectories, faults ADR-001) | Approved 16 Dec |
| G3 | Visual prototype | Approved 16 Dec |
| G4 | Performance, accessibility, security | Approved 18 Dec, conditions G4-C1 to C7 |
| G4.5-0 | Foundations: data classes, safe loading, CI hardening, 3×3 bench | Approved 18 Dec |
| G4.5a | Inventory of Eclipse and log folders; 74 files copied and hashed inside Databricks | Approved 18 Dec |
| **G4.5b** | Reservoir thickness (Top and Base Hugin, negatives shown), fault traces, formation ages, burial history at F-12 and F-4 (scenario, minimum burial), regional source rock, plate position. Maturity and migration were left out: no primary source | **Approved** 18 Dec |
| G4.5c | Well logs: log tracks and one curve along the well in 3D (pulled forward from M2). Datum gate first | Approved 19 Dec (D1–D6) |
| G4.5d | Simulation: Equinor's model results beside the measurements; whole model, 3 properties, 29 dates | Built; approved in advance 21 Dec |
| G4.5e | Location map inset, without Google tiles | Built; approved in advance 21 Dec |
| **G5** | **Integration**: seven wells and their history, 10-step tour, cards, questions, Sources, plan sheet, site link ([report](field-lab/g5/G5-gate-report.md)) | Built and reviewed; approved in advance 21 Dec. Left for people: VoiceOver and NVDA, real phones, petroleum engineer's check |

**Milestone 1 ended** on 22 Dec 2026, when the lab was merged and went live.

### Journey: "From the drill to the car" (requested 21 Dec 2026)

An interactive 3D journey for first-year students: one parcel of oil, nine stops, from the reservoir to a car engine. The owner's brief is in [`journey-brief.md`](journey-brief.md). **All three stages are built** (`journey-source/`; reviews: [stops 1 to 3](journey-stage2-review.md), [stops 4 to 9](journey-stage3-review.md)): nine stops in detail, the X-ray view, and shapes prepared in the background so that nothing stutters. Open: the owner's look, timing on real devices, and a check by a petroleum engineer. The brief's own order: a grey blockout of the whole route, shown to the owner; stops 1 to 3 finished, shown to the owner; then the rest. Every figure needs a source or stays out.

**Gas and water routes** (requested 22 Dec 2026): at the separator the reader can follow the gas through treatment, compression, pipeline and city gate to a kitchen flame (eight stops), or the water through cleaning to an injection well (three stops). Built and reviewed ([review](journey-gas-review.md)); live since 22 Dec 2026. The story now slows down where a caption needs more time to be read. Open: a petroleum engineer's check.

The website page is **live** since 22 Dec 2026: `journey/` (3D journey, the nine stops in words, equipment notes, sources), with a menu entry and a sources link in five languages. Since the eight additions below it is in five languages.

**Eight additions** (requested 23 Dec 2026, "do every one of those ideas from 1 to 8"): the kick, where the reader is the driller; a ride inside the pipes; one barrel and its products, with two new routes, jet fuel to an aircraft and diesel to a ship; pressure and temperature under the story; teacher mode with a question at every stop, and a printable sheet with its key; sound, off until it is turned on; French, German, Spanish and Arabic; and the emissions at every stop. Built and reviewed ([review](journey-eight-ideas-review.md)). Open: a petroleum engineer's check, a native speaker's check of the technical words in four languages, the sound by ear, and real phones.

### University PDF (requested 21 Dec 2026)

A technical, high-end document for engineers and professors: what Kerogenix has built and where it is heading. **Built on 22 Dec 2026**, 25 pages: [`portfolio/kerogenix-portfolio.pdf`](portfolio/kerogenix-portfolio.pdf), printed from `docs/portfolio/build.py` and `make.mjs`. It covers the guide, the study tools, the textbook, the Field Lab and the nine stops of the journey. Two independent reviews found errors in the drafts; all were corrected. Brief: [`portfolio-pdf-brief.md`](portfolio-pdf-brief.md).

### Milestone 2: wells in depth (done: built and closed, 22 Dec 2026)

Closing report: [`field-lab/m2/M2-closing-report.md`](field-lab/m2/M2-closing-report.md).

First step: the inventory, [`field-lab/m2/M2a-inventory-report.md`](field-lab/m2/M2a-inventory-report.md). The owner approved its list on 22 Dec; all 1,027 files are copied and hash-checked.

- **Casing drawings:** built, 22 Dec, for all seven wells: [`field-lab/m2/M2b-casing-report.md`](field-lab/m2/M2b-casing-report.md). Approved 22 Dec.
- **Completion drawings:** built, 22 Dec, for all seven wells: tubing, valves, packers, gauges, perforations with dates, later plugs: [`field-lab/m2/M2c-completion-report.md`](field-lab/m2/M2c-completion-report.md). Approved 22 Dec.
- **Log tracks:** built, 22 Dec, for all seven wells, with the 3D perforations brought into line: [`field-lab/m2/M2d-log-tracks-report.md`](field-lab/m2/M2d-log-tracks-report.md). Approved 22 Dec, with six more files (DLIS) that give F-14, F-4 and F-5 full tracks too: built the same day.
- **Formation tops per well** in the well panel: built, 22 Dec.
- **Guided tours:** two more built, 22 Dec, "How a well is built (F-14)" and "Reading the logs (F-12)": [`field-lab/m2/M2e-guided-tours-report.md`](field-lab/m2/M2e-guided-tours-report.md). With them everything planned for Milestone 2 is built.
- **Exercise "You make the call"** (an idea chosen by the owner after the plan): built, 22 Dec. The visitor chooses where to perforate F-12 from its real logs, then sees what Equinor did and what the well produced: [`field-lab/m2/M2f-you-make-the-call-report.md`](field-lab/m2/M2f-you-make-the-call-report.md).
- **Lesson sheets for teachers** (also chosen by the owner): built, 22 Dec. Four printable sheets with answer keys in `lessons/`, written from the data by `field-lab-source/scripts/lessons.py`: [`field-lab/m2/M2g-lesson-sheets-report.md`](field-lab/m2/M2g-lesson-sheets-report.md).
- **Depends on:** the M1 data pipeline and the G4.5c datum gate.

### Milestone 3: engineering sandbox (next; starts when the owner says so)

- Material balance with PVT, IPR and nodal analysis, waterflood what-ifs.
- All of these are **synthetic** and clearly marked; they run in Web Workers if needed.
- Rapier physics may be used here, per ADR-002 and the approved physics architecture. Any scenario ships with its CI validation (closed-form checks, invariants, golden hash).
- **Depends on:** the M1 simulation layer (G4.5d).
- **Built, 23 December 2026, as the engineering workspace** in `engineering/` (source in `engineering-source/`), on the branch `claude/eager-babbage-b288gm`: data, rock, flow and decision pages on one shared core. It covers the material balance, PVT, inflow and tubing, and waterflood items above, without Rapier. The owner decided on 23 December 2026: a menu link, all five languages, and a check by a petroleum engineer ([`engineering/engineer-check.md`](engineering/engineer-check.md)) before it is published. It was live for a short time that day (pull request 74) and was then kept offline (pull request 75). It was published on 25 December 2026 (pull request 86). The engineer's check is still open, and a notice on Flow and Decide says so. See [`engineering/closing-report.md`](engineering/closing-report.md) and [`engineering/usage.md`](engineering/usage.md).

### Milestone 4: advanced visualisation and accounts

What I will do in M4:
1. **Property volumes and slices** from the Eclipse grid (porosity, permeability, saturation over time). These come in a separate VTK.js view (BSD-3), next to the main scene. They build on G4.5d's pilot and conversion.
2. **Seismic slices.** Volve seismic is multi-terabyte (ST10010 alone is a 2.8 TB zip). It needs:
   - its own inventory and licence gate;
   - a small, decimated cube or a few inlines and crosslines prepared inside Databricks;
   - an owner decision on the compute cost.

   Raw seismic never enters the repository.
3. **WebGPU renderer path**, with the current WebGL2 path kept as the fallback, and the 3×3 CI bench extended to both.
4. **Accounts and progress (optional, owner decision):**
   - Fastify, zod validation and rate limiting, with managed authentication;
   - PostgreSQL with least-privilege roles and secrets in Vercel environment variables.

   This would be the first backend in the project, so it needs a security review and a privacy page before launch.
5. **Gates:** like M1, each part has a gate report, an independent review and owner approval. Budgets are re-measured, because volumes are the heaviest data so far.

**Depends on:** M2, and the owner's decisions on accounts and seismic compute.

### Milestone 5: second field

- **Huldra**, as a gas-depletion comparison to Volve, built from regulator data. Its geology is clearly declared illustrative, because no open subsurface dataset like Volve's exists for it.

## 4. Rules that apply to every milestone

- **Approvals:** every gate has a report, an independent subagent review of that report, and explicit owner approval before the next starts.
- **Downloads:** no data download before an inventory and licence check.
- **Raw data:** raw Volve files stay in the owner's Databricks volume. Only small derived exports are committed, with provenance and checksums.
- **Labels:** every value on screen carries its class (measured, interpreted, reconstructed, computed, illustrative) and its source. Scenarios are labelled as scenarios. Nothing is shown as a Volve measurement without a source.
- **Credit:** Equinor and the former Volve licence partners are credited, and the terms are linked, everywhere Volve data is shown.
- **Models:** Opus for data, decisions and reviews; Haiku or Sonnet helpers for routine work.
- **Benchmark baseline:** `main` has no branch protection (the owner's choice). Each session checks the history of the benchmark baseline files before it trusts a benchmark result.

## 5. Open owner decisions

| Decision | Milestone |
|---|---|
| Colour of negative thickness; tolerance VB-7 | Decided 18 Dec (G4.5b: pink #ff2d8a; ±7.5 m) |
| Log thresholds VC-2 and VC-8 | Decided 19 Dec (G45c-D1 and D2) |
| Simulation budgets after the pilot | Decided 21 Dec (G45d-D3) |
| Location map (D-M1) | Default only, approved in advance 21 Dec |
| G5 scope amendment (D-G5) | Approved in advance 21 Dec |
| DLIS reader | Decided 22 Dec (M2d-D1): own reader, no LGPL code |
| Accounts and backend; seismic compute cost | M4 |
