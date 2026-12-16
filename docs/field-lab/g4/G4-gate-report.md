# G4 gate report: performance, accessibility and technical validation

**Status:** ready for owner review, 2026-12-16. **Not yet passable:** criterion 1 needs your laptop and iPhone runs at Milestone 1 load (section 3.4), and three items need your decision (section 9).
**Branch:** `claude/nice-goodall-8gvdoe`. **Preview:** https://kerogenix-b6hwvg4xe-moussa-med.vercel.app/field-lab/ (commit 58d73ed). Commits for this gate: 5b6570f, 0a2e4e2, 75d2a20, 7db642d, 2f5bd58, 58d73ed, plus this report.
**Scope:** checks on the G3 prototype plus un-styled Milestone 1 placeholder load (`?load=m1`). No new features. The physics architecture (`docs/field-lab/physics/`, approved 2026-12-16) adds nothing to the shipped lab.

**Terms:**
- **p50 / p95 frame time:** the time per frame that half / 95% of frames beat.
- **Draw call:** one batch the browser sends to the graphics card.
- **SwiftShader:** software rendering, with no graphics card. The plan uses it only for relative regressions, never for absolute budgets.
- **axe:** an automated accessibility checker.
- **CSP (Content-Security-Policy):** a list in the page that tells the browser which scripts and connections to allow.

## 1. Verdict by criterion

| # | Criterion (plan section 5, G4) | Status | Evidence |
|---|---|---|---|
| 1 | Section 7 budgets met on RH-1 and RH-3 at Milestone 1 placeholder load; RH-2 meets the reduced-tier budget. | **Partly met. Frame time and load time on real hardware are pending your runs.** | The hardware-independent budgets are met at M1 load: draw calls, triangles, JS size, transfer, textures and memory (section 3). RH-2 and RH-3 are not available. At G3 you accepted that low-end hardware will not be tested; section 9 asks whether that acceptance also covers this criterion. |
| 2 | Zero serious or critical axe findings; keyboard and reduced-motion checklists pass. | **Met for the Field Lab. 2–3 serious findings remain in the shared site sidebar.** | No axe findings inside the lab in any of 7 page states. Keyboard, focus, persistence and drawing-label contrast pass (section 4). The remaining findings are white letters on some coloured fallback logo tiles in the site-wide sidebar. Those tiles appear only when an external logo fails to load. |
| 3 | Context loss and no WebGL reach drawing mode with an explanation; reduced motion alone never triggers drawing mode. | **Met** | `scripts/paths.mjs`: all 5 paths pass (section 5). |
| 4 | Zero critical and zero high vulnerabilities in production and build dependencies. | **Met (one check not available)** | `npm audit`, production and build tools: 0. `pip-audit` on the pinned pipeline packages: 0. Both run in CI. GitHub's Dependabot alerts are turned off for the repository, so that scan cannot run until you turn them on (section 9). |
| 5 | All licences permissive and listed; attribution texts in the UI and `CREDITS.md`. | **Met except one licence that needs your approval** | 153 packages checked by `scripts/licenses.mjs`. Every package that ships to visitors is MIT. One build-only tool, `lightningcss` (MPL-2.0), is outside the allow-list and blocks the CI licence job until you decide (section 9). Attribution texts are in the footer and `CREDITS.md` (section 6). |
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
| Lab JS, gzipped | ≤ 450 KB | 317 KB | 317 KB | 317 KB |
| Page transfer, cold | ≤ 3 MB | 0.69 MB | 0.69 MB | 0.88 MB |
| Textures in GPU memory | ≤ 128 MB (≤ 64 MB) | 1 texture | 1 texture | 1 texture |
| Heap growth after 20 view switches, excluding compiled code | < 10% | 1.1% | 0.7% | −2.0% |

The M1 load at the full tier fits even the reduced-tier budget (100 / 300k).

Notes:
- **Transfer:** external partner logos in the shared sidebar cannot load in this container, so the real page transfer is somewhat higher. The 0.69 and 0.88 MB runs served the same lab code; the difference was not traced.
- **Textures:** the textures figure is three.js's count, not a byte measure. The scene's materials are untextured.
- **Memory (definition change for your approval, section 9):** raw heap growth was 6.6%, 4.8% and 3.1%. Heap snapshots show the growth beyond the first few switches is all V8 compiled code (about 1 MB as the engine optimises the code), with no growth in the page's own objects from switch 20 to switch 80. I report both figures and judge the budget on growth excluding compiled code.

