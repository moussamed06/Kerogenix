# Kerogenix Digital Field Lab: revised Phase 1 execution plan

Revision of the Phase 0 report, dated 16 December 2026. Planning only: no project files were changed, nothing was installed, and no worktrees or agents were started.

This plan **keeps the Phase 0 architecture and decisions**:
- Volve as the primary field;
- three.js, React Three Fiber, TypeScript and Vite;
- `field-lab-source/` building into a committed `field-lab/`;
- Node.js as build tooling only, with no backend in Milestone 1;
- Kerogenix's existing site and drawing-sheet identity left untouched.

What changes is how Phase 1 is sequenced, verified and approved. Scope is not expanded.

---

## 0. What was re-verified for this revision

Sources were read on 16 Dec 2026. Nothing was downloaded from the dataset.

| Topic | Verified finding | Source |
|---|---|---|
| Access route | Volve is now distributed through a **Databricks Marketplace listing** ("Free", "Instantly available"). It requires a Databricks login: a free edition, a university or a company account. It offers two modes: on Databricks, or "on external platforms" via the **Delta Sharing open protocol**, which allows file-by-file retrieval instead of a 5 TB bulk download | Equinor "How to access" user guide (PDF); equinor.com/energy/volve-data-sharing |
| Size and structure | **11 folders, 5 TB, nearly 40,000 files**: (1) Geophysical interpretations, (2) GeoScience OpenWorks archive, (3) Production data (daily and monthly per well), (4) Reports (Discovery Report and the PDO, in Norwegian), (5) Eclipse model, (6) RMS models (PDO 2005, Full Field 2014), (7) Seismic (ST0202, ST10010, 4D), (8) Well logs by data type, (9) Well logs by well, (10) Well technical data (Landmark EDM export including Compass surveys, Wellplan, casing seats; daily drilling reports), (11) WITSML real-time drilling data | Volve licence, Exhibit 1 |
| Coordinate system | Exhibit 1 states "projected CRS type: UTM, **zone: UTM Zone 31N**". **The datum is not stated.** The regulator publishes in ED50 UTM 32 and WGS84 | Exhibit 1; factpages.sodir.no field page (`bboxSR=23032`) |
| Geometry domains | Fault polygons for Top Hugin (78 polygons) and Base Hugin (71) are in **two-way time (TWT, ms)**, as are the fault sticks. Horizons exist in both time and **depth** (`Horizons_DEPTH/Official_Horizons`). Files carry IL, XL, UTMX, UTMY and TWT or Z | Exhibit 1 |
| Well picks and perforations | `Well_picks_Volve_v1.dat` (picks may repeat per well, marked `Obs#`) and `Well_perforations_Volve.dat` | Exhibit 1 |
| Wells with logs | 3 exploration wells and 21 production/injection wells | Exhibit 1 |
| Production file columns | `DATEPRD`, `WELL_BORE_CODE`, `NPD_WELL_BORE_CODE`, `NPD_WELL_BORE_NAME`, `NPD_FIELD_CODE/NAME`, `NPD_FACILITY_CODE/NAME` (example value "MÆRSK INSPIRER"), `ON_STREAM_HRS`, `AVG_DOWNHOLE_PRESSURE`, `AVG_CHOKE_UOM` ("%"), `AVG_WHP_P`, `AVG_WHT_P`, `DP_CHOKE_SIZE`, `BORE_OIL_VOL`, `BORE_GAS_VOL`, `BORE_WAT_VOL`, `BORE_WI_VOL`, `FLOW_KIND`, `WELL_TYPE` | Third-party notebooks that reproduce the file (Kaggle, GitHub). **Not yet confirmed against the official copy** |
| Producing period | Approved for production 22.04.2005; **producing 12.02.2008 – 21.09.2016**; shut down from 22.09.2016 | Regulator field fact page, activity status history |
| Development wellbores (regulator) | Production: F-1 C, F-7*, F-9*, F-9 A*, F-11 B, F-12, F-14, F-15 C, F-15 D. Injection: F-1 B, F-4, F-5. Observation: F-1, F-1 A, F-10, F-11, F-11 A, F-15, F-15 A, F-15 B. (*Purpose "production" but content "water": role unclear) | Regulator field fact page |
| Cross-check totals | Regulator "Production, sum wellbores" (gross) per year: oil 2008 1.765895 … 2016 0.313369 million Sm³; **total oil 10.069554 million Sm³; total gas 1.449491 billion Sm³** | Regulator field fact page |
| Licence (Volve) | CC BY 4.0-based. Use allowed for commercial and non-commercial purposes; adapted material allowed; **no selling; attribution to "Equinor and the former Volve license partners" with a link to the terms and a copyright notice if applicable; adapted material must not be shared under terms that block compliance; no misleading or distorted presentation; no use of their names or trademarks to endorse or market**. Equinor may change or stop distribution at any time (6.2); breach terminates the licence, curable within 30 days | Licence PDF, sections 3–6 |
| Licence (regulator data) | NLOD 2.0 §5. Default attribution: «Contains data under the Norwegian licence for Open Government data (NLOD) distributed by [licensor]». Link to the licence and the source; **clearly indicate changes made**. §6 forbids misleading presentation and endorsement use | data.norge.no/nlod/en/2.0 |
| Licence (EMODnet) | EMODnet products are owned by the EU and licensed **CC BY 4.0**, with a set acknowledgement statement for data products plus a layer or dataset identifier from the metadata | EMODnet terms of use |

