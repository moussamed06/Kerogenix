# G4 gate report: performance, accessibility and technical validation

**Status (2026-12-17):** all six criteria met, four of them resting on owner decisions or waivers; see section 17, which replaces the verdicts in section 1. Desktop frame time on the approved look is inferred, not measured (you waived the laptop rerun). Ready for G4 approval.
**Branch:** `claude/nice-goodall-8gvdoe`. **Preview of the approved build:** https://kerogenix-lp7sk2ny0-moussa-med.vercel.app/field-lab/ (commit d318592; the G4 draft used kerogenix-b6hwvg4xe at 58d73ed). Commits for this gate: 5b6570f, 0a2e4e2, 75d2a20, 7db642d, 2f5bd58, 58d73ed, plus this report.
**Scope:** checks on the G3 prototype plus un-styled Milestone 1 placeholder load (`?load=m1`). No new features, except the quality pass you asked for in section 13 (new look and the rig take-apart mode). **Section 13 updates the preview, the device-run links, decision 7 and several figures in section 3; see 13.7.** The physics architecture (`docs/field-lab/physics/`, approved 2026-12-16) adds nothing to the shipped lab.

**Terms:**
- **p50 / p95 frame time:** the time per frame that half / 95% of frames beat.
- **Draw call:** one batch the browser sends to the graphics card.
- **SwiftShader:** software rendering, with no graphics card. The plan uses it only for relative regressions, never for absolute budgets.
- **axe:** an automated accessibility checker.
- **CSP (Content-Security-Policy):** a list in the page that tells the browser which scripts and connections to allow.

## 1. Verdict by criterion

| # | Criterion (plan section 3, G4) | Status | Evidence |
|---|---|---|---|
| 1 | Section 7 budgets met on RH-1 and RH-3 at Milestone 1 placeholder load; RH-2 meets the reduced-tier budget. | **Partly met. Frame time and load time on real hardware are pending your runs.** | The hardware-independent budgets are met at M1 load: draw calls, triangles, JS size, transfer, textures and memory (section 3). RH-2 and RH-3 are not available (decision 2). |
| 2 | Zero serious or critical axe findings; keyboard and reduced-motion checklists pass. | **Partly met** | No axe findings inside the lab in any of 7 page states. 2–3 serious findings are in the shared site sidebar: white letters on some coloured fallback logo tiles, which appear only when an external logo fails to load (decision 3). Keyboard was tested for Tab, the arrow keys and Home only. Pan (Shift+arrows), zoom (+/−), the full focus order, a screen reader by hand, and the section 6 reduced-motion visuals (still water, instant camera cuts) were not tested (section 4). |
| 3 | Context loss and no WebGL reach drawing mode with an explanation; reduced motion alone never triggers drawing mode. | **Met** | `scripts/paths.mjs`: all 5 paths pass (section 5). |
| 4 | Zero critical and zero high vulnerabilities in production and build dependencies. | **Partly met** | `npm audit`, production and build tools: 0. `pip-audit` on the pinned pipeline packages: 0. Both run in CI. GitHub's own vulnerability alerts (Dependabot alerts) are turned off for the repository, so that scan cannot run until you turn them on (decision 4). |
| 5 | All licences permissive and listed; attribution texts in the UI and `CREDITS.md`. | **Not met until decision 1** | 153 packages checked by `scripts/licenses.mjs`. Every package that ships to visitors is MIT. One build-only tool, `lightningcss` (MPL-2.0), is outside the allow-list, and the CI licence job fails on it. Attribution texts are in the footer and `CREDITS.md`; the plan's Sources panel and `sources.html` are not done (sections 6 and 7). |
| 6 | Reproducible build verified in CI. | **Met** | The GitHub Actions job "Committed build is up to date" runs `npm ci` and `npm run build`, then fails on any difference from `field-lab/`. It has passed on every push since CI was enabled for this branch. |

## 2. What changed in this gate

- **Smoothness, from your G3 request** (5b6570f):
  - The picture-quality tier steps down by measured frame time.
  - The 3D view redraws only when needed under reduced motion and stops while off screen.
  - Drawing mode is the fallback.
  - The camera can be moved by keyboard.
  - `?load=m1` adds the placeholder load.
- **Drawing mode readability** (0a2e4e2):
  - Labels were about 7 px tall, and tops at the same depth were drawn over each other.
  - Markers are now numbered, with leader lines. Names and depths are an HTML list beside the drawing, and labels stay 13 px at any size.
  - The drawing's screen-reader description wrongly said "three formation tops". It now describes the numbered list.
- **Security** (75d2a20):
  - CSP added to the built page.
  - Pinned Python requirements.
  - Licence check.
  - Dependabot configuration.
  - Attribution texts from plan section 8 in the footer and `CREDITS.md`.
  - CI now runs on `claude/**` pushes.
- **Benchmark protocol** (7db642d, 2f5bd58, 58d73ed):
  - The full section 7 protocol, both in the page (`?bench=1`) and as a script.
  - Results in `docs/bench/`.
  - A CI regression job.
- The page now says Prototype G4 / Rev G4.

## 3. Performance (criterion 1)

### 3.1 Protocol

`src/app/bench.tsx` (in the page) and `scripts/bench.mjs` (the driver) follow plan section 7:
- **Warm-up and path:** 5 s warm-up, then a 30 s camera path through 5 waypoints: surface overview, rig close-up, underwater, subsurface with well and surface, and back. The path advances 1/60 s per rendered frame, so every device draws the same frames.
- **Runs:** 3 runs, each followed by a reduced-motion pass, each in a fresh browser context with a cold cache.
- **Per frame:** frame time; draw calls and triangles over the whole path (the maximum is reported); GPU timer queries where the browser offers them; textures and geometries.
- **Loading:** time to interactive over the N-2 profile (9 Mbps down, 1.5 Mbps up, 85 ms round trip), transfer by file type, and JS heap.
- **Memory:** 20 view switches, then a forced garbage collection; heap growth against the start.
- **Output:** machine, OS, browser and commit SHA, saved to `docs/bench/`.

The script serves files gzipped, as Vercel does, so transfer sizes are realistic. The local Python server used in G3 sent them uncompressed.

### 3.2 Hardware-independent budgets: met at Milestone 1 load

| Metric | Budget, full tier (reduced tier) | G3 scene, tier 0 | M1 load, tier 0 | M1 load, tier 2 |
|---|---|---|---|---|
| Draw calls, maximum over the path | ≤ 150 (≤ 100) | 23 | **55** | 53 |
| Triangles, maximum | ≤ 600k (≤ 300k) | 117k | **248k** | 201k |
| JS, gzipped: lab (lab plus site scripts) | ≤ 450 KB | 317 KB (397 KB) | 317 KB (397 KB) | 317 KB (397 KB) |
| Page transfer, cold | ≤ 3 MB | 0.88 MB | 0.88 MB | 0.88 MB |
| Textures in GPU memory | ≤ 128 MB (≤ 64 MB) | 1 texture | 1 texture | 1 texture |
| Heap growth after 20 view switches | < 10% | 6.6% | 4.8% | 3.1% |
| (the same, excluding V8 compiled code) | — | 1.1% | 0.7% | −2.0% |

