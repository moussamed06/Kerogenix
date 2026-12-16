# Field Lab source

Source for the Kerogenix Digital Field Lab. It builds into the committed `../field-lab/`, which is served at `/field-lab/`, the same pattern as `book-source/` building into `book/`. This folder is excluded from the deployment by `.vercelignore`.

```sh
npm ci
npm run dev        # serve the repository root instead if you need the site CSS: python3 -m http.server (from ..)
npm test           # positions of the F-12 picks, the surface tie and the seabed check against the G1/G2 artefacts
npm run build      # writes ../field-lab/ (commit it)
node scripts/shots.mjs <dir>   # screenshots at 1280 and 1920 in both themes, plus the ?bench=1 benchmark
```

**Data.** Run `pipeline/fetch_bathymetry.py`, then `pipeline/build_scene_data.py`, to write `public/data/scene.json`.
- Inputs: the validated sample in `docs/field-lab/g1/sample/` and an EMODnet crop.
- The EMODnet crop goes in `pipeline/raw/`, which is git-ignored.
- The raw Volve extract lives in `moussamed06/kerogenix-data`.

**Rules**
- Every visible object needs an entry in `src/catalog.ts` stating its data class.
- Never adjust data to make it look better; disclose any exaggeration or decimation.
- The approval reports for each gate are in `docs/field-lab/`.
