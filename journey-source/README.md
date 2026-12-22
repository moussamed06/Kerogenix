# From the drill to the car

A 3D journey for first-year students: one parcel of oil, nine stops, from the reservoir to a car engine. The owner's brief: `../docs/journey-brief.md`.

**Stage 2 (done, waiting for the owner's look):** stops 1–3 to final quality. The rock, its beds, the oil-water contact, the sand grains, the borehole and the perforations are computed in a shader from the position. The rig, the casing strings, the tubing and the Christmas tree are models in section. Equipment opens a note with what it does, a value only where a source was read, and the matching lesson.
**Next:** stops 4–9 (still the stage 1 blockout), then the X-ray view and performance.

- `src/route.ts`: stops, parcel path, camera, words, clickable parts (tested in `tests/`)
- `src/notes.ts`: the equipment notes and their sources
- `src/early.ts`, `src/ground.ts`, `src/pore.ts`, `src/kit.ts`: stops 1–3 in detail
- `src/world.ts`: light, sky and stops 4–9
- `src/main.ts`: player and controls
- `npm run build` writes `dist/journey.html`, one self-contained page. It is not part of the live site.
