# Kerogenix Spanish version: rules for every translator

Spanish pages are full copies of the ENGLISH pages under `es/`, with the same file names:
`index.html` → `es/index.html`, `specialties/drilling.html` → `es/specialties/drilling.html`.
Always translate from the English source (not from the Arabic copy). The Arabic copy under `ar/` is
only a reference for how paths, data-root and alternates were rewritten (ignore its RTL parts).
Spanish data lives in `data/es/NAME.json` with the SAME structure as `data/NAME.json`;
`python3 tools/build-data.py` bundles it into `assets/js/data-es.js` (window.PP_DATA_ES), and
`PP.load('data/NAME.json')` returns the Spanish file on pages with `<html lang="es">` (English is the fallback).
The language switch is added to the nav automatically by petropath.js: do not add one.

## Page setup (each Spanish HTML page)
- `<html lang="es" data-root="../">` for `es/*.html`; `data-root="../../"` for `es/specialties/*.html`. No `dir` attribute.
- Prefix every link to a shared file with the root: `../assets/...`, `../logo.svg`, `../assets/img/...`
  (`../../` in es/specialties). Links to other PAGES stay relative and stay inside `es/`
  (e.g. `what-is.html`, `specialties/index.html`, `../tools.html` from es/specialties) so readers stay in Spanish.
  External links (https://...) unchanged. Check `src=`, `href=`, `url(` and `poster=`/`data-*` attributes that point at shared files (videos, images).
- Google Fonts link stays exactly as in English. No rtl.css.
- Scripts in this order: `../assets/js/data.js`, `../assets/js/data-es.js`, `../assets/js/petropath.js` (all defer), then any page script (e.g. `../assets/js/home.js`).
- Alternates: keep/add `<link rel="alternate" hreflang="en" href="https://kerogenix.vercel.app/PATH">`, `hreflang="ar"` → `/ar/PATH`, and `hreflang="es"` → `/es/PATH`.
- `<title>` and meta description in Spanish, keep "| Kerogenix". The brand name Kerogenix and the logo SVG are unchanged.

## What to translate
- ALL visible text: nav, headings, paragraphs, tables, buttons, labels, footer, title blocks, prev/next, skip link, aria-labels, alt text, `<title>`/`<desc>` of SVGs, visible `<text>` labels in SVG drawings, `<noscript>` notes, "Loading…" placeholders.
- Strings inside inline `<script>` blocks that end up on screen (T objects, name maps, "Showing N of M", empty states, button labels). NEVER change values used as keys or comparisons (ids such as `drilling`, licence keys such as `open-source`, `data-t`, `data-v`, CSS classes, element ids, JSON paths, regexes that test data values).
- Drawings: keep coordinates; replace label text only. Spanish is ~20-30% longer than English: if a label would overflow its box, shorten it (abbreviate) or keep the standard English abbreviation. Keep units and abbreviations (BOP, ft, psi, °C, m, TVD, MD, EOR).
- Mono labels like "Sheet 03 · Tools" → "Lámina 03 · Herramientas".
- Numbers: keep the English number formatting exactly as written (do not switch decimal points to commas), so figures stay identical to the source.
- JSON (`data/es/*.json`): copy the English file, translate only human-readable text values the pages render as text. Keep every key, id, url, number, date, enum value (licence, kind, type keys, specialty ids, verified flags) exactly. Before translating a field, grep the page scripts (`*.html` inline scripts, `assets/js/*.js`) to see how it is used; if a field is compared, filtered on, or used as a key, leave it. Proper names (companies, software, course titles, book titles, organisations) stay in their original form. Output must be valid JSON (check with `python3 -m json.tool`).

## Terminology (accuracy first)
- Neutral international Spanish as used by petroleum faculties and companies across Spain and Latin America (Repsol, YPF, Pemex, Ecopetrol, SPE en español). Use "tú" to address the student, consistently.
- On the FIRST use on a page of a term whose Spanish usage varies, add the English term in brackets: «factor de daño (skin)», «levantamiento artificial (artificial lift)», «aseguramiento de flujo (flow assurance)».
- Core glossary, use consistently:
  petroleum engineering ingeniería de petróleos · reservoir yacimiento · reservoir engineering ingeniería de yacimientos · drilling perforación · completions terminación de pozos (completación) · production engineering ingeniería de producción · upstream upstream (exploración y producción) · midstream midstream (transporte y almacenamiento) · downstream downstream (refinación y comercialización) · HSE salud, seguridad y medio ambiente (HSE) · geoscience geociencias · porosity porosidad · permeability permeabilidad · well pozo · wellbore hoyo / pozo · casing tubería de revestimiento (casing) · tubing tubería de producción (tubing) · drilling fluid / mud fluido de perforación (lodo) · well control control de pozos · kick arremetida (kick) · blowout reventón (blowout) · BOP preventor de reventones (BOP) · hydraulic fracturing fracturamiento hidráulico · perforation cañoneo / disparos · sand control control de arena · artificial lift levantamiento artificial · nodal analysis análisis nodal · flow assurance aseguramiento de flujo · pipeline ducto / oleoducto / gasoducto · LNG gas natural licuado (GNL) · reservoir simulation simulación de yacimientos · seismic sísmica · well log registro de pozo · petrophysics petrofísica · recovery factor factor de recobro · enhanced oil recovery recuperación mejorada de petróleo (EOR) · carbon capture and storage captura y almacenamiento de carbono (CCS) · open-source código abierto · licence licencia · national oil company compañía petrolera nacional (NOC) · major (IOC) grandes petroleras internacionales (majors) · service company empresa de servicios petroleros · energy transition transición energética · machine learning aprendizaje automático · cap rock roca sello · source rock roca madre · overburden sobrecarga · underburden roca infrayacente.
- Tone: clear and simple for a first-year student, same meaning as the English; don't add or remove facts, numbers or sources.

## Done means
- Page loads at `http://localhost:PORT/es/...` (serve the repo root with `python3 -m http.server`), data renders (Spanish once data/es exists), no horizontal overflow at 390px width, every relative link resolves to an existing file.
- Do not edit English or Arabic pages, shared CSS/JS, or files owned by another translator. Do not commit.
