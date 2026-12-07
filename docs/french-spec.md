# PetroPath French version: rules for every translator

French pages are full copies of the English pages under `fr/`, with the same file names:
`index.html` → `fr/index.html`, `specialties/drilling.html` → `fr/specialties/drilling.html`.
French data lives in `data/fr/NAME.json` with the SAME structure as `data/NAME.json`;
`python3 tools/build-data.py` bundles it into `assets/js/data-fr.js` (window.PP_DATA_FR), and `PP.load('data/NAME.json')`
returns the French file automatically on pages with `<html lang="fr">` (English is the fallback).
The language list in the nav is added automatically by `PP.lang()`; shared UI strings (footer, sources band, theme switch,
closing band, homepage well labels) already have French in assets/js/petropath.js and home.js.

The Arabic copy under `ar/` (see docs/arabic-spec.md) was built the same way: when unsure how a page or JSON file was adapted,
compare the English file with its `ar/` twin to see WHAT was translated and how, then translate the ENGLISH into French.
Ignore everything RTL-specific in ar/ (dir="rtl", rtl.css, Arabic fonts, anchor swapping, LRI/PDI marks).

## Page setup (each French HTML page)
- `<html lang="fr" data-root="../">` for `fr/*.html`; `data-root="../../"` for `fr/specialties/*.html`. No `dir` attribute.
  data-root must always point at the SITE ROOT.
- Prefix every link to a shared file with the root: `../assets/...`, `../logo.svg`, `../assets/img/...`, `../data/...`
  (`../../` in fr/specialties). Links to other PAGES stay relative and stay inside `fr/`
  (e.g. `what-is.html`, `specialties/index.html`, `../tools.html` from fr/specialties) so readers stay in French.
  External links (https://...) unchanged.
- Keep the English Google Fonts link as is (Latin fonts cover French). Do NOT add rtl.css.
- Scripts in this order: `../assets/js/data.js`, `../assets/js/data-fr.js`, `../assets/js/petropath.js` (all defer), then any page script (home.js etc.) with the root prefix.
- Add alternates in <head>: `<link rel="alternate" hreflang="en" href="https://petropath.vercel.app/PATH">`,
  `hreflang="ar"` → `https://petropath.vercel.app/ar/PATH`, `hreflang="fr"` → `https://petropath.vercel.app/fr/PATH`.
- `<title>` and meta description in French, keep "| PetroPath". The brand name PetroPath and the logo SVG are unchanged.

## What to translate
- ALL visible text: nav, headings, paragraphs, tables, buttons, labels, footer, title blocks, prev/next, skip link, aria-labels, alt text,
  `<title>`/`<desc>` of SVGs, and the visible `<text>` labels inside SVG drawings.
- Strings inside inline `<script>` blocks that end up on screen (T objects, specialty name maps, "Showing N of M", empty states, button labels).
  NEVER change values used as keys or comparisons (ids such as `drilling`, licence keys such as `open-source`, `data-t`, `data-v`,
  CSS classes, element ids, JSON paths, JSON field names).
- Drawings: keep coordinates; replace label text. French is ~15-25% longer than English: if a label would overflow its box or
  collide, shorten it (standard abbreviation) or keep the English technical term. Keep units and abbreviations (BOP, ft, psi, °C, m, MD, TVD).
- Mono labels like "Sheet 03 · Tools" → "Planche 03 · Outils".
- JSON (`data/fr/*.json`): copy the English file, translate only human-readable text values that the pages render as text.
  Keep every key, id, url, number, date, enum value (licence, kind, type, specialty ids, verified flags) exactly. Before translating a field,
  grep the page scripts to see how it is used; if a field is compared, filtered on or used as a key, leave it. Check the ar/ twin:
  where Arabic ADDED a field (e.g. glossary "ar": the Arabic term next to the English "term"), French adds the same field named "fr"
  and the fr/ page renders `fr` where the ar/ page renders `ar`.
  Proper names (company names, software names, course titles, book titles, organisations, places) stay as they are.
  JSON must stay valid UTF-8 JSON; check with `python3 -m json.tool FILE > /dev/null`.

## French style and terminology (accuracy first)
- Standard technical French as used by French petroleum schools and companies (IFP School, TotalEnergies, SLB France docs).
  Clear and simple for a first-year student; same meaning as the English; don't add or remove facts, numbers or sources.
- Use "vous". Sentence case in headings (French does not capitalise every word). Typography: non-breaking space (U+00A0)
  before : ; ! ? and inside « » ; use « » for quotes in prose; apostrophe ’.
- Numbers in prose: French style is fine (decimal comma "3,5", space as thousands separator "1 000"). Never change numbers inside JSON or scripts.
- On the FIRST use of a technical term on a page, add the English term in brackets when industry French commonly uses the English word
  or when the French term is not widely known: e.g. « tubage (casing) », « venue (kick) », « éruption (blowout) ».
- Core glossary, use consistently:
  petroleum engineering ingénierie pétrolière · reservoir réservoir · reservoir engineering ingénierie de réservoir · drilling forage ·
  completions complétion · production engineering ingénierie de production · upstream amont · midstream midstream (transport et stockage) ·
  downstream aval · HSE HSE (hygiène, sécurité, environnement) · geoscience géosciences · porosity porosité · permeability perméabilité ·
  well puits · wellbore trou de forage · casing tubage (casing) · tubing tubing (colonne de production) · drilling fluid / mud boue de forage ·
  well control contrôle de puits · kick venue (kick) · blowout éruption (blowout) · BOP obturateur anti-éruption (BOP) ·
  hydraulic fracturing fracturation hydraulique · perforation perforation · sand control contrôle des sables · artificial lift activation des puits (artificial lift) ·
  nodal analysis analyse nodale · flow assurance flow assurance (garantie d’écoulement) · pipeline pipeline / oléoduc / gazoduc · LNG GNL (gaz naturel liquéfié) ·
  reservoir simulation simulation de réservoir · seismic sismique · well log diagraphie · petrophysics pétrophysique · recovery factor taux de récupération ·
  enhanced oil recovery récupération assistée du pétrole (EOR) · CCS captage et stockage du carbone (CSC/CCS) · open-source open source / libre ·
  licence licence · national oil company compagnie pétrolière nationale · major (IOC) major / compagnie internationale · service company société de services (parapétrolière) ·
  energy transition transition énergétique · machine learning apprentissage automatique · cap rock roche couverture · source rock roche mère ·
  overburden terrains sus-jacents · pay zone zone productrice · total depth profondeur finale · sheet planche · title block cartouche.

## Done means
- Page loads at `http://localhost:PORT/fr/...` (serve the repo root with `python3 -m http.server PORT`) with no console errors except
  blocked Google Fonts / external logos, data renders in French, no horizontal overflow at 390px width, no English left on screen
  except proper names and kept technical terms.
- Do not edit English pages, ar/ pages, shared CSS/JS, or files owned by another translator. Do not commit.
