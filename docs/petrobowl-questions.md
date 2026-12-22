# PetroBowl practice: how to write questions

For the Academic Author. The page is `petrobowl.html` (Sheet 13B) in all five languages. It has three games:

- **Toss-up round** (`#pb-app`): the question is revealed word by word, the student buzzes, says the answer aloud, sees the model answer and marks "I got it" (+10) or "I missed it" (−5). No buzz is 0.
- **Two teams** (`#pb-teams`): a match on one device, with the same toss-ups. The first team to buzz answers; then the other team has 5 s to buzz with a different answer; then the model answer is shown. +10 or −5 for each team, and sudden death after a tie. The questions left over after the chosen number are kept for sudden death, so a match on all questions can end in a draw. Checked by `tools/test-petrobowl.js`.
- **Extra practice** (`#pb-extra`): bonus and calculation questions. No buzzer; the whole question shows at once with a timer, then the student marks the answer. No penalty.

There is no multiple choice. The format below is the one in the Academic Author's first set (`petrobowl/petrobowl.json`, 11 Dec 2026), so its `questions` array can be pasted in as it is.

| File | What it holds |
| --- | --- |
| `data/petrobowl.json` | The `rules` block, and **every** question in English with all its fields. |
| `data/fr/petrobowl.json`, `data/de/…`, `data/es/…`, `data/ar/…` | Only the translated text of each question, matched by `id`. |

After editing any of these files, run `python3 tools/build-data.py`. Never edit `assets/js/data*.js` by hand.

## One toss-up (English file)

```json
{
 "id": "dri-01",
 "specialty": "drilling",
 "round": "tossup",
 "format": "verbal",
 "difficulty": "low",
 "q": "During drilling, what is an unplanned flow of formation fluid into the wellbore called when wellbore pressure falls below formation pressure?",
 "answer": "A kick",
 "accept": ["kick", "well kick"],
 "explain": "A kick is the first stage of a well control event. If the crew does not detect it and shut the well in, it can grow into a blowout.",
 "source": [{"ref": "SLB Energy Glossary, \"kick\"", "url": "https://glossary.slb.com/terms/k/kick"}]
}
```

## Fields

| Field | Required | Rules |
| --- | --- | --- |
| `id` | yes | Unique and never reused. Category prefix, a dash and a number: `geo-`, `res-`, `dri-`, `com-`, `pro-`, `mid-`, `hse-`, `gen-`, then `01`, `02`… The page does not check the prefix, so the earlier `drl-`/`cmp-` idea is dropped: use `dri-` and `com-`. |
| `specialty` | yes | One of `geoscience`, `reservoir`, `drilling`, `completions`, `production`, `midstream`, `hse` (the ids in `data/specialties.json`), or `general` for industry history and SPE questions. `general` shows as "General PE knowledge". |
| `round` | yes | `tossup` goes in the toss-up round, `bonus` goes in Extra practice. Missing means `tossup`. |
| `format` | yes | `verbal`, `multi` (three answers from a list) or `calculation`. Toss-ups should be `verbal`. |
| `difficulty` | no | `low`, `medium` or `high`. Not used for filtering yet. |
| `q` | yes | The question as the moderator would read it, under 50 words. Toss-ups are revealed word by word, so put the key clue near the end. |
| `answer` | yes | The model answer the student sees. For `multi`, a short line such as "Any three of: …" (the page shows `answers_pool` instead). |
| `accept` | no | Other answers a judge would accept. Shown as "Also accept". Items that only repeat `answer` are hidden. |
| `answers_pool` | `multi` only | Every acceptable item, at least 3. The student marks how many of three they got. |
| `working` | `calculation` only | The worked solution, shown after the answer. |
| `explain` | yes | One or two sentences shown after the answer. Teach the idea, not just the fact. |
| `source` | yes | List of `{"ref": "…", "url": "https://…"}`. Give `url` only where the page was read. Each `ref` is shown; a `url` makes it a link. |
| `points` | no | Ignored by the page. Points come from `rules`. |
| `check` | no | An open point for Moussa. The page ignores it; delete it before the question goes live. |
| `verified` | no | `false` shows the grey "to confirm" tag next to the source. |
| `placeholder` | no | Only on the test questions (`…-p01` to `…-p04`). Delete them once real questions are in. |

Questions that break a rule (unknown `specialty`, empty `q` or `answer`, a `multi` with fewer than 3 items in `answers_pool`) are skipped without an error, so check the counts on both setup screens after a build.

## One question (translation file)

Repeat the `id` and only the text fields: `q`, `answer`, `accept`, `answers_pool`, `working`, `explain`.

```json
{
 "id": "dri-01",
 "q": "Pendant le forage, comment appelle-t-on une venue imprévue de fluide de formation dans le puits quand la pression du puits passe sous celle de la formation ?",
 "answer": "Une venue",
 "accept": ["venue", "kick"],
 "explain": "La venue est la première étape d’un incident de contrôle de puits. Si l’équipe ne la détecte pas et ne ferme pas le puits, elle peut devenir une éruption."
}
```

A field missing from a translation is shown in English, and a question missing from a translation is shown in English on that language's page, so new questions can go live in English first. `source` stays in the English file only.

Each translation file also has a `page` block (`title`, `summary`) used by the site search. Leave it as it is.

## The rules block (English file only)

| Key | Value | Where it comes from |
| --- | --- | --- |
| `points_correct`, `points_wrong`, `points_no_buzz` | 10, −5, 0 | SPE PetroBowl Rules and Regulations, 2025 Edition (toss-ups only). |
| `buzz_after_read_s` | 5 | Same rules: buzz up to 5 s after the question is read. |
| `answer_s` | 5 | A setting of this page: time to say the answer before it is shown. |
| `read_words_per_s` | 3.2 | A setting of this page: reading speed. |
| `round_sizes` | 10, 20, 30, 40 | Toss-up round lengths offered. |
| `bonus_s` | multi 15, verbal 20, calculation 60 | Extra practice timers. Settled: 20 s for a single-answer verbal bonus, 15 s for a three-part bonus, 60 s for a calculation bonus. |
| `bonus_points` | correct 10, wrong 0, multi 0/3/6/10 | From the Academic Author's set: 3 points a part or 10 for all three. |
| `bonus_round_sizes` | 5, 10 | Extra practice lengths offered. |

## Good questions

- One clear right answer that a moderator could accept without debate, and an `accept` list for the usual other wordings.
- Units and numbers written the way the site writes them elsewhere.
- On 22 December 2026 there are 56 toss-ups, seven in each of the eight categories, and 14 bonus questions.
- Aim for about 20 toss-ups per category, so a 10-question round on one category does not repeat.
