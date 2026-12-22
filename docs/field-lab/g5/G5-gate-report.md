# G5 gate report: integration of Milestone 1

22 December 2026. Branch `claude/zealous-cannon-gpvczi`. Work approved in advance by the owner on 21 December 2026. **Merging to `main` is not part of that approval** and has not been done.

**Verdict: the build is complete. Three things need people or devices we do not have here:** a screen reader by hand, a timing on a real phone, and the sign-off of a petroleum engineer (section 6).

## 1. What was built

| Scope item (phase 1 plan, as amended) | What there is now |
|---|---|
| All Milestone 1 wells | Seven wells on their survey paths. Each appears when completed and goes when plugged |
| Base Hugin, faults | From G4.5b, unchanged |
| Risers and flowlines, with the label | Schematic pipes to the rig and a line to the storage vessel; flow arrows with the agreed "visual representation" label |
| About 12 component cards | 13, each with what, why, how, the case at Volve, its source, its data classes and glossary links |
| Dashboard with measured series and one synthetic scenario | 10 quantities: 7 for the whole field, 9 for a single well, marked "allocated" where they are; one decline scenario on F-14, dashed and boxed, "not Volve data" |
| Tour "From reservoir to tanker" | 10 steps. Three of them open the thickness map, the logs and the model |
| Three check questions | Three, each with the reason |
| Drawing mode | The F-12 section, now with a plan of the seven wells. All panels work without 3D |
| Time playback | One production month moves the wells, arrows, charts and dates. The model keeps its own dates |
| Well selection and names | A picker, clicks in the scene, and a table of the names in each source |
| Sources | A panel in the lab, and a section on `sources.html` in five languages. Both are written from the registry |
| Site link and `sitemap.xml` | Field Lab in the menu of 131 pages and in the sitemap; the lab's own page is no longer hidden from search engines. **On this branch only** |

**Changes from the plan:** charts are drawn as SVG and not with uPlot. The G4.5 charts already worked that way, SVG text can be read by a screen reader, and it saves a library. Close-up models of a wellhead and a separator were not made; both have a card.

## 2. Data checks

| Check | Result |
|---|---|
| Oil per year against the regulator | 2008: −0.09%. 2009: −1.13%. Other years: about 0 |
| Gas per year against the regulator | **2008: +13.7%.** 2009: −1.15%, 2014: −0.6%, 2016: −0.1%. Shown in the panel; the cause of 2008 is not known |
| Injected water over oil and water produced, June 2014 | 1.09. Surface volumes, so it overstates the reservoir ratio; the chart says so |
| A flowing well is always drawn | Tested for every well and month |
| Perforations | All on their paths. The file has none for F-15 D and F-1 C, and one F-4 interval has no base |
| Hugin picks | Unflagged picks only. All five of F-1 C are flagged as fault-cut, so it shows none |
| Names in the model deck | Each is found in the G4.5d results |

Tests: `tests/field.test.ts`, 12 new; 225 viewer tests pass. Pipeline: 103 pass with all raw files present; CI has no raw files and skips the tests that need them.

## 3. Viewer cost

Software rendering, reduced motion (`viewer-measurements.json`, pictures in `shots/`):

| View | Triangles | Draw calls | Limit |
|---|---|---|---|
| Overview, June 2014, desktop | 132,323 | 68 | 600,000 and 150 |
| Same, tier 1 and phone | 120,827 | 50 | 300,000 and 100 |
| Tour, model step, desktop | 83,377 | 42 | 600,000 and 150 |

- **JavaScript:** 382,605 B gzipped (limit 460,800); it was 367,139 before G5.
- **First load:** 1.25 MB with everything the page asks for, 1.68 MB at the tour's model step (limit 3 MB). The well history adds one file of its own.
- **Frame time was not measured here.** CI compares it with the approved build.

## 4. Accessibility

`scripts/a11y.mjs`, 38 page states (9 new), light and dark, desktop and phone: **0 violations in the lab.** On some text over pictures and charts axe cannot decide; the script measures chart and drawing text itself. Lowest text contrast 5.93:1 (well logs); the new charts 14.76:1.

By keyboard alone: all 10 tour steps move the focus to the new heading, Finish and Escape return it to the start button, and the month, the well, a card and a question all work. This is now part of the check that must pass in CI.

With reduced motion the arrows stand still and point the way the fluid goes (the static-chevron item from G4).

## 5. Provenance

Every object, layer and quantity has a registry entry with class and source: 51 entries. The tests fail if a card, a tour step or an object names an entry that does not exist. The storage line's route and the ship's position are illustrative (assumption A12); the rig's hull size is still not confirmed (A11).

## 6. Still open

| Item | Why | Who |
|---|---|---|
| VoiceOver and NVDA by hand | Needs a Mac or iPhone, and Windows | Owner or a colleague |
| Timing on a real phone | Software rendering here says nothing about a phone's speed | Owner: open the preview on a phone |
| Petroleum-engineering sign-off of cards, tour and calculations | The plan asks for a human reviewer (A14) | Owner or a named colleague |
| Translations of the menu label and the sources section | Written by us, not read by native speakers | Owner |
| Phase 0 acceptance criteria 1–13 | Their text is not in the repository. The scope list above stands in for it | Owner, if a copy exists |
| Dependabot for the lab | Works only once the lab is on `main` | After merge |
| Length of the CI benchmark | About 80 minutes per run | Later |

## 7. Independent review

An independent subagent recomputed every well and month from the workbook (all match within 1 unit), checked the words as a lecturer would, and used the page in a browser. It confirmed the figures in section 2 and found **seven blocking errors, all fixed:**

1. This report named the wrong well for the decline scenario; it is F-14.
2. Tour step 6 promised a chart of what came out, and showed only what went in.
3. "Play months" kept running after a step change, so the ship vanished on the ship's own step.
4. The tour did not reset the model's property, so "coloured by pressure" could stand beside a water map.
5. When the well history failed to load, the tour's text ran on while the scene stood still.
6. "Between the wells nobody can measure" was wrong: seismic measures there. It now says pressure cannot be measured directly there.
7. The gauge card did not say that F-12's readings stop in October 2010.

Fixes 2 to 5 were then checked in a browser. Smaller points were corrected too: gas and gas-oil ratio for the whole field, no zeros before first oil and after the last, the decline rate (5.2% a month, not 5.3%), F-12's last day (12 August 2016), an uncited claim in the tour, and the test placeholder on the public sources list.

## 8. CI

All six jobs passed on GitHub: [run 50945571305](https://github.com/moussamed06/kerogenix/actions/runs/50945571305), commit 4e50896, 22 December 2026. Speed test, on the approved baseline and this build in turn, three runs each on the same machine: median GPU frame time 716.2 ms before, 755.9 ms now, **5.6% slower** (limit 15%). The baseline's own runs differed by 6.5%. GitHub draws in software, so only the comparison counts, not the milliseconds.

The first runs failed. What was wrong, and what changed:

- **Accessibility job:** full-page screenshots hung on GitHub's machine when the page held the 3D view. The script now waits for the 3D view's speed test to end, uses fewer pages at once on small machines, and reads the text contrast of the panels beside the flat drawing. The readings did not change. The exact trigger on GitHub was not proven. The two desktop location pages are now audited with motion reduced.
- **Speed test skipped:** the "documents only" rule misread long file lists. Fixed; before that, G5 had no speed test.
- **Memory check:** it found two sliders after G5 added one. It now names the right one.
- **Security:** Pillow 13.0.0 got a moderate advisory (CVE-2026-137940) with no fixed version. It read one depth map only, so a small strict reader replaced it. The rebuilt scene file is identical.
