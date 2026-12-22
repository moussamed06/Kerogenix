# Physics prototype (isolated)

Evidence for `docs/field-lab/physics/physics-simulation-architecture.md` (ADR-002 follow-up).

- It has its own `package.json` and lockfile, so it does not touch the Field Lab build, its dependencies or the deployment. `field-lab-source/` is in `.vercelignore`.
- **Synthetic scenario, not Volve data:** casing joints dropped onto a pipe deck. The assumptions are in `scenario.mjs`.

| File | What it does |
|---|---|
| `scenario.mjs` | Layout, assumptions, state hash and run loop |
| `adapters.mjs` | One interface over Rapier (3 builds) and cannon-es; each engine is loaded with `import()` |
| `validate.mjs` | Closed-form checks: free fall, sliding and static friction on a slope |
| `bench-node.mjs` | Node timings and determinism |
| `index.html`, `main.mjs`, `worker.mjs` | Browser run inside a Web Worker |
| `bench-browser.mjs` | Builds nothing itself; serves `dist/` and drives Chromium |

To run:

    npm ci
    node bench-node.mjs > bench-node.json
    node validate.mjs
    npx vite build && node bench-browser.mjs bench-chromium.json
