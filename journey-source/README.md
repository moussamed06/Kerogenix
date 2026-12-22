# From the drill to the car

A 3D journey for first-year students: one parcel of oil, nine stops, from the reservoir to a car engine. The owner's brief: `../docs/journey-brief.md`.

**Stage 1 (now): blockout** of the whole route with the camera path, captions, tags, three views, timeline, keyboard and reduced-motion stills. Shapes, places and flat colours only. Playback at 1×, 2× or 3×. No figures are shown: each will need a source.
**Next:** owner's look; then stops 1–3 to final quality; then the rest, the X-ray view and performance.

- `src/route.ts`: stops, parcel path, camera, words (tested in `tests/`)
- `src/world.ts`: the model
- `src/main.ts`: player and controls
- `npm run build` writes `dist/journey.html`, one self-contained page. It is not part of the live site.
