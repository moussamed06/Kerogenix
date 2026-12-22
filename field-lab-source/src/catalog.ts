// Inspector entries: every visible object states its data class, source and method (G3 criterion).
// The class is never written here: it is read from the registry (src/data/meta.ts), the single source.
import { FAULT_LABEL, NEGATIVE_BAND_NOTE, REGISTRY, type DataClass, type PropertyId } from './data/meta'

interface Text { id: string; reg: PropertyId; name: string; what: string; source: string; method?: string; note?: string }
export interface Entry extends Text { cls: DataClass }

const EQ = 'Equinor Volve data set (Equinor Open Data Licence)'

const TEXT: Record<string, Text> = {
  rig: {
    id: 'rig', reg: 'rig_maersk_inspirer', name: 'Mærsk Inspirer (jack-up rig)',
    what: 'The self-elevating drilling and production rig that stood over the F template. Its legs rest on the seabed.',
    source: 'Facility name: Volve production file (NPD_FACILITY_NAME). Design class GustoMSC CJ70-X150: three legs, about 70 m apart (Semco Maritime), legs over 200 m long, hull about 88.8 × 102.5 m (NOV CJ70 page, not yet confirmed). Drill-floor reference (RKB) 54.9 m above mean sea level (Equinor).',
    method: 'Built by Kerogenix as named parts you can take apart. Leg spacing, leg length, hull plan and drill-floor height follow the cited figures. Every other part (truss pattern, derrick, quarters, helideck, cranes, process modules, flare boom, lifeboats) is a generic jack-up arrangement, not this rig’s layout.',
  },
  vessel: {
    id: 'vessel', reg: 'storage_vessel_navion_saga', name: 'Navion Saga (storage vessel)',
    what: 'A converted tanker that stored Volve oil until shuttle tankers took it to market.',
    source: 'Length 269 m, beam 46 m (public ship register, IMO 8914740).',
    method: 'Built by Kerogenix. Length and beam are cited; hull form, draft, colours and superstructure are schematic.',
    note: 'Position and heading are illustrative. The mooring position and the oil-transfer arrangement are still open (assumption A12).',
  },
  seabed: {
    id: 'seabed', reg: 'seabed', name: 'Seabed',
    what: 'The sea floor around the field, about 91 m below the surface at the rig.',
    source: 'EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM), mean depth, CC BY 4.0.',
    method: 'Kerogenix converted the cells from WGS 84 to ED50 / UTM 31N with EPSG:1133 and drew them as a mesh. Cells are about 115 m wide, so the seabed is smoothed. Check: the cell at the template reads −90.98 m against the regulator’s 91.0 m.',
  },
  well: {
    id: 'well', reg: 'well_tubes', name: 'Well 15/9-F-12 (oil producer)',
    what: 'The first Volve producer, on stream from 12 Feb 2008 to 12 Aug 2016. It reaches the Hugin sandstone about 2.8 km below the sea.',
    source: `Definitive directional survey (ACTUAL), ${EQ}.`,
    method: 'Path from the survey stations: minimum curvature, grid convergence −0.948° applied. Verified at gate G2 against the well picks (within 5 cm). The tube is drawn 8 m wide so it can be seen; the real hole is about 0.2 m.',
  },
  fieldwells: {
    id: 'fieldwells', reg: 'field_wells', name: 'The seven wells',
    what: 'Five producers and two water injectors, drawn from the seabed to their ends. Choose a well to read its dates, depths and rates in the month on the slider.',
    source: `Definitive directional surveys (ACTUAL) and production file, ${EQ}. Dates: Norwegian Offshore Directorate.`,
    method: 'Paths from the survey stations: minimum curvature, grid convergence −0.948° applied. They agree with Equinor’s own computed paths. Tubes are 8 m wide so they can be seen; the real hole is about 0.2 m. A well appears when it was completed, or first flowed, and goes when it was plugged.',
    note: 'The straight pipes above the seabed stand at the measured wellhead positions, but their design is schematic.',
  },
  perfs: {
    id: 'perfs', reg: 'perforation_shots', name: 'Perforations',
    what: 'Intervals where holes were shot through the steel lining to let oil in, or water out.',
    source: `Daily drilling reports, Well_perforations_Volve.dat and final well reports, ${EQ}.`,
    method: 'Placed on each well path by measured depth, as reported. An interval appears in the month it was shot, and turns dark when a later plug or straddle shut it off. Drawn about 20 m wide so they can be seen.',
    note: 'Equinor’s perforation file stops in 2013 and has nothing for F-15 D and F-1 C; the daily reports fill the gap. A plug is taken to shut off everything below it.',
  },
  flow: {
    id: 'flow', reg: 'flowline_animation', name: 'Flow arrows',
    what: 'Arrows in the wells that flowed in the chosen month: up in producers, down in injectors.',
    source: 'Which wells flow, and which way: Volve production file. Everything else: none (illustrative).',
    note: 'Flow animation: visual representation of reported daily volumes. Not a fluid-flow simulation; speed and spacing are illustrative.',
  },
  pipes: {
    id: 'pipes', reg: 'pipes_schematic', name: 'Pipes to the rig and the ship',
    what: 'The path of the oil from the seabed to the rig, and from the rig to the storage vessel.',
    source: 'Wellhead positions: Norwegian Offshore Directorate. Everything else: none (illustrative).',
    note: 'Our sources do not give the route or the equipment of the line to the vessel (assumption A12).',
  },
  picks: {
    id: 'picks', reg: 'well_picks', name: 'Formation tops on F-12',
    what: 'Depths where the geologist saw each rock layer begin in this well.',
    source: `Well_picks_Volve_v1.dat, ${EQ}.`,
    method: 'Positions as reported by Equinor (MD, TVDSS, easting, northing), converted to the scene frame. Not moved onto any surface.',
  },
  surface: {
    id: 'surface', reg: 'top_hugin_surface', name: 'Top of the Hugin Formation',
    what: 'The top of the reservoir sandstone that held Volve’s oil, mapped from seismic data and converted to depth.',
    source: `Hugin_Fm_Top depth horizon, ${EQ}.`,
    method: 'Cropped to 900 m around wells F-12 and F-4, and every second inline and crossline kept. The F-12 pick sits 0.39 m from it (gate G2).',
  },
  thickness: {
    id: 'thickness', reg: 'hugin_thickness_gross', name: REGISTRY.hugin_thickness_gross.name,
    what: 'The vertical distance from the top to the base of the Hugin Formation, drawn as colour on the Top Hugin surface. It is the gross vertical distance between two mapped surfaces, not the thickness of the layer measured across its bedding.',
    source: `Hugin_Fm_Top and Hugin_Fm_Base depth horizons, ${EQ}. Both grids share the same nodes, 12.5 m apart.`,
    method: REGISTRY.hugin_thickness_gross.processing[0].step + '. Colours are drawn from the exact values: nothing is clipped, filled or smoothed. The two depth grids do not state their unit; metres is inferred from the well picks (G4.5 review).',
    note: `Negative values (Base above Top) are shown in pink, outside the colour scale, and counted in the legend. ${NEGATIVE_BAND_NOTE[0].toUpperCase()}${NEGATIVE_BAND_NOTE.slice(1)}.`,
  },
  faults: {
    id: 'faults', reg: 'fault_traces_top_hugin', name: 'Fault traces on Top and Base Hugin',
    what: `Lines where mapped faults meet the Top Hugin (white) and the Base Hugin (salmon). ${FAULT_LABEL}.`,
    source: `Volve_Official_Faults.dat (fault sticks in two-way time) and the Top and Base Hugin horizons, ${EQ}.`,
    method: 'Kerogenix intersected the fault sticks with each horizon in the time domain and read the depth from the depth horizon at the crossing. No velocity model is used (ADR-001). Points outside the block are dropped. Top Hugin traces are drawn 3 m above the surface so they are not hidden in it.',
    note: `${FAULT_LABEL}. Pick a fault in the list or click a line to read its name.`,
  },
  grpath: {
    id: 'grpath', reg: 'gr_well_path_f12', name: 'Gamma ray along the F-12 well path',
    what: 'The gamma-ray log of F-12 as colour on a sleeve around the well tube: low values (clean sand) dark blue, high values (shale) yellow. Gaps are null samples.',
    source: `Equinor wireline log, input LAS file for 15/9-F-12, ${EQ}. Path: the G1-sample survey, minimum curvature.`,
    method: 'GR values as in the LAS file; nulls kept; no resampling. Samples are drawn about 1 m apart and the sleeve is 12 m wide, not to scale. The log is Measured; the path it is drawn on is computed by Kerogenix.',
  },
  simmodel: {
    id: 'simmodel', reg: 'sim_grid', name: 'Equinor’s reservoir model (pressure, water, gas)',
    what: 'The pressure, water saturation and gas saturation that Equinor’s reservoir model calculated in its 183,545 active cells, at 29 dates from 2007 to 2016. It is model output, not a measurement: it shows what the model says, which may differ from what the reservoir did.',
    source: `Equinor Volve Eclipse model VOLVE_2016 (${EQ}). The delivered run, not re-run or adjusted.`,
    method: REGISTRY.sim_grid.processing[0].step + '. The cells are drawn as the faces of the model’s corner-point grid; faces between matching cells are left out, faces across a fault are kept, and nothing fills the gaps between cells.',
    note: 'Simulation model output — not measurement. Each property has one fixed colour scale for all dates.',
  },
  ocean: {
    id: 'ocean', reg: 'ocean_waves_lighting', name: 'Sea surface',
    what: 'Atmosphere only. Waves, colour and light carry no data.',
    source: 'None (illustrative).',
  },
  rock: {
    id: 'rock', reg: 'block_rock_fill', name: 'Rock between the seabed and the reservoir',
    what: 'The cut faces of the block. Their top edge follows the seabed (computed from measured EMODnet depths) and the orange line follows the Top Hugin horizon, both sampled along each face. The colours and grain carry no data.',
    source: 'Edges: EMODnet seabed and Equinor Top Hugin horizon (see those objects). Fill: none (illustrative).',
    method: 'The block is a 2.4 × 2.4 km square chosen so the Top Hugin grid covers every face (checked in the unit tests). Rock layers above the reservoir are known only where the well crosses them, so none are drawn on the faces; see the formation tops on F-12.',
    note: 'The darker fill below the orange Top Hugin line, down to the base of the block, is illustrative only. It does not show the thickness of the reservoir, which in our data is known only at F-12.',
  },
  sky: {
    id: 'sky', reg: 'background_lighting', name: 'Background and light',
    what: 'Presentation only. The dark background, the base the block stands on, the lights and shadows carry no data.',
    source: 'None (illustrative).',
  },
}

export const CATALOG: Record<string, Entry> = Object.fromEntries(
  Object.entries(TEXT).map(([k, t]) => [k, { ...t, cls: REGISTRY[t.reg].class }]),
)

export { CLASS_TEXT } from './data/meta'
