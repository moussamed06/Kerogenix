# Handover: Digital Field Lab (for the next session)

**Branch:** `claude/nice-goodall-8gvdoe` (all work is pushed). Latest commit at handover: `23b8ffb`.
**Read first:** this file, then `docs/field-lab/g4.5-execution-roadmap.md` (gates and decisions) and `docs/field-lab/g4.5-0/G4.5-0-gate-report.md` (current gate).

## Where each gate stands (18 Dec 2026)

| Gate | Status |
|---|---|
| G1 data, G2 petroleum checks, G3 prototype, physics architecture | Approved (16 Dec) |
| G4 performance, accessibility, security | **Approved** with conditions G4-C1 to G4-C7 (18 Dec) |
| G4.5 roadmap | **Approved**, including the G4.5b scope amendment (ages, burial history as a scenario, source rock, maturity and migration, plate position) |
| G4.5-0 foundations | **Built and reviewed, awaiting owner approval.** Waiting on: CI on `23b8ffb` (the bench job takes about 55 min), then owner approval |
| G4.5a inventory | **Owner runs it in Databricks** (not started). Outputs go to volume `workspace.default.kerogenix_g45a` |
| G4.5b, c, d, e | Not started. G4.5b starts after G4.5a |

## Open owner decisions

- **Approve G4.5-0** (after CI passes).
- **G45-0-CI2:** three interleaved bench runs per build (about 25 min more). Recommended.
- **G45-0-BP:** turn on "Require review from Code Owners" for `main` (GitHub setting, owner only).
- **Faults:** move into G4.5b, or stay in G5? (Asked, unanswered.)
- **Burial history, source rock, migration, plate position:** approved as G4.5b additions. The gate report must say which were left out and why.

## Rules that must not be broken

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
2. Ask the owner to approve G4.5-0 (and decide G45-0-CI2 and G45-0-BP).
3. Owner runs the G4.5a prompt in Databricks (`docs/field-lab/g4.5-databricks-inventory-prompt.md`) and uploads the small outputs.
4. Check the outputs for consistency, write the G4.5a report, get a subagent review, ask for approval of the download list.
5. Only after G4.5a approval: start G4.5b.

## Databricks connection (optional, read-only)

Workspace: `https://dbc-c66c08c2-7446.cloud.databricks.com`. Connect only through a read-only token stored in the environment as `DATABRICKS_TOKEN` (owner adds it in the environment settings). Do not accept a token in chat.
