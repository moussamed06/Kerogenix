# PetroBowl practice: how to write questions

For the Academic Author. The page is `petrobowl.html` (Sheet 13B) in all five languages. It reads its questions from one English file and four translation files:

| File | What it holds |
| --- | --- |
| `data/petrobowl.json` | The rules, and **every** question in English with all its fields. |
| `data/fr/petrobowl.json`, `data/de/…`, `data/es/…`, `data/ar/…` | Only the translated text of each question, matched by `id`. |

After editing any of these files, run `python3 tools/build-data.py`. Never edit `assets/js/data*.js` by hand.

## One question (English file)

```json
{
 "id": "drl-001",
 "specialty": "drilling",
 "difficulty": 1,
 "q": "What does BOP stand for on a drilling rig?",
 "options": ["Blowout preventer", "Bottom of pipe", "Barrels of oil produced", "Borehole outer pressure"],
 "answer": 0,
 "explain": "The blowout preventer is the set of valves on top of the well that can seal it if the well kicks.",
 "source_name": "IADC Drilling Lexicon",
 "source_url": "https://www.iadclexicon.org/",
 "verified": true
}
```

| Field | Required | Rules |
| --- | --- | --- |
| `id` | yes | Unique and never reused. Use the specialty prefix and a number: `geo-`, `res-`, `drl-`, `cmp-`, `prd-`, `mid-`, `hse-` then `001`, `002`… |
| `specialty` | yes | One of `geoscience`, `reservoir`, `drilling`, `completions`, `production`, `midstream`, `hse` (the ids in `data/specialties.json`). |
| `difficulty` | yes | `1` first-year, `2` mid-degree, `3` final-year. Not used for filtering yet. |
| `q` | yes | The question as the moderator would read it. One or two sentences. It is revealed word by word, so put the key clue near the end, as real toss-ups do. Define acronyms unless the acronym is the point. |
| `options` | yes | 2 to 4 short answers. The page shuffles them, so the order you write does not matter. Avoid "all of the above" and "none of the above", since shuffling breaks them. |
| `answer` | yes | Index of the correct option in `options`, counting from 0. Writing the correct answer first and `"answer": 0` is fine. |
| `explain` | yes | One or two sentences shown after the answer. Teach the idea, not just the fact. |
| `source_name`, `source_url` | yes | Where the fact can be checked. `source_url` must start with `https://`. |
| `verified` | yes | `true` once checked against the source. `false` shows the grey "to confirm" tag. |
| `placeholder` | no | Only on the test questions. Delete the placeholder questions (`…-p01`, `…-p02`) once there are real ones for that specialty. |

Questions that break a rule (unknown specialty, fewer than 2 or more than 4 options, `answer` out of range) are skipped by the page without an error, so check the count on the setup screen after a build.

## One question (translation file)

Repeat only the text, with the same `id`:

```json
{
 "id": "drl-001",
 "q": "Que signifie BOP sur un appareil de forage ?",
 "options": ["Bloc obturateur de puits", "Bas de la tige", "Barils de pétrole produits", "Pression extérieure du puits"],
 "explain": "Le BOP est l’ensemble de vannes en tête de puits qui peut le fermer en cas de venue."
}
```

Keep `options` in the **same order** as the English file, because `answer` comes from English. A question missing from a translation file is shown in English on that language's page, so new questions can go live in English first.

Each translation file also has a `page` block (`title`, `summary`) used by the site search. Leave it as it is.

## The rules block (English file only)

`rules` sets the timing and points for every language. The points and the 5 second buzz window follow the SPE PetroBowl Rules and Regulations, 2025 Edition (toss-ups only, +10 correct, −5 wrong, 0 if nobody buzzes). `answer_s` (5 s to answer after the buzz) and `read_words_per_s` (reading speed) are settings of this practice page, not SPE rules. `round_sizes` are the round lengths offered (real games use 10 to 40 questions).

## Good toss-ups

- One clear right answer that a moderator could accept without debate.
- Wrong options that a student who half-knows the topic might pick.
- Units and numbers written the way the site writes them elsewhere.
- Aim for about 20 questions per specialty before launch, so a 10-question round on one specialty does not repeat.
