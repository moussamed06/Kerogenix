# Kerogenix build plan

Spec: docs/superpowers/specs/2026-12-05-petropath-design.md · Brief: docs/brief/BRIEF.md · Approved look: docs/brief/approved-sample-sheet.html

## Data rules (all tasks)
- Facts come only from data/*.json. Render `verified:false` items with a small grey "to confirm" tag; never drop the tag.
- Show each page's sources (from the JSON) in a Sources block, and "As of 5 Dec 2026" in the title block.

## Tasks
1. **Foundation** (Sonnet): assets/css/petropath.css (tokens + components from the approved sample: sheet frame, title block, nav, buttons, tables incl. .stack mobile tables, drawing-index table, tags, sources list, prev/next), assets/js/petropath.js (nav current-state, mobile menu, data loader `loadJSON(path)`, `esc()`, table filter, stack-table labels), `_template.html`, and the reference page what-is.html (Sheet 01). Must pass at 360px, 768px, 1280px; light and dark.
2. **Specialties** (Sonnet): specialties/index.html + 7 specialty pages, each with its signature SVG engineering drawing, tasks, courses, certifications, tools (from tools.json filtered by specialty), employers.
3. **Tools** (Sonnet): tools.html, filterable by specialty and licence (all 54 tools), open-source highlighted.
4. **World** (Sonnet): leaders.html (companies by type), countries.html (production/reserves bar charts as HTML rows), influence.html.
5. **Outlook** (Sonnet): opportunities.html, future.html, sustainability.html, ai.html, sources.html.
6. **Homepage** (Sonnet, Scrollcraft skill at /mnt/project-files/petropath/tools/scroll-craft): index.html "drill the well".
7. **Checks** (Haiku): link check, JSON/HTML validation, accessibility contrast spot-check; screenshots via Playwright at 360 and 1280.
8. **Director review** and fixes; publish preview.