The M1 load at the full tier fits even the reduced-tier budget (100 / 300k).

Notes:
- **Transfer:** the load run records transfer at the moment the scene is ready, before the sidebar images finish (PNG 37 KB there against 237 KB in every frame run). The full page is 0.88 MB, and 0.93 MB on CI. External partner logos cannot load in this container, so the real page is somewhat larger.
- **Textures:** the textures figure is three.js's count, not a byte measure. The scene's materials are untextured.
- **Memory:** met on the plan's own definition: raw growth 3.1–6.6%, against under 10%. Growth excluding V8 compiled code is extra information. Heap snapshots show that, beyond the first few switches, the growth is all compiled code (about 1 MB, the engine optimising), with no growth in the page's own objects from switch 20 to switch 80.

### 3.3 Frame time and load time in software rendering (for comparison only)

Container: Intel Xeon at 2.30 GHz, 4 vCPU, Chromium 158 with SwiftShader, 1280×720. These numbers are not comparable with the frame-time budgets.

| Case | p50 / p95, normal (median of 3 runs) | p50 / p95, reduced motion | Scene data loaded, N-2, cold (1 run) |
|---|---|---|---|
| G3 scene, tier 0 | 56.3 / 78.9 ms | 55.5 / 78.2 ms | 1.28 s |
| M1 load, tier 0 | 66.0 / 103.2 ms | 63.2 / 94.3 ms | 1.36 s |
| M1 load, tier 2 | 32.1 / 57.9 ms | 32.1 / 53.5 ms | 1.42 s |

What these show:
- The M1 placeholder load adds about 17% to frame time at the same tier.
- Tier 2 halves it, with about half the pixels (602×362 against 860×518).
- The spread across runs was small: p50 within about ±7%.
- "Time to interactive" here means the scene data has loaded. It is from one load run, and comes before shader compilation and the first frame: in the G3 frame runs, data was ready at 266–567 ms and the first frame drawn at 518–824 ms. Plan section 7 asks for 3 runs; only the frame timings had 3.
- GPU timer queries were not available in this container's Chromium. They do work on the CI runner (section 3.5).

The result files' `commit` field records the checked-out commit at run time. For the first two cases that is 75d2a20, but the build served was the working tree later committed as 7db642d, which has the same lab code.

Files:
- `docs/bench/g4-swiftshader-g3-tier0.json`
- `docs/bench/g4-swiftshader-m1-tier0.json`
- `docs/bench/g4-swiftshader-m1-tier2.json`

### 3.4 Real hardware: your runs are needed

> Superseded by section 13.6: use the new preview and the links given there. The `&tier=2` iPhone link below caused the blurry iPhone run (section 12).

No RH-1 (Iris Xe), RH-2 or RH-3 machine is available. As at G3, your laptop stands in for RH-1 and your iPhone for the phone tier. Your G3 runs used the G3 scene and the old 20 s path, so G4 needs the M1 load on the new protocol. On the preview, with each device on mains power and other apps closed:

1. **Laptop (Brave or Chrome), window at 1920×1080:** open `https://kerogenix-b6hwvg4xe-moussa-med.vercel.app/field-lab/?bench=1&load=m1`. Wait about 40 s for the results box (longer on a slow device), then press **Copy results**.
2. **iPhone (Safari), plugged in, screen on:** open `https://kerogenix-b6hwvg4xe-moussa-med.vercel.app/field-lab/?bench=1&load=m1&tier=2` and copy the results the same way.

Use a private window, so nothing is cached. The load time recorded is on your own network, not the N-2 profile, so it does not test the ≤ 4 s / ≤ 6 s budgets on its own.

Both devices are far above the reference classes, so a pass on them does not prove Iris Xe or iPhone 12 performance. That gap is the one you accepted at G3.

### 3.5 CI regression

The `bench-regression` job runs the protocol once in SwiftShader and compares the median frame time with `docs/bench/ci-baseline.json`. It fails if the new figure is more than 15% worse.

- **The first attempt didn't work.** On the GitHub runner the G3 scene ran at the 60 fps cap (16.7 ms), which would hide regressions.
- **Two fixes were tried and dropped:**
  - Uncapping the frame rate measured only how fast commands were queued (0.6 ms).
  - `gl.finish` returned before drawing had finished.
- **The job now runs the heaviest case:** M1 load, tier 0, 1920×1080. On the runner this gives p50 135.7 ms and p95 273.7 ms, well above the cap.
- **The baseline is committed:** `docs/bench/ci-baseline.json`, copied from that job's log (commit 58d73ed). The artifact store is blocked from this container, but the log is readable.
- GPU timer queries work on the runner's Chromium (GPU p50 132.4 ms) but not in this container's headless Chromium.
- **The comparison has not run yet.** The baseline was committed after that run, so the first real comparison happens on the next push. Each job does 1 run, not the plan's 3, so it may fail on noise.

## 4. Accessibility (criterion 2)

`scripts/a11y.mjs` (result in `docs/field-lab/g4/a11y.json`) uses axe-core 4.14.1. It checks WCAG 2.0/2.1/2.2 A and AA and best practice in 7 states: desktop light and dark 3D, dark with reduced motion, drawing mode light and dark, phone 3D, and phone drawing mode. axe-core is MPL-2.0, so it is installed only for the run and never added to `package.json`.

