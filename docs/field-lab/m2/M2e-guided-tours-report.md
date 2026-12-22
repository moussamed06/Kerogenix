# M2e: two more guided tours

22 December 2026. Third item of Milestone 2's plan ("more guided tours"), and the last open one.

## 1. What was built

| Tour | Steps | What it teaches | Data it stands on |
|---|---|---|---|
| How a well is built (F-14) | 8 | Conductor, surface pipe, cement, liner, tubing and packer, safety valve, perforations, plugs | The approved casing (M2b), completion and shot (M2c) data |
| Reading the logs (F-12) | 7 | Gamma ray, density and neutron, resistivity, saturation, permeability, and where the holes were shot | Equinor's measured and interpreted F-12 logs (M2d), and the approved shot data |

The first tour, "From reservoir to tanker" (10 steps), is unchanged. Three buttons start the three tours. A link can open one at a given step: `?tour=build&step=3` or `?tour=logs&step=5`.

- **In the first new tour** each step draws the casing, completion or shots of F-14 inside the tour box, with the part it talks about marked in blue.
- **In the second** the log tracks stand inside the tour box. Each step shows F-12, moves the reading line and opens the tracks it needs. The visitor can still move the slider or look at another well; the next step goes back to F-12.

No new file was downloaded and no new data was added.

## 2. Wording limits

- The cement tops behind the two pipes of May 2008 are calculated depths, and the step says so.
- Porosity, saturation and permeability are called interpretation, not measurement.
- The logs tour does not say why the best sand near 3,190 m was not perforated. The files do not give the reason, and the step says that the logs do not tell.
- No staff names, user IDs or free-text comments are used.

## 3. Corrections made on the way

- The casing card still said that no Volve casing was drawn. Out of date since M2b; corrected.
- The pressure gauge card gave an out-of-date statement on the gauge's depth; corrected.
- A first draft of the logs tour said 26% porosity at 3,190 m. The new test found it: the log reads 0.2549, so 25%.

- **Site-wide:** the sidebar's coloured tiles, shown when a partner's logo does not load, had too little contrast for white letters (2.9:1 for yellow). They are darker now, at least 4.9:1 for every colour. This closes the site item open since G4.

- **A failing pipeline test, from M2d:** one line of the log pipeline broke the rule against clipping values, which exists for the thickness data. The line only prepared permeability for a comparison and changed no result, but the test failed, and GitHub's checks never ran that test suite. The line is rewritten with identical output, and the pipeline tests are now part of the checks.

**Independent review.** It checked every value of both tours against the data and found them right. It found 13 points, all corrected before this version: the logs tour could show another well's logs after the F-14 tour; one sentence on the oil's path was wrong; the test compared less than it claimed; the reading line did not always move; a button did nothing during the logs tour; a link with `step=1.5` crashed the page; and wording here and in the tours.

## 4. Checks

| Check | Result |
|---|---|
| `tests/tours.test.ts` (new): every number and month in the first tour's texts, every log value, depth and date in the second's, and the depths marked in blue, compared step by step with the data | pass |
| Page tests | 260 of 260 |
| Data registry | 16 of 16 |
| Data pipeline tests | 95 pass, 19 skipped (they need the raw Volve files, which are not in the repository) |
| Type check and build | pass |
| Accessibility run (`docs/field-lab/g4/a11y.json`), with four new states for the new tours | no violations, in the Field Lab or outside it. axe could not decide the contrast of 40 to 67 Field Lab elements in the new states (text over drawings or pictures) |
| Keyboard: every step reached, each with its own heading, and focus returns to the start button at the end | 8 of 8 and 7 of 7 steps. The logs tour shows F-12 in all seven, also when started after the F-14 tour |

## 5. GitHub's test minutes

The checks on GitHub do not start: GitHub says that a payment failed or the spending limit was reached. Only the repository's owner can solve that.

To use fewer minutes from now on, the Field Lab and journey tests no longer run a second time for the branch of a pull request. They still run on every pull request and every push to `main` that changes their files. The speed bench runs on pull requests (not on documentation-only ones) or by hand, and no longer on `main`. A branch without a pull request is tested only when someone starts the run by hand.

## 6. Still open, for people

- A petroleum engineer's check of the wording.
- VoiceOver and NVDA, and the frame rate on real phones.