**Discrepancies found that the plan must handle, not hide:**
1. **Wellbore names.** Third-party descriptions of the production file name "F-11", but the regulator lists the producer as "F-11 B" (F-11 is an observation wellbore). G1 resolves this from the official file.
2. **End of production.** The regulator says production ended 21 Sep 2016; Equinor's dataset text says it "ended in October 2016". Show both, with sources.
3. **Reservoir depth.** 2,700–3,100 m (regulator) versus 2,750–3,120 m TVDSS (Equinor listing). Show both, with sources.

---

## 1. Changes from Phase 0

| Area | Phase 0 | Revised |
|---|---|---|
| Sequencing | 16 tasks, critical path, parallel agents from task T5 | **Five approval gates (G1–G5)**. G1–G4 are serial and run by the lead only. Parallel agents only inside G5 |
| Data gate | One go/no-go task | G1 is a full gate with a **validated sample**, an inventory, checksums and reconciliation against the regulator |
| Data classes | historical / documented / reconstructed / synthetic / assumed | **measured (recorded) / interpreted / reconstructed / synthetic**, plus an "assumption" flag on parameters and a non-data label "**visual encoding**" (Section 4) |
| Flowlines | "Speed proportional to rate" | Same encoding, but **labelled "Visual representation: not a flow simulation"** in the legend and the inspector |
| Reduced motion | Triggered drawing mode | **Keeps the 3D scene** and disables non-essential motion. Drawing mode only for unsupported or failing graphics (Section 6) |
| Performance | Budgets stated | Budgets plus a **reproducible benchmark protocol**, named reference hardware, browsers and network profiles, **validated on the G3 prototype** |
| Security | `npm audit` as a warning | **Critical and high vulnerabilities block release** |
| Licensing | Attribution planned | Exact attribution texts drafted from the verified licences (Section 8) |

---

## 2. Historical reference period and timelines

