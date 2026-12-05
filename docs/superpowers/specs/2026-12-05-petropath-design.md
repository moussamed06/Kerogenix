# PetroPath: design

Owner: Moussa (moussamed06). Director: Claude, under explicit delegation. Brief: `docs/brief/BRIEF.md`.

## Intent
A free, open, English-only guide for petroleum engineering students worldwide. It answers ten questions: what petroleum engineering is, its specialties, opportunities, tools per specialty, sector leaders, leading countries, the future, global influence, sustainability, and AI's influence. It must feel made by an engineer, not generated: Moussa rejected generic vector art and template cards as "so ai".

## Goals
- Every one of the ten questions has a clear, sourced answer a first-year student can follow.
- Visuals are real engineering drawings (well schematics, log tracks, seismic sections, PFDs, bow-ties, nodal plots), drawn in SVG.
- Every company, software, statistic and ranking is checked against a primary or reputable source, with the source and "as of" date shown on the page.
- Works well on phones (many students browse on phones) and loads fast on slow connections.

## Non-goals
- No accounts, comments, CMS or backend. No languages other than English (for now).
- No job board or live data feeds; opportunities are guidance and links.
- No photos or paid AI image generation.

## Anti-goals (failure even if it works)
- Looks like an AI template: gradient blobs, emoji icons, identical cards, "01/02/03" eyebrows on every block, stock claymation.
- Unsourced or outdated claims (e.g. pre-2022 "Schlumberger", AspenTech as independent, Hess as independent).
- Marketing tone about oil companies; it should be balanced, including on climate.
- Heavy pages (no video, no frameworks); homepage under ~600 KB total.

## Constraints
- Static site: plain HTML, CSS and JavaScript, no build step, deployable to GitHub Pages or Vercel as-is.
- Visual identity: style of `docs/brief/visual-identity-reference.md` only (white / warm white `#faf9f6`, ink `#111`, blue `#0007cb` and orange `#ff5600` as small square markers and annotations, Inter 400 headlines with pale framing clauses, Source Serif 4 300 intros, IBM Plex Mono uppercase labels, 4px button corners). No third-party brand names or assets from it.
- Drawing-set metaphor: each page is a "sheet" with a sheet number and a title block.
- Light and dark themes via `prefers-color-scheme`; `prefers-reduced-motion` respected.
- Accessibility: WCAG 2.1 AA contrast, 44px targets, keyboard focus, alt text / aria-labels on all drawings.

## Approaches considered
1. **Single long page** (all ten sections on one scroll). Simple, but too long to read on a phone and hard to link to one topic.
2. **Scroll homepage + calm inner pages (chosen).** A Scrollcraft homepage where scrolling drills a well; each casing shoe opens a chapter linking to its inner page. Inner pages are readable reference sheets. Best of both: memorable entry, usable reference.
3. **Static-site generator (Astro/Eleventy) with Markdown content.** Easier long-term editing, but adds a build step and tooling Moussa would have to maintain. Can be adopted later; the data files below make migration easy.

## Information architecture
```
index.html                 Sheet 00  Home: drill the well (Scrollcraft)
what-is.html               Sheet 01  What is petroleum engineering
specialties/index.html     Sheet 02  Specialties overview (drawing index)
specialties/geoscience.html, reservoir.html, drilling.html, completions.html,
  production.html, midstream.html, hse.html        Sheets 02.1–02.7
tools.html                 Sheet 03  Tools by specialty (filterable table)
opportunities.html         Sheet 04  Careers, internships, skills, SPE chapters, scholarships
leaders.html               Sheet 05  Sector leaders (NOCs, majors, service, drilling, midstream)
countries.html             Sheet 06  Leading countries (production, reserves, charts)
future.html                Sheet 07  The future of the profession
influence.html             Sheet 08  Global influence (economy, geopolitics, energy security)
sustainability.html        Sheet 09  Sustainability (emissions, methane, CCS, geothermal, hydrogen)
ai.html                    Sheet 10  AI in petroleum engineering
sources.html               Sources and "as of" dates for every page
assets/css/petropath.css   shared tokens + components
assets/js/petropath.js     shared nav, theme-safe helpers, table filter, chart helpers
assets/js/scrollcraft.js + assets/css/scrollcraft.css   engine (homepage only)
data/*.json                verified facts with sources (specialties, software, companies, countries, outlook)
logo.svg
```

## Page anatomy (inner sheets)
Nav (logo, section links, compact on phones) → sheet header (mono sheet number, Inter headline with pale clause, serif intro) → one signature drawing for the page → content blocks → "Key takeaways for students" → sources list → title-block footer (Project PetroPath · Sheet NN · Title · Rev · As of date) → prev/next sheet links.

## Homepage (Scrollcraft)
Signature move: scrolling drills the well. A sticky schematic: depth counter in metres; casing strings (30", 20", 13⅜", 9⅝", 7" liner) appear as their shoe depths are passed; a gamma-ray/resistivity log draws alongside. Chapters at shoe depths link to the inner sheets. Peak at the reservoir: the pay zone lights up and the seven specialties are revealed. Uses at least four Scrollcraft device families, never the same twice in a row; reduced motion shows the finished drawing statically with all chapters readable. Mobile composition art-directed separately.

## Content rules
- Plain English for first-year students; define every acronym on first use.
- Every fact has a source in `data/*.json` (`source_url`, `source_name`, `as_of`). Unverified items carry `"verified": false` and render with a "to confirm" note.
- Balanced on climate: present the IEA scenarios and the industry's role in the transition fairly.

## Workflow (Moussa's request)
- Research by Haiku subagents → `data/*.json` with sources.
- Foundation (CSS, JS, page template) by one Sonnet subagent, reviewed by the director.
- Pages by Sonnet subagents in parallel, each owning distinct files.
- Homepage by a Sonnet subagent following the Scrollcraft skill.
- Checks: accessibility review, link check, screenshot pass (Scrollcraft `shoot.mjs`) by Haiku/Sonnet; director reviews.

## Left to the builder
Exact copy wording, drawing details within each page's signature drawing, chart forms (following the dataviz rules), and component details within the identity.
