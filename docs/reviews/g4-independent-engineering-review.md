# G4 independent engineering review

**Date:** 2026-12-17. **Branch:** `claude/nice-goodall-8gvdoe` (reviewed at 6a8ae7c; approved build d318592).
**Subject:** [`../field-lab/g4/G4-gate-report.md`](../field-lab/g4/G4-gate-report.md), section 17 final verdicts.
**Method:**
- the lead inspected the code, CI and results, and ran the checks listed in section 2;
- Reviewer 4 covered performance, benchmarks and memory, and Reviewer 5 security, licences, accessibility and Dependabot. Both worked read-only and cited files.

Items the owner already accepted are not reopened unless new evidence shows a material failure. None does.

## 1. Executive verdict

**Approve G4 with conditions.**
- The six criteria are met on the evidence the owner accepted.
- The performance verdict rests on **owner waivers**, not on device measurement of the approved build. The report says so correctly.
- The review found **no material failure**.
- It found these issues the report does not acknowledge:
  - a likely GPU-buffer leak on vertical-exaggeration changes;
  - the CI memory gate uses a different metric from the plan;
  - a branch can move its own benchmark baseline;
  - a factual error about Base Hugin;
  - no `frame-ancestors` protection;
  - one inaccurate security statement.

None of these invalidates a G4 criterion. All are conditions for G4.5-0 or G5 (section 6).

## 2. Checks the lead ran (2026-12-17)

| Check | Result |
|---|---|
| `npx tsc --noEmit` (field-lab-source) | Exit 0 |
| `npx vitest run` | 5 files, **30 / 30 passed** |
| CI runs on this branch (`gh api …/actions/runs`) | 17563f5 and 8fc9ac3: all jobs passed except **licences**, which failed before the lightningcss exception; bench-regression **passed** on both. c738dcb and later: build-test, licences, python-audit and accessibility **passed**; bench-regression **still running at 10:35 UTC** (it takes up to about 55 min) |
| Base Hugin in the G1 archive | Depth grid present (186,756 nodes). The G4 report's statement was wrong; corrected (section 5) |

Benchmarks, a11y and paths were **not rerun** in this review. Their committed outputs were inspected instead.

## 3. Evidence classification for criterion 1 (performance)

| Evidence | Build | Class | Source |
|---|---|---|---|
| iPhone 17, Safari, M1 load, top tier, adaptive: p50/p95 17/17 ms (60 fps cap), TTI 1,665 ms | c1b0158 (new look, **before** the phone preset) | **Actual iPhone measurement** | `docs/bench/g4q-owner-iphone-m1-adaptive.json`; report section 14 |
| iPhone 17 at forced tier 2 | earlier look | Actual iPhone measurement, superseded | report section 12 |
| Phone preset: tier 1, canvas 499×630 at 333×420 CSS | d318592 | **Emulated phone** (Playwright iPhone 15), **no timing** | report section 15 |
| Laptop (Legion 7i, RTX 5060, Brave): p50 6.1 ms (165 Hz cap), GPU 2.3 ms | 58d73ed (**previous look**) | Physical hardware, previous build | `docs/bench/g4-owner-laptop-m1.json`; report section 11 |
| Desktop frame time on the approved look | d318592 | **Inferred**, not measured (owner waiver) | report section 17 |
| Frame and load time in CI and container runs | various | **CI software rendering (SwiftShader)**: comparison only | report sections 3.3 and 16 |
| A/B/A regression: GPU time −0.7%, drift 1% | 5890ee6 against d318592 | CI SwiftShader, same runner | report section 16.1 |
| 73 / 150 draw calls, 232,697 / 600k triangles, 323 / 450 KB JS, 0.93 / 3 MB transfer | d318592 | **Hardware-independent, measured** | `docs/bench/ci-baseline.json`, report section 17 |

**Conclusion.** No frame time has been measured on any physical device for the approved build d318592. The criterion is met under decision 2 and the laptop waiver, exactly as the report states. The phone preset has no device timing (carried to G5).

