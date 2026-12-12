# Petroleum Geology, Mineralogy and Petrography

An integrated university textbook in two editions, a print PDF and a website, built from one shared source.

- **Website:** published inside Kerogenix at `kerogenix.vercel.app/book/` (the built files live in `../book/`)
- **Print edition:** `../book/Petroleum-Geology-Mineralogy-Petrography.pdf` (A4, 510 pages, English only)
- **French and Arabic websites:** `kerogenix.vercel.app/fr/book/` and `/ar/book/` (built into `../fr/book/` and `../ar/book/`)
- **Production and QA report:** `reports/production-and-QA-report.md`

## Repository layout

```
content/          THE MANUSCRIPT: edit here, nowhere else
  book.json       title, author, edition, part and chapter order, chapter titles and decks
  chapters/       ch01.html … ch23.html: text, figures (inline SVG), equations (TeX)
  i18n/fr/, i18n/ar/   the Translator's French and Arabic editions: book.json + chapters/ch01–23.html (same layout)
  i18n/*.csv, TRANSLATOR-NOTES.md   term list (EN–FR–AR) and the Translator's notes on the translation
themes/           design only: print.css (PDF), web.css + web.js (website), fonts
scripts/          build.py (both editions; --html --lang=fr|ar for a translated website), i18n.py (labels and
                  interface text per language), QA scripts, publish_site.sh, site_search_data.py,
                  01–05_*.py + make_source.sh: the one-time migration from the reviewed edition
../book/          the built website that Kerogenix serves (generated; do not edit by hand)
legacy/           reviewed edition of 28 Nov 2026, kept unchanged for traceability
reports/          QA report, cleanup change log, register of removed verification flags
tools/            package.json for the Node build dependencies (Kerogenix fonts via Fontsource, MathJax)
```

## Where it lives

Since December 2026 this folder (`book-source/` in the Kerogenix repository) is the book's home, with its full git
history from the former `petroleum-geology-book` repository. Kerogenix's `.vercelignore` keeps this folder off the
live site; only the built `book/` folder is served. Every push to `main` redeploys Kerogenix.

## Changing the book

1. Edit `content/chapters/chNN.html` or `content/book.json`.
2. One-time setup:
   ```sh
   npm install --prefix tools
   pip install playwright pypdf beautifulsoup4 qrcode pikepdf && playwright install chromium
   ```
   The build also uses `qpdf` and Poppler (`pdftotext`, `pdffonts`) for compression and checks.
3. Rebuild, check and refresh the website folder (`../book/`):
   ```sh
   sh scripts/publish_site.sh
   ```
4. Commit and push; Vercel redeploys.

### French and Arabic editions

The translated chapters in `content/i18n/<lang>/chapters/` are full copies of the English ones, so a correction to
the English text must also be made there (ask the Translator). `python3 scripts/build.py --html --lang=fr` writes
`dist/html-fr/`; publish_site.sh builds both and copies them to `../fr/book/` and `../ar/book/`. The translated
editions use the English edition's stylesheet, fonts and PDF (from `/book/`); the Arabic one adds
`themes/web-rtl.css` (right-to-left layout, Noto Naskh Arabic and IBM Plex Sans Arabic). Labels the build reads in
the text (Fig., Tableau, الشكل, …) and the interface text of each edition are in `scripts/i18n.py`.

Both editions come from the same files, so a correction cannot reach one edition and not the other.
Numbers for figures, tables, equations and sections are read from the source, cross-references in the
text become links automatically, and the PDF contents page numbers are computed from the typeset pages.

Do **not** run `scripts/make_source.sh` after editing `content/`: it regenerates the source from the
legacy file and would discard your edits. It is kept so the migration can be audited.

## Kerogenix branding

Since December 2026 the book is published by [Kerogenix](https://kerogenix.vercel.app) and follows its brand book:
Ink and Bone colours with a rare Orange accent, Source Serif 4 for text, Inter for headings, Cormorant Garamond
for display lines and IBM Plex Mono for labels. The brand layer sits at the end of `themes/print.css` and
`themes/web.css`; the cover art, K logo and QR code come from `scripts/kerogenix_brand.py`. The website is also
published inside Kerogenix at `kerogenix.vercel.app/book/`.
