# Production and quality-assurance report

**Petroleum Geology, Mineralogy and Petrography** · first edition · December 2026
Production run of 2–3 December 2026. Source: the reviewed edition of 28 November 2026 (Project file `claude/final/book-print-edition.html`), which was not modified.

## 1. Deliverables

| # | Deliverable | File | Notes |
|---|---|---|---|
| 1 | Print-ready PDF | `Petroleum-Geology-Mineralogy-Petrography.pdf` | A4, 504 pages, 8.5 MB, fonts embedded, tagged PDF, 590 bookmarks |
| 2 | HTML textbook | `PGMP-HTML-edition.zip` (open `index.html`); also published as a page | Landing page + 23 chapter pages, search, responsive |
| 3 | HTML assets and build files | inside the HTML zip (`assets/`) and the source zip (`themes/`, `scripts/`) | |
| 4 | Shared authoritative source | `PGMP-source-and-build.zip` → `content/` | `book.json` + `chapters/ch01–ch23.html`; see `README.md` |
| 5 | This report | `production-and-QA-report.md` | with `cleanup-changelog.md` and `removed-verification-flags.csv` |

## 2. Architecture

One source, two renderers. Each chapter is one HTML file holding the text, the 97 figure drawings (inline SVG) and the 98 equations (TeX). `scripts/build.py` renders the PDF through Chromium (named pages for running heads, two-pass build for contents page numbers, bookmarks from the heading tree) and the HTML edition. Equations are converted to SVG at build time with MathJax, so neither edition depends on a script at reading time. Cross-references are linked automatically from the source wording (972 links in each edition). The original reviewed file is kept read-only in `legacy/`.

## 3. Manuscript cleanup

All edits were made by logged rules (`reports/cleanup-changelog.md` lists every rule, its count, and every removed or rewritten sentence).

| Removed or changed | Count |
|---|---:|
| `VERIFY` / `[TV]` markers, with their attached research notes | 452 (+323 notes) |
| Access-level notes inside citations (FT, AB, MD, “abstract only”, “not opened”, …) | 867 |
| Editorial-process sentences (professor decisions, dossier, register, production record, “next file”, “Status. Thin.”) | 56 removed, 16 rewritten or shortened |
| Figure status labels (“DRAWN”, “title proposed”, register numbers) | 63 |
| Internal answer-key provenance in Chapter 22 (script checks, “dossier key”, MATCH columns, PENDING-DECISION) | 170 |
| Dangling references to removed production sections (Sections 1.7, 2.9, 7.6, 8.11, 8.12, 4.8A) | all |
| Cover status line “manuscript v0.1 series, not reviewed and not approved for publication” | removed |

Kept: all scientific text, citations and reference lists, source-type codes ([P], [S], [K] …) and evidence tags (OBS, INT, OP, REG), which are now explained in a key in the front matter and on the landing page. Scientific hedges that qualify content (for example “values are illustrative”) were kept.

**Decision on verification flags.** The project convention stripped `[TV]` at final integration, and the review is declared complete, so the flags are gone from both editions. Because this hides which statements were flagged, every removed flag is listed with its chapter, section, note and sentence in `removed-verification-flags.csv` (452 rows) for follow-up.

## 4. Corrections found during QA and fixed

- **Figure captions that did not match the figure.** Figures 9.3, 11.3 and 20.2 were captioned and tagged as plots of real data, but the drawings are schematics (each says so in its own artwork). Figures 5.1 and 5.4 were described as SPE10 data, but the drawings are synthetic teaching fields. Captions, tags and the matching text sentences now describe what is drawn. Nine more provenance tags were aligned with the label printed in the artwork.
- **Figure and table numbers out of reading order** (Ch. 1, 2, 7, 14, 16, 21; Table 11.4–11.7): renumbered so numbers follow placement and first mention; 44 references updated across the book, including Chapter 22.
- **Notes printed inside figure artwork** (“GIS layer not downloaded”, “the professor is to supply the geometry”, “[TV: cite once verified]”, …) in 12 figures: reworded.
- **Chapter 5 Part 5B** (Sections 5.5–5.13) is not written. Its forward references (“Part 5B will give…”, “Until it is written…”) now point to where the material is treated: Chapter 9 (capillary pressure), Chapter 17 (core porosity and permeability) and Chapter 18 (Archie, net pay).
- **Glossary:** 40 entries marked “[fr. missing]” given French equivalents; 12 duplicate entries with conflicting French merged into one entry each, showing both forms; 734 entries.
- **Typesetting:** 170 underscore notations (S_w, B_o, L_C …) set as subscripts; empty answer box and empty paragraphs removed; Chapter 22 additional exercises renumbered 22.A1–22.A10 with typeset symbols.

## 5. Quality-assurance results

| Check | Result | Method |
|---|---|---|
| All 23 chapters present, in order | Yes, both editions | heading and text search |
| Obsolete review-status markers | 0 in PDF text, 0 in HTML | regex audit of `pdftotext` output and source |
| Figures, tables, equations, worked examples vs reviewed edition | 76/76, 150/150, 98/98, 85/85; 97 SVG drawings | element counts |
| Figure and table numbering | sequential, no gaps or duplicates in every chapter | build check |
| Equations | 98 rendered, 0 MathJax errors | build log |
| Cross-references | 972 linked in each edition, 0 unresolved, 0 broken links (HTML) | build registry, link crawler |
| PDF contents page numbers | 23/23 chapters and 150/150 sections on the stated page | text of each stated page |
| PDF bookmarks | 590 (chapters → sections → subsections), titles cleaned | pypdf |
| PDF blank pages / fonts | 0 blank pages; all fonts embedded; `qpdf --check` clean | pdftotext, pdffonts, qpdf |
| HTML navigation and search | search returns ranked hits (“kerogen type”: 24); keyboard ⌘K, arrows, Esc; glossary filter; chapter drawer; prev/next | Chromium test script |
| HTML on desktop and mobile | no horizontal overflow on any of 24 pages at 1440 px and 390 px; 0 console errors | Chromium test script |
| Content parity PDF vs HTML | identical structural counts per chapter; word counts within 0.1 % (labels only) | `qa_parity.py` |
| Visual check | PDF pages 1–13, 75, 128–150, 210, 230, 300, 440–497 and HTML landing, Ch. 3, 5, 13, 22, 23 inspected as images | rendered screenshots |

## 6. Open items for the scientific director

1. **Chapter 5, Part 5B** is still unwritten; the chapter is complete as Sections 5.1–5.4.
2. **452 removed verification flags** (`removed-verification-flags.csv`): the statements were not re-verified in this run.
3. **Chapter 22 answer conflict carried from the review:** Chapter 20 Question 11 prints “about two to four years”; the earlier script computed at least 5.08 years. The printed answer is kept; the script note was removed. One answer key (Ch. 22) lost its internal script paragraph as a result (164 of 165 answer spans).
4. **Figure licences still open in the earlier licence register:** Fig. 6.2 (redraw after Puig López et al. 2024, CC BY-NC-ND source), Fig. 4.3 (USGS public-domain credit wording), SEG Wiki-derived Fig. 12.1 and BGS-derived Fig. 6.1. No figure was changed in this respect.
5. **Title page details:** the book is credited to “Moussa, Scientific direction” and dated December 2026; no ISBN was assigned. Edit `content/book.json` and rebuild to change them.

## 7. Limits of this run

The PDF was checked with Poppler, pypdf and qpdf, not in Adobe Acrobat. The HTML edition was tested in Chromium at desktop and phone widths, not in Safari or Firefox. No new research was done and no chapter was rewritten beyond the logged editorial rules.
