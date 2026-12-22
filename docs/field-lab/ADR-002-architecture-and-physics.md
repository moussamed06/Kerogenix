# ADR-002: Field Lab architecture and the Rapier physics module

**Status:** accepted by the owner, 2026-12-16 (owner's diagram, "My proposed Kerogenix architecture").
**Related:** ADR-001 (faults as traces on Top Hugin); phase 1 plan sections 4 (data classes), 5 (scope), 7 (budgets) and 8 (licences).

## Decision

The Field Lab has four layers, as the owner proposed:

| Layer | Role | Status |
|---|---|---|
| Three.js + React Three Fiber | Rendering and the interactive 3D environment | In use since G3 |
| **Rapier** ([dimforge/rapier](https://github.com/dimforge/rapier)) | Rigid-body physics: collisions, gravity, joints | **Adopted as the default physics engine, as an optional module** |
| Engineering solvers | Reservoir and geomechanics calculations | Future; none in Milestone 1 except the dashboard's single Arps scenario |
| Unified data and simulation layer | Coordinates, units, time, provenance and results, shared by every layer | Started in G3 (`src/data/scene.ts`, provenance envelopes in `scene.json`); to be made explicit |

**Rapier is modular, as the owner directed: "Don't make it a mandatory dependency of every scene."**

## Rules for the physics module

1. **Loaded only when a scene needs it.** Use a dynamic `import()` so it gets its own chunk. Scenes without physics never download it. It never counts toward the initial page budget, and it is measured separately.
2. **Added to `package.json` only with the first feature that uses it.** No Milestone 1 feature needs rigid-body physics (scope, plan section 5). Adding the dependency now would only add audit and licence surface.
3. **Every physics output is labelled with a data class.** A Rapier result is a computation, not a field record:
   - **Synthetic** ("Scenario, not Volve data"), with an assumptions block, when it uses any parameter that is not from a source. For example: the mass of a dropped object, a friction value, a load.
   - **Visual** when it only makes something look natural and makes no claim.
   - Never *measured* or *interpreted*.
4. **No invented equipment properties presented as Volve's.** Rapier has no water, waves or buoyancy. Floating or wave-driven motion of the Navion Saga would need hydrodynamic data, such as response amplitude operators, that is not public. That motion stays out unless such a source is found.
5. **Physics runs in the scene's SI units and in the G2 frame** (ED50 / UTM 31N, x east, y up, z south, metres), through the data layer. It never uses exaggerated coordinates: vertical exaggeration is a display transform applied after the physics step.
6. **Reduced motion and drawing mode still apply.** Under reduced motion a simulation shows its end state, or steps only when the user asks. Drawing mode shows a static diagram of the result.
7. **Fixed time step and seeded inputs**, so the same scenario gives the same result on every device and in tests.

## Measured cost (2026-12-16, npm packages in a scratch folder)

| Package | Licence | Size |
|---|---|---|
| `@dimforge/rapier3d-compat` 0.21.0 (WASM embedded in JS) | Apache-2.0 | 4.34 MB raw, **1.65 MB gzipped** |
| `@dimforge/rapier3d` 0.21.0 (separate `.wasm`) | Apache-2.0 | WASM 3.08 MB raw, **1.17 MB gzipped** |
| `@react-three/rapier` 2.2.0 (React bindings) | MIT | 69 KB raw, 15 KB gzipped |

For comparison:
- The whole initial JavaScript budget is 450 KB gzipped; the current lab uses 326 KB.
- The total transfer budget is 3 MB; the lab transferred 0.99 MB on the owner's laptop.

So:
- Rapier cannot be part of the initial bundle.
- A physics scene needs its own transfer budget, proposed at ≤ 1.5 MB extra. The separate-`.wasm` build is preferred because it is 0.5 MB smaller. It needs `'wasm-unsafe-eval'` in the Content-Security-Policy, which only that scene's page should carry.
- On a phone over 4G (N-2, 9 Mbps), 1.17 MB adds roughly 1–1.5 s, so show a "Loading physics" state.

Both licences are on the plan's allowed list (section 8).

## Consequences

- G4's budgets and security checks cover the Milestone 1 scene without Rapier. The CSP for the main lab page does **not** allow WebAssembly.
- When a physics feature is proposed, it comes with an owner-approved scope change. It must state which rule 3 class its outputs carry and what its own budget is, and it adds the dependency, the CSP exception and a determinism test.
- The data layer needs explicit unit and time types and a "results" record (inputs, method, version, class) before the first solver or physics feature. This is tracked for G5.
