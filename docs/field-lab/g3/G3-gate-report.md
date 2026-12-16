# G3 gate report: minimal visual prototype

**Status:** **approved by the owner on 2026-12-16.** All 5 criteria are met. Criterion 1 is qualified by a check that already fails on `main`. Criterion 4 is met on the owner's laptop as the RH-1 substitute under A13. The owner accepted the low-end hardware gap (section 15).
**Branch:** `claude/nice-goodall-8gvdoe`. **Preview:** https://kerogenix-q666of1un-moussa-med.vercel.app/field-lab/ (built from commit 376856a, which adds this report and the sky entry). The laptop benchmark ran on https://kerogenix-lmz2ueif1-moussa-med.vercel.app/field-lab/ (commit 42820e0).
**Scope delivered (fixed by the plan):** ocean, sky, rig, storage vessel, seabed, one well (15/9-F-12) and one reservoir surface (Top Hugin). The prototype has no dashboard, tours, cards or flowlines.

## 1. Verdict by criterion

| # | Criterion (plan section 5, G3) | Status | Evidence |
|---|---|---|---|
| 1 | The prototype runs from a Vercel preview URL. Existing pages are byte-identical, and existing CI passes. | **Met for this branch; one check already fails on `main`** | Preview `/field-lab/` returns 200 and serves `data/scene.json` (743 KB). `/field-lab-source/` returns 404, so `.vercelignore` works. No Vercel settings were changed (closes A17). The new Field Lab workflow has not yet run on GitHub, because it runs only on pull requests and on `main`; its steps pass when run here (section 2). Against `origin/main`, the only modified file is `.vercelignore` (one line added); every other change is a new file. `tools/check-sheets.py` passes. `tools/check-petrobowl.py` fails, but it also fails on `main` for the last three runs (d11d944, a0fbfcc, da44e66): 30 placeholder questions in `data/petrobowl.json`, a file this branch does not touch. |
| 2 | The well and surface render in the G2-verified positions; an automated test asserts 3 pick positions against G2 values. | **Met** | `field-lab-source/tests/positions.test.ts`, 12 tests passing. The test checks the scene data that the 3D view draws from, not pixels on screen. See section 3. |
| 3 | The owner approves the look: screenshots at 1280 and 1920, Gas and Oil themes (Gas = light mode, Oil = dark mode), normal and reduced motion. | **Met (owner approved 2026-12-16, section 12)** | 16 screenshots were taken, covering every combination (2 widths × 2 themes × 2 motion settings × 2 views). Five are in `shots/`; the owner has the full set. See section 4. |
| 4 | Bundle size measured. First benchmark results on **at least RH-1**. | **Met, on a substitute machine** | Bundle measured (section 5). First real-hardware run on the owner's laptop, recorded as the RH-1 substitute that A13 allows: p50 6.1 ms and p95 6.3 ms against ≤ 20 / ≤ 33 ms (section 13). The laptop (RTX 5060) is far stronger than RH-1, so the Iris Xe class is not yet proven; that is G4 work. |
| 5 | Every visible object shows its data class in the inspector. | **Met** | A Playwright script clicked each of the 8 entries and read the inspector's class line: rig, vessel and well show *Reconstructed by Kerogenix*; seabed shows *Measured*; formation tops and Top Hugin show *Interpreted*; sea surface and sky show *Visual representation*. The sky entry was added during this gate after the check found it missing. |

## 2. What was built

- `field-lab-source/`: Vite 8, React 19, three 0.187, @react-three/fiber 9, drei 10 and TypeScript; the dependency versions are pinned. It builds into the committed `field-lab/`, which Vercel serves as static files. Milestone 1 has no backend.
- **Kerogenix chrome.** The build links the live `../assets/css/petropath.css`, `data.js`, `petropath.js` and `favicon.svg` rather than copying them, so site changes reach the lab. The page uses the site nav, the sheet frame and a footer title block (sheet 16, Rev G3, scene date 30 Jun 2014), and follows the `pp-theme` Gas/Oil theme live. The page is `noindex` while it is a prototype.
- **Data pipeline.** `pipeline/build_scene_data.py`, run with `python3 -I`, writes `public/data/scene.json` from:
  - the G1 sample: F-12 survey, picks and the Top Hugin grid;
  - an EMODnet bathymetry crop (`emodnet__mean`, SHA-256 `447b4405…179b`), converted from WGS 84 to ED50 / UTM 31N with **EPSG:1133**, pinned explicitly.

  Every block of `scene.json` carries its source and the SHA-256 of its inputs.
