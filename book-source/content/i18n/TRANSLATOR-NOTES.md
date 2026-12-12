# Book translation: French and Arabic

Status (11 Dec 2026): all 23 chapters translated into French and Arabic, in the style Moussa approved on chapter 1. Nothing pushed, published or handed to the Developer; that waits for Moussa's yes.

## Files
- chNN-fr.html, chNN-ar.html (NN = 01 to 23): drop-in replacements for book-source/content/chapters/chNN.html. Chapters 1 to 22 keep the source's tags, ids, figures and equation numbers (checked by script for each chapter: no missing segments, no tag differences, ids and equations equal).
- ch23 (glossary): 734 entries, re-sorted in each language. French: French term, then "angl. English" and "chap." references. Arabic: Arabic term, then "en. English · fr. French" and "الفصل" references. Same entries and chapter references as the source (checked).
- meta-fr-ar.json: book title, parts, and every chapter's title, label and deck (these live in content/book.json).
- terms-en-fr-ar.csv: the 734-term list with French and Arabic; the Note column flags the clashes.
- clash-usage.csv: every place a clashing term is used (chapter and segment ids), with the wording used now, so a later pick can be swapped in.
- preview-chNN-fr.html, preview-chNN-ar.html: standalone pages for reading only. Not the real build.
- .work/: segment files, term data and the scripts that built and checked each chapter.

## Conventions used
- French: decimal comma, narrow no-break space for thousands and before ; : ! ? %, guillemets, typographic apostrophes. "huile" for oil in the reservoir; stock-tank oil is "huile en conditions de stockage" (the book glossary's "huile au réservoir" reads as oil in the reservoir, so it was not used). Labels: Tableau, Fig., Exemple résolu, Encadré, Corrigé, "Termes clés · français / anglais".
- Arabic: Modern Standard Arabic, RTL (lang="ar" dir="rtl"). Western digits with the source's number format (1,400 and 0.876). Latin abbreviations kept (API, GOR, PRMS, PVT, Sm³). Chinguetti, Ahmeyim, Greater Tortue Ahmeyim, Brent, Draupne and Johan Sverdrup written in Arabic letters; Forties, Utsira, Viking, Statfjord kept in Latin. Reference lists stay in English, marked left-to-right.
- Both: evidence tags OBS, INT, OP, REG kept as codes. Titles of cited works stay in English. Chapter 22 reuses the exact wording of each chapter's own review questions, so the two never differ.
- Clashing terms (book glossary versus site glossary): the site glossary's wording is used everywhere until Moussa picks.

## Open for Moussa
- The 21 clashing terms: pick book or site wording per term (clash-usage.csv shows where each appears).
- Small style choices: caprock in French ("roche couverture" mostly, "roche de couverture" in a few places), "Grand Tortue Ahmeyim" versus the site's spelling, Arabic glossary name (المسرد versus المصطلحات).

## Source issues found (English book, not the translation)
- ch08 S0286, S0287, S0352, S0416 and ch09 S0203, S0419, S0445, S0449: gaps or inconsistencies in the English text; translated as written.
- ch12, ch13, ch15, ch16 and ch21: small oddities noted in .task-notes (for example ch21 S0404 says six rate points where S0387 and S0403 say two; ch21 S0481 has no answer span).

## For the Developer (after Moussa's yes)
- scripts/build.py and build_html.py are English-only: html lang="en", and cross-reference and label patterns look for "Fig.", "Table", "Worked Example", "Definition", "Box", "Section", "Chapter", "Eq.". Translated editions need per-language labels:
  - FR: Fig. / Tableau / Exemple résolu / Définition / Encadré / Section / Chapitre / Éq.
  - AR: الشكل / الجدول / مثال محلول / تعريف / الإطار / القسم / الفصل / المعادلة
- Arabic edition needs dir="rtl" on the page, an Arabic font in fonts.css, and mirrored layout checks (Designer).
- The glossary filter in build_html.py only indexes A–Z letters; the translated glossaries start with French accented letters and Arabic letters.

## For the Reviewer
- Arabic words inside \text{} in equations: check MathJax renders them, or keep them in English.
- Spot-check the clash terms and the chapter 23 sort order.