## 4. Criterion-by-criterion

| # | Criterion | Report verdict | Review finding | Review verdict |
|---|---|---|---|---|
| 1 | Performance at M1 load | Met, under decision 2 and waiver | The classification above is correct. **New:** (a) the step-down threshold of 24 ms with a tier lock after two steps (`src/app/quality.tsx:28,55`) could hold a 30 fps-capped browser at the lowest tier although 33 ms meets the reduced budget. That browser case is an assumption, e.g. a low-power mode. (b) `quality.test.ts:13` stubs `matchMedia`, so the real phone query and `Adaptive` are untested. | Met with waivers |
| 1b | Memory | 3.3% / 10% | **New:** the CI gate checks growth excluding compiled code (`scripts/bench.mjs:139`); the plan defines raw growth, which is only recorded. Only the JS heap is measured, over two views. **New:** geometries rebuilt on vertical-exaggeration change are never disposed (`src/scene/Objects.tsx:41-58`, `src/scene/Block.tsx:48`). React Three Fiber disposes objects only on unmount, and three.js frees GPU buffers only on `dispose()`, so each change likely leaves the old buffers (inferred from source, not measured; Reviewer 4). The geometry count in report section 12 stays unexplained | Met for the tested path; condition G4-C2 |
| 2 | Accessibility | Met, decisions 3 and 6 | Supported by `docs/field-lab/g4/a11y.json`: 0 lab violations in 7 states, keyboard and persistence passing, minimum label contrast 6.15. **Not disclosed:** 9–31 axe "incomplete" contrast nodes per state; `a11y-extra.mjs` not in CI; the take-apart run not recorded as a file. VoiceOver/NVDA and static chevrons **remain open for G5** | Met; disclose |
| 3 | Failure handling | Met, 5/5 | The 5 tested paths pass (`docs/field-lab/g4/paths.json`). **Untested:** scene-data fetch failure, hung fetch (no timeout, `src/data/scene.ts:67-71`), malformed JSON (no validation), context-restored | Met for the defined paths; condition G4-C3 |
| 4 | Vulnerabilities | Met, decision 4 | npm and pip audits in CI. `.github/dependabot.yml` is **not on main yet**; after merge it covers `/field-lab-source` (npm), the pipeline (pip) and Actions, but not `book-source/tools`. The repo API reports `dependabot_security_updates: disabled`. Alerts answer with 0, but whether alerts cover the lab is unverifiable until merge | Met; condition G4-C4 |
| 5 | Licences | Met, decisions 1 and 5 | The lightningcss exception is well documented (`scripts/licenses.mjs:9-11`: MPL-2.0, 12 packages pinned to 1.33.0, build-only, decision 1) and CI-enforced (`field-lab.yml:38-49`). Gaps: the approval does not check that the package stays dev-only; Python packages have no licence check | Met; condition G4-C5 |
| 6 | Reproducible CI build | Met | build-test passes on every push. **New:** (a) the baseline commit is read from the branch's own tree (`field-lab.yml:98`), so a branch can move its baseline and pass. (b) The baseline build runs its own in-page protocol, so a future protocol change would compare different protocols silently. (c) The baseline-drift figure is computed but never gates. (d) There is no `concurrency` group, and `docs/field-lab/**` triggers the 55-minute bench, so docs-only pushes queue full benchmark runs (six were running at 10:35 UTC) | Met; condition G4-C1 |

**Security statements:**
- Report section 6 says the page "builds no HTML from data". The shared site script `assets/js/petropath.js:121` writes names from first-party `data.js` into `innerHTML` without escaping. The data is first-party, so the risk is low, but the statement is inaccurate; corrected in section 5.
- **No `frame-ancestors` protection.** A meta CSP cannot set it, and there is no header configuration (`vercel.json`), so the page can be framed (clickjacking).
- The `onerror` CSP hash is computed from the unbundled site script at build time and goes stale if that script changes.
- The hotlinked sidebar logos send visitor IP addresses to third-party hosts.