- **Scene frame (G2).** The origin is the F template centre (E 435049.98, N 6478563.52, MSL); x points east, y up and z south, in metres. Vertical exaggeration (VE, 1–5×, labelled on the canvas) applies **only below the seabed reference −91 m**. The seabed, rig and vessel are never exaggerated.
- **Objects.**

  | Object | How it is built |
  |---|---|
  | Ocean | Shader waves; still when motion is reduced |
  | Sky | drei `Sky`; underwater fog once the camera is below sea level |
  | Seabed | EMODnet grid |
  | Top Hugin | Interpreted grid; only complete cells are drawn |
  | F-12 | Tube along the survey path |
  | Formation tops | Boxes at the 3 picks |
  | Rig | Procedural |
  | Vessel | Procedural |

- **Views.** Surface and Subsurface buttons move the camera in 1.8 s. With reduced motion the change is instant and the waves stop. Reduced motion follows the OS setting, and can also be set with `?motion=reduce` or the checkbox.
- **Benchmark mode.** `?bench=1` runs a fixed camera path and stores `window.__BENCH__`. `scripts/shots.mjs` takes the screenshots, runs the benchmark and measures transfer.
- **CI.** `.github/workflows/field-lab.yml` runs `npm ci`, `npm audit` (high, production dependencies), the typecheck, the tests and the build, then fails if the committed `field-lab/` differs from a fresh build. It runs on pull requests and on pushes to `main`, so this branch push did not start it. The same steps were run here from a clean `npm ci`:
  - 0 vulnerabilities;
  - typecheck clean;
  - 12/12 tests pass;
  - the rebuild is byte-identical to the committed output (rechecked on the report commit).

## 3. Position test (criterion 2)

`tests/positions.test.ts` loads `scene.json` (the data the 3D view draws from) and the G1/G2 files. It checks positions in the scene data, not pixels on screen. The 3 pick positions are compared with the G1 pick coordinates that G2 verified; the wellhead and the Top Hugin tie are compared with `g2_wells.json`. It checks:

| Check | Tolerance |
|---|---|
| Frame origin and CRS in the code (`FRAME`) equal the G2 values | — |
| Regulator F-12 wellhead lies close to the origin | 5 m |
| `exaggerate()` at VE 1 returns the input unchanged | exact |
| **Hugin Top, Hugin Base and Skagerrak Top** on F-12: scene position equals `toScene(G1 pick E, N, TVDSS)` | 1 cm |
| Each of those 3 picks lies on the scene well path at its measured depth (MD) | 0.15 m |
| Top Hugin grid node next to F-12 matches G2 `surface_tvdss` | 0.5 m |
| Seabed depth at the template | 1.5 m of 91 m |
| Every mesh index forms whole quads | — |

The seabed check measures −90.98 m against the regulator's 91.0 m. The checked EMODnet cell centre is 16.8 m from the template; cells are about 115 m wide.

Terms: MD is measured depth along the well from the drill-floor reference (RKB); TVDSS is true vertical depth below mean sea level.

## 4. Look (criterion 3): for the owner

The screenshots in `shots/` are JPEG copies; the PNG originals are with the owner.

| File | Width | Theme | Motion | View |
|---|---|---|---|---|
| `g3-1280-light-normal-surface.jpg` | 1280 | Gas (light) | normal | Surface |
| `g3-1280-light-normal-subsurface.jpg` | 1280 | Gas (light) | normal | Subsurface |
| `g3-1920-dark-normal-surface.jpg` | 1920 | Oil (dark) | normal | Surface |
| `g3-1920-dark-normal-subsurface.jpg` | 1920 | Oil (dark) | normal | Subsurface |
| `g3-1280-dark-reduce-surface.jpg` | 1280 | Oil (dark) | reduced | Surface |

The screenshots were taken with SwiftShader in a headless browser, so shading looks flatter than on a real GPU. Changes already made after the first round of screenshots:
- the empty right column of the header now holds four sourced facts;
- the Top Hugin colour ramp went from blue→orange, which read as purple, to blue→pale blue;
- the light-theme sea is lighter.

**Known look limitations, for the owner to accept or reject:**
- The sky stays bright in the Oil (dark) theme.
- The edges of the seabed and Top Hugin are stepped, because only complete grid cells are drawn.
- The rig and vessel are block shapes, not detailed models.

## 5. Bundle and first benchmark (criterion 4)

Run in the build container: Chromium with ANGLE on SwiftShader (software rendering, no graphics card), 1280×900.

Terms: p50 / p95 frame time is the time per frame that half / 95% of frames beat; a draw call is one batch the browser sends to the graphics card. The plan (section 7) uses this setup **only for relative regressions, never for absolute budgets**.

