# PetroPath German version: rules for every translator

German pages are full copies of the English pages under `de/`, with the same file names:
`index.html` → `de/index.html`, `specialties/drilling.html` → `de/specialties/drilling.html`.
German data lives in `data/de/NAME.json` with the SAME structure as `data/NAME.json`;
`python3 tools/build-data.py` bundles it into `assets/js/data-de.js` (window.PP_DATA_DE), and
`PP.load('data/NAME.json')` returns the German file on pages with `<html lang="de">` (English is the fallback).
The language list in the nav is added by petropath.js; do not build it. Shared UI strings
(PP.t, home.js) are handled in shared JS, not by page translators.

## Page setup (each German HTML page)
- `<html lang="de" data-root="../">` for `de/*.html`; `data-root="../../"` for `de/specialties/*.html`.
  No `dir` attribute. No rtl.css. Keep the English Google Fonts link unchanged.
- Prefix every link to a shared file with the root: `../assets/...`, `../logo.svg`, `../assets/img/...`
  (`../../` in de/specialties). Links to other PAGES stay relative and stay inside `de/`
  (e.g. `what-is.html`, `specialties/index.html`, `../tools.html` from de/specialties) so readers stay in German.
  External links (https://...) unchanged.
- Scripts in this order: `../assets/js/data.js`, `../assets/js/data-de.js`, `../assets/js/petropath.js` (all defer), then any page script (home.js etc.) exactly as in the English page.
- Add alternates after the icon link: `<link rel="alternate" hreflang="en" href="https://petropath.vercel.app/PATH">` and `hreflang="de"` → `https://petropath.vercel.app/de/PATH` (PATH empty for index.html, else e.g. `tools.html`, `specialties/drilling.html`).
- `<title>` and meta description in German, keep "| PetroPath". The brand name PetroPath stays. Logo SVG unchanged.

## What to translate
- ALL visible text: nav, headings, paragraphs, tables, buttons, labels, footer, title blocks, prev/next, skip link, aria-labels, alt text, `<title>`/`<desc>` of SVGs, and visible `<text>` labels inside SVG drawings.
- Strings inside inline `<script>` blocks that end up on screen (T objects, specialty name maps, "Showing N of M", empty states, button labels). NEVER change values used as keys or comparisons (ids such as `drilling`, licence keys such as `open-source`, `data-t`, `data-v`, CSS classes, element ids, JSON paths).
- Drawings: keep coordinates; replace label text only. German words are long: if a label would overflow its space, shorten it (standard abbreviation) or keep the established English term. Keep abbreviations and units (BOP, ft, psi, °C, m) as is.
- Mono labels like "Sheet 03 · Tools" → "Blatt 03 · Werkzeuge".
- Numbers: keep the English digits and number formats exactly as written (do not convert 1,000.5 to 1.000,5) so facts stay identical to the source; dates stay as written.
- JSON (`data/de/*.json`): copy the English file, translate only human-readable text values that pages render as text. Keep every key, id, url, number, date, enum value (licence, kind, type used as filter, specialty ids, verified flags) exactly. Before translating a field, grep the page scripts (`grep -rn FIELD *.html assets/js/`) to see how it is used; if a field is compared, used as a key or used for filtering, leave it. Proper names (company, software, course, book, organisation names) stay in their original form.

## Terminology (accuracy first)
- Standard German technical usage (as in German university petroleum programmes, e.g. TU Clausthal, TU Bergakademie Freiberg, Montanuniversität Leoben, and Wintershall Dea / OMV German material). Where industry usage in German is actually English, keep the English term (e.g. Upstream, Midstream, Downstream, Workover, Flow Assurance, Nodal Analysis, Kick, Skin).
- On FIRST use of a term on a page where German usage varies, add the English term in brackets: «Permeabilität (Permeability)», «künstliche Förderhilfe (Artificial Lift)».
- Core glossary, use consistently:
  petroleum engineering Erdöl- und Erdgastechnik (Petroleum Engineering) · petroleum engineer Erdöl- und Erdgasingenieur/in · reservoir Lagerstätte · reservoir engineering Lagerstättentechnik · drilling Bohrtechnik / Bohren · drilling engineer Bohringenieur/in · completions Komplettierung · production engineering Fördertechnik / Produktionstechnik · HSE HSE (Gesundheit, Sicherheit, Umwelt) · geoscience Geowissenschaften · porosity Porosität · permeability Permeabilität · well Bohrung / Sonde · wellbore Bohrloch · casing Verrohrung (Casing) · tubing Steigrohr (Tubing) · drilling fluid / mud Bohrspülung · well control Bohrlochkontrolle (Well Control) · blowout Blowout · BOP Blowout-Preventer (BOP) · hydraulic fracturing hydraulisches Aufbrechen (Fracking) · perforation Perforation · sand control Sandkontrolle · artificial lift künstliche Förderhilfe (Artificial Lift) · pipeline Pipeline / Rohrleitung · LNG Flüssigerdgas (LNG) · reservoir simulation Lagerstättensimulation · seismic Seismik · well log Bohrlochmessung (Log) · petrophysics Petrophysik · recovery factor Entölungsgrad / Ausbeutefaktor (Recovery Factor) · enhanced oil recovery tertiäre Erdölgewinnung (EOR) · CCS CO₂-Abscheidung und -Speicherung (CCS) · open-source Open Source · licence Lizenz · national oil company nationale Ölgesellschaft · major Ölmajor / Großkonzern · service company Servicegesellschaft · energy transition Energiewende · machine learning maschinelles Lernen · cap rock Deckgestein · source rock Muttergestein · overburden Deckgebirge.
- Tone: clear and simple for a first-year student, address the reader with "du" (informal, common on German student sites), same meaning as the English; do not add or remove facts, numbers or sources.

## Done means
- Page loads at `http://localhost:PORT/de/...` (serve the repo root with `python3 -m http.server`) with no console errors except blocked Google Fonts / external logos, data renders in German, no horizontal overflow at 390px width.
- Do not edit English pages, Arabic pages, shared CSS/JS, or files owned by another translator. Do not commit.
