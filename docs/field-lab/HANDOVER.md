# Handover: Digital Field Lab (for the next session)

**Branch:** `claude/nice-goodall-8gvdoe` (all work is pushed). Latest commit at handover: `23b8ffb`.
**Read first:** this file, then `docs/field-lab/g4.5-execution-roadmap.md` (gates and decisions) and `docs/field-lab/g4.5-0/G4.5-0-gate-report.md` (current gate).

## Where each gate stands (18 Dec 2026)

| Gate | Status |
|---|---|
| G1 data, G2 petroleum checks, G3 prototype, physics architecture | Approved (16 Dec) |
| G4 performance, accessibility, security | **Approved** with conditions G4-C1 to G4-C7 (18 Dec) |
| G4.5 roadmap | **Approved**, including the G4.5b scope amendment (ages, burial history as a scenario, source rock, maturity and migration, plate position) |
| G4.5-0 foundations | **Approved** (18 Dec), after CI passed on `23b8ffb` (bench +0.8%). G45-0-CI2 approved and built on branch `claude/zealous-cannon-gpvczi` (bench job now about 80 min) |
| G4.5a inventory | **Done by Claude, headers only, through the environment's Databricks credential** (report `docs/field-lab/g4.5a/G4.5a-gate-report.md`, reviewed). Waiting for owner approval of decisions D1–D4 and the download list |
| G4.5b, c, d, e | Not started. G4.5b starts after G4.5a; faults moved into G4.5b (owner, 18 Dec; traces per ADR-001) |

## Open owner decisions

- **Burial history, source rock, migration, plate position:** approved as G4.5b additions. The gate report must say which were left out and why.

## Rules that must not be broken

- G45-0-BP was declined: `main` has no branch protection. Before trusting a bench result, run `git log -- docs/bench/ci-baseline.json .github/workflows/field-lab.yml field-lab-source/scripts/bench-compare.mjs` and account for every change.

- No Volve file is downloaded until the owner approves the G4.5a download list.
- Never ask for or store a token in chat. Credentials go in the environment settings. The owner's Databricks token was pasted in chat on 18 Dec; it must be **revoked** (Settings → Developer → Access tokens).
- Gate reports get an independent subagent review before any approval request.
- Burial history, source rock, maturity and migration are labelled as scenarios or illustrative, with sources. Nothing is shown as a Volve measurement without its source.
- Use `claude-opus-5-5` for data, decisions and reviews; Haiku or Sonnet subagents for routine tasks (owner's standing rule, 18 Dec).

## Commands

- Tests: `cd field-lab-source && npm test` (66 tests; runs the manifest step first).
- Build: `npm run build`. Typecheck: `npx tsc --noEmit`.
- Python tests: `python3 -I -m pytest -q pipeline/test_wellpath.py`.
- Licence checks: `node scripts/licenses.mjs`, `python3 scripts/py-licenses.py pipeline/requirements.txt <out.json>`.
- Memory check: `node scripts/memory.mjs <out.json>` (needs a build first).

## Next steps, in order

1. Confirm CI on `23b8ffb` is green (or only the bench result is pending).
2. Done 18 Dec: G4.5-0 and G45-0-CI2 approved. Confirm the first CI run with the new 3×3 bench passes; G45-0-BP still open.
3. Owner runs the G4.5a prompt in Databricks (`docs/field-lab/g4.5-databricks-inventory-prompt.md`) and uploads the small outputs.
4. Check the outputs for consistency, write the G4.5a report, get a subagent review, ask for approval of the download list.
5. Only after G4.5a approval: start G4.5b.

## Databricks connection (optional, read-only)

Workspace: `https://dbc-c66c08c2-7446.cloud.databricks.com`. Connect only through a read-only token stored in the environment as `DATABRICKS_TOKEN` (owner adds it in the environment settings). Do not accept a token in chat.
