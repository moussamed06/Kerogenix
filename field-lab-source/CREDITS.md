# Credits: Kerogenix Digital Field Lab

The attribution texts below follow the terms checked in Phase 0 and G1 (plan section 8). The same texts are shown in the lab footer. Re-check the Volve terms at every release: Equinor may change or stop distribution (licence §6.2).

## Data

### Volve field data (Equinor)

> Contains data from the Volve field dataset, made available by Equinor and the former Volve licence partners (ExxonMobil Exploration & Production Norway AS and Bayerngas Norge AS) under the [Equinor Open Data Licence](https://www.equinor.com/energy/volve-data-sharing). Adapted by Kerogenix: well paths recomputed from the deviation surveys; depth surfaces decimated; coordinates moved into a local frame on ED50 / UTM 31N; depths below the seabed optionally stretched for display, which the screen always states. Kerogenix is not connected with, sponsored or endorsed by Equinor or the former Volve licence partners.

- Shown in the lab: the F-12 definitive directional survey, `Well_picks_Volve_v1.dat`, the Top Hugin depth horizon, and the facility name from the production file. Other files (fault sticks, Base Hugin, the full production file) were used for the G1 and G2 checks. The G1 allow-list, with SHA-256 checksums, is in `docs/field-lab/g1/`.
- No Equinor or partner logos are used. Their names are never used to promote Kerogenix.

### Norwegian Offshore Directorate (regulator)

> Contains data under the [Norwegian licence for Open Government data (NLOD) 2.0](https://data.norge.no/nlod/en/2.0) distributed by the Norwegian Offshore Directorate ([FactPages](https://factpages.sodir.no)). Changes made by Kerogenix: values rounded for display; yearly production totals summed; on the location map, the field outline moved to the scene frame and rounded to 1 m.

- Shown in the lab: water depth at the rig, total oil produced, and, on the location map, the outline of the Volve field (from the regulator's FactMaps data service, retrieved 21 December 2026). The F wellhead positions from the same service were used to check the map. Wellbore identifiers, dates and yearly totals were used for the G1 and G2 checks.

### Natural Earth (coastline of the location map)

> Made with Natural Earth. Free vector and raster map data @ [naturalearthdata.com](https://www.naturalearthdata.com).

- Layer: 1:10m land, version 5.1.1, in the public domain; credit is not required and is given anyway.
- Changes made by Kerogenix: cropped; projected to WGS 84 / UTM 31N; lines simplified; islands under 4 km² left out of the drawing.

### EMODnet Bathymetry

> This data product was created by EMODnet (https://emodnet.ec.europa.eu/en/), and is owned by the EU and licensed under the [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/) licence.

- Layer: EMODnet Digital Bathymetry (DTM), WCS coverage `emodnet__mean`, crop 58.40–58.49° N, 1.80–1.98° E. The file has SHA-256 `447b4405…179b`; the full checksum is in the scene file's provenance (`field-lab/data/scene.json`).
- Changes made by Kerogenix: cropped; converted from WGS 84 to ED50 / UTM 31N with EPSG:1133; sampled onto the scene grid.

## Software shipped in the lab page

These packages have code in the built bundle (`node scripts/bundle-packages.mjs`). All are MIT-licensed.

| Package | Licence |
|---|---|
| react, react-dom, scheduler, use-sync-external-store | MIT (Meta Platforms, Inc. and affiliates) |
| three | MIT (three.js authors) |
| @react-three/fiber, @react-three/drei, its-fine, suspend-react, react-use-measure, zustand | MIT (Poimandres) |
| three-stdlib | MIT |
| @babel/runtime | MIT |

Every installed package, including build tools, with its licence and where the licence was read from, is listed in `docs/field-lab/g4/licences.json` (`node scripts/licenses.mjs`).

## Build tools that are not shipped

- Vite, TypeScript, Vitest and their dependencies, used only to build and test. One of them is `lightningcss` (MPL-2.0), the CSS minifier Vite 8 requires. MPL-2.0 is outside the plan's licence allow-list, so the owner's approval is pending (G4 report). MPL-2.0 covers the tool's own source files. It places no terms on the CSS it produces.
- axe-core 4.14.1 (MPL-2.0) runs the accessibility audit. It is installed only for that run and is not a project dependency.

## Visual assets

There are no third-party textures, models or fonts in the lab bundle. Fonts (Inter, Source Serif 4, IBM Plex Mono) are served by Google Fonts under the SIL Open Font License, as on the rest of the Kerogenix site.