| Metric | Budget (RH-1) | Measured | Note |
|---|---|---|---|
| JS, gzipped | ≤ 450 KB | **322 KB** (1,173 KB raw) | Vite's build report; `gzip -9` on the file gives 318 KB. One chunk: three, R3F and drei |
| Total transfer | ≤ 3 MB | **2.52 MB** | Local Python server **without compression**, so this is an upper bound. `scene.json` alone is 743 KB uncompressed. External logos blocked by the sandbox are not counted. |
| Draw calls | ≤ 150 | **24** | Last benchmark frame |
| Triangles | ≤ 600k | **117k** | Last benchmark frame |
| p50 / p95 frame time | ≤ 20 / ≤ 33 ms | 70.0 / 104.3 ms | **Software rendering; not comparable with the budget.** It is the CI regression baseline only. |

Raw output: `bench-swiftshader.json`.

**Differences between this benchmark and the full section 7 protocol, to close at G4:**
- The camera path is a fixed 1,200-frame orbit-and-descent (20 s at 60 fps; on SwiftShader it took about 85 s), not the 5-waypoint 30 s path.
- The window was 1280×900, not the CI's 1280×720 or RH-1's 1920×1080.
- There is no 5 s warm-up; the first 0.5 s is discarded.
- It is a single run, not 3.
- There is no reduced-motion pass, no GPU timer queries, no heap check, and no N-1/N-2/N-3 network profiles.
- Results are not yet written to `docs/bench/`, and the output records no machine or browser details.

G3 asked only for *first* results. The full protocol is G4 work.

**Needed from the owner (A13):** either access to RH-1 (Windows 11, Iris Xe, Chrome, 1920×1080), or the name of the closest machine available. To run it: laptop on mains power, other apps closed, Chrome window at 1920×1080. Open `<preview>/field-lab/?bench=1`, wait until the results box appears over the 3D view (about 25 s on a fast machine, longer on a slow one), press **Copy results** and send the text with the machine's name and model. The results record the graphics card, browser, screen size and pixel ratio, and bytes downloaded. On a phone, use the same address with the phone plugged in and the screen kept on.

## 6. Deviations from the plan's task list

| Task | Plan | Built | Why |
|---|---|---|---|
| 2 | Data-class legend in the title block | Legend in the lab's side panel, next to the inspector | It explains the markers on the object list; the footer title block keeps the site's standard 5 cells. |
| 3 | three `Water` add-on | Small shader-material ocean | `Water` needs a normal-map texture asset and a reflection render pass (more draw calls). The ocean is a *visual* object, so no data is lost. `Sky` follows the plan, through drei's wrapper of the three add-on. |
| 7 | Section 7 benchmark protocol | Simplified first version | See section 5. |

## 7. Rig and vessel citations (A11) and open items

**Rig: Mærsk Inspirer.** The facility name comes from the Volve production file. The design class is GustoMSC CJ70-X150.

| Item | Value | Source | Status |
|---|---|---|---|
| Legs | 3, about 70 m apart | Semco Maritime | Cited |
| Leg length | over 200 m | Semco Maritime | Cited |
| Hull | 88.8 × 102.5 m | Search excerpt of the NOV CJ70 page | **To confirm on the page itself**; Firecrawl could not load it. The inspector says "not yet confirmed". |
| Drill-floor reference (RKB) | 54.9 m above MSL | Equinor | Cited |
| Hull depth, cantilever, derrick | — | None | Illustrative proportions |

**Storage vessel: Navion Saga.**

| Item | Value | Source | Status |
|---|---|---|---|
| Length × beam | 269 × 46 m | MyShipTracking, IMO 8914740 | Cited |
| Draft | 14 m | None | Illustrative |
| Position and heading | — | None | Illustrative |

**Open items:**
- **A12 is open.** The vessel's position, the oil transfer arrangement, and what the "subsea equipment" removed in 2017 was, are not in the data used. The inspector labels the position "illustrative (A12)". The plan names the PDO as the possible source.
- **A13 is open.** Reference hardware is needed (see section 5).
- **A17 is closed.** The preview serves the lab with no Vercel configuration change.

## 8. videx-3d spike (task 8)