These were previously undisclosed. `img-src https:` and `'unsafe-hashes'` were already disclosed.

## 5. Corrections made to the G4 report by this review

Both are added as a dated note, without rewriting history:
1. **Base Hugin.** The depth grid exists in the approved archive; only the G1 sample omitted it.
2. **Security statement.** The site's shared sidebar script builds HTML from first-party data.

## 6. Conditions (carried, not blocking G4)

| ID | Condition | Goes to |
|---|---|---|
| G4-C1 | CI hardening: protected baseline (CODEOWNERS), protocol-string check, drift gate, a capped-new-build guard, `concurrency` plus docs-only skip | G4.5-0 (D-CI1) |
| G4-C2 | Dispose rebuilt geometries; add a `renderer.info.memory` test; report raw heap growth beside the current metric | G4.5-0 |
| G4-C3 | Data-access module with timeout, validation and hash check; tests for fetch failure and malformed data | G4.5-0 |
| G4-C4 | After merge: owner enables Dependabot security updates; add `book-source/tools` if wanted | G5 / owner |
| G4-C5 | Python licence check; confirm lightningcss stays dev-only | G4.5-0 |
| G4-C6 | `frame-ancestors` via a Vercel header (site-wide decision, owner) | owner / G5 |
| G4-C7 | Already carried: VoiceOver/NVDA, static chevrons, a device timing of the phone preset, A11, A12, the Sources panel and `sources.html` | G5 |

## 7. Accepted limitations (owner decisions, not reopened)

- Reference hardware is replaced by the owner's devices (decision 2).
- The laptop rerun on the new look is waived (section 17).
- Sidebar contrast is outside the lab (decision 3).
- `sources.html` is deferred (decision 5).
- The screen reader and chevrons are open for G5 (decision 6).
- Budgets are unchanged (decision 7).

## 8. Recommended closure decision

**APPROVE WITH CONDITIONS G4-C1 to G4-C7.** No criterion fails on new evidence. The conditions are cheap, and G4-C1 to G4-C3 and G4-C5 are scheduled in G4.5-0, before any reservoir data reaches the browser.

## 9. Independent reviewer conclusions (sixth reviewer, on all seven deliverables)

The sixth reviewer checked the seven documents and spot-checked 17 references. All the measured thickness, datum, grid and size figures matched the reviewer reports; three references were off by a line or a path, and are now fixed.

Its conclusion: "The evidence supports the decision: approve G4 with conditions G4-C1 to G4-C7, and approve G4.5 with conditions, simulation pilot first. The G4 waivers are stated honestly, and the new issues are real but none invalidates a criterion. The simulation budgets cannot hold as written and the comparison design was partly circular, which justifies running the pilot first."

**Findings applied:**
1. Inventory prompt:
   - binary arrays span several data records (1000 items, or 105 for CHAR), so the parser now skips data records until the count is used up;
   - DLIS label offsets corrected (`V1.00` at bytes 5–9, `RECORD` at 10–15), with an "uncertain" result;
   - 1-based and Python positions for INTEHEAD and GRIDHEAD;
   - LAS comment lines allowed;
   - a licence-file exception to the no-copy rule;
   - "unknown" if a page cannot be fetched;
   - answer (v) added.
2. ID collisions: validation checks are now `VA-`…`VX-`, and G4 conditions `G4-C1`…`G4-C7`.
3. Budgets are given per tier, including the phone preset's 300k triangles and 100 draw calls.
4. Labels:
   - the 4.6 mm quantisation error relabelled as inferred (arithmetic);
   - the pick-tie figures backed by committed output (`evidence/g45b-horizon-checks.txt`);
   - the leak claim gives Reviewer 4's mechanism and no longer claims to explain the geometry count.
5. The schema's changes to approved architecture (rename, new class, ranking, label wording) are listed explicitly under decision D-G3a.
6. Redundancy reduced: the leak evidence lives here (row 1b) and the thickness-class decision in the schema; other documents link to them.