| Check | Result |
|---|---|
| axe findings inside the Field Lab | **0** in every state |
| axe findings elsewhere on the page | 2–3 serious `color-contrast` findings in the **shared site sidebar**: white letters on green or yellow fallback logo tiles (2.96–3.52:1 against 4.5:1, from axe's messages in the first audit run; `a11y.json` keeps only the element names). The tiles are `aria-hidden` and appear only when an external logo fails to load. The site script `assets/js/petropath.js` produces them, not the lab. A fix has been suggested as a separate task, so the site's look is not changed in this gate. |
| Drawing-mode labels | At least **6.15:1** in both themes. Measured from pixels, with the text fill hidden and its halo kept, because axe cannot judge SVG text. Labels are set at 13 px (a 17 px text box). |
| Keyboard | Tab reaches the 3D view, with a visible solid outline. Arrow keys move the view, and Home restores it exactly (compared by screenshot). View buttons, inspector buttons, the reduced-motion switch and the exaggeration slider are native controls. |
| Reduced motion | The choice survives a reload (`localStorage`). The URL `?motion=` and the OS setting are respected. |
| Touch targets | At least 44 px (from 5b6570f); no sideways scrolling at 390 px wide. |

Not tested: pan (Shift+arrows) and zoom (+/−) keys; the focus order tab by tab beyond reaching the 3D view; a screen reader by hand (names were checked only through axe); and the section 6 reduced-motion visuals (still water, instant camera cuts, static chevrons), beyond the scene staying in 3D. **Update (section 13.9): all of these are now tested except the screen reader and the chevrons.**

## 5. Failure handling (criterion 3)

`scripts/paths.mjs` (result in `docs/field-lab/g4/paths.json`), in SwiftShader:

| Path | Result |
|---|---|
| WebGL 2 unavailable | Drawing mode with "WebGL 2 is not available". No "Try 3D again" button. **Pass** |
| Graphics context lost twice | The first loss remounts the 3D view. The second goes to drawing mode with "lost its graphics context", plus a retry button. **Pass** |
| Start-up probe fails on a slow device (CPU slowed 20×, M1 load) | Drawing mode with "drew the 3D view too slowly … even at low quality". **Pass** |
| User choice, by URL and by button; "Try 3D again" | All three work. **Pass** |
| Reduced motion alone, OS setting plus `?motion=reduce` in the URL (the switch was not clicked), G3 and M1 load, past the 9 s probe | Stays in 3D. In software rendering the quality drops to tier 2 as designed. **Pass** |

## 6. Security and licences (criteria 4 and 5)

- **CSP** (`vite.config.ts`, added to the built page only, because the dev server needs inline scripts):
  - **Scripts:** `script-src 'self'`; the inline theme script is allowed by its SHA-256 hash. The site's one inline `onerror` handler, which swaps in the fallback logo tile, is allowed by its exact hash under `'unsafe-hashes'`. That hash is read from `petropath.js` at build time.
  - **Blocked:** `unsafe-eval`, WebAssembly and workers (`worker-src 'none'`); `object-src 'none'`.
  - **Connections:** `connect-src 'self'`.
  - **Styles:** `'unsafe-inline'` is allowed for styles only, because the site script writes style attributes.
  - **Images:** `img-src` allows any `https:` host, because the sidebar shows logos from many sites. So images can still contact any https host: the policy would not stop data leaking through an image request if markup were ever injected. The page builds no HTML from data, so that risk is low. *Correction 2026-12-17 (independent review): the shared site sidebar script (`assets/js/petropath.js:121`) builds HTML from first-party `data.js` without escaping; first-party data, so the risk stays low, but the statement was inaccurate.*
  - **Checks:** a browser check across the 3D view, drawing mode, the phone menu and M1 load found 0 policy violations, with the logo fallback still working. `tests/csp.test.ts` checks the built page. The Vercel preview serves the policy.
- **Vulnerabilities:**
  - `npm audit --audit-level=high` reports 0 vulnerabilities, build tools included. The CI step previously covered production packages only; it now covers both.
  - `pip-audit 2.10.1` on `field-lab-source/pipeline/requirements.txt` finds no known vulnerabilities. The file is new and pins numpy 2.5.3, pandas 3.0.5, pyproj 3.8.0, scipy 1.18.1, Pillow 13.0.0 and pytest 9.1.1. The container has a distribution build of Pillow (13.0.0.post1), so the pin uses the matching PyPI release.
  - `.github/dependabot.yml` sets weekly checks for npm, pip and GitHub Actions. They start only once the file is on `main`.
- **Licences:** `scripts/licenses.mjs` checks every package in the lockfile against plan section 8's allow-list. For packages with no licence field it reads a LICENSE file, which applies to `webgl-constants`: an MIT LICENSE file, and it is not in the bundle.
  - Results: MIT 107, Apache-2.0 28, ISC 4, BSD-3-Clause 2, and **MPL-2.0 12**: `lightningcss` and its per-platform builds, the CSS minifier Vite 8 requires.
  - Only 13 packages have code in the built page (`scripts/bundle-packages.mjs`), all MIT: react, react-dom, scheduler, use-sync-external-store, three, @react-three/fiber, @react-three/drei, its-fine, suspend-react, react-use-measure, zustand, three-stdlib and @babel/runtime.
  - drei installs an old Rapier, MediaPipe and hls.js, but none of them reach the bundle.
- **Attribution:**
  - The footer and `field-lab-source/CREDITS.md` carry the three texts from plan section 8. The Volve text includes the partners' names, the changes Kerogenix made and the no-endorsement sentence. The regulator text includes the NLOD 2.0 and FactPages links and the changes made. The EMODnet text is the exact statement, with the layer `emodnet__mean`.
  - The plan also lists the site's `sources.html`, which is generated from the site's own data files. Adding the lab there would show it on the live site, so it is deferred to the G5 release (section 9).

## 7. Deviations from the plan

| Plan | Done instead | Why |
|---|---|---|
| CI benchmark on the G3 scene at 1280×720 | M1 load, tier 0, 1920×1080 | The light case sits at the 60 fps cap on the runner (section 3.5) |
| RH-1, RH-2, RH-3, RH-M1 and RH-M2 runs | Your laptop and iPhone as stand-ins; RH-2 and RH-3 not run | No reference hardware is available; you accepted the gap at G3 |
| GPU timer queries | Implemented; recorded on the CI runner, not in this container | They appear in results from browsers that offer the extension |
| `sources.html` entry | Deferred to G5 | Avoids exposing the prototype on the live site |
| A "Sources" panel in the lab | Not built | The inspector already names each object's source; a panel is G5 work |
| Licence PDF snapshot in `pipeline/raw/` | A text snapshot is in `docs/field-lab/g1/licence-snapshot.md`; no PDF | The raw folder is not in this repository (G1 rule) |
| CSP with styles "from Google Fonts only" | Inline styles, any-https images and one hashed inline handler also allowed | Needed by the shared site script and sidebar (section 6) |
| 3 runs for load metrics | 1 load run; 3 frame runs | Kept the run time down; load time on real devices comes from your runs. **Resolved in section 13.9:** 3 load runs per tier for the new look |

## 8. Data and security rules kept

- No raw Volve data was added to this repository.
- No value was adjusted to fit another source.
- Synthetic placeholder geometry is labelled on screen ("Load test: grey and orange shapes are placeholders at Milestone 1 scale, not Volve data").
- No secrets or tokens were used or stored.
- Pages that use physics would need their own CSP (ADR-002); the lab page allows no WebAssembly.

## 9. Decisions requested

1. **`lightningcss` (MPL-2.0, build only).** Approve it as an exception, so the CI licence job can pass? MPL-2.0 is file-level copyleft. It covers the tool's own files and puts no terms on the CSS it produces. It is not shipped. The alternative is a different CSS minifier, which means a Vite configuration change.
2. **Missing reference hardware.** RH-2 (low-end) and RH-3 (Mac, ≤ 16.7 / ≤ 25 ms) cannot be run. Do you accept judging criterion 1 on your laptop against the RH-1 budget (≤ 20 / ≤ 33 ms) and your iPhone against tier 2 (≤ 33 / ≤ 50 ms), with load time judged from the N-2 runs here (section 3.3)?
3. **Shared sidebar contrast.** Accept it as outside the lab for this gate? The suggested separate task would darken the fallback tile colours site-wide.
4. **Dependabot alerts.** Turn them on in the repository settings (GitHub → Settings → Code security). This session cannot.
5. **Sources placement.** Defer `sources.html` and the Sources panel to G5?
6. **Untested accessibility items** (section 4). Accept them as open for G5, or should I test them before G4 closes?
7. **Budgets.** Plan section 7 says budgets are confirmed or revised at G4. I propose keeping all of them unchanged: the M1 load uses at most 49% of the draw-call budget and 39% of the triangle budget at tier 0 with the new look (section 13.3; 37% and 41% with the old look). Frame time is confirmed only once your device runs are in.

Then: run the two benchmarks in section 13.6.

## 10. Independent review of this report

A separate reviewer checked this report against the result files, the scripts and the plan. It edited nothing. Its numbers check found the figures correct, apart from those listed below. All of its points were applied:

- **Verdicts toned down:**
  - Criterion 2 → partly met. Pan, zoom, focus order, a screen reader and the reduced-motion visuals were not tested.
  - Criterion 4 → partly met. Dependabot alerts are off.
  - Criterion 5 → not met until decision 1.
- **Memory:** the plan's own definition is already met (raw growth 3.1–6.6%), so the memory decision was removed.
- **Reference hardware:** RH-3 (Mac) is not low-end, so the hardware decision now names RH-2 and RH-3 and their budgets.
- **Device runs:** your runs will not give an N-2 load time. They need a private window.
- **Transfer:** the 0.69 / 0.88 MB difference is the sidebar images loading after the scene. The table now uses 0.88 MB.
- **Load time:** "time to interactive" is the scene data loading (1 run), not the first drawn frame.
- **Run spread:** about ±7%, not ±5%.
- **CI regression:** the comparison has not yet run against its baseline.
- **Labels:** 13 px type in a 17 px box.
- **JS budget:** it includes the site scripts (397 KB in total).
- **Deviations added to section 7:** the CSP, the Sources panel, the licence PDF snapshot, and 1 load run.

## 11. Your laptop at Milestone 1 load, 2026-12-16

Lenovo Legion 7i Gen 10 (RTX 5060 laptop GPU), Windows, Brave, on the preview at commit 58d73ed with `?bench=1&load=m1`. Tier 0, no automatic quality changes. Raw result: `docs/bench/g4-owner-laptop-m1.json`.

| Metric | Budget (RH-1) | Your laptop | Verdict |
|---|---|---|---|
| p50 / p95 frame time | ≤ 20 / ≤ 33 ms | **6.1 / 6.2 ms** | Pass, with a large margin |
| GPU time per frame, p50 / p95 | — | **2.29 / 3.31 ms** (1,799 timer samples) | The graphics card is busy about 37% of each frame |
| Draw calls / triangles, maximum | ≤ 150 / ≤ 600k | 55 / 248k | Pass; identical to the container runs, as expected |
| Page transfer | ≤ 3 MB | 0.998 MB (JS 418 KB as sent) | Pass |
| Scene data loaded | ≤ 4 s on N-2 | 2.9 s on your own network | Not an N-2 measurement; see below |

How to read it:
- **The frame time is the screen's refresh limit, not the scene's cost.** 6.1 ms is about 165 Hz, as at G3. The GPU timer shows the real drawing cost: 2.3 ms per frame.
- **This is a far stronger machine than RH-1** (Iris Xe). Under the accepted gap (decision 2), it shows the scene is not near any limit on a capable laptop. It does not prove Iris Xe performance.
- **Window size:** the window was 1463×752 at a pixel ratio of 1.75, so the canvas was 1506×947 device pixels, not the protocol's 1920×1080 at ratio 1. The pixel count is about 69% of 1920×1080, which does not change the verdict.
- **Runs:** one run with no reduced-motion pass. The in-page benchmark does one pass at a time.
- **Load timing:** "first frame" (2.26 s) comes before "scene data loaded" (2.91 s), because the 3D canvas starts drawing before the scene data arrives. That figure measures an empty view, and will be fixed in the benchmark to count only frames that include the scene.
- **Load time against the budget** is judged from the N-2 runs here (1.28–1.42 s, section 3.3), plus about 1 s of compilation and first drawing.

Still needed: the iPhone run (section 3.4).

## 12. Your iPhone at Milestone 1 load, 2026-12-16

iPhone 17, iOS 27, Safari, on the preview at commit 58d73ed with `?bench=1&load=m1&tier=2`. The `&tier=2` came from my instructions and forced the lowest quality tier. Your comment: "for iPhone it did poorly". Raw result: `docs/bench/g4-owner-iphone-m1.json`.

| Metric | Budget (tier 2) | Your iPhone | Verdict |
|---|---|---|---|
| p50 / p95 frame time | ≤ 33 / ≤ 50 ms | **17 / 17 ms** | Pass. This is Safari's 60 fps limit; no frame was slower than it |
| GPU time per frame | — | Not available (Safari has no GPU timer) | — |
| Draw calls / triangles, maximum | ≤ 100 / ≤ 300k | 53 / 201k | Pass |
| Page transfer | ≤ 3 MB | 0.75 MB | Pass |
| Scene data loaded | ≤ 6 s on N-2 | 1.0 s on your network | Not an N-2 measurement |

How to read it:
- **Speed passed; the picture was the problem.** Tier 2 drew at a fixed pixel ratio of 0.7. On a 3× screen the 3D view (342×467 points) was drawn at **238×327 pixels** and stretched over about 1026×1401 screen pixels, about 1/18 of the screen's pixels. That looks very blurry, and is the likely cause of the poor result.
- **The fixed 0.7 was a design fault in tier 2**, not a result of the phone being slow. With automatic quality, a phone holding 60 fps stays at tier 0 and never sees it.
- **Fix (this commit):** tier 2 now draws at a pixel ratio of 1 on screens of ratio 1.5 or more (0.7 stays for ratio-1 screens). On an emulated 402×754 3× screen, tier 2 now draws 342×467 pixels, twice the pixels of before; tier 0 draws 684×934.
- **Benchmark fix (this commit):** "first frame" now counts only frames drawn after the scene data has loaded (section 11).
- **Geometry count:** 137 here against 68 on your laptop. I have not explained this yet. Changing tier rebuilds the ocean, but that accounts for one geometry, not 69. To check at the rerun.
- **Browser string:** Safari on iOS 27 reports "iPhone OS 18_7" with "Version/27.0". Apple freezes the OS number in this string, so it does not mean the phone is on iOS 18.

Still needed: a rerun on the iPhone at automatic quality; see section 13.6 for the link.

## 13. Quality pass after your review, 2026-12-16

You compared the lab with the public repository MatinShahin/digital-oil-field (MIT licence, three.js r128) and said the overall quality was poor. I agreed: our scene was a few boxes on an open ocean, with no shadows, flat lighting and a reservoir surface with sawtooth edges. You chose a **dark cut-away block** and a **take-apart mode** for the rig. I read your choice as the presentation work plus take-apart, without the production timeline, which would be a separate scope change.

Nothing was copied from that repository. Its code and images are not in ours. We took three ideas: the cut-away block, see-through rock, and taking a machine apart. Its README calls its field, production model and sensor data "illustrative", not a real asset. Nothing like that was added here.

### 13.1 What changed

| Area | Before | Now |
|---|---|---|
| Framing | Open ocean to the horizon, light background | A 2.4 × 2.4 km block, 3.3 km deep, on a base, against a dark background. Views: **Overview** (new default), **Rig**, **Subsurface** |
| Rock faces | None | See-through ("X-ray") faces. Their top follows the EMODnet seabed and an orange line follows Top Hugin, both sampled along each face. Below Top Hugin the face is near-solid down to the block's base. That fill is visual only: it does not show the reservoir's thickness |
| Reservoir | Pale blue ramp, sawtooth edges | Depth colour ramp (deep blue → teal → orange for the shallowest part), cut cleanly at the block edges |
| Light | Sky shader, one sun, fog | Sun with shadows and image-based light (top tier only), fill light, tone mapping. No fog |
| Sea | Flat-coloured waves over 24 km | Lit waves (reflection and sun glint) over the block only |
| Rig | About ten boxes and a wireframe cone | 13 named parts: truss legs, spudcans, jacking houses, hull, process modules, cantilever, drill floor, derrick, living quarters, helideck, cranes, flare boom (animated flame) and lifeboats |
| Take-apart | — | **Take apart** in the rig inspector. Parts spread out and are labelled; the list highlights a part and explains it. Instant under reduced motion |
| Storage ship | Flat slab | Hull with bow, deck, accommodation, bridge, funnel and deck piping |
| Labels | None in the 3D view | Labels for the rig, ship, sea level, seabed, Top Hugin and F-12. Clicking a label selects the object. Overlapping labels move apart |

### 13.2 Data honesty

- **The block's extent was chosen from the data.** The Top Hugin grid covers every face of the block completely. A unit test checks this, as well as the seabed coverage, and that Top Hugin at the F-12 pick still matches the G2 tie within 0.5 m.
- **The rock faces carry no layer boundaries.** Formation tops are known only where F-12 crosses them, so none are extended across the faces. The face colour and grain are labelled visual. A new inspector entry, "Rock between the seabed and the reservoir", says so, including that the fill below Top Hugin does not show the reservoir's thickness.
- **Base Hugin is not drawn** across the block. Only its pick on F-12 exists in our data. *Correction 2026-12-17 (independent review): wrong for the data. The official Base Hugin depth grid is in the approved G1 archive (186,756 nodes); only the G1 sample omitted it. See `docs/reviews/g4-independent-engineering-review.md` section 5.*
- **Rig parts.** Three parts carry cited figures: the legs (spacing and length), the hull (plan size, cited but not yet confirmed) and the drill floor (height). Their other features are schematic. The other ten parts are a generic jack-up arrangement, and each part's text says it is schematic. The rig inspector says the same.
- **Storage ship.** Length and beam are cited; everything else is schematic. It now sits inside the block, north-west of the rig and about 0.9 km away (before: about 1.6 km), because the block replaced the open sea. The distance is illustrative too. Its position was already illustrative (assumption A12, still open).
- **The dark palette is fixed** and does not follow the site's light/dark theme, so the model reads the same everywhere. The rest of the page keeps the site's identity.

### 13.3 Performance

The first build of the new look was too heavy: in software rendering, tier 2 ran at 56 ms and tier 0 at 126 ms per frame, with 98 and 139 draw calls (budgets 100 and 150). Four fixes:

1. **Merged meshes.** Each rig part and the ship are merged into one mesh at load, with their colours kept. Draw calls fell by about half.
2. **Cropped surfaces.** Clipping planes throw pixels away after drawing them, so the full 10 km seabed was still being drawn outside the block. The seabed and Top Hugin meshes are now cut to the block before drawing; clipping only trims the edge cells.
3. **Image-based light and shadows at the top tier only.** In software rendering the image-based light alone cost about 35% of tier 2's frame time (50 → 32.6 ms in a single run).
4. **The M1 placeholder's second horizon** follows the same wireframe rule as the real horizons: top tier only.

Software rendering (SwiftShader), 1280×720, plan section 7 path. The new look has 2 runs per case, without the reduced-motion and memory passes; a full run takes about 13 minutes here. These numbers are for comparison only and are not reference hardware.

| Case (M1 load) | Before (median of 3): p50 / p95 ms | Before: draw calls / triangles | Now (2 runs, range): p50 / p95 ms | Now: draw calls / triangles |
|---|---|---|---|---|
| Tier 0 | 66.0 / 103.2 | 55 / 248k | **124–128 / 292–331** | 73 / 233k |
| Tier 2 | 32.1 / 57.9 | 53 / 201k | **30–35 / 58–62** | 56 / 175k |
| Scene data loaded on N-2 (1 run each) | 1.36 s (tier 0) | — | **3.05 s (tier 0), 1.54 s (tier 2)** | — |

Two runs do not make a median, so ranges are shown. Tier 2 is about the same as before, within run-to-run spread. The tool's summary field reports the faster run (124.3 and 30.4 ms).

Raw results: `docs/bench/g4q-swiftshader-m1-tier0.json` and `g4q-swiftshader-m1-tier2.json`. The G3-load case was not rerun.

- **Hardware-independent budgets are still met.** At M1 load the scene uses 73 of 150 draw calls (49%) and 233k of 600k triangles (39%) at tier 0, and 56 of 100 draw calls and 175k of 300k triangles at tier 2. Decision 7 quoted 37% and 41% for the old look; the draw-call share is now higher but still within budget.
- **Tier 0 costs more than before in software rendering**, because of shadows and image-based light. They are usually much cheaper on a graphics card; your laptop run will test this.
- **Load time at tier 0 rose to 3.05 s on N-2** (one run), against the ≤ 4 s budget. Transfer did not change (0.73 MB), so the extra time is start-up work on the main thread, probably preparing the image-based light and compiling more shaders. It is within budget but with less margin; section 11's estimate of "1.28–1.42 s plus about 1 s" no longer holds. A device that cannot keep up drops to tier 1 or 2 automatically, as before.
- **The CI regression check fails until it is re-baselined.** It compares tier 0 frame time with the old look's baseline. The first CI run of the new look (a55f643) also stopped early: the memory pass clicked a "Surface" button, which is now called "Rig". The script is fixed. Once you approve the new look, I will take the new baseline from the CI log, as at commit 58d73ed.
- **Memory (heap growth)** was not rerun locally. Tier 0 has since been measured on CI (13.10); tier 2 on the new look is still unmeasured.

### 13.4 A bug found and fixed in the quality probe

During start-up, frames longer than 250 ms were treated as pauses and ignored. On a very slow device every frame is that long, so the probe never decided and the device never fell back to drawing mode. The new scene exposed this under the 20× CPU slowdown test. During start-up, frames up to 1 s now count. After start-up the 250 ms rule stays, so pauses and on-demand gaps are still ignored.

### 13.5 Checks rerun on the new look

| Check | Result |
|---|---|
| Unit tests | 27 / 27 pass (6 new: block coverage, the height sampler, the G2 tie through the sampler, mesh cropping, the well inside the block) |
| axe, 7 page states | 0 findings in the Field Lab; keyboard and persistence pass (`docs/field-lab/g4/a11y.json`). The 6.15:1 contrast figure is for the drawing-mode labels only |
| axe, take-apart state | 0 findings, with the parts list open and a part focused. Run separately; not recorded in `a11y.json` |
| New 3D labels | Not measured from pixels. By calculation, their light text (#f2efe8) on an 82%-opaque dark box stays above 9:1 even over the white hull; axe leaves colour contrast over the canvas as "needs review" |
| Failure paths | 5 / 5 pass (`docs/field-lab/g4/paths.json`) |
| Typecheck | Pass |

Not yet rerun: the CSP browser check, heap growth at tier 2, the G3-load benchmark, and your two devices. CI with the script fix and tier-0 heap growth have since run (13.10).

### 13.6 What I need from you

1. **Approve the new look** in place of the G3 look, or tell me what to change.
2. **Rerun the benchmark on both devices**, with automatic quality on: `https://kerogenix-lv81pdre1-moussa-med.vercel.app/field-lab/?bench=1&load=m1&adaptive=1`, on the laptop and on the iPhone. Without `&adaptive=1` the benchmark runs at a fixed top tier.
3. **Allow the CI baseline to be re-taken** from the first CI run of the approved look.

### 13.7 Earlier statements this section replaces

- **Header:** the preview and commit list (new preview: `kerogenix-lv81pdre1-moussa-med.vercel.app`, commit c1b0158; the lab build is unchanged since).
- **Section 3.2:** lab JavaScript is now about 323 KB gzipped (was 317). At tier 0 the scene uses 6 textures (environment light, shadow map, rock grain), so "materials are untextured" no longer holds. Heap growth was not rerun.
- **Section 3.4:** replaced by 13.6.
- **Decision 7:** updated above to the new shares.
- **Section 11:** the load-time estimate is replaced by 13.3.
- **Section 12:** its rerun link becomes the one in 13.6.

### 13.8 Independent review of this section

A subagent checked section 13 against the code, tests and result files. Its 8 required fixes are applied:
- the device link needs `&adaptive=1`;
- 2-run results are shown as ranges, not medians;
- load time added;
- the rig counts three cited parts, not four;
- the 6.15:1 figure applies to drawing mode only;
- the cost of shadows on a graphics card is now a hypothesis, not a claim;
- stale earlier statements are marked;
- the fill below Top Hugin is labelled visual.

Its 3 optional fixes are also applied: the ship's position, the reference README's own word "illustrative", and a code comment.

### 13.9 Open items closed after the review

**Load time, 3 runs (closes the section 7 deviation).** `bench.mjs` gained `--load-runs` and `--load-only`. With an even number of runs, its median is now the mean of the two middle runs (before, it took the faster one). Results at M1 load, N-2 network, cold cache, software rendering:

| Tier | Scene data loaded, 3 runs | Median | Budget |
|---|---|---|---|
| 0 | 2.77, 2.71, 2.70 s | **2.71 s** | ≤ 4 s (RH-1) |
| 2 | 1.30, 1.27, 1.27 s | **1.27 s** | ≤ 6 s (tier 2) |

Raw results: `docs/bench/g4q-load-m1-tier0.json` and `g4q-load-m1-tier2.json`. Page transfer was 0.93 MB, against 0.73 MB in the single run in 13.3, because more of the sidebar images arrived before the scene was ready. These figures replace that single 3.05 s run. As before, "scene data loaded" comes before the first drawn frame, and this container's CPU is not reference hardware.

**Accessibility items from section 4.** A new script, `scripts/a11y-extra.mjs`, writes its results to `docs/field-lab/g4/a11y-extra.json`. All 3 checks pass:

| Check | Result |
|---|---|
| Pan and zoom keys | Shift+→ ×4 changed 46% of the picture; + ×4 and − ×4 changed 74% each. After panning, Home restored the view exactly (0% difference) |
| Focus order | 3D view → Overview → Rig → Subsurface → vertical exaggeration → reduced motion → Show as a drawing → the 9 objects → Take apart. Tab then leaves the lab normally (no trap) |
| Reduced motion | Over 2 s nothing in the picture changed (sea and flame still). The camera cut to Subsurface and the take-apart were both complete within 150 ms |

Limits:
- The full-motion comparison changed only 0.03% of the picture in 2 s. The sea and flame are small in the Overview, so this proves stillness under reduced motion but is a weak check that motion runs otherwise.
- **Still not tested:** a screen reader by hand (VoiceOver or NVDA), and the static chevrons from section 6.

**CI regression comparison.** The run for c1b0158 failed before measuring: at 1920×1080 the top tier kept the browser busy enough that the page's "load" event did not fire within 30 s. The script now waits for the page structure and then for the scene. The comparison is in 13.10.

### 13.10 CI regression comparison, first full run (a163f5c)

The script fix worked: the `bench-regression` job on a163f5c measured the new look end to end and compared it with the committed baseline. It fails, as expected, because the baseline is the old look.

| Measure (GitHub runner, SwiftShader, M1 load, tier 0, 1920×1080, 1 run) | Old look baseline (58d73ed) | New look (a163f5c) | Limit |
|---|---|---|---|
| p50 frame time | 135.7 ms | 279.1 ms (+106%) | +15% |
| p95 frame time | 273.7 ms | 510.7 ms | — |
| GPU p50 | 132.4 ms | 276.6 ms | — |
| Draw calls / triangles | 55 / 248k | 73 / 233k | 150 / 600k |
| JS, gzipped (lab) | 317 KB | 323 KB | 450 KB |
| Page transfer | 0.93 MB | 0.93 MB | 3 MB |
| Heap growth after 20 view switches | 3.0% raw, −1.6% excluding compiled code | 4.1% raw, −1.4% excluding compiled code | < 10% |
| Scene data loaded (runner, no throttling) | 1.85 s | 1.61 s | — |

- The rise matches the local software-rendering runs (13.3): shadows and image-based light run at tier 0 only and are expensive without a graphics card. Tier 2 was unchanged locally.
- **Heap growth on the new look is now measured at tier 0** (closes that part of the open item in 13.3): 4.1% raw against the old look's 3.0% on the same runner, within the plan's under-10% budget. Tier 2 on the new look is still unmeasured.
- Other jobs in the same run: build-test, python-audit and accessibility pass; licences fails on lightningcss (decision 1).
- All figures here are from 1 run in software rendering on a CI machine. They are not real-device frame times.
- **Next step:** once you approve the new look, I copy this run's figures into `docs/bench/ci-baseline.json`, as at 58d73ed. Until then the job stays red on purpose.

Source: GitHub Actions run 49936231086 (https://github.com/moussamed06/Kerogenix/actions/runs/49936231086), job `bench-regression`; the other jobs' results are on the same run page.

**Independent review of 13.10 and the published summary.** A subagent checked both against the result files, the CI log and the code. Applied: the baseline heap figure (3.0%, not a dash), the stale preview link in 13.6 and 13.7, the open-item notes in 13.3 and 13.5, the single-run caveat and the run link. The summary doc received the same fixes and its wording fixes.

## 14. Your iPhone on the new look, 2026-12-17

Run on the preview `kerogenix-lv81pdre1` (commit c1b0158) with automatic quality, M1 load. Raw result: `docs/bench/g4q-owner-iphone-m1-adaptive.json`.

| Measure | iPhone 17, Safari 27 | Budget for the phone tier |
|---|---|---|
| Quality tier at the end | **0 (top)**: the run ended at the top tier (the file records only the final tier) | — |
| p50 / p95 frame time | 17 / 17 ms | ≤ 33 / ≤ 50 ms |
| Canvas | 682×934 pixels at 2× (341×467 CSS pixels) | — |
| Draw calls / triangles, maximum | 73 / 233k | ≤ 100 / ≤ 300k |
| Scene data loaded / first frame | 1.67 s / 3.08 s, on your own network | ≤ 6 s (on N-2) |
| Transfer | 0.76 MB | ≤ 3 MB |

- **It passes the phone budget while at the top tier**, with shadows and image-based light on. 17 ms is Safari's 60 fps cap, so the real headroom is unknown.
- The picture is sharp this time: 2 pixels per CSS pixel, against the blurry 238×327 canvas of the forced tier-2 run (section 12).
- Safari freezes its user-agent string, so "iPhone OS 18_7" in the file does not reflect iOS 27.
- As at G3, the iPhone 17 is far above the iPhone 12 reference class (accepted gap, decision 2). The new look on your laptop has not been run yet.

## 15. Phone preset (your choice, 2026-12-17)

After your iPhone run you asked for separate desktop and phone tiers, and chose a **lighter phone preset**: the same objects and data, with lighter rendering on phones. This is performance tuning, not new content.

| | Desktop and tablet | Phone |
|---|---|---|
| Starting quality | High (tier 0) | Medium (tier 1) |
| Highest quality allowed | High | Medium: never steps up to High |
| High-only detail: shadows, image-based light, rock-grain texture on the block faces, grid lines on the seabed and Top Hugin | Yes, at High | No (the picture is visibly plainer) |
| Resolution at Medium | 1 pixel per CSS pixel | Up to 1.5 pixels per CSS pixel (sharper than desktop Medium, below the 2× of High) |
| Steps down automatically if slow | Yes | Yes |

- **What counts as a phone:** a touch-only screen (no mouse hover) whose short side is 600 CSS pixels or less. Tablets and touch laptops keep the desktop preset. `?device=phone` or `?device=desktop` in the address forces one or the other.
- The quality note under the 3D view says so on phones: "Picture quality: Medium (phone setting: lighter detail, no shadows; lowered further if needed)". After a step down it reads "Low (…)".
- The benchmark result now records `preset` (phone or desktop). Phone benchmarks now start at Medium, so they are not comparable with section 14 unless `?device=desktop` is added. Without `&adaptive=1`, a phone benchmark stays at Medium and never steps down.
- **Why:** your iPhone ran the full top tier at the 60 fps cap, so this is not needed for speed on your phone. It is expected to save battery and heat (not measured), and gives weaker phones (the iPhone 12 class we cannot test) more headroom.
- **Section 14 still stands** as the measurement of the top tier on your iPhone. With this preset, phones no longer reach that tier unless `?device=desktop` is used.

**Checks** (emulated iPhone 15 in Chromium; real-device timing still to come):

| Check | Result |
|---|---|
| Emulated iPhone, automatic | Medium; canvas 499×630 for a 333×420 CSS-pixel view (1.5×) |
| Same, `?device=desktop` | High; 666×840 (2×) |
| Laptop 1280×720 | High; 860×518, unchanged |
| Unit tests | 30 / 30 pass (3 new: overrides, phone detection including iPad and laptop, resolution per tier) |
| Failure paths | 5 / 5 pass (`paths.json`, rerun) |
| axe, 7 page states including 2 phone states (390×844, touch emulation, 1× pixels) | 0 findings in the Field Lab (`a11y.json`, rerun). The phone preset is very likely active there but not recorded, and the 1.5× resolution was not exercised |
| Typecheck | Pass |

**Independent review of sections 14 and 15.** A subagent checked both against the code, tests and result files; every number matched. Applied: the list of what phones lose (also rock grain and grid lines, not only shadows), and the on-screen note now says "lighter detail"; battery saving marked as not measured; phone benchmark comparability; "ended at" the top tier; the limits of the axe phone states; decision 2 wording in the summary doc.

## 16. New look approved; CI baseline re-taken, 2026-12-17

You approved the new look with the phone preset in place of the G3 look, and allowed the CI baseline to be re-taken.

`docs/bench/ci-baseline.json` now holds the `bench-regression` result of GitHub Actions run 49998407690, commit d318592, the approved build. It was copied from the job log, as before.

| Measure (GitHub runner, SwiftShader, M1 load, tier 0, 1920×1080, 1 run) | Old baseline (58d73ed) | New baseline (d318592) |
|---|---|---|
| p50 / p95 frame time | 135.7 / 273.7 ms | 277.0 / 509.2 ms |
| GPU p50 | 132.4 ms | 274.9 ms |
| Draw calls / triangles | 55 / 248k | 73 / 233k |
| Heap growth after 20 view switches | 3.0% raw | 4.0% raw, −1.5% excluding compiled code |

- The new figure agrees with the first full run in 13.10 (279.1 ms), within 1%.
- From now on the check fails if tier-0 frame time on the runner rises more than 15% above 277 ms, that is above about 319 ms.
- The CI benchmark uses the desktop preset, so the phone preset does not change it.
- Scene data on the runner loaded in 3.42 s, against 1.61 s in the 13.10 run of the same look: runner load times vary between runs, and they are not used for any budget.

### 16.1 The committed-number check was unreliable; replaced by a same-runner comparison

The first CI run after the re-baseline (a298e79, documentation only, so the lab code was identical) measured **534 ms** against the new 277 ms baseline and failed. Its frame run took 20 minutes against about 11 minutes before: the runner itself was about half as fast. A third runner (Intel Xeon Platinum 8573C) drew the same build at the 60 fps cap at 1280×720. GitHub's runners differ too much for a committed number to be a reference.

Two fixes were tried:
- **A calibration workload** (a fixed WebGL drawing timed on the same runner, frame time divided by it). Not adopted: with 4 busy processes on this container the scene slowed 29% (25.1 → 32.4 ms) but the calibration did not move (135 → 132 ms).
- **Same-runner comparison, adopted** (55f8a4a, 5890ee6). The job checks out the approved build (the `commit` in `ci-baseline.json`, now d318592) and benchmarks it, then the new build, then the approved build again, all on one runner. It fails if the new figure is more than 15% above the mean of the two baseline runs. It uses GPU time per frame when all three runs report it (vsync does not cap it), else frame time. If a baseline frame time is under 18 ms (the 60 fps cap) and there is no GPU timer, it reports "inconclusive" as a warning instead of passing or failing silently. `scripts/bench-compare.mjs` does the comparison.

First run of the new check (run 50007797909, commit 5890ee6, AMD EPYC 9V74 runner, 4 cores, M1 load, tier 0, 1920×1080):

| | Approved build, run 1 | New build | Approved build, run 2 |
|---|---|---|---|
| GPU p50 | 392.7 ms | 392.1 ms | 396.8 ms |
| Frame time p50 | 385.0 ms | 404.0 ms | 390.8 ms |
| Draw calls / triangles | 73 / 233k | 73 / 233k | 73 / 233k |

- **Result: pass.** The new build's GPU time is −0.7% against the baseline mean; the two baseline runs differ by 1%. On this slow runner the same build measured 392 ms, against 277 ms on the runner that gave the committed figures: the comparison is now unaffected by that.
- New build's other checks: memory growth 3.3% raw (−1.6% excluding compiled code), JS 323 KB, transfer 0.93 MB; all within budget.
- **Cost:** the job now takes about 55 minutes on a slow runner (three runs at about 17 minutes each), against about 12 before. It runs in parallel with the other jobs and blocks nothing; it can be shortened later (for example two runs instead of three) if that is a problem.
- In the run for 55f8a4a the memory pass stalled once on a button click; it passed here. Watch for repeats.
- `ci-baseline.json` now names the approved commit; its figures are kept as a record and are not compared against.
- The CI step now prints the runner's CPU, so speed differences show in the log.

## 17. Owner decisions, 2026-12-17, and final verdicts

You answered: (1) the laptop rerun is not needed, "it run on phone so consider it great"; (2) Dependabot alerts are set; (3) the seven decisions in section 9 are approved as proposed.

| # | Decision | Outcome |
|---|---|---|
| 1 | lightningcss (MPL-2.0, build only) | Approved as an exception. `scripts/licenses.mjs` lists the 12 lightningcss packages at version 1.33.0 only, with the reason, so an upgrade is checked again. `licences.json` regenerated: 0 blocked, 12 approved; the CI licences job passed on c738dcb (run 50027094828) |
| 2 | Reference hardware | Criterion 1 is judged on your devices: laptop against RH-1, iPhone against the reduced-tier budget; RH-2 and RH-3 are not run |
| 3 | Shared sidebar contrast | Outside the lab for this gate; the separate site task stays suggested |
| 4 | Dependabot alerts | On. GitHub's alerts list now answers (it reported "disabled" before) with 0 open alerts. Dependabot scans only `main`, which does not yet contain the Field Lab's lockfile, so that 0 does not cover the lab yet; it will once the branch is merged |
| 5 | `sources.html` and the Sources panel | Deferred to G5 |
| 6 | Screen reader by hand, static chevrons | Left open for G5. Section 9 offered two options (accept as open for G5, or test before G4 closes); I read "approved" as the first. Say if you want them tested before G4 closes |
| 7 | Budgets (plan section 7) | Kept unchanged |

**Laptop on the new look: not measured.** Your laptop was measured on the old look (section 11: p50 6.1 ms at the 165 Hz cap, GPU 2.3 ms). You waived a rerun on the new look because the iPhone ran it at the top tier within budget (section 14). The new look's top tier adds shadows and image-based light; the RTX 5060 laptop is far above the iPhone in graphics power, so a problem there is unlikely, but it is an inference, not a measurement.

**Final verdict by criterion** (replaces section 1):

| # | Criterion | Verdict | Basis |
|---|---|---|---|
| 1 | Performance budgets at M1 load | **Met, under decision 2 and your waiver of the laptop rerun** | Hardware-independent budgets met (73 / 150 draw calls, 233k / 600k triangles, 323 / 450 KB JS, 0.93 / 3 MB, memory 3.3% / 10%). iPhone 17 on the new look at the top tier, before the phone preset: 17 / 17 ms against 33 / 50 ms; phones at the preset's medium tier were not measured on a device. Laptop: old look only, so desktop frame time on the approved look is inferred, not measured. Load on N-2: median 2.71 s (≤ 4 s) and 1.27 s (≤ 6 s), software rendering in the container, before the phone preset (tier 1 not load-tested). No low-end device tested (accepted at G3) |
| 2 | Accessibility | **Met, with decisions 3 and 6** | 0 axe findings in the lab in 7 states and in take-apart. 2–3 serious contrast findings remain on the page, in the shared sidebar, accepted under decision 3 (the plan criterion has no "in the lab" qualifier). Keyboard, focus order and pan/zoom pass; reduced motion passes except the static chevrons (untested). Screen reader and chevrons open for G5 |
| 3 | Failure handling | **Met** | 5 / 5 paths, rerun with the phone preset |
| 4 | Vulnerabilities | **Met, with decision 4** | npm audit 0 and pip-audit 0 on the lab's dependencies (both in CI). Dependabot alerts are on but scan only `main`, which does not yet hold the lab's dependencies |
| 5 | Licences and attribution | **Met, with decisions 1 and 5** | All shipped packages MIT; lightningcss approved as a build-only exception; attribution in the footer and `CREDITS.md`; Sources panel and `sources.html` deferred to G5. The CI licence job passed on c738dcb (run 50027094828) |
| 6 | Reproducible build in CI | **Met** | The build-test job passes on every push. Not every CI job has been green: bench-regression failed until the same-runner check (16.1), and licences until decision 1 |

Carried to G5: the Sources panel and `sources.html`, the screen-reader test and chevrons, a device timing of the phone preset, Dependabot coverage of the lab (after merge to main), assumption A11 (hull size not confirmed) and A12 (ship position illustrative), and the CI benchmark's length (up to about 55 minutes).

**Independent review of sections 16–17 and the summary doc.** A subagent checked them against the plan, the result files and the CI logs before this approval request. Applied: Dependabot covers only `main` (not yet the lab); `licences.json` regenerated; the CI licence result cited; criterion 1 marks desktop frame time on the approved look as inferred and the phone preset as unmeasured on a device; decision 6 reading stated; the sidebar findings and untested chevrons named under criterion 2; four criteria rest on decisions; timing and preview link corrected; stale lines in the summary doc fixed.