### 3.3 Frame time and load time in software rendering (for comparison only)

Container: Intel Xeon at 2.30 GHz, 4 vCPU, Chromium 158 with SwiftShader, 1280×720. These numbers are not comparable with the frame-time budgets.

| Case | p50 / p95, normal (median of 3 runs) | p50 / p95, reduced motion | Time to interactive, N-2, cold |
|---|---|---|---|
| G3 scene, tier 0 | 56.3 / 78.9 ms | 55.5 / 78.2 ms | 1.28 s |
| M1 load, tier 0 | 66.0 / 103.2 ms | 63.2 / 94.3 ms | 1.36 s |
| M1 load, tier 2 | 32.1 / 57.9 ms | 32.1 / 53.5 ms | 1.42 s |

What these show:
- The M1 placeholder load adds about 17% to frame time at the same tier.
- Tier 2 halves it.
- The spread across runs was small: p50 within ±5%.
- GPU timer queries were not available in this container's Chromium. They do work on the CI runner (section 3.5).

The result files' `commit` field records the checked-out commit at run time. For the first two cases that is 75d2a20, but the build served was the working tree later committed as 7db642d, which has the same lab code.

Files:
- `docs/bench/g4-swiftshader-g3-tier0.json`
- `docs/bench/g4-swiftshader-m1-tier0.json`
- `docs/bench/g4-swiftshader-m1-tier2.json`

### 3.4 Real hardware: your runs are needed

No RH-1 (Iris Xe), RH-2 or RH-3 machine is available. As at G3, your laptop stands in for RH-1 and your iPhone for the phone tier. Your G3 runs used the G3 scene and the old 20 s path, so G4 needs the M1 load on the new protocol. On the preview, with each device on mains power and other apps closed:

1. **Laptop (Brave or Chrome), window at 1920×1080:** open `https://kerogenix-b6hwvg4xe-moussa-med.vercel.app/field-lab/?bench=1&load=m1`. Wait about 40 s for the results box, then press **Copy results**.
2. **iPhone (Safari), plugged in, screen on:** open `https://kerogenix-b6hwvg4xe-moussa-med.vercel.app/field-lab/?bench=1&load=m1&tier=2` and copy the results the same way.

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

## 4. Accessibility (criterion 2)

`scripts/a11y.mjs` (result in `docs/field-lab/g4/a11y.json`) uses axe-core 4.14.1. It checks WCAG 2.0/2.1/2.2 A and AA and best practice in 7 states: desktop light and dark 3D, dark with reduced motion, drawing mode light and dark, phone 3D, and phone drawing mode. axe-core is MPL-2.0, so it is installed only for the run and never added to `package.json`.

| Check | Result |
|---|---|
| axe findings inside the Field Lab | **0** in every state |
| axe findings elsewhere on the page | 2–3 serious `color-contrast` findings in the **shared site sidebar**: white letters on green or yellow fallback logo tiles (2.96–3.52:1 against 4.5:1). The tiles are `aria-hidden` and appear only when an external logo fails to load. The site script `assets/js/petropath.js` produces them, not the lab. A fix has been suggested as a separate task, so the site's look is not changed in this gate. |
| Drawing-mode labels | At least **6.15:1** in both themes. Measured from pixels, with the text fill hidden and its halo kept, because axe cannot judge SVG text. All labels render 13 px tall. |
| Keyboard | Tab reaches the 3D view, with a visible solid outline. Arrow keys move the view, and Home restores it exactly (compared by screenshot). View buttons, inspector buttons, the reduced-motion switch and the exaggeration slider are native controls. |
| Reduced motion | The choice survives a reload (`localStorage`). The URL `?motion=` and the OS setting are respected. |
| Touch targets | At least 44 px (from 5b6570f); no sideways scrolling at 390 px wide. |

Focus order was not checked tab by tab beyond reaching the 3D view. A screen reader was not tried by hand; screen-reader names were checked only through axe.

## 5. Failure handling (criterion 3)

`scripts/paths.mjs` (result in `docs/field-lab/g4/paths.json`), in SwiftShader:

| Path | Result |
|---|---|
| WebGL 2 unavailable | Drawing mode with "WebGL 2 is not available". No "Try 3D again" button. **Pass** |
| Graphics context lost twice | The first loss remounts the 3D view. The second goes to drawing mode with "lost its graphics context", plus a retry button. **Pass** |
| Start-up probe fails on a slow device (CPU slowed 20×, M1 load) | Drawing mode with "drew the 3D view too slowly … even at low quality". **Pass** |
| User choice, by URL and by button; "Try 3D again" | All three work. **Pass** |
| Reduced motion alone, OS setting plus the lab's switch, G3 and M1 load, past the 9 s probe | Stays in 3D. In software rendering the quality drops to tier 2 as designed. **Pass** |

## 6. Security and licences (criteria 4 and 5)

- **CSP** (`vite.config.ts`, added to the built page only, because the dev server needs inline scripts):
  - **Scripts:** `script-src 'self'`; the inline theme script is allowed by its SHA-256 hash. The site's one inline `onerror` handler, which swaps in the fallback logo tile, is allowed by its exact hash under `'unsafe-hashes'`. That hash is read from `petropath.js` at build time.
  - **Blocked:** `unsafe-eval`, WebAssembly and workers (`worker-src 'none'`); `object-src 'none'`.
  - **Connections:** `connect-src 'self'`.
  - **Styles:** `'unsafe-inline'` is allowed for styles only, because the site script writes style attributes.
  - **Images:** `img-src` allows any `https:` host, because the sidebar shows logos from many sites.
  - **Checks:** a browser check across the 3D view, drawing mode, the phone menu and M1 load found 0 policy violations, with the logo fallback still working. `tests/csp.test.ts` checks the built page. The Vercel preview serves the policy.
- **Vulnerabilities:**
  - `npm audit --audit-level=high` reports 0 vulnerabilities, build tools included. The CI step previously covered production packages only; it now covers both.
  - `pip-audit 2.10.1` on `pipeline/requirements.txt` finds no known vulnerabilities. The file is new and pins numpy 2.5.3, pandas 3.0.5, pyproj 3.8.0, scipy 1.18.1, Pillow 13.0.0 and pytest 9.1.1. The container has a distribution build of Pillow (13.0.0.post1), so the pin uses the matching PyPI release.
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
| Heap growth under 10% after 20 switches | Judged on growth excluding V8 compiled code; both figures reported | The raw figure counts the engine's optimised code, not a leak (section 3.2) |
| CI benchmark on the G3 scene at 1280×720 | M1 load, tier 0, 1920×1080 | The light case sits at the 60 fps cap on the runner (section 3.5) |
| RH-1, RH-2, RH-3, RH-M1 and RH-M2 runs | Your laptop and iPhone as stand-ins; RH-2 and RH-3 not run | No reference hardware is available; you accepted the gap at G3 |
| GPU timer queries | Implemented; recorded on the CI runner, not in this container | They appear in results from browsers that offer the extension |
| `sources.html` entry | Deferred to G5 | Avoids exposing the prototype on the live site |

## 8. Data and security rules kept

- No raw Volve data was added to this repository.
- No value was adjusted to fit another source.
- Synthetic placeholder geometry is labelled on screen ("Load test: grey and orange shapes are placeholders at Milestone 1 scale, not Volve data").
- No secrets or tokens were used or stored.
- Pages that use physics would need their own CSP (ADR-002); the lab page allows no WebAssembly.

## 9. Decisions requested

1. **`lightningcss` (MPL-2.0, build only).** Approve it as an exception, so the CI licence job can pass? MPL-2.0 is file-level copyleft. It covers the tool's own files and puts no terms on the CSS it produces. It is not shipped. The alternative is a different CSS minifier, which means a Vite configuration change.
2. **Memory budget definition.** Accept "heap growth excluding compiled code below 10%", with raw growth also reported?
3. **Low-end hardware.** Does your G3 acceptance ("Accept the gap") also cover G4 criterion 1, so that frame time and load time are judged on your laptop and iPhone only?
4. **Shared sidebar contrast.** Accept it as outside the lab for this gate? The suggested separate task would darken the fallback tile colours site-wide.
5. **Dependabot alerts.** Turn them on in the repository settings (GitHub → Settings → Code security). This session cannot.
6. **`sources.html`.** Defer it to the G5 release?
7. **Budgets.** Plan section 7 says budgets are confirmed or revised at G4. I propose keeping all of them unchanged: the M1 load uses at most 37% of the draw-call budget and 41% of the triangle budget.

Then: run the two benchmarks in section 3.4.