Full note: `../g3-spike-videx.md`. **Decision: in-house tube for Milestone 1.** In brief:
- videx-3d 3.4.5 is MIT-licensed and well designed, but about 1.75 MB unpacked.
- It expects worker and comlink plumbing and its own data-provider contract.
- Its strengths (casing, completion and formation views over many wells) are outside Milestone 1 scope.
- One tube shape along a smooth curve through the survey points (three's `TubeGeometry` on a centripetal Catmull-Rom curve) meets the 0.15 m on-path test.

Reconsider at Milestone 2 if casing or completion views are added.

## 9. Security and data rules

- No raw Volve files are in this repository. The raw extract lives only in `moussamed06/kerogenix-data`.
- `field-lab-source/` is excluded from deployment.
- The page loads no third-party scripts beyond the site's own; the fonts come from the same Google Fonts link as every Kerogenix page.
- `npm audit` reports 0 vulnerabilities in production dependencies.
- The pipeline runs with `python3 -I` on inputs checked against their checksums.
- No value was adjusted to fit regulator figures. EMODnet seabed positions (WGS 84) sit about 117 m from ED50 positions here (116.95 m at the origin, computed with EPSG:1133; G2 gave "roughly 100 m" for the area); the transform moves them onto ED50.

## 10. Decision requested

1. Approve the look as shown, or list changes. For example: the dark-theme sky, the rig detail, colours.
2. Name the RH-1 machine, or its substitute (A13).
3. Approve G3 with the RH-1 run carried into G4 as its first task, or hold G3 open until that run is in. Risk of approving now: whether the scene meets the 20 / 33 ms frame-time budget on real hardware stays unknown until G4.

## 11. Independent review of this report

Following the owner's rule, a separate reviewer read only this report against the plan and the files it cites. Changes made:
- **Corrected:**
  - the status count (3 of 5 met, not 4);
  - the benchmark window (1280×900, not 1280×720);
  - the camera path, which is 1,200 frames rather than a fixed 20 s.
- **Clarified:**
  - the position test checks scene data, not pixels, and which values come from G1 and which from G2;
  - the datum sentence;
  - criterion 1 wording, and that the new CI workflow has only run locally.
- **Added:**
  - A17 closed;
  - fuller RH-1 instructions;
  - the gzip method;
  - seabed check context;
  - a few term definitions;
  - the risk of approving before RH-1.
- **App changes:**
  - the inspector now says the hull size is "not yet confirmed";
  - "drill floor" is reworded as the drill-floor reference (RKB), in the inspector and on the page.

## 12. Owner response, 2026-12-16

1. **Look: approved** as shown, including the known limitations in section 4.
2. **Hardware (A13):** the owner will run the benchmark on their own laptop, as the RH-1 substitute, and on their phone (tier 2: RH-M1/M2). This session cannot run commands on the laptop, so the owner runs the benchmarks by hand.
3. **Approve now or hold:** the laptop run has arrived (section 13). The owner's decision to close G3 is still needed.

**Benchmark changes for this (commit 42820e0):**
- The results box shows a **Copy results** button, so a phone, which has no developer console, can send its results.
- The results now include the graphics renderer, browser, viewport, pixel ratio, canvas size, date and bytes downloaded. This closes the reviewer's point that the output named no machine or browser.
- A "Benchmark running" note shows while the benchmark runs.
- Phone layout check in Playwright emulation (iPhone 13, Pixel 7): no sideways scrolling. The 3D view stacks above the controls. The benchmark completes: 22 draw calls and 117k triangles, inside the tier-2 limits of 100 and 300k. Frame times on software rendering are again not comparable with any budget.

## 13. First real-hardware benchmark (owner's laptop), 2026-12-16

Raw result: `bench-owner-laptop.json`. Run on the preview of commit 42820e0.

| Item | Value |
|---|---|
| Machine | Owner's Lenovo Legion 7i Gen 10 with an NVIDIA RTX 5060 laptop graphics card (owner's statement, 2026-12-16). It is the RH-1 substitute under A13. |
| Browser | Brave, Chromium 159. Brave hides the graphics chip name, so the run does not show whether the RTX 5060 or the processor's built-in graphics drew the scene. |
| Window | 1463×752 CSS px at pixel ratio 1.75 (canvas 1506×947 px). The plan asks for 1920×1080 at ratio 1. |
| p50 / p95 frame time | **6.1 / 6.3 ms**, against a budget of ≤ 20 / ≤ 33 ms. |
| Draw calls / triangles | 24 / 117k, against ≤ 150 / ≤ 600k. |
| Transfer | **992 KB** as the browser reported it on this load, against ≤ 3 MB. It is compressed by Vercel, but it may undercount: cached files and some cross-origin files (such as web fonts) count as 0, and the cache was not confirmed empty. |