**Reference period: 12 Feb 2008 → 21 Sep 2016** (the regulator's "Producing" status). All historical production views are bounded by it. Data outside it is either pre-production context (drilling) or post-production context (decommissioning) and is labelled as such.

The lab keeps **two separate timelines** that are never merged:

**A. Infrastructure timeline** (facility and well existence):

| Date | Event | Class | Source |
|---|---|---|---|
| 1993 | Discovery, wellbore 15/9-19 SR (17 Feb – 29 Apr 1993) | Recorded | Regulator |
| 1997–98 | Appraisal wellbores 15/9-19 A and B | Recorded | Regulator |
| 22 Apr 2005 | PDO approved | Recorded | Regulator |
| 14 Jun 2007 | First development wellbore entered (F-12); rig on location by then **(the rig arrival date is an inference: verify)** | Recorded / inferred | Regulator |
| 2007–2014 | Development wells, sidetracks and infill (e.g. F-15 C 2009, F-11 B 2013, F-15 D 2013, F-1 C 2014): each well exists from its **completion date** | Recorded | Regulator wellbore list |
| Oct 2016 | *Navion Saga* left the field | Recorded (operator text) | Equinor listing text |
| Dec 2016 | Permanent plugging of wells | Recorded (operator text) | Equinor listing text |
| Summer 2017 | Subsea equipment removal completed (**which equipment: unresolved**) | Recorded (operator text) | Equinor listing text |
| 2018 | Facility removed | Recorded | Regulator |
| 2021 → | The area was relicensed to new licensees and operators. **This is not Volve's producing history and is excluded from the lab** | — | Regulator ownership history |

**B. Production timeline:** daily and monthly volumes per wellbore from the production file, 2008–2016, with the regulator's yearly sums as the cross-check.

**Scene date rule.** The 3D scene shows the infrastructure **as of the time cursor's date**: a well appears from its completion date and disappears on P&A. The default date is a **single reference snapshot**, proposed as **30 Jun 2014**. By then F-1 C (completed March 2014), F-11 B and F-15 D exist, so all late-life producers are visible. G2 confirms or changes it. The title block always shows the scene date.

---

## 3. Phase 1 gates

Each gate ends with a short gate report (one Markdown file in `field-lab-source/docs/gates/`) and the owner's explicit approval. **No work on gate N+1 starts before gate N is approved.**

### G1: Data acquisition and validation

**Objective:** obtain only the files Milestone 1 needs from the official source, document them, and produce a small validated sample.

**Owner action required first:** create or choose a free Databricks account and accept the listing terms. This is a legal acceptance, so it is the owner's act, not Claude's. Then share access (Delta Sharing credential file or download) with the session.

**Download allow-list** (target total **under 300 MB**, hard cap 1 GB):
1. Folder 3: production data (expected a single Excel file of about 2.3 MB).
2. Folder 1: `Wells/Well_picks_Volve_v1.dat`, `Wells/Well_perforations_Volve.dat`, the fault sticks file, `Horizons_DEPTH/Official_Horizons` for Top Hugin and Base Hugin, and the related readme and format files.
3. Folder 10: deviation surveys (Compass/EDM) for the wellbores in the production file only.
4. Folder 4: PDO and Discovery Report, **only if** under 50 MB each (facility facts).
5. The readme files at every folder level we touch, plus the "Volve Inventory" listing files from folders 8 and 9 (text only).

**Never download:** seismic (7), OpenWorks archive (2), Eclipse (5) or RMS projects (6) beyond any small export already listed, logs (8, 9), or WITSML (11). *Update 2026-12-17: the owner lifted this rule for Eclipse (5) and logs (8, 9); see `g4.5/G4.5-plan.md`. The rest stands.*

**Tasks:**
1. List the share contents (listing only) and write `data-inventory.md`: path, size, SHA-256, retrieval date, licence.
2. Download the allow-list into `pipeline/raw/` (git-ignored). Snapshot the licence PDF alongside.
3. Production file profiling: sheets, columns, dtypes, units (from headers or readme), date range, wellbore names, null patterns, `FLOW_KIND`/`WELL_TYPE` values.
4. **Reconcile** the production file against the regulator. Sum `BORE_OIL_VOL` and `BORE_GAS_VOL` by year and compare with "Production, sum wellbores (gross)".
5. **Resolve wellbore identity.** Map every production-file wellbore to a regulator wellbore (name, NPDID) and its role (producer or injector), including the F-11 / F-11 B question.
6. Build a **validated sample** (committed, under 1 MB): monthly series for one producer and one injector (proposed F-12 and F-4), well picks and perforations for those wells, the survey for the producer, and a cropped, decimated Top Hugin depth surface (no more than 20k points). Each file carries a provenance envelope and a sidecar validation report.
7. Write the pipeline scripts (Python, read-only on raw files) with pytest checks for row counts, units, non-negativity, date continuity and on-stream hours ≤ 24.

**G1 approval criteria:**
- [ ] Access works through the official route. The inventory lists every downloaded file with size, SHA-256, retrieval date and folder of origin. Total downloaded is within the cap.
- [ ] The column dictionary is complete. Every unit is either confirmed from the dataset's own documentation or marked "inferred", with the inference written down.
- [ ] Yearly oil and gas totals from the file are within **±1% of the regulator's gross sums for every producing year**, or each deviation is explained (e.g. allocation, rounding, test production). Total oil is within ±0.5% of 10.069554 million Sm³.
- [ ] Every production-file wellbore is mapped to a regulator wellbore and role; the mapping is shown in a table.
- [ ] The validated sample passes the pipeline tests, and the sample JSON validates against draft schemas.
- [ ] Licence text snapshot stored; attribution texts (Section 8) confirmed applicable.
- [ ] **Fallback decision recorded if any check fails.** If official access is impossible, Milestone 1 continues with regulator NLOD data only, and all subsurface geometry is reclassified as reconstructed. That needs an explicit owner decision and does not add scope.

### G2: Petroleum engineering and coordinate verification

**Objective:** prove that positions, depths, units and engineering interpretations are correct before anything is drawn.

**Tasks:**
1. **CRS determination.** Identify the datum of the "UTM Zone 31N" coordinates (expected ED50 / EPSG:23031, or WGS84 / EPSG:32631). Test by converting well surface locations and comparing them with the regulator's wellbore point coordinates. Document the chosen EPSG code.
2. **Scene frame.** Local east-north-up metres, origin at a documented surface reference point (the rig's well-slot centre or the wellhead of a named well), y-up, depth negative. Record vertical datum conversions: MD, TVD and TVDSS reference (RKB elevation from the surveys), and the mean-sea-level datum.
3. **Trajectory computation.** Apply minimum curvature to the survey of the sample producer and compare with any TVD or XYZ columns supplied in the source. Check that picks (MD) land on the trajectory at their reported TVD.
4. **Surface–well consistency.** The Top Hugin pick on the sample well should lie on the Top Hugin depth surface within a stated tolerance.
5. **Fault handling decision.** Fault sticks and polygons are in **TWT**. Choose one approach:
   - (a) show faults only as their traces on the depth horizon (interpreted, no depth conversion);
   - (b) depth-convert using a documented velocity source (checkshots from folder 7 VSP, a small text download);
   - (c) use depth fault surfaces from an RMS export, if a small one exists.

   Default: **(a)** for Milestone 1, because it adds no invented physics.
6. **Engineering conversions review.** Units (Sm³, bar, °C, %), daily versus monthly aggregation, water cut (water ÷ (oil + water) at surface conditions), GOR (Sm³/Sm³), and voidage replacement. **Voidage replacement needs formation volume factors.** If the dataset does not provide them (check PDO and Eclipse PVT keywords only via a small text file), VRR is either shown in surface volumes with a clear label "surface-volume ratio, not reservoir voidage", or deferred. No invented formation volume factors.
7. **Data-class assignment** for every Milestone 1 dataset and object (Section 4).
8. Confirm the scene reference date (Section 2) and the well list for Milestone 1.

**G2 approval criteria:**
- [ ] EPSG code documented with evidence. Surface locations of all Milestone 1 wells agree with the regulator's coordinates within **25 m**; any larger difference is explained.
- [ ] Computed TVD at total depth matches source TVD (if supplied) within **1 m**, and lateral position within **5 m**, for every Milestone 1 well.
- [ ] Top Hugin picks lie within **±10 m TVD** of the depth surface on every Milestone 1 well, or the deviation is explained as an interpretation difference.
- [ ] Fault approach chosen and written into an ADR.
- [ ] Unit and conversion table signed off. VRR decision recorded (computed with documented formation volume factors, surface-ratio label, or deferred).
- [ ] Every Milestone 1 dataset and object has a data class in a single registry file.
- [ ] Reviewed by a petroleum-engineering reader. The owner names this reviewer (Section 9).

### G3: Minimal visual prototype

**Objective:** show the look and the hard rendering problems early with the smallest real scene. Scope is **fixed**: ocean, sky, rig, storage vessel, seabed, **one well** (the G2-verified producer) and **one reservoir surface** (Top Hugin). Nothing else: no dashboard, tours, cards or flowlines.

**Tasks:**
1. Scaffold `field-lab-source/` (Vite, TypeScript, React, R3F, drei), building into `field-lab/`. Add the `.vercelignore` entry and a CI workflow.
2. Kerogenix chrome: link `../assets/css/petropath.css` and `petropath.js`, title block with scene date and data-class legend, Gas/Oil themes, `pp-theme`.
3. Environment: three `Water`/`Sky` add-ons, underwater fog, an EMODnet seabed crop (attribution included).
4. Procedural rig and vessel. Dimensions cited where a source exists; otherwise "reconstructed, illustrative proportions" in the inspector.
5. One well tube on its G2 trajectory; Top Hugin mesh; a labelled vertical exaggeration control.
6. The "Surface ↔ Subsurface" camera transition, with its reduced-motion variant.
7. Instrumentation: a benchmark mode (`?bench=1`) that runs the fixed camera path and records frame times (Section 7).
8. A short spike comparing videx-3d with an in-house tube for one well. Record the decision.

**G3 approval criteria:**
- [ ] The prototype runs from a Vercel preview URL. Existing Kerogenix pages are byte-identical, and existing CI checks pass.
- [ ] The well and surface render in the G2-verified positions; an automated test asserts 3 pick positions against G2 values.
- [ ] Owner approves the look in the Kerogenix drawing language: screenshots at 1280 and 1920, Gas and Oil themes, normal and reduced motion.
- [ ] Bundle size measured. First benchmark results collected on **at least RH-1** (Section 7), so the budgets are tested early.
- [ ] Every visible object shows its data class in the inspector.

### G4: Performance, accessibility and technical validation

**Objective:** confirm on the G3 prototype that the Milestone 1 architecture can meet its budgets and obligations before building the rest.

**Tasks:**
1. Run the benchmark protocol (Section 7) on RH-1, RH-2 and RH-3, and RH-M1 and RH-M2 if the owner can provide them; publish the results table.
2. Extrapolate to Milestone 1 load: add placeholder load at Milestone 1 scale (all wells, flowlines, the second surface) as un-styled geometry and re-measure. This tests the budgets for the full scene without building it.
3. Accessibility audit: axe-core with zero serious or critical findings; keyboard-only operation of camera, views and inspector; focus order; contrast; screen-reader names; reduced-motion behaviour (Section 6).
4. Failure handling: no WebGL2, forced WebGL context loss, and a failing frame-rate probe → drawing mode, with the reason given to the user.
5. Security: `npm audit --audit-level=high` and GitHub advisory scan; Content-Security-Policy meta tag; no runtime `eval`; dependency pinning; lockfile committed.
6. Licence audit: every dependency licence (automated listing) and every asset or dataset in `CREDITS.md` with attribution text.
7. Build reproducibility: a clean `npm ci && npm run build` reproduces `field-lab/` with no diff, and the CI freshness check is green.

**G4 approval criteria:**
- [ ] Section 7 budgets met on RH-1 and RH-3 at Milestone 1 placeholder load; RH-2 meets the reduced-tier budget. **Any budget miss requires an owner-approved budget change or a design change before G5.**
- [ ] Zero serious or critical axe findings; keyboard and reduced-motion checklists pass.
- [ ] Context-loss and no-WebGL paths reach drawing mode with an explanation; reduced motion alone **never** triggers drawing mode.
- [ ] **Zero critical and zero high vulnerabilities** in production and build dependencies (release blocker).
- [ ] All licences permissive and listed; attribution texts present in the UI and `CREDITS.md`.
- [ ] Reproducible build verified in CI.

### G5: Full Milestone 1 implementation

**Objective:** complete the Milestone 1 scope exactly as defined in Phase 0, Section 5, on the validated base. No new features.

**Remaining scope:**
- All Milestone 1 wells (from the G1/G2 list).
- Base Hugin.
- Faults per the G2 ADR.
- Risers and flowlines with the visual-encoding label.
- About 12 component cards.
- The uPlot dashboard (measured series and one synthetic scenario).
- The "From reservoir to tanker" tour.
- Three check questions.
- Drawing-mode SVG sheets.
- Integration link, `sitemap.xml` and `sources.html` attribution, added only at the end and only after approval.

**Execution:**
- The lead builds the shared parts: the inspector, the store extensions and the dashboard shell.
- **Two worktree agents only if the remaining work is at least about two days each:**
  - Agent A (`src/scene/`, `src/facilities/`): flowlines, risers, wellhead and separator close-ups.
  - Agent B (`pipeline/`, `data/`, `src/subsurface/`, `src/sim/`): remaining wells, Base Hugin, faults, calculations.
- Content and cards by the lead or a third agent after the inspector exists.
- Ownership, contracts and handoff rules as in Phase 0, Section 14.

**G5 approval criteria (Definition of done):**
- [ ] The Phase 0 acceptance criteria 1–13, as amended by this plan: criterion 5 uses the G1 tolerance; criterion 10 is "drawing mode works with WebGL unavailable or failing".
- [ ] G4 checks re-run green on the full build: budgets, accessibility, zero high or critical vulnerabilities, licences.
- [ ] Provenance audit: 100% of displayed values and geometries carry a data class and a source ID. Every flow animation carries the "visual representation" label.
- [ ] The petroleum-engineering reviewer signs off cards, tour and calculations.
- [ ] The owner approves the integration PR. Files outside `field-lab*/` change only as agreed: link, sitemap, sources, `.vercelignore`.

---

## 4. Engineering integrity: data classes and labels

| Class | Definition | Volve examples | On-screen treatment |
|---|---|---|---|
| **Measured (recorded)** | Instrument or accounting records, and dated events recorded by the operator or the regulator. Only unit conversion and aggregation applied | Daily and monthly volumes, pressures, choke, on-stream hours, survey stations, PDO and production dates | Solid line; **solid square** marker; "Measured · source · as of" |
| **Interpreted** | Expert interpretation of measured data | Formation tops (picks), horizons, fault sticks, perforation intervals as reported, reservoir depth ranges | Solid line; **outlined square**; "Interpreted by [operator] · source" |
| **Reconstructed** | Geometry or values built by Kerogenix from documented facts plus judgement | Rig and vessel models, simplified fault traces, seabed crop and decimation, trajectory XYZ (computed from surveys: method shown) | **Hatched square**; "Reconstructed by Kerogenix: method · inputs" |
| **Synthetic** | Educational scenarios that are not field data | Arps forecast beyond the history, any what-if | **Dashed line, orange marker**, "Scenario: not Volve data"; assumptions block is mandatory |

**Assumption flag:** any parameter not from a source (e.g. a formation volume factor, if ever used) is listed in an "Assumptions" block and can never appear without it.

**Visual encoding (non-data label):** animated flowlines, flow-direction chevrons and colour ramps are **visual representations**. The legend and inspector text read: *"Flow animation: visual representation of reported daily volumes. Not a fluid-flow simulation; speed and spacing are illustrative."* Water, waves and lighting are atmosphere, not data, and carry no data claims.

**Rules:**
- Derived values (water cut, GOR, cumulatives) inherit the lowest class of their inputs and show the formula.
- Any value computed by Kerogenix states "computed by Kerogenix from [dataset id]".
- Vertical exaggeration is always visible when it is not 1×.
- Licence requirement ("no distorted presentation"): exaggeration, decimation and simplification are each disclosed where they apply.

---

## 5. Unchanged Milestone 1 scope (for reference)

The scope is as Phase 0, Section 5, with no additions:
- environment;
- one facility set (rig and storage vessel);
- the Milestone 1 wells;
- 2 horizons and faults;
- risers and flowlines;
- about 12 components;
- dashboard with one scenario;
- one tour and 3 questions;
- drawing-mode fallback;
- English.

---

## 6. Accessibility: reduced motion versus drawing mode

**`prefers-reduced-motion: reduce`** (or the in-app "Reduce motion" toggle, which overrides the OS setting in both directions and is persisted) **keeps the full 3D environment**, but:
- Camera transitions become instant cuts (or a cross-fade of 150 ms or less); no flights, no auto-rotate, no camera easing in the tour.
- Water: animation stops (frozen frame); waves are static geometry.
- Flowlines: dash animation stops; flow direction is shown with **static chevrons**, keeping the visual-encoding label.
- No pulsing highlights, parallax or idle animations. Selection uses a static outline.
- Charts render without entry animation. The time scrubber moves only when the user moves it (no autoplay).
- User-initiated, direct manipulation (dragging to orbit) remains, because it is not unsolicited motion.

**Drawing mode** (static SVG sheets, full dashboard and cards) is used **only** when:
1. WebGL2 is unavailable;
2. context creation fails or the context is lost and cannot be restored after one retry;
3. the start-up frame-rate probe fails (median frame time over 50 ms for 3 s at the lowest tier); or
4. the user explicitly chooses it.

It always states why it was shown and offers "Try 3D again" (except in case 1).

**Other requirements:**
- Keyboard: orbit, zoom and pan by keys; Tab order through the scene object list (a hidden-but-focusable list of selectable objects mirrors the 3D picks); visible focus.
- Screen readers: every selectable object has an accessible name and its card; charts have a data-table alternative.
- WCAG 2.1 AA contrast in both themes; 44 px targets; no information carried by colour alone (data classes also use marker shape and line style).

---

## 7. Performance: reproducible benchmarks

### Reference hardware

The owner should confirm what is physically available (Section 9).

| ID | Class | Example | Browser | Resolution / DPR |
|---|---|---|---|---|
| RH-1 | Primary desktop target | Windows 11 laptop, Intel Iris Xe (i5-1135G7 class), 16 GB RAM | Chrome stable (version recorded) | 1920×1080, DPR 1 |
| RH-2 | Low-end desktop | 2018-class laptop, Intel UHD 620, 8 GB | Chrome stable | 1366×768, DPR 1 |
| RH-3 | Mac | Apple M1 MacBook Air, 8 GB | Safari (current) and Chrome stable | 1440×900, DPR 2 |
| RH-M1 | Android, tier 2 | Mid-range phone (Snapdragon 7-series class) | Chrome Android | Native, DPR capped at 1.5 |
| RH-M2 | iOS, tier 2 | iPhone 12 class | Safari iOS | Native, DPR capped at 2 |
| CI | Regression only | GitHub Actions runner, Chromium with SwiftShader (software GL) | Playwright Chromium | 1280×720 |

The CI runner is used **only for relative regressions** (fail if p50 frame time worsens by more than 15% against the stored baseline). It is never used for absolute budgets: software rendering does not represent real GPUs.

### Network profiles

Defined explicitly via Chrome DevTools Protocol `Network.emulateNetworkConditions`, not via named presets:
- **N-1 "Broadband":** 20 Mbps down, 5 Mbps up, 20 ms RTT.
- **N-2 "Mobile 4G":** 9 Mbps down, 1.5 Mbps up, 85 ms RTT.
- **N-3 "Constrained":** 1.6 Mbps down, 750 kbps up, 150 ms RTT (drawing-mode and text must remain usable).

Always run with a cold cache (new browser context) and an empty service worker.

### Protocol (scripted with Playwright, same script for every run)

1. Open `/field-lab/?bench=1&seed=1` on a clean profile, with the machine on mains power, other apps closed and the window at the stated size.
2. Record load metrics: time to first rendered frame, time to interactive (scene ready event), bytes transferred by type, JS heap.
3. Warm up for 5 s, then run the **fixed camera path**: Surface overview → rig close-up → underwater → subsurface with well and surface → back. That is 5 waypoints over 30 s, rendered every frame, with animation on (and a second pass with reduced motion).
4. Record per-frame CPU frame time (`requestAnimationFrame` deltas), `renderer.info` (draw calls, triangles, textures) and GPU timer queries where available (`EXT_disjoint_timer_query_webgl2`).
5. Run **3 times**; report the median of each run's p50 and p95 frame time; discard nothing. Output a JSON result with machine, OS, browser and versions, and the commit SHA, stored in `docs/bench/`.
6. Memory: 20 view switches, then a forced-GC heap snapshot; growth must be under 10%.

### Budgets

From Phase 0, now with measurable definitions:

| Metric | RH-1 (full tier) | RH-3 | RH-2 (reduced tier) | RH-M1/M2 (tier 2) |
|---|---|---|---|---|
| p50 / p95 frame time | ≤ 20 / ≤ 33 ms | ≤ 16.7 / ≤ 25 ms | ≤ 33 / ≤ 50 ms | ≤ 33 / ≤ 50 ms |
| Time to interactive, cold, N-2 | ≤ 4 s | ≤ 4 s | ≤ 6 s | ≤ 6 s |
| Initial transfer (JS gzipped / total) | ≤ 450 KB / ≤ 3 MB | same | same | same |
| Draw calls / triangles | ≤ 150 / ≤ 600k | same | ≤ 100 / ≤ 300k | ≤ 100 / ≤ 300k |
| GPU texture memory | ≤ 128 MB | same | ≤ 64 MB | ≤ 64 MB |

**Early validation:** G3 measures the minimal scene; G4 measures the minimal scene plus placeholder Milestone 1 load. Budgets are confirmed or formally revised at G4, never discovered at the end of G5.

---

## 8. Licensing and security

### Attribution texts

Drafts from the verified terms; final wording confirmed at G1 and G4.

1. **Volve:** "Contains data from the Volve field dataset, made available by Equinor and the former Volve licence partners (ExxonMobil Exploration & Production Norway AS and Bayerngas Norge AS) under the Equinor Open Data Licence [link to terms]. Adapted by Kerogenix: [list of changes]. Kerogenix is not connected with, sponsored or endorsed by Equinor or the former Volve licence partners." No Equinor or partner logos, and no use of their names in promotion of Kerogenix.
2. **Regulator data:** "Contains data under the Norwegian licence for Open Government data (NLOD) distributed by the Norwegian Offshore Directorate [link to NLOD 2.0] [link to source]. Changes made by Kerogenix: [aggregation/units]."
3. **EMODnet:** "This data product was created by EMODnet (https://emodnet.ec.europa.eu/en/), and is owned by the EU and licensed under the Creative Commons Attribution 4.0 International (CC BY 4.0) licence." Add the DTM layer or tile identifier from the metadata.
4. **CC0 assets** (Poly Haven, ambientCG): no attribution required; listed in `CREDITS.md`.

**Placement:** the lab footer and the "Sources" panel, `sources.html`, and `CREDITS.md`. The licence PDF snapshot is kept in `pipeline/raw/` (not served). Re-check the Volve terms URL at every release, since Equinor may change distribution terms (§6.2).

**Obligations to the user:** the "not misleading or distorted" clauses (Volve §3.2, NLOD §6) are met through the data-class system, the visual-encoding label and the vertical exaggeration disclosure in Section 4.

### Security release blockers

Enforced in CI and at G4 and G5.

- **Critical or high** advisories in any dependency, production or build tooling (`npm audit --audit-level=high`; GitHub Dependabot alerts; `pip-audit` for the Python pipeline) **block merge to `main` and release.** A waiver is possible only for a build-only tool whose vulnerable code path is shown to be unreachable, signed off by the owner in writing, with an expiry date. Production dependencies cannot be waived.
- Exact version pins; committed lockfile; `npm ci`; Dependabot weekly for `field-lab-source/`.
- A Content-Security-Policy `<meta>` in the lab page:
  - `default-src 'self'`;
  - fonts and styles from Google Fonts only (as the main site already uses them);
  - no `unsafe-eval`;
  - `worker-src 'self' blob:` only if workers are adopted.
- No runtime HTML from data (escape as `PP.esc` does); no third-party scripts; no API keys or environment secrets (static only).
- Licence check in CI: fail on any dependency licence outside MIT, Apache-2.0, BSD-2/3, ISC, Zlib, CC0 or 0BSD unless approved.

---

## 9. Unresolved assumptions

These must be closed at the gate shown.

| # | Assumption | Closed at | How |
|---|---|---|---|
| A1 | The owner can create a free Databricks account and accept the terms, and Delta Sharing permits selective file download | G1 | Owner action; test listing |
| A2 | The production file is the expected single Excel file (about 2.3 MB) with the columns listed in Section 0 | G1 | Official copy profiling |
| A3 | Volume units are Sm³, pressures bar, temperatures °C, choke % | G1 | Dataset readme and headers; otherwise "inferred" |
| A4 | Production-file wellbore names map to regulator wellbores (e.g. F-11 versus F-11 B) | G1 | Mapping table |
| A5 | Role of F-7, F-9 and F-9 A ("production" purpose, "water" content): likely not oil producers; possibly water producers or failed producers | G1/G2 | Production file `WELL_TYPE`/`FLOW_KIND`; well reports |
| A6 | The datum of "UTM Zone 31N" is ED50 (EPSG:23031) | G2 | Comparison with regulator coordinates |
| A7 | Deviation surveys are available as small text or XML exports for the needed wells | G1 | Inventory of folder 10 |
| A8 | Depth horizons for Top and Base Hugin exist as reasonably small files | G1 | Inventory of folder 1 |
| A9 | Faults are usable without depth conversion (traces on depth surfaces) | G2 | ADR |
| A10 | Formation volume factors are unavailable without the PVT model, so VRR stays in surface volumes or is deferred | G2 | Small text extraction from the PDO or Eclipse include files, if feasible |
| A11 | Public specifications exist for the rig's leg count and hull dimensions, and for the storage vessel's length, beam and draft | G3 | Cite, or label "illustrative proportions" |
| A12 | The oil transfer arrangement between rig and storage vessel, and what the "subsea equipment" removed in 2017 was | G1/G3 | PDO; otherwise shown schematically, labelled reconstructed |
| A13 | Reference hardware RH-1 to RH-3 (and mobile) is physically available to the owner or a tester | G3 | Owner confirms; otherwise substitute the closest available hardware and record it |
| A14 | A petroleum-engineering reviewer (the owner or a named colleague) is available at G2 and G5 | G2 | Owner names the reviewer |
| A15 | The default scene date of 30 Jun 2014 is pedagogically suitable | G2 | Reviewer confirms |
| A16 | The rig is named "Mærsk Inspirer" in the production file's facility field (named factually; no branding) | G1 | Production file |
| A17 | The Vercel preview deployment works for the lab without project configuration changes | G3 | Preview URL |

---

## 10. Updated risk register

| # | Risk | Likelihood | Impact | Mitigation | Gate |
|---|---|---|---|---|---|
| R1 | **Official Volve access fails** (account, listing withdrawn, Delta Sharing limits) | Medium | High | G1 is first; owner action up front; fallback to NLOD-only with reclassified geometry (owner decision); never source from unofficial mirrors | G1 |
| R2 | **Accidental bulk download** of terabytes | Low | Medium | Allow-list, 1 GB hard cap, listing-before-download, seismic, logs and models excluded | G1 |
| R3 | **Production file does not reconcile** with the regulator | Medium | High | ±1%/year criterion with explanations; never "correct" data to match; display the discrepancy | G1 |
| R4 | **Wrong datum or vertical reference** puts wells hundreds of metres off, or depths off by RKB | Medium | High | G2 coordinate tests against the regulator; RKB documented | G2 |
| R5 | **Time-domain faults shown in depth** (a domain error) | Medium | High | ADR default: traces on depth horizons only | G2 |
| R6 | **Mixing infrastructure and production timelines** (e.g. showing a well before it was drilled, or showing post-2021 licensing as Volve) | Medium | Medium | Two separate timelines; scene date in the title block; tests | G2/G3 |
| R7 | Visual flow taken for a simulation | Medium | Medium | Visual-encoding label in legend and inspector; static chevrons under reduced motion | G5 |
| R8 | VRR or engineering metrics computed with invented parameters | Medium | High | No formation volume factors without a source; surface-ratio label or deferral | G2 |
| R9 | Budgets missed late | Medium | High | G3 measurement plus G4 placeholder load; owner-approved budget revision before G5 | G3/G4 |
| R10 | No access to reference hardware | Medium | Medium | Owner confirms early (A13); record substitutes; CI only for regressions | G3 |
| R11 | Reduced motion degrades the experience into a static fallback | Low | Medium | Explicit rule: reduced motion keeps 3D; tested in G4 | G4 |
| R12 | High or critical vulnerability appears near release | Medium | Medium | Blocking CI from G3 onward; Dependabot; pinned versions | G3–G5 |
| R13 | Licence non-compliance (missing "changes made" note, endorsement implication) | Low | High | Attribution texts drafted from verified terms; G4 licence audit | G4 |
| R14 | Look rejected as "so AI" | Medium | High | Owner design approval at G3, before any further scene work | G3 |
| R15 | Token and effort waste from early parallelism | Medium | Medium | G1–G4 lead-only; at most 2 agents in G5, only for work of about 2 days or more | All |
| R16 | Scope creep during gates | Medium | High | Gates validate, they do not add. Any new feature becomes a Milestone 2+ item | All |
| R17 | Equinor changes or withdraws distribution terms (§6.2) | Low | Medium | Licence snapshot and retrieval date; re-check at release | G5 |

---

## 11. Effort and token plan

| Gate | Who | Relative size | Main token cost and control |
|---|---|---|---|
| G1 | Lead, plus the owner for the account | S–M | Scripts summarise raw files; raw data is never read into context; inventory written once |
| G2 | Lead plus the owner's reviewer | S | Small numeric checks; results in one gate report |
| G3 | Lead | M | One scaffold; screenshots only at the approval step |
| G4 | Lead | S–M | Scripted benchmark and audits; reuse the G3 harness |
| G5 | Lead plus at most 2 worktree agents | L | Agents receive `CLAUDE.md`, contracts and their owned directories only; `/code-review` at medium per merge |

Persistent context files created in G1–G3 and reused by everyone:
- `field-lab-source/CLAUDE.md`
- `docs/SPEC.md`
- `docs/data-inventory.md`
- `docs/data-classes.json` (registry)
- `docs/coordinate-convention.md`
- `docs/gates/G*.md`

---

## 12. Approval requested

Approving this plan authorises **G1 only**: the owner obtains Databricks access, and Claude then lists the share, downloads the allow-list (under 300 MB, cap 1 GB), and builds and validates the sample. Each later gate needs its own approval.

*Planning only. No project files were modified, no dependencies installed, no worktrees or agents created.*
