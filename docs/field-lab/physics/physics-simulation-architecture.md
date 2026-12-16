# Kerogenix Physics and Simulation Architecture (G4/G5 roadmap)

**Status:** approved by the owner, 2026-12-16 (including the 1.7 MB physics budget and deterministic-compat as the default build, which supersede ADR-002 on those two points).
**Builds on:** ADR-002, the owner's four-layer architecture with Rapier as an optional module. This document turns that decision into tested rules.
**Evidence:** an isolated prototype in `field-lab-source/prototypes/physics/`, and its results in this folder:
- `bench-node.json`
- `bench-chromium.json`
- `validation-node.json`

The prototype does not touch the Field Lab build, its lockfile or the deployment.

**Terms used:** p50 / p95 = the median and the 95th-percentile time (19 of 20 steps are faster). CCD = continuous collision detection, which stops fast objects passing through thin ones. SIMD = a processor feature that does several calculations at once. WASM = WebAssembly, compiled code that runs in the browser. Sub-step = splitting one frame's physics step into smaller steps.

## 1. Summary of findings

1. **Rapier is confirmed as the engine.** On the same scenario it stepped 400 bodies about 11–28× faster than the pure-JavaScript alternative, cannon-es (p50, Chromium). In one box-on-slope test (rotation locked) it matched the textbook sliding acceleration to four decimals. It was bit-identical between Node and Chromium (both V8 on x86-64; Safari and ARM not tested), and repeatable run to run.
2. **"Accurate" depends on the scenario, not only the engine.** With default settings every Rapier build failed one realistic-looking case: a 40-layer pile of casing joints crushed through the deck. A realistic 5-layer rack was stable. More solver iterations did not reliably fix the tall pile: 3 of 4 settings failed. So **every physics scenario must ship with its own pass/fail validation**, and scenarios outside the tested envelope are not offered.
3. **Do not use `@react-three/rapier`, the React bindings.** Version 2.2.0 has three problems:
   - It pins an older Rapier (`rapier3d-compat` 0.19.2).
   - It ships with no licence field or licence file in the npm package; the repository says MIT.
   - It steps physics in the render loop on the main thread.

   Instead, use a thin in-house adapter that runs Rapier in a Web Worker. The prototype shows the pattern.
