# From the drill to the car

A 3D journey for first-year students: one parcel of oil, nine stops, from the reservoir to a car engine. Two side routes start at the separator: the gas to a kitchen flame (eight stops) and the water back underground (three stops). The owner's brief: `../docs/journey-brief.md`.

**All nine stops are built to final quality** (stages 2 and 3), waiting for the owner's look. The rock, its beds, the oil-water contact, the sand grains, the borehole and the perforations are computed in a shader from the position. The rig, the casing strings, the tubing and the Christmas tree are models in section. Equipment opens a note with what it does, a value only where a source was read, and the matching lesson.
Vessels, pumps and the engine are cut through their axis; liquids, vapour and catalyst are drawn on the cut face by shaders. In the X-ray view the shells turn to dim glass and the whole route is a lit line. All shaders and shapes are prepared in the background at the start, so nothing stutters when a stop comes into view; the resolution drops by itself when frames are slow.
**Not checked:** frame rate on real phones and laptops, screen readers by hand.

- `src/route.ts`: stops, parcel path, camera, words, clickable parts (tested in `tests/`)
- `src/gas.ts`, `src/water.ts`: the same for the two side routes; `src/routes.ts` gives all three one shape
- `src/notes.ts`: the equipment notes and their sources
- `src/early.ts`, `src/ground.ts`, `src/pore.ts`, `src/kit.ts`: stops 1–3 in detail
- `src/late.ts`, `src/car.ts`: stops 4–9 in detail
- `src/branch.ts`: the gas and water routes in detail
- `src/world.ts`: light, sky, the parcel and the X-ray view
- `src/main.ts`: player and controls
- `npm run build` writes `dist/journey.html`, one self-contained page for the private preview.
- `npm run site` writes the website page `../journey/` (commit the result): `index.html` is made from `page.html`, the menu in `../_template.html`, the captions and the notes; `stage.html` holds the 3D journey, shown in a frame. Style and script of the page are in `site/`. The workflow `journey.yml` checks that the committed page is current.
