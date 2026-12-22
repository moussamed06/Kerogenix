# G3 spike: videx-3d versus an in-house tube for one well

**Decision:** use an in-house tube for Milestone 1. Revisit videx-3d when wells need log tracks, casing or completion detail.

**Method.** This was a desk spike, not a runtime one: package metadata plus the size of the in-house code. Both were measured on 16 Dec 2026.

| | `@equinor/videx-3d` 3.4.5 | In-house (`src/scene/Objects.tsx`, `Well`) |
|---|---|---|
| Licence | MIT | — |
| Size | 1.75 MB unpacked | about 15 lines of code |
| Extra dependencies | Needs `comlink` and web workers; peer dependencies three, R3F and drei | None beyond three |
| Data model | Its own store and generator pipeline (well-data adapters) | Reads `scene.json` stations directly |
| What Milestone 1 needs | One tube per well along a verified path, with exaggeration | Done: `TubeGeometry` on a centripetal Catmull-Rom curve through the survey stations |
| Accuracy risk | None for paths | The curve interpolates between stations. Picks are tested to lie within 0.15 m of the drawn path (`tests/positions.test.ts`). |

**Why.** Milestone 1 draws a few well paths. videx-3d's strengths are casing, completion, log curves and formation tops along wellbores, and Milestone 1 uses none of them. Adding it would cost bundle size and a worker set-up for no visible gain now.