4. **Size is the main cost.** Every Rapier build tested is about **1.65 MB gzipped** (measured from the prototype's `dist/`, not recorded in the JSON), roughly 3.7× the whole JavaScript budget. It can only be loaded on demand, by a scene that needs it.
5. **Reservoir and geomechanics solvers run mostly outside Rapier, as small TypeScript modules.** Heavy numerical simulation, such as a full reservoir simulator, does not run in the browser. Volve's own simulation model is excluded by the G1 rules (no Eclipse or RMS downloads).

## 2. Compatibility audit

Tested items were run in this container (Node 22.23.5 and headless Chromium 158) on 2026-12-16. Items marked "not tested" are read from package metadata or vendor documentation only.

| Item | Field Lab version | Rapier compatibility | Evidence |
|---|---|---|---|
| Node (build tooling) | 22.23.5 | Works: all Rapier `-compat` builds load and run | Tested |
| Vite | 8.4.4 | `-compat` builds bundle with no plugin, because their WASM is inlined. A dynamic `import()` gives a separate chunk, and a worker build works. | Tested (prototype build) |
| Vite with the non-compat build (`@dimforge/rapier3d`, separate `.wasm`) | — | Imports `./rapier_wasm3d_bg.wasm` as an ES module (WebAssembly ESM integration), which Vite does not handle without a plugin | Read from the package source; **not tested** |
| three | 0.187.0 | Rapier is renderer-independent; the adapter copies positions and rotations into three objects | Pattern in prototype; not yet rendered |
| React / R3F | 19.3.1 / 9.8.2 | `@react-three/rapier` peer ranges (`react ^19`, `three >=0.159`, `@react-three/fiber ^9.0.4`) are satisfied on paper; **not recommended** (finding 3) | Package metadata |
| TypeScript | 7.0.2 | Rapier ships `.d.ts` types | Package contents |
| Chromium (desktop) | 158 | Works inside a module Web Worker | Tested |
| Safari / iOS (JavaScriptCore, ARM) | — | WebAssembly is supported. The SIMD build needs WebAssembly SIMD (Safari 16.4 or later). Cross-engine determinism is **not tested** here. | Owner's iPhone run needed (section 8) |
| Content-Security-Policy | G4 adds one | Compiling WebAssembly needs `'wasm-unsafe-eval'` in `script-src`, and a worker needs `worker-src 'self'`. Only pages that load physics get these. The WASM compiles inside the worker, so the worker script's own response must carry `'wasm-unsafe-eval'`, not just the page. | Browser CSP rules |
| Vercel hosting | — | Static files only; WASM inlined in JS needs no MIME setup | — |

## 3. Dependency assessment

Versions and licences are from the npm registry on 2026-12-16. Sizes are measured from the prototype's Vite build; "update" is the package's last publish date.

| Package | Licence | Last update | Size in a build (gzip) | Assessment |
|---|---|---|---|---|
| `@dimforge/rapier3d-deterministic-compat` 0.21.0 | Apache-2.0 | 2026-09-25 | 1.66 MB | **Recommended default.** It is the vendor's build for cross-platform determinism: it matched the standard build's results exactly but was up to 1.8× slower at 400 bodies. |
| `@dimforge/rapier3d-compat` 0.21.0 | Apache-2.0 | 2026-09-25 | 1.65 MB | Fastest non-SIMD build here. Same results as the deterministic build on V8, but no cross-platform promise. |
| `@dimforge/rapier3d-simd-compat` 0.21.0 | Apache-2.0 | 2026-09-25 | 1.65 MB | Fastest: 1.8 ms at 400 bodies in Chromium. A separate determinism domain, so its results differ from the other builds. Candidate for visual-only scenes. |
| `@dimforge/rapier3d` 0.21.0 (separate `.wasm`) | Apache-2.0 | 2026-09-25 | about 1.17 MB (WASM file) | Smallest, but needs a Vite WASM plugin; not tested. Revisit if 0.5 MB matters. |
| `@react-three/rapier` 2.2.0 | No licence in package (repository: MIT) | 2026-08-07 | 15 KB plus its own pinned Rapier | **Not recommended** (finding 3). It would also fail the planned CI licence check, which reads `package.json`. This corrects ADR-002, which lists MIT. |
| `cannon-es` 0.20.0 | MIT | 2022-08-12 | 23 KB | Small, but no release since 2022. 44–51 ms per step at 400 bodies. Did not slide in the prototype's incline test, probably because of its friction approximation, which caps friction at μ·m·g per contact point instead of μ × normal force (a box gets about 4 contacts). Not deterministic across runtimes (section 4). Rejected. |
| `jolt-physics` 1.1.2 | MIT | 2026-11-21 | not built (46.8 MB unpacked package) | Strong engine, but not assessed further: the owner chose Rapier, and the package is far larger. |

Each Rapier build is a separate 1.65 MB download. **The architecture standardises on one build**, so the browser cache serves every physics scene.

## 4. Benchmarks (prototype)

**Scenario (synthetic, not Volve data):** "pipe-deck drop". Casing joints fall into racks on a deck and settle.

Assumptions block:
- 7 in (177.8 mm) OD casing, 29 lb/ft (about 43.2 kg/m), 12.0 m joints.
- Friction 0.4 and restitution 0.1, both assumed.
- 600 fixed steps of 1/60 s (10 s simulated).
- Racks of at most 5 layers × 10 joints.

Machine: the cloud container, an Intel Xeon at 2.30 GHz with 4 vCPUs. This is not reference hardware, so read the numbers as relative.

**Step time in Chromium, inside a Web Worker, in ms (p50 / p95):**

| Engine | 20 bodies | 100 bodies | 400 bodies |
|---|---|---|---|
| Rapier compat | 0.1 / 0.2 | 0.6 / 1.0 | 2.6 / 4.5 |
| Rapier deterministic | 0.2 / 0.6 | 0.9 / 2.5 | 4.6 / 8.4 |
| Rapier SIMD | 0.2 / 1.0 | 0.8 / 1.4 | 1.8 / 4.9 |
| cannon-es | 1.3 / 2.4 | 10.8 / 13.9 | 51.2 / 80.1 |

Node results are in `bench-node.json` and broadly agree; one exception: in Node at 400 bodies the deterministic build (p50 3.92 ms) was not slower than compat (4.05 ms). At 60 frames per second a frame has 16.7 ms, and rendering needs most of it. So the physics step is budgeted at **≤ 4 ms p95** on the target device, in a worker so it never blocks rendering. The recommended deterministic build meets that only up to about 100 bodies here (2.5 ms); at 400 bodies it was 8.4 ms (Chromium) and 9.3 ms (Node).

**First load** (fetch from the local server, compile and initialise; no network): 166 ms for the deterministic build, 182 ms for compat (the first-loaded "no CCD" entry; the second compat load took 9.9 ms because it was cached), 276 ms for SIMD. Over the plan's 4G profile (N-2, 9 Mbps), the 1.65 MB download adds about 1.5 s before that.

**Determinism.** The state hash is an FNV-1a hash of the exact float64 bits of every body's position and rotation after 600 steps:

| Engine | Same hash, run twice in one runtime | Same hash, Node vs Chromium |
|---|---|---|
| All Rapier builds | Yes, at 20, 100 and 400 bodies | Yes, at 20, 100 and 400 bodies |
| cannon-es | Yes | Yes at 20 and 100; **no at 400** |

Both runtimes here use V8 on x86-64, so a match proves less than a different browser engine and processor would. The iPhone (JavaScriptCore, ARM) is the open test.

**Accuracy against closed-form mechanics** (`validation-node.json`):

| Check | Expected | Rapier (both builds) | cannon-es |
|---|---|---|---|
| Free fall for 2 s from 100 m, no contact | y = y₀ − g t²/2 | −0.041 m error (0.2% of the 19.6 m fall). Expected from the fixed time step. | −0.033 m |
| Block sliding on a 30° slope, μ = 0.4, rotation locked | a = g(sin θ − μ cos θ) = 1.5067 m/s² | **1.5067 m/s² (0.00%)** | 0 (did not slide) |
| Block on a 20° slope, μ = 0.4 (tan 20° = 0.364 < μ) | stays at rest | **0 m slid** | 0 m slid |

**Stability envelope.** These are the runs behind finding 2.

| Case | Result |
|---|---|
| 400 joints in one 40-layer pile, default settings | Every Rapier build crushed through the deck. The deck was 0.2 m and then 4 m thick; the lowest body ended up to 124 m below it. |
| 16 solver iterations | Still failed |
| 4 sub-steps | Held, but at 18 ms per step: more than a whole 16.7 ms frame, so not usable |
| 8 iterations and 4 sub-steps | Failed again |
| Continuous collision detection (CCD), on or off | In the 40-layer pile, identical results: the failure is the solver giving way under the load, not fast bodies passing through the deck. (In the 400-body rack benchmark CCD does change the result: hash 1cdb21d4 without, ec49a9ac with.) |
| Realistic 5-layer racks | Did not crush the deck in any engine. But some joints were still moving at about 1.2 m/s after 10 s (likely rolling: there are no chocks or rolling resistance), so they would fail invariant 3(b) "settles within its stated time" in section 7. |

The 40-layer pile and the iteration and sub-step runs came from a scratch script; their results are not in the JSON files.

## 5. Solver boundaries

| Layer | Runs where | Examples | Output data class | In Milestone 1? |
|---|---|---|---|---|
| **Rendering** (three + R3F) | Main thread | Scene, camera, picking, drawing mode | Same as the data it draws | Yes |
| **Rigid-body physics** (Rapier) | Web Worker, lazy-loaded | Dropped objects, pipe handling, riser or mooring geometry as rigid links, falling debris on a deck | **Synthetic** (a scenario with an assumptions block), or **visual** if it makes no claim | **No.** Needs an owner-approved scope change (ADR-002). |
| **Closed-form engineering solvers** (TypeScript) | Worker, or main thread when under 1 ms | Arps decline (Milestone 1 dashboard); Vogel inflow performance; material balance; Buckley–Leverett; Kirsch wellbore stresses and Mohr–Coulomb failure; hydrostatic and pressure gradients | **Synthetic** when an input is assumed. Computed from measured data with no assumed parameter: labelled "computed by Kerogenix from [dataset]", with the class of its weakest input (plan section 4). | Arps only |
| **Small numerical solvers** (TypeScript, worker) | Worker | Teaching-size grids, such as a 1D or 2D single-phase pressure-diffusion model or a coarse 1D two-phase displacement | **Synthetic**, always: these are teaching models, not Volve's reservoir | No (Milestone 2 or later) |
| **Offline solvers** (pipeline, not the browser) | Build time, results checked into JSON with provenance | Anything heavy, or whose licence rules out bundling it into the site, such as full reservoir simulators. OPM Flow is GPL-3.0-or-later: running it offline places no GPL terms on its output data; only bundling its code into the site would bring in copyleft (re-verify before use). | Synthetic. If a cited operator model is re-run: "computed by Kerogenix from [model]", never "interpreted". | No. **Volve's Eclipse model stays excluded under the G1 rules** unless the owner lifts that rule. |
| **Never** | — | Hydrodynamics of the Navion Saga (no public data); anything presented as a reproduction of Volve's reservoir behaviour without that operator model | — | — |

**Boundary rules:**
1. **Rapier never computes engineering quantities.** Pressures, rates, stresses and volumes come from the solver layer, which states its formula.
2. **A solver never moves geometry,** and Rapier never writes back to field data.
3. **One way in, one way out.** Physics and solvers read inputs from the data layer and write a `Result` record back to it (section 6). The renderer draws only `Result`s and field data.
4. **Vertical exaggeration is display-only.** It is applied after every physics or solver step, never before.

## 6. Unified data and simulation layer

These extend what G3 built (`src/data/scene.ts`, provenance envelopes in `scene.json`). They are TypeScript types, to be added in G5 before the first solver:

```ts
type Unit = 'm' | 's' | 'kg' | 'Pa' | 'm3' | 'Sm3' | 'Sm3/d' | 'm/s' | 'm/s2' | '1'   // SI plus oilfield standard volumes
interface Quantity { value: number; unit: Unit }
interface TimeRef { iso: string; basis: 'record' | 'scene' | 'simulated' }   // a scene time is never a simulated time
interface Provenance { cls: DataClass; source: string; method?: string; inputsSha256?: string }
interface Assumption { name: string; value: Quantity; why: string }           // mandatory for synthetic results
interface Result {
  id: string; solver: string; solverVersion: string                       // e.g. 'rapier3d-deterministic-compat@0.21.0' or 'arps@1'
  frame: 'scene' | 'local'; inputs: Record<string, Quantity>; assumptions: Assumption[]
  cls: DataClass; outputs: Record<string, Quantity | Float32Array>; hash?: string   // determinism hash where relevant
}
```

- **Coordinates:** physics scenes use a local frame in metres, for example a deck origin. Each has one recorded transform into the G2 scene frame (ED50 / UTM 31N, x east, y up, z south).
- **Units:** SI inside every solver. Oilfield units (bbl, psi, ft) are converted only at display time.
- **Time:** `record` (a date in the field data), `scene` (the 30 Jun 2014 snapshot) and `simulated` (seconds since a scenario started) are separate types, so they cannot be mixed.

## 7. Physics module design

1. **Loading:** the first physics scene calls `import()` on `rapier3d-deterministic-compat` in a module worker, and shows "Loading physics (1.7 MB)…". Later scenes reuse it from the browser cache.
2. **Worker protocol:**
   - The main thread sends `{scenario, assumptions, seed}` once.
   - The worker steps at a fixed 1/60 s and posts body poses as a transferable `Float32Array`: 7 floats per body.
   - The renderer applies the poses to instanced meshes, which keeps draw calls low.
   - On reduced motion, the worker runs to the end state and posts that once.
   - In drawing mode, the end state is drawn as a static diagram.
3. **Validation per scenario, enforced in CI.** Each scenario has:
   - (a) its closed-form checks;
   - (b) invariants: no body below its support, kinetic energy bounded and decaying, settles within its stated time;
   - (c) a "golden" determinism hash for a fixed seed, which catches silent behaviour changes when Rapier is upgraded;
   - (d) its stability envelope: the maximum body count and stack height that passed.
4. **Budgets for a physics scene:**
   - extra transfer ≤ 1.7 MB, loaded on demand. **This raises ADR-002's proposed 1.5 MB and changes its preferred build (separate `.wasm`) to deterministic-compat; owner approval needed;**
   - step ≤ 4 ms p95 on RH-1, or on the owner's laptop as its stand-in;
   - ≤ 100 dynamic bodies on phones until the owner's iPhone has been measured (a provisional guess, not a measurement);
   - no extra draw calls per body (instancing).
5. **Security:** `'wasm-unsafe-eval'` and `worker-src 'self'` in the CSP of physics pages only. The main lab page CSP (G4) allows no WebAssembly.

## 8. Roadmap

**G4 (now; no Rapier in the shipped lab):**
- Lab CSP without WebAssembly.
- The CI licence check reads each package's `license` field. Unknown licences need the owner's approval, which is how `@react-three/rapier` would be caught.
- This document and the prototype are the G4 "technical validation" for the physics layer.

**G5 (Milestone 1):**
- Add the data layer types (section 6).
- Move the Arps decline for the dashboard into the solver layer as the first `Result` producer, with its formula, inputs and class.
- No Rapier scene unless the owner approves a scope change.

**Milestone 2 or later, by owner choice:**
- The first physics scenario. Best candidate: "dropped object on the pipe deck", a real offshore safety topic, labelled synthetic.
- It needs these, in order:
  1. the scope approval;
  2. the iPhone determinism and timing run;
  3. the CI validation suite;
  4. a size decision: deterministic-compat at 1.65 MB, or the separate-WASM build at about 1.17 MB, which needs a Vite plugin.

**Open items:**

| Item | What is needed |
|---|---|
| Cross-engine determinism (Safari and ARM) | The owner runs the prototype page on the iPhone. It needs hosting on a preview, which is not done yet. |
| The separate-WASM build | Not tested |
| cannon-es incline result | Probable cause found in its source (friction cap per contact); not confirmed by a test. It does not affect the choice. |
| Phone physics timing | Not measured |

## 9. How to rerun the prototype

```sh
cd field-lab-source/prototypes/physics
npm ci
node bench-node.mjs > bench-node.json      # timings, hashes, repeatability
node validate.mjs                           # closed-form accuracy checks
npx vite build && node bench-browser.mjs bench-chromium.json   # Chromium, in a Web Worker
```
