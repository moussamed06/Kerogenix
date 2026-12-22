# M2g: lesson sheets for teachers

22 December 2026. The second of the owner's chosen ideas after Milestone 2.

## 1. What was built

A page for teachers, `lessons/`, linked from the Field Lab beside the tours, with four exercise sheets. Each has an answer key with the working. Every sheet and every key prints on two A4 pages.

| Sheet | Goes with | Students |
|---|---|---|
| 1 From reservoir to tanker | the first tour | read the field, then work with nine years of production |
| 2 How a well is built | the F-14 tour | read a well drawing, calculate clearance, weight and volume, judge two plugs |
| 3 Reading the logs | the F-12 tour, steps 1 to 6 | read real curves, calculate shale volume, porosity and water, compare with Equinor |
| 4 You make the call | the F-12 exercise | choose blocks on paper, defend them, then compare in the lab |

No new Volve file was downloaded and no data file changed. The sheets are in English, like the Field Lab.

## 2. How the figures stay right

- `field-lab-source/scripts/lessons.py` writes all nine pages from the data files. A question and its answer stand side by side in it, so a sheet and its key cannot drift apart.
- It stops when the data no longer supports a statement in the text (for example "the older wells made less in 2015").
- `tests/lessons.test.ts` works the main figures out again in the lab's own code, and checks every link and tour step.
- The build check fails when `lessons/` is out of date (`lessons.py --check`).

## 3. Choices to know about

- **Order.** Step 7 of the logs tour shows the answer to sheet 4. Sheet 3 therefore stops at step 6, and the teachers' page says so.
- **The shale formula.** In the Hugin Formation of F-12, Equinor's shale curve is a straight line of the gamma ray between 16 and 120 API, to within 0.0001 at 1,013 samples. We found those two values from the curves; no record states them. The key says so.
- **Archie's law** is used only as a ratio between two depths, because we have no value for the water resistivity.
- **The answer keys are public.** The teachers' page says so.
- **Open questions have no single right answer.** The keys say what a good reason contains.

## 4. Independent review

A second reader solved every question, recomputed every figure in separate code, and found all figures right. It found four faults that had to be fixed and eleven more to improve, all in wording or logic, plus five weak spots in the generator. We checked its new claims against the data and applied everything. The main ones:

- the example of a good answer in key 4 named blocks 12 to 18, but blocks 12 and 18 are poor; it now says 13 to 16;
- Equinor's permeability curve is not independent evidence. In the Hugin of F-12 it follows log10(KLOGH) = 2 + 8 × PHIF − 9 × VSH within 0.02 for 99% of the samples. The keys now say that it was calculated from porosity and shale;
- the cement tops that are not "theoretical" are reported values, not measured ones;
- F-12 also made more oil in 2015, not only the new wells;
- question 3 of sheet 3 gave away the answer to question 1, and question 5 pointed at the wrong tour step.

The generator now also stops if any of these statements stops being true.

## 5. Checks

| Check | Result |
|---|---|
| Type check, build | pass |
| Page tests | 280 of 280; 6 are new |
| Accessibility, lesson pages | nine pages, light on a desktop and dark on a phone: no violations |
| Accessibility, Field Lab | 55 states, no violations in the lab; exit 0 |
| Print | nine pages looked at; each sheet and each key fits two A4 pages (Chromium) |

Not done: no class has used the sheets, a petroleum engineer has not checked them, and printing was not tried in Safari or Firefox.
