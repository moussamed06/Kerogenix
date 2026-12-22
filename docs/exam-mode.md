# Mock exam (Sheet 13C)

`exam.html` in five languages. It writes no new questions: it draws on content that is already on the site.

| Part | Share (all topics) | Source | Marking |
|---|---|---|---|
| A · Definitions | about 50% | `data/glossary.json` | one of four terms |
| B · Short answers | about 30% | toss-ups in `data/petrobowl.json` | typed; small spelling slips pass; the student can change the mark |
| C · Calculations | about 20% | formulas in `assets/js/calc.js` | typed number, within 1% (0.5% for specific gravity) |

## Files

- `data/exam.json`: `defs` (glossary term → three wrong options), `clash` (toss-ups and terms that ask the same thing, never on one paper), `book` (question → chapter to read again), `one` (show only the first sentence, a later one gives the term away), `strict` (no spelling slips: another word is another substance). Run `python3 tools/build-data.py` after a change.
- `assets/js/exam.js`: rules first (no page needed), then the page. `assets/css/pages/exam.css` sits on top of `petrobowl.css`.
- `tools/test-exam.js`: checks the bank and the rules. Runs on every pull request.

## Exam code

`7KQ2M-20F-GRDCPMHX` = five characters that fix the draw, number of questions, units (F oilfield, S metric), topics. The same code gives the same paper in every language. **Changing the bank, a wrong option or a number range changes the papers behind existing codes.** The page says so to teachers.

## Adding a definition

1. The term must be in the glossary in all five languages.
2. The definition must not name the term, a synonym or its abbreviation. A later sentence that names the term is left out automatically; the first sentence is not.
3. Add its slug with three wrong options that cannot also be right.
4. Run `node tools/test-exam.js`.

## Kept on the device

`localStorage` key `kx-exam-v1`: the paper in progress and the last ten results. Nothing is sent.

## Open for people

A petroleum engineer should check the wrong options, and native speakers the translations.
