// Inspector entries: every visible object states its data class, source and method (G3 criterion).
import type { DataClass } from './data/scene'

export interface Entry { id: string; name: string; cls: DataClass; what: string; source: string; method?: string; note?: string }

const EQ = 'Equinor Volve data set (Equinor Open Data Licence)'

export const CATALOG: Record<string, Entry> = {
  rig: {
    id: 'rig', name: 'Mærsk Inspirer (jack-up rig)', cls: 'reconstructed',
    what: 'The self-elevating drilling and production rig that stood over the F template. Its legs rest on the seabed.',
    source: 'Facility name: Volve production file (NPD_FACILITY_NAME). Design class GustoMSC CJ70-X150: three legs, about 70 m apart (Semco Maritime), legs over 200 m long, hull about 88.8 × 102.5 m (NOV CJ70 page, not yet confirmed). Drill-floor reference (RKB) 54.9 m above mean sea level (Equinor).',
    method: 'Built by Kerogenix as named parts you can take apart. Leg spacing, leg length, hull plan and drill-floor height follow the cited figures. Every other part (truss pattern, derrick, quarters, helideck, cranes, process modules, flare boom, lifeboats) is a generic jack-up arrangement, not this rig’s layout.',
  },
  vessel: {
    id: 'vessel', name: 'Navion Saga (storage vessel)', cls: 'reconstructed',
    what: 'A converted tanker that stored Volve oil until shuttle tankers took it to market.',
    source: 'Length 269 m, beam 46 m (public ship register, IMO 8914740).',
    method: 'Built by Kerogenix. Length and beam are cited; hull form, draft, colours and superstructure are schematic.',
    note: 'Position and heading are illustrative. The mooring position and the oil-transfer arrangement are still open (assumption A12).',
  },
  seabed: {
    id: 'seabed', name: 'Seabed', cls: 'measured',
    what: 'The sea floor around the field, about 91 m below the surface at the rig.',
    source: 'EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM), mean depth, CC BY 4.0.',
    method: 'Kerogenix converted the cells from WGS 84 to ED50 / UTM 31N with EPSG:1133 and drew them as a mesh. Cells are about 115 m wide, so the seabed is smoothed. Check: the cell at the template reads −90.98 m against the regulator’s 91.0 m.',
  },
  well: {
    id: 'well', name: 'Well 15/9-F-12 (oil producer)', cls: 'reconstructed',
    what: 'The first Volve producer, on stream from 12 Feb 2008 to Sep 2016. It reaches the Hugin sandstone about 2.8 km below the sea.',
    source: `Definitive directional survey (ACTUAL), ${EQ}.`,
    method: 'Path from the survey stations: minimum curvature, grid convergence −0.948° applied. Verified at gate G2 against the well picks (within 5 cm). The tube is drawn 8 m wide so it can be seen; the real hole is about 0.2 m.',
  },
  picks: {
    id: 'picks', name: 'Formation tops on F-12', cls: 'interpreted',
    what: 'Depths where the geologist saw each rock layer begin in this well.',
    source: `Well_picks_Volve_v1.dat, ${EQ}.`,
    method: 'Positions as reported by Equinor (MD, TVDSS, easting, northing), converted to the scene frame. Not moved onto any surface.',
  },
  surface: {
    id: 'surface', name: 'Top of the Hugin Formation', cls: 'interpreted',
    what: 'The top of the reservoir sandstone that held Volve’s oil, mapped from seismic data and converted to depth.',
    source: `Hugin_Fm_Top depth horizon, ${EQ}.`,
    method: 'Cropped to 900 m around wells F-12 and F-4, and every second inline and crossline kept. The F-12 pick sits 0.39 m from it (gate G2).',
  },
  ocean: {
    id: 'ocean', name: 'Sea surface', cls: 'visual',
    what: 'Atmosphere only. Waves, colour and light carry no data.',
    source: 'None (visual representation).',
  },
  rock: {
    id: 'rock', name: 'Rock between the seabed and the reservoir', cls: 'visual',
    what: 'The cut faces of the block. Their top edge follows the measured seabed and the orange line follows the Top Hugin horizon, both sampled along each face. The colours and grain carry no data.',
    source: 'Edges: EMODnet seabed and Equinor Top Hugin horizon (see those objects). Fill: none (visual representation).',
    method: 'The block is a 2.4 × 2.4 km square chosen so the Top Hugin grid covers every face (checked in the unit tests). Rock layers above the reservoir are known only where the well crosses them, so none are drawn on the faces; see the formation tops on F-12.',
    note: 'The darker fill below the orange Top Hugin line, down to the base of the block, is visual only. It does not show the thickness of the reservoir, which in our data is known only at F-12.',
  },
  sky: {
    id: 'sky', name: 'Background and light', cls: 'visual',
    what: 'Presentation only. The dark background, the base the block stands on, the lights and shadows carry no data.',
    source: 'None (visual representation).',
  },
}

export const CLASS_TEXT: Record<DataClass, string> = {
  measured: 'Measured',
  interpreted: 'Interpreted',
  reconstructed: 'Reconstructed by Kerogenix',
  synthetic: 'Scenario, not Volve data',
  visual: 'Visual representation',
}