**How to read it:**
- 6.1 ms fits a screen running at about 165 Hz (1000 / 165 = 6.06 ms). The browser rounds its timer to about 0.1 ms, so anything from about 160 to 167 Hz fits. The screen's refresh setting was not recorded, so a frame-rate cap is also possible.
  - So the browser drew at least 95% of frames at a steady rate; the real drawing cost per frame is lower still, and this run cannot measure it.
  - The laptop has a dedicated RTX 5060, far stronger than RH-1's Intel Iris Xe, and also a chip built into its processor. Brave hides which of the two it used; `brave://gpu` would show it. Either way, this machine is well above RH-1, so the result does not show performance on RH-1-class graphics.
- Verdict:
  - The scene meets the budget on this laptop.
  - Whether it meets the budget on RH-1-class integrated graphics is **not yet shown**.
  - G4 needs a run on weaker hardware: an Iris Xe-class laptop if available, otherwise the owner's phone (tier 2, ≤ 33 / ≤ 50 ms).
- Differences from the protocol:
  - The window size and pixel ratio differ from the protocol's; G4 records them as the substitute's settings.
  - This was one manual run in Brave, not 3 scripted Playwright runs in Chrome.
  - There was no 5 s warm-up and no reduced-motion pass.

**Record:** the owner gave the model on 2026-12-16. The graphics chip the browser used is still unrecorded; it would only matter if this laptop were used as a lower-end stand-in.

A second independent review of sections 1, 12 and 13 made these changes:
- removed old status sentences that contradicted the new status;
- named the qualifications on criteria 1 and 4;
- withdrew the claim that the laptop has a dedicated graphics card (restored after the owner confirmed the RTX 5060 on 2026-12-16);
- softened the 165 Hz reading;
- explained that the transfer figure may undercount;
- listed the protocol differences.

## 14. Phone benchmark (owner's iPhone), 2026-12-16

Raw result: `bench-owner-phone.json`. Run on the preview of commit 42820e0, a few minutes before the laptop run.

| Item | Value |
|---|---|
| Device | Owner's iPhone, Safari 27. The user agent says "iPhone OS 18_7", because recent Safari freezes that part of the user agent. The owner confirmed on 2026-12-16 that it is an **iPhone 17 on iOS 27**, which fits the 402-px-wide screen at pixel ratio 3. Safari reports only "Apple GPU". |
| Canvas | 682×934 px. That is the 3D box of about 341×467 CSS px drawn at pixel ratio 2, because the scene caps the ratio at 2 (`dpr={[1, 2]}`). The screen's ratio is 3, so the scene draws about 44% fewer pixels than full resolution. |
| p50 / p95 frame time | **17 / 17 ms**, against the tier-2 budget of ≤ 33 / ≤ 50 ms. |
| Draw calls / triangles | 22 / 117k, against ≤ 100 / ≤ 300k. |
| Transfer | 747 KB as reported. It may undercount for the same reasons as in section 13. |

**How to read it:**
- 17 ms matches one refresh at 60 Hz (16.7 ms). Safari coarsens its timer (`performance.now()`) to 1 ms unless the page is cross-origin isolated.
- By default Safari limits web pages to 60 frames per second, even on this iPhone 17's 120 Hz ProMotion screen; 120 Hz is off for web content unless turned on in Safari's feature flags. So the phone hit the browser's 60 fps cap on at least 95% of frames.
- The real drawing cost per frame is likely lower, and this run cannot measure it.
- This was one run of the 1,200-frame path, not the protocol's 3 scripted runs on the 30 s path.
- Verdict: the scene meets the tier-2 budget on this iPhone, which is a much faster substitute for RH-M2 (iPhone 12 class). RH-M2-class and Android (RH-M1) phones are not yet tested. G4 tests the larger Milestone 1 load, where the margin matters more.

A third independent review of section 14 made these changes:
- corrected the iOS version reading;
- said that this iPhone is much faster than the plan's reference phone;
- explained the canvas size;
- added the protocol difference;
- hedged the Safari timing claims.

A fourth independent review, after the owner named the devices, made these changes:
- removed contradictions with the confirmed RTX 5060;
- updated criterion 4's wording;
- softened the 165 Hz reading, because the screen's refresh setting is unknown;
- removed a repeated sentence.

## 15. Approval, 2026-12-16

The owner approved G3 and started G4 with these words: "Accept the gap just try to make as smooth as possible, start G4".
- **A13 is resolved by acceptance.** No RH-1-class (Iris Xe), RH-2, RH-3, RH-M1 or RH-M2 hardware will be tested. The owner's Legion 7i (RTX 5060) and iPhone 17 are the only real devices. Performance on weaker hardware is a known, accepted limitation.
- **Instruction for G4:** make the scene as smooth as possible on hardware we cannot test. In practice that means:
  - quality that adapts to the frame rate it measures;
  - drawing only when something changes;
  - software-rendering runs as a stand-in for weak hardware.
