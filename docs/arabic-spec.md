# PetroPath Arabic version: rules for every translator

Arabic pages are full copies of the English pages under `ar/`, with the same file names:
`index.html` → `ar/index.html`, `specialties/drilling.html` → `ar/specialties/drilling.html`.
Arabic data lives in `data/ar/NAME.json` with the SAME structure as `data/NAME.json`;
`python3 tools/build-data.py` bundles it into `assets/js/data-ar.js`, and `PP.load('data/NAME.json')`
returns the Arabic file automatically on pages with `<html lang="ar">` (English is the fallback).
The language switch (English ⇄ العربية) is added to the nav automatically by `PP.lang()` in petropath.js.

## Page setup (each Arabic HTML page)
- `<html lang="ar" dir="rtl" data-root="../">` for `ar/*.html`; `data-root="../../"` for `ar/specialties/*.html`.
  data-root must always point at the SITE ROOT (the language switch depends on it).
- Prefix every link to a shared file with the root: `../assets/...`, `../logo.svg`, `../assets/img/...`
  (`../../` in ar/specialties). Links to other PAGES stay relative and stay inside `ar/`
  (e.g. `what-is.html`, `specialties/index.html`, `../tools.html` from ar/specialties) so readers stay in Arabic.
  External links (https://...) unchanged.
- In `<head>`, replace the Google Fonts link with:
  `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Source+Serif+4:wght@300;400&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@300;400;500&family=Noto+Naskh+Arabic:wght@400;500&display=swap" rel="stylesheet">`
- After all other stylesheets add `<link rel="stylesheet" href="../assets/css/rtl.css">` (`../../` in ar/specialties).
- Scripts in this order: `../assets/js/data.js`, `../assets/js/data-ar.js`, `../assets/js/petropath.js` (all defer), then any page script (home.js etc.).
- Add alternates: `<link rel="alternate" hreflang="en" href="https://petropath.vercel.app/PATH">` and `hreflang="ar"` → `https://petropath.vercel.app/ar/PATH`.
- `<title>` and meta description in Arabic, keep "| PetroPath".
- The brand name PetroPath stays in Latin letters. The logo SVG is unchanged.

## What to translate
- ALL visible text: nav, headings, paragraphs, tables, buttons, labels, footer, title blocks, prev/next, skip link, aria-labels, alt text, `<title>`/`<desc>` of SVGs, and the visible `<text>` labels inside SVG drawings.
- Strings inside inline `<script>` blocks that end up on screen (T objects, specialty name maps, "Showing N of M", empty states, button labels). NEVER change values used as keys or comparisons (ids such as `drilling`, licence keys such as `open-source`, `data-t`, `data-v`, CSS classes, element ids, JSON paths).
- Drawings are NOT mirrored: keep coordinates; just replace label text. Keep abbreviations and units (BOP, ft, psi, °C, m) in Latin. If an Arabic label is longer than the space, shorten it or keep the standard English term.
- Mono labels like "Sheet 03 · Tools" → "اللوحة 03 · الأدوات". Use Western digits (0-9) everywhere, as engineers do.
- JSON (`data/ar/*.json`): copy the English file, translate only human-readable text values that the pages render as text. Keep every key, id, url, number, date, enum value (licence, kind, specialty ids, verified flags) exactly. Before translating a field, grep the page scripts to see how it is used; if a field is compared or used as a key, leave it. Proper names (company names, software names, course titles, book titles, organisations) stay in English.

## Terminology (accuracy first)
- Use Modern Standard Arabic as used by Arab petroleum faculties and companies (Saudi Aramco, ADNOC, Sonatrach Arabic docs).
- On the FIRST use of a technical term on a page, add the standard English term in brackets when Arabic usage varies or is not widely known: e.g. «النفاذية (Permeability)», «معامل التشوه السطحي (Skin factor)», «الرفع الاصطناعي (Artificial lift)», «مانع الانفجار (BOP)».
- Core glossary to use consistently:
  petroleum engineering هندسة البترول · reservoir المكمن · reservoir engineering هندسة المكامن · drilling الحفر · completions إكمال الآبار · production engineering هندسة الإنتاج · midstream القطاع الأوسط (Midstream) · upstream قطاع التنقيب والإنتاج (Upstream) · downstream القطاع اللاحق/التكرير والتسويق (Downstream) · HSE الصحة والسلامة والبيئة (HSE) · geoscience علوم الأرض (الجيولوجيا والجيوفيزياء) · porosity المسامية · permeability النفاذية · well بئر · wellbore حفرة البئر · casing أنابيب التغليف · tubing أنابيب الإنتاج · drilling fluid / mud سائل الحفر (الطين) · well control التحكم في البئر · kick تدفق مفاجئ (Kick) · blowout انفجار البئر (Blowout) · hydraulic fracturing التكسير الهيدروليكي · perforation التثقيب · sand control التحكم في الرمال · artificial lift الرفع الاصطناعي · nodal analysis التحليل العقدي (Nodal analysis) · flow assurance ضمان التدفق (Flow assurance) · pipeline خط أنابيب · LNG الغاز الطبيعي المسال (LNG) · reservoir simulation محاكاة المكامن · seismic الزلزالية/المسح الزلزالي · well log سجل البئر · petrophysics البتروفيزياء · recovery factor معامل الاستخلاص · enhanced oil recovery الاستخلاص المعزز للنفط (EOR) · carbon capture and storage احتجاز الكربون وتخزينه (CCS) · open-source مفتوح المصدر · licence الترخيص · national oil company شركة النفط الوطنية · major (IOC) الشركات الكبرى · service company شركة خدمات · energy transition تحول الطاقة · machine learning تعلّم الآلة.
- Tone: clear and simple for a first-year student, same meaning as the English; don't add or remove facts, numbers or sources.

## Done means
- Page loads at `http://localhost:PORT/ar/...` (serve the repo root with `python3 -m http.server`) with no console errors except blocked Google Fonts / external logos, data renders in Arabic, no horizontal overflow at 390px width.
- Do not edit English pages, shared CSS/JS, or files owned by another translator. Do not commit.
