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
| G4.5a inventory | **Approved** (18 Dec): D1–D4 and the 74-file download list. Copy done: 74/74 files hashed in the owner's volume `kerogenix_g45a` |
| G4.5b thickness, faults, geology context | **Approved** (18 Dec), with D1–D4 as proposed. Report: `g4.5b/G4.5b-gate-report.md` |
| G4.5c well logs | **Approved** (19 Dec) with D1–D6 as proposed; CI green on 9fa6c59 (bench −0.9%). Report: `g4.5c/G4.5c-gate-report.md` |
| G4.5d pilot | **Approved** (21 Dec): D1 to D6 as proposed. Report: `g4.5d/G4.5d-pilot-report.md` |
| G4.5d conversion | **Built**, approved in advance (21 Dec). Whole model, 3 properties, 29 dates. Report: `g4.5d/G4.5d-conversion-report.md` |
| G4.5e, G5 | **Built and reviewed**; approved in advance (21 Dec). Reports: `g4.5e/G4.5e-gate-report.md`, `g5/G5-gate-report.md`. **Merged to `main` and live** (22 Dec, 498e777) |
| Journey "From the drill to the car" | All nine stops built in `journey-source/`; page live (22 Dec). Brief: `../journey-brief.md` |
| Milestone 2, M2a inventory | Report `m2/M2a-inventory-report.md`: list approved 22 Dec, 1,027 files in the Databricks volume `kerogenix_m2`. Formation tops are built |
| Milestone 2, M2b casing drawings | Built for seven wells. Report `m2/M2b-casing-report.md`: approved 22 Dec |
| Milestone 2, M2c completion drawings | Built for seven wells. Report `m2/M2c-completion-report.md`: approved 22 Dec |
| Milestone 2, M2d log tracks | Built for seven wells. Report `m2/M2d-log-tracks-report.md`: approved 22 Dec with M2d-D1; the six DLIS files of F-14, F-4 and F-5 are read (section 5 of the report) |
| Milestone 2, M2e guided tours | Two more tours built. Report `m2/M2e-guided-tours-report.md`: merged 22 Dec |
| Milestone 2, M2f "You make the call" | F-12 perforation exercise built and reviewed. Report `m2/M2f-you-make-the-call-report.md`: merged 22 Dec |
| Milestone 2, M2g lesson sheets | Four printable sheets with keys in `lessons/`. After any data change run `python3 scripts/lessons.py`. Report `m2/M2g-lesson-sheets-report.md`: merged 22 Dec |
| Milestone 2, closing | Report `m2/M2-closing-report.md`. Do not start Milestone 3 before the owner says so |

## Open owner decisions

- **Burial history, source rock, migration, plate position:** approved as G4.5b additions. The gate report must say which were left out and why.

## Rules that must not be broken

- G45-0-BP was declined: `main` has no branch protection. Before trusting a bench result, run `git log -- docs/bench/ci-baseline.json .github/workflows/field-lab.yml field-lab-source/scripts/bench-compare.mjs` and account for every change.

- No Volve file is downloaded until the owner approves its download list (G4.5a: approved; M2a: approved 22 Dec; six DLIS files, M2d-D1: approved 22 Dec).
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

1. Done: G4.5-0, CI2 and G4.5a approved; the 3×3 bench passed on 0df65eb; G45-0-BP declined by the owner (check `git log` on the bench files instead).
2. Done 18 Dec: G4.5b approved (D1–D4).
3. G4.5c well logs approved 19 Dec with D1–D6 as proposed (datum rule, ties, export scope F-12/F-4, 3D thinning, VC-11 bytes, fill rule).
4. G4.5d pilot approved 21 Dec and the conversion built.
5. G4.5e and G5 built. Journey built, all nine stops. Next: the owner's look at stops 4 to 9.

## Databricks connection (optional, read-only)

Workspace: `https://dbc-c66c08c2-7446.cloud.databricks.com`. Since G4.5a the session environment injects the credential at the network proxy, so no token is handled in chat, files or environment variables. Do not accept a token in chat. Used so far: Files API reads, volume writes in `workspace.default.kerogenix_g45a`, and serverless notebook jobs (a `.py` file in a volume cannot run as a job; use a notebook task).
