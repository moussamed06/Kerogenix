// Data governance (G4.5-0, owner decisions D-G3a/b/c, 18 Dec 2026): the single source of data classes and
// metadata. Spec: docs/field-lab/g4.5-data-governance-schema.md. docs/field-lab/registry.json is generated
// from REGISTRY (tests/registry.test.ts) and must never be edited by hand.

/** The five classes, best first. A value that is only arithmetic on its inputs keeps the lowest class of its inputs. */
export const CLASSES = ['measured', 'interpreted', 'computed', 'simulated', 'illustrative'] as const
export type DataClass = (typeof CLASSES)[number]
export const RANK: Record<DataClass, number> = { measured: 0, interpreted: 1, computed: 2, simulated: 3, illustrative: 4 }

export interface SourceRef { dataset: string; path?: string; sha256?: string }
export interface Step { step: string; script?: string }
type UnitStatus = 'documented' | 'inferred' | 'unknown'

interface Base {
  name: string
  units: string
  unitStatus: UnitStatus
  /** Required when unitStatus is 'inferred': the evidence for the unit. */
  unitEvidence?: string
  source: SourceRef[]
  processing: Step[]
  /** Content hash of the exported file that carries the value, or 'not-exported' until a layer ships it. */
  datasetVersion: string
  assumptions: string[]
  attribution: string
  /** The class name used in G1–G3 documents and registry v1. */
  legacyClass?: 'measured' | 'interpreted' | 'reconstructed' | 'synthetic' | 'visual encoding'
  note?: string
}
export type Meta =
  | (Base & { class: 'measured'; allocated?: boolean })
  | (Base & { class: 'interpreted'; interpreter: string })
  | (Base & { class: 'computed'; kind: 'geometry' | 'derived' | 'scenario'; method: string })
  | (Base & { class: 'simulated'; model: 'operator' | 'kerogenix-rerun'; reportStep: string })
  | (Base & { class: 'illustrative' })

// ---- shared texts --------------------------------------------------------------------------------------------
const EQ = 'Equinor Open Data Licence (Volve). Data © Equinor and the Volve licence partners.'
const SODIR = 'Norwegian Licence for Open Government Data (NLOD 2.0). Norwegian Offshore Directorate.'
const EMOD = 'CC BY 4.0. EMODnet Bathymetry Consortium, EMODnet Digital Bathymetry (DTM).'
const NONE = 'None (not data).'
/** SHA-256 of the scene export: kept equal to data/manifest.json by tests/registry.test.ts. */
export const SCENE_VERSION = 'sha256:2a936b54e1d0f89888ce88d50229d8cf2d6a66e0d45d1688c24c184d917d7f69'
/** SHA-256 of the served thickness file (thickness.<hash16>.bin.gz, the gzip of the Top/Base/TVT binary; the raw-bytes SHA-256 is in the meta JSON) and of the fault-trace export: kept equal to data/manifest.json by tests/registry.test.ts. */
export const THICKNESS_VERSION = 'sha256:0406c411bb3011720d008b6ed47b0f884a438b80460612fec3ebf5a56b9d4c23'
export const FAULTS_VERSION = 'sha256:656293ebfa7aeba5be6aa2796d2fbdbc135e7b0b87b797d752de5b572f394f9e'
/** SHA-256 of the geology-context and F-12 / F-4 burial exports (G4.5b): checked against data/manifest.json by the loaders and tests. */
export const GEOLOGY_VERSION = 'sha256:e2d98abfb3f93f5a94c5337b0ebd4b401078706f82c0b05e95a98e98e48d0ffb'
export const BURIAL_VERSION = 'sha256:2e79b1206b7fe6b361d930dcb672e1e51117077c0083feea7f9b50554a7d5912'
export const BURIAL_F4_VERSION = 'sha256:7183d54c82cb70d64194472b0d599de17bb12ec20714d419b4e8c12b86031e77'
/** SHA-256 of the seven-well export (G5, data/field.json): checked against data/manifest.json by the loader and tests. */
export const FIELD_VERSION = 'sha256:34c83d9d853356f0464a69a525133c4ef89b4915608c57b27c9e909536fcdcc0'
/** SHA-256 of the casing export (M2b, data/casing.json): checked against data/manifest.json by the loader and tests. */
export const CASING_VERSION = 'sha256:1e3c42e2c653d2d1072130eb39d10beeb2e9d4963953a45964694820a89cab9a'
/** SHA-256 of the completion export (M2c, data/completion.json): checked against data/manifest.json by the loader and tests. */
export const COMPLETION_VERSION = 'sha256:f652846219538939c8b8afe8f662769f5c77b714509d9b3a817bed7d1b2b77c3'
/** SHA-256 of the location map export (G4.5e, data/location.json): checked against data/manifest.json by the loader and tests. */
export const LOCATION_VERSION = 'sha256:760073be3d394b35a70d91b8b3d7afd26ca16baa5bd323faa6a7ca57312932c6'
/** SHA-256 of the well-log meta exports (G4.5c, data/logs/<well>.meta.<hash16>.json): each meta names every curve and depth array with its own hashes (no trajectory arrays: positions are interpolated from the scene's well points). Checked against data/manifest.json by the loader and tests. */
export const LOGS_F12_VERSION = 'sha256:44bd8835e30ac0d8a225ad561c8382767ebda14cc63d8d24a942cbed2edfe11e'
export const LOGS_F4_VERSION = 'sha256:64b1aae68aec868c7afc721f52cdbecaea74be3d8ddfd2406334034a7e518406'
/** The five wells added at M2d. */
export const LOGS_F14_VERSION = 'sha256:f3fe312b605529761267ab90a6aaef786ecfa34cc26b052ebeff2f98443ebdda'
export const LOGS_F11B_VERSION = 'sha256:48060fae2f6985b99620588b4d0a93bc623410a7b562edce1bfc41f57be45654'
export const LOGS_F15D_VERSION = 'sha256:603c2dbf6836630e13f1a6d7beeb545e9f3674e8fba68fdc349f719ba903e754'
export const LOGS_F1C_VERSION = 'sha256:6f66c01562df9955bd79eaac41e6061d25a39ad12e30806549161972f9cebfc2'
export const LOGS_F5_VERSION = 'sha256:ac001e3bf5ea7fa1afb3f51243424d55c7611a3ba88aff85329579b67eb19da7'
/** SHA-256 of the G4.5d model exports (data/sim/): the model meta and the monthly series. The meta names every geometry and property file with its own SHA-256, so these two pin all of them. Checked against data/manifest.json by the loaders and tests. */
export const SIM_MODEL_VERSION = 'sha256:5f535dc97b853697e44c43374ce0e035cc07f7c0e3e3c34c64d898ef59ba6973'
export const SIM_SERIES_VERSION = 'sha256:effe99ed6c494a48d57ae7bc31c6531d05c54bc24a301eddc927894e69eff3c3'
/** The report steps of the model exports, as the registry states them. */
export const SIM_STEPS_TEXT = '29 report steps, 0 to 333 (2007-12-31 to 2016-08-06)'
/** Fixed note on every interpreted log curve (G4.5c). */
export const LOGS_INTERPRETED_NOTE = 'Equinor’s petrophysical interpretation; not computed by Kerogenix'
/** Fixed processing step of every log export (pipeline/build_logs.py). */
export const LOGS_PROCESSING = 'values as in the LAS file; nulls kept; no resampling'
/** Second step, for measured curves: a constant tail is padding and becomes a null (recorded as fill_nulled in the meta). */
export const LOGS_FILL_STEP = 'a trailing run of 100 or more identical values in a measured curve (bit size excepted) is padding, not a measurement: set to null and recorded'
/** Fixed banner of the burial scenario (same wording as the Arps forecast scenario). */
export const SCENARIO_BANNER = 'Scenario: not Volve data'
/** Fixed label of the regional source-rock facts. */
export const SOURCE_ROCK_SCOPE = 'South Viking Graben (regional), not Volve measurements'
/** Fixed texts of the G4.5b display layers (VB-5, VB-10): checked against the exports by the loaders in access.ts. */
export const FAULT_LABEL = 'Not all faults are mapped'
export const NEGATIVE_BAND_NOTE = 'horizons cross near fault F3 (Equinor interpretation)'
const NX = 'not-exported'
const meta = <M extends Meta>(m: M): M => m

const SIM_CELLS = { class: 'simulated' as const, model: 'operator' as const, reportStep: SIM_STEPS_TEXT, unitStatus: 'documented' as const,
  source: [{ dataset: 'Equinor Volve Eclipse model VOLVE_2016 (VOLVE_2016.GRID, .INIT, .UNRST)' }],
  processing: [{ step: 'Equinor’s Eclipse 100 run as delivered; read by this project’s own readers (pipeline/eclbin.py, simgrid.py); not re-run or adjusted', script: 'field-lab-source/pipeline/build_sim.py' },
    { step: 'all 183,545 active cells, corner-point geometry in the scene frame; internal faces between matching cells are not drawn, faces across a fault are', script: 'field-lab-source/src/scene/simcells.ts' }],
  datasetVersion: SIM_MODEL_VERSION,
  assumptions: ['Model output, not measurement: Equinor’s model as delivered, not re-run, history-matched or adjusted by Kerogenix.', 'Values are as delivered: not clipped, smoothed or coarsened. One fixed colour scale for each property at every report step.'],
  attribution: EQ, note: 'The model’s dates are those of its report steps, not the scene date.' }

// ---- the registry --------------------------------------------------------------------------------------------
// Migration from registry v1 (docs/field-lab/g2/registry.json): reconstructed → computed (geometry),
// synthetic → computed (scenario, D-G3b), visual encoding → illustrative. Seabed corrected from 'measured'
// (catalog) to computed (geometry): EMODnet depths are cropped and datum-transformed (schema section 5).
/** M2d: registry entries of the wells whose log files are alike: a measured INPUT file and an interpreted OUTPUT file. */
const PETRO = 'Well_logs/05.PETROPHYSICAL INTERPRETATION/15_9-', LOGS_NULL = 'Null (-999.25) is shown as a gap, never as zero.'
const LOGS_STEP = { step: LOGS_PROCESSING, script: 'field-lab-source/pipeline/build_logs.py' }
const measuredLogs = (well: string, version: string) => meta({ class: 'measured', name: `Logging-while-drilling curves, 15/9-${well} (GR, CALI, BS, RHOB, NPHI, RT, RD, ROP)`, units: 'API, inches, g/cm3, v/v, ohm.m, m/hr', unitStatus: 'documented',
  source: [{ dataset: `${PETRO}${well}/WLC_PETRO_COMPUTED_INPUT_1.LAS` }], processing: [LOGS_STEP, { step: LOGS_FILL_STEP, script: 'field-lab-source/pipeline/build_logs.py' }], datasetVersion: version,
  assumptions: ['MD is RKB with the Equinor datum of 54.9 m above MSL (stated in the LAS header).', LOGS_NULL, 'RT and RD above 2,000 ohm.m are drawn at the edge of the track. RT often repeats one value, 62,290.77 ohm.m, in flat stretches: not to be read as a rock value.', 'BS is the nominal size of the bit used, delivered with the measured curves.'], attribution: EQ, note: 'Curves as delivered in Equinor’s input file for the interpretation. Curves that no track draws are not shipped.' })
const interpretedLogs = (well: string, version: string) => meta({ class: 'interpreted', interpreter: 'Equinor', name: `Petrophysical interpretation curves, 15/9-${well} (PHIF, SW, VSH, KLOGH)`, units: 'v/v, mD', unitStatus: 'documented',
  source: [{ dataset: `${PETRO}${well}/WLC_PETRO_COMPUTED_OUTPUT_1.LAS` }], processing: [LOGS_STEP], datasetVersion: version,
  assumptions: ['MD is RKB with the Equinor datum of 54.9 m above MSL (stated in the LAS header).', LOGS_NULL], attribution: EQ, note: LOGS_INTERPRETED_NOTE })
/** M2d-D1: F-14, F-4 and F-5. Their measured and interpreted files exist only as DLIS; KLOGH_NEW comes from the LAS file. */
const DLIS_STEP = { step: 'read from the DLIS file; padding (long runs of one repeated value) set to null and listed in the meta; nothing resampled', script: 'field-lab-source/pipeline/build_logs.py, dlis_reader.py' }
const DLIS_DATUM = 'MD is RKB with the Equinor datum of 54.9 m above MSL. The DLIS header does not state it: it was checked by comparing KLOGH with the KLOGH_NEW file of the same well, whose depths agree within one sample.'
const dlisMeasured = (well: string, version: string, curves: string) => meta({ class: 'measured', name: `Measured log curves, 15/9-${well} (${curves})`, units: curves.includes('CALI') ? 'API, inches, g/cm3, v/v, ohm.m' : 'API, g/cm3, v/v, ohm.m', unitStatus: 'inferred',
  unitEvidence: 'The file states a unit for every curve except RD (UNKNOWN). RD is plotted on the ohm.m scale of RT, which is an assumption about its unit.',
  source: [{ dataset: `${PETRO}${well}/WLC_PETRO_COMPUTED_INPUT_1.DLIS` }], processing: [DLIS_STEP], datasetVersion: version,
  assumptions: [DLIS_DATUM, LOGS_NULL, 'RT never exceeds 5,000 ohm.m and RD never exceeds 200: limits of the file, not values of the rock.', ...(well === 'F-5' ? ['RT also repeats 4,790.6 ohm.m inside the casing: not a value of the rock.'] : []), 'Some density, neutron and resistivity readings just above a casing shoe (in F-5 RT, the first 445 m) were taken inside steel pipe and do not describe the rock; the page lists them.'], attribution: EQ, note: 'Curves as delivered in Equinor’s input file for the interpretation. Curves that no track draws are not shipped.' })
const dlisInterpreted = (well: string, version: string, curves: string) => meta({ class: 'interpreted', interpreter: 'Equinor', name: `Petrophysical interpretation curves, 15/9-${well} (${curves}, KLOGH_NEW)`, units: 'v/v, mD (KLOGH_NEW: not stated in the file)', unitStatus: 'inferred',
  unitEvidence: 'The DLIS file states its units. The LAS file states none for KLOGH_NEW (UNKNOWN); it is plotted on the KLOGH mD scale, which is an assumption about its unit, not a stated fact.',
  source: [{ dataset: `${PETRO}${well}/WLC_PETRO_COMPUTED_OUTPUT_1.DLIS` }, { dataset: `${PETRO}${well}/geomod09/NO_15_9-${well}_KLOGH_NEW.las` }], processing: [DLIS_STEP, LOGS_STEP], datasetVersion: version,
  assumptions: [DLIS_DATUM, 'The KLOGH_NEW file states no datum either; its first sample lies within 0.15 m of the Hugin top.', LOGS_NULL, 'KLOGH and KLOGH_NEW are two versions of the permeability and can differ by ten times or more at one depth; KLOGH_NEW is usually the higher one.'], attribution: EQ, note: LOGS_INTERPRETED_NOTE })
export const REGISTRY = {
  production_daily: meta({ class: 'measured', allocated: true, legacyClass: 'measured', name: 'Daily production per well',
    units: 'Sm3, h, bar, degC, %', unitStatus: 'inferred', unitEvidence: 'Volume and hour units documented; bar and degC inferred from values consistent with the PDO (G1 report).',
    source: [{ dataset: 'Volve production data.xlsx', path: 'Daily' }], processing: [], datasetVersion: NX, assumptions: [], attribution: EQ,
    note: 'Per-well volumes are allocated, not metered per well.' }),
  production_monthly: meta({ class: 'measured', legacyClass: 'measured', name: 'Monthly production per well', units: 'Sm3, h', unitStatus: 'documented',
    source: [{ dataset: 'Volve production data.xlsx', path: 'Daily' }], processing: [{ step: 'daily rows summed by month; pressures and choke averaged over the days on stream', script: 'field-lab-source/pipeline/build_field.py' }], datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ }),
  regulator_yearly_totals: meta({ class: 'measured', legacyClass: 'measured', name: 'Regulator yearly totals', units: 'MSm3, GSm3', unitStatus: 'documented',
    source: [{ dataset: 'Sodir FactPages' }], processing: [], datasetVersion: FIELD_VERSION, assumptions: [], attribution: SODIR }),
  wellbore_registry: meta({ class: 'measured', legacyClass: 'measured', name: 'Wellbore registry (dates, purpose, KB, water depth, wellhead)', units: 'm, degrees', unitStatus: 'documented',
    source: [{ dataset: 'Sodir FactMaps', path: 'layer 205' }], processing: [], datasetVersion: NX, assumptions: [], attribution: SODIR }),
  survey_stations: meta({ class: 'measured', legacyClass: 'measured', name: 'Directional survey stations (definitive, ACTUAL)', units: 'm, degrees', unitStatus: 'documented',
    source: [{ dataset: 'Volve F.edm.xml' }], processing: [{ step: 'international feet to metres; EDM MD and TVD referenced to mean sea level', script: 'docs/field-lab/g1/scripts/edm_surveys.py' }],
    datasetVersion: NX, assumptions: [], attribution: EQ }),
  trajectory_xyz: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Well path coordinates',
    method: 'minimum curvature from survey stations; EDM MSL datum; grid convergence −0.948°', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'survey_stations' }], processing: [{ step: 'minimum curvature, grid convergence rotation', script: 'docs/field-lab/g2/scripts/g2_verify.py' }],
    datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ }),
  well_picks: meta({ class: 'interpreted', interpreter: 'Equinor', legacyClass: 'interpreted', name: 'Formation tops (well picks)', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Well_picks_Volve_v1.dat' }], processing: [{ step: 'ED50 / UTM 31N to scene frame', script: 'field-lab-source/pipeline/build_scene_data.py' }],
    datasetVersion: SCENE_VERSION, assumptions: [], attribution: EQ, note: 'Qualifiers FP, NR, ER, NL and FO are shown as reported.' }),
  casing_strings: meta({ class: 'measured', name: 'Casing strings (pipe sizes, tops and shoes)', units: 'm, inch, lb/ft', unitStatus: 'documented',
    source: [{ dataset: 'Daily drilling reports, WITSML (996 files)' }, { dataset: 'Volve F.edm.xml', path: 'CD_ASSEMBLY of the ACTUAL scenario' }], processing: [{ step: 'joints of one size joined into one string; shoe depths compared between the pipe lists, the daily “last casing” depth and the well database (within 1 m)', script: 'field-lab-source/pipeline/build_casing.py' }],
    datasetVersion: CASING_VERSION, assumptions: ['Two strings (F-12 tie-back, F-11 B 10 3/4 x 9 5/8 inch) have no pipe list: their depths come from the text of the daily reports, and the depth of the size change is worked out from the length run.'], attribution: EQ, note: 'Lengths tallied on the rig, as reported.' }),
  cement_tops: meta({ class: 'interpreted', interpreter: 'Equinor', name: 'Cement tops behind casing', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Final well reports (PDF)', path: 'Casing/Liner cementing' }], processing: [{ step: 'read by hand; document and page kept for each value', script: 'field-lab-source/pipeline/casing_reports.json' }], datasetVersion: CASING_VERSION, assumptions: [], attribution: EQ,
    note: 'One top was seen on a cement log (F-11 B, 9 5/8 inch). The others are the operator’s reported or theoretical tops, often the target of the job, and say so.' }),
  completion_parts: meta({ class: 'measured', name: 'Tubing, valves, packers and gauges', units: 'm, inch, lb/ft', unitStatus: 'documented',
    source: [{ dataset: 'Final well reports (PDF)', path: 'Completion schematic' }, { dataset: 'Daily drilling reports, WITSML (996 files)' }], processing: [{ step: 'read by hand; document and page, or daily report, kept for each depth; daily entries found again by script', script: 'field-lab-source/pipeline/build_completion.py' }],
    datasetVersion: COMPLETION_VERSION, assumptions: ['F-15 D: the parts come from a drawing made before the tubing went in.', 'F-12: no record gives the depth of the packer or of the chemical injection port; both follow from the parts next to them.'], attribution: EQ, note: 'As reported. For F-15 D the parts are planned depths, and the drawing says so. Each depth says which kind of record it comes from.' }),
  perforation_shots: meta({ class: 'measured', name: 'Perforated intervals with dates, and later plugs', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Daily drilling reports, WITSML (996 files)' }, { dataset: 'Well_perforations_Volve.dat' }, { dataset: 'Final well reports (PDF)' }], processing: [{ step: 'each interval found in the daily report of its day (the five F-12 intervals of 2008 only as one span), then compared with the perforation file and the final well report', script: 'field-lab-source/pipeline/build_completion.py' }],
    datasetVersion: COMPLETION_VERSION, assumptions: ['A plug is taken to shut off every interval below it.'], attribution: EQ, note: 'Depths of the guns as placed on the cable, as reported. Where records differ, the table notes say which was used.' }),
  perforations: meta({ class: 'interpreted', interpreter: 'Equinor', legacyClass: 'interpreted', name: 'Perforation intervals', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Well_perforations_Volve.dat' }], processing: [{ step: 'placed on the well path by measured depth', script: 'field-lab-source/pipeline/build_field.py' }], datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ, note: 'The file as delivered; the 3D view and the drawings use the fuller list (perforation_shots). As reported; F-4 interval 2 has a top only. The file has none for F-15 D and F-1 C.' }),
  top_hugin_surface: meta({ class: 'interpreted', interpreter: 'Equinor', legacyClass: 'interpreted', name: 'Top of the Hugin Formation (depth)', units: 'm', unitStatus: 'inferred',
    unitEvidence: 'The grid file does not state its Z unit; values tie the metre well picks within 0.39 m at F-12 (gate G2).',
    source: [{ dataset: 'Hugin_Fm_Top depth horizon' }], processing: [{ step: 'cropped to 900 m around F-12 and F-4; every second inline and crossline', script: 'field-lab-source/pipeline/build_scene_data.py' }],
    datasetVersion: SCENE_VERSION, assumptions: [], attribution: EQ }),
  base_hugin_surface: meta({ class: 'interpreted', interpreter: 'Equinor', legacyClass: 'interpreted', name: 'Base of the Hugin Formation (depth)', units: 'm', unitStatus: 'inferred',
    unitEvidence: 'The grid file does not state its Z unit; unflagged well picks tie it within 6.9 m (G4.5 review, horizon checks).',
    source: [{ dataset: 'Hugin_Fm_Base depth horizon' }], processing: [{ step: 'cropped to the scene block; Uint16 quantisation, error at most 4 mm', script: 'field-lab-source/pipeline/build_thickness.py' }],
    datasetVersion: THICKNESS_VERSION, assumptions: [], attribution: EQ }),
  hugin_thickness_gross: meta({ class: 'interpreted', interpreter: 'Equinor', name: 'true vertical thickness (TVT), gross; not stratigraphic thickness', units: 'm', unitStatus: 'inferred',
    unitEvidence: 'The grid files do not state their Z unit; unflagged in-block well picks tie both grids within 6.9 m, so metres TVDSS positive down (G4.5 review).',
    source: [{ dataset: 'Hugin_Fm_Top depth horizon' }, { dataset: 'Hugin_Fm_Base depth horizon' }],
    processing: [{ step: 'computed by Kerogenix: Base − Top at identical IL/XL nodes; no interpolation; negative values kept, never clipped', script: 'field-lab-source/pipeline/build_thickness.py' }],
    datasetVersion: THICKNESS_VERSION, assumptions: ['Gross vertical thickness between two surfaces, not stratigraphic thickness.', 'Where Base lies above Top the value is negative and shown as such.'],
    attribution: EQ, note: '1,301 of 36,875 block nodes are negative, in a band near the south face next to fault F3.' }),
  fault_sticks: meta({ class: 'interpreted', interpreter: 'Equinor', legacyClass: 'interpreted', name: 'Fault sticks (two-way time)', units: 'ms, m', unitStatus: 'documented',
    source: [{ dataset: 'Volve_Official_Faults.dat' }], processing: [], datasetVersion: NX, assumptions: [], attribution: EQ }),
  fault_traces_top_hugin: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Fault traces on Top Hugin',
    method: 'TWT fault sticks intersected with the Top Hugin TWT horizon; depth from the depth horizon at the crossing (ADR-001)', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'fault_sticks' }, { dataset: 'top_hugin_twt' }, { dataset: 'top_hugin_surface' }],
    processing: [{ step: 'stick and horizon intersection', script: 'field-lab-source/pipeline/build_faults.py' }], datasetVersion: FAULTS_VERSION, assumptions: ['No velocity model is used (ADR-001).', 'Not all faults are mapped.'], attribution: EQ }),
  fault_traces_base_hugin: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Fault traces on Base Hugin',
    method: 'TWT fault sticks intersected with the Base Hugin TWT horizon; depth from the depth horizon at the crossing (ADR-001)', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'fault_sticks' }, { dataset: 'base_hugin_twt' }, { dataset: 'base_hugin_surface' }],
    processing: [{ step: 'stick and horizon intersection', script: 'field-lab-source/pipeline/build_faults.py' }], datasetVersion: FAULTS_VERSION, assumptions: ['No velocity model is used (ADR-001).', 'Not all faults are mapped.'], attribution: EQ }),
  bathymetry: meta({ class: 'measured', legacyClass: 'measured', name: 'Bathymetry cells (EMODnet DTM, mean depth)', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'EMODnet DTM' }], processing: [], datasetVersion: NX, assumptions: [], attribution: EMOD }),
  pdo_reservoir_facts: meta({ class: 'measured', legacyClass: 'measured', name: 'Reservoir facts quoted from the PDO', units: 'bar, m, degC, Rm3/Sm3, Sm3/Sm3', unitStatus: 'documented',
    source: [{ dataset: 'Volve PUD (PDO) 2005' }], processing: [], datasetVersion: NX, assumptions: [], attribution: EQ, note: 'Quoted as ranges where the PDO gives ranges.' }),
  water_cut: meta({ class: 'measured', legacyClass: 'measured', name: 'Water cut', units: 'fraction', unitStatus: 'documented',
    source: [{ dataset: 'production_daily' }], processing: [{ step: 'computed by Kerogenix: Qw / (Qo + Qw), surface volumes' }], datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ }),
  interval_averages: meta({ class: 'interpreted', interpreter: 'Equinor', name: 'Averages of the F-12 logs over chosen intervals', units: 'API, ohm.m, fraction, mD', unitStatus: 'documented',
    source: [{ dataset: 'F-12 well logs: GR and RT (measured), PHIF, SW and KLOGH (interpreted)' }, { dataset: 'perforation_shots' }], processing: [{ step: 'computed by Kerogenix: plain mean of the samples inside the intervals; share = permeability times length, divided by the same for the whole Hugin layer' }],
    datasetVersion: COMPLETION_VERSION, assumptions: [], attribution: EQ, note: 'Used in the exercise “You make the call”. Lengths are along the well.' }),
  gor: meta({ class: 'measured', legacyClass: 'measured', name: 'Gas-oil ratio', units: 'Sm3/Sm3', unitStatus: 'documented',
    source: [{ dataset: 'production_daily' }], processing: [{ step: 'computed by Kerogenix: Qg / Qo' }], datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ }),
  injection_withdrawal_surface_ratio: meta({ class: 'measured', legacyClass: 'measured', name: 'Injection to withdrawal ratio (surface volumes)', units: 'ratio', unitStatus: 'documented',
    source: [{ dataset: 'production_daily' }], processing: [{ step: 'computed by Kerogenix: Qwi / (Qo + Qw), surface volumes' }], datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ,
    note: 'A surface-volume ratio, not reservoir voidage.' }),
  arps_forecast: meta({ class: 'computed', kind: 'scenario', legacyClass: 'synthetic', name: 'Decline forecast (Arps)',
    method: 'Arps decline fitted to production history; shown with the label "Scenario: not Volve data" and its assumptions block', units: 'Sm3/d', unitStatus: 'documented',
    source: [{ dataset: 'production_daily' }], processing: [], datasetVersion: FIELD_VERSION, assumptions: ['Assumptions are listed beside the forecast wherever it is shown.'], attribution: EQ }),
  geology_ages: meta({ class: 'interpreted', interpreter: 'published literature (NW European Stratigraphic Lexicon, NPD bulletins; ICS chart v2024-12)', name: 'Formation ages (published, stage level)', units: 'Ma', unitStatus: 'documented',
    source: [{ dataset: 'geology_context.json', path: 'ages' }], processing: [], datasetVersion: GEOLOGY_VERSION,
    assumptions: ['Stage-level ranges, not dated formation boundaries.', 'Skagerrak Fm left out: no cited age.'], attribution: 'Cited from the NW European Stratigraphic Lexicon and the ICS International Chronostratigraphic Chart; not Volve measurements.' }),
  location_coast: meta({ class: 'interpreted', interpreter: 'Natural Earth contributors', name: 'Coastline of the location map', units: 'km', unitStatus: 'documented',
    source: [{ dataset: 'Natural Earth 1:10m land 5.1.1', path: 'ne_10m_land.zip', sha256: 'e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc' }],
    processing: [{ step: 'cropped, projected to WGS 84 / UTM 31N, lines simplified to 0.6 km, islands under 4 km² left out', script: 'field-lab-source/pipeline/build_location.py' }], datasetVersion: LOCATION_VERSION,
    assumptions: ['Drawn for orientation at a small size; not for navigation.'], attribution: 'Made with Natural Earth (public domain).' }),
  location_field_outline: meta({ class: 'interpreted', interpreter: 'Norwegian Offshore Directorate', name: 'Outline of the Volve field', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'location_inputs.json', path: 'field' }], processing: [{ step: 'outline as served in ED50 / UTM 31N, moved to the scene frame', script: 'field-lab-source/pipeline/build_location.py' }], datasetVersion: LOCATION_VERSION,
    assumptions: ['The outline is the sum of the outlines of the discoveries in the field, as the regulator draws it.'], attribution: SODIR }),
  location_positions: meta({ class: 'computed', kind: 'geometry', method: 'ED50 / UTM 31N to WGS 84 with EPSG:1133; distances on the WGS 84 ellipsoid to the full-resolution coastline', name: 'Positions and distances on the location map', units: 'degrees; km', unitStatus: 'documented',
    source: [{ dataset: 'scene.json', path: 'frame' }, { dataset: 'location_inputs.json', path: 'wellheads' }, { dataset: 'Natural Earth 1:10m land 5.1.1' }], processing: [{ step: 'datum change and geodesic distances', script: 'field-lab-source/pipeline/build_location.py' }],
    datasetVersion: LOCATION_VERSION, assumptions: ['The transform has a stated accuracy of 10 m.', 'Nearest land includes islands, as mapped at 1:10 million.'], attribution: 'Inputs: regulator positions (NLOD 2.0) and Natural Earth (public domain).' }),
  plate_position: meta({ class: 'interpreted', interpreter: 'Merdith et al. 2021 plate reconstruction', name: 'Paleolatitude of the F-12 area (published reconstruction, latitude only)', units: 'degrees north', unitStatus: 'documented',
    source: [{ dataset: 'geology_context.json', path: 'plate_position' }], processing: [{ step: 'computed offline with pyGPlates for 58.44 N, 1.89 E on plate 302 (Baltica); shipped as a static table', script: 'field-lab-source/pipeline/offline/paleolat.py' }], datasetVersion: GEOLOGY_VERSION,
    assumptions: ['Latitude only: longitude is not constrained in a paleomagnetic frame.', 'Uncertainty several degrees.'], attribution: 'Merdith et al. 2021, Earth-Science Reviews; model data CC BY 4.0 (Zenodo 10.5281/zenodo.13635864).' }),
  source_rock_regional: meta({ class: 'interpreted', interpreter: 'Justwan 2006 (published thesis)', name: 'Source-rock facts, South Viking Graben (regional)', units: 'wt %, mg HC/g TOC', unitStatus: 'documented',
    source: [{ dataset: 'geology_context.json', path: 'source_rock' }], processing: [], datasetVersion: GEOLOGY_VERSION,
    assumptions: ['Regional averages, not Volve measurements.'], attribution: 'Justwan H. (2006), University of Bergen; facts paraphrased and cited.' }),
  burial_f12: meta({ class: 'computed', kind: 'scenario', name: 'Burial history at F-12 (scenario)',
    method: 'decompaction (backstripping without isostasy), Sclater & Christie 1980 constants; shown with the label "Scenario: not Volve data" and its assumptions block', units: 'm below the sea floor of the time, Ma', unitStatus: 'documented',
    source: [{ dataset: 'well_picks.json', sha256: '86602ffff97c70873b86e0e954b7964c7ab56e4bba8449f35bae6f03c3935d5e' }, { dataset: 'geology_ages' }],
    processing: [{ step: 'computed by Kerogenix: decompaction of the present-day column step by step', script: 'field-lab-source/pipeline/build_burial.py' }], datasetVersion: BURIAL_VERSION,
    assumptions: ['Assumptions are listed beside the chart wherever it is shown.'], attribution: EQ }),
  burial_f4: meta({ class: 'computed', kind: 'scenario', name: 'Burial history at F-4 (scenario)',
    method: 'decompaction (backstripping without isostasy), Sclater & Christie 1980 constants; shown with the label "Scenario: not Volve data" and its assumptions block', units: 'm below the sea floor of the time, Ma', unitStatus: 'documented',
    source: [{ dataset: 'well_picks.json', sha256: '86602ffff97c70873b86e0e954b7964c7ab56e4bba8449f35bae6f03c3935d5e' }, { dataset: 'geology_ages' }],
    processing: [{ step: 'computed by Kerogenix: decompaction of the present-day column step by step', script: 'field-lab-source/pipeline/build_burial.py' }], datasetVersion: BURIAL_F4_VERSION,
    assumptions: ['Assumptions are listed beside the chart wherever it is shown.'], attribution: EQ }),
  logs_measured_f12: meta({ class: 'measured', name: 'Wireline and LWD curves, 15/9-F-12 (GR, RHOB, NPHI, RT, RD, DT and others)', units: 'API, g/cm3, v/v, ohm.m, us/ft', unitStatus: 'inferred',
    unitEvidence: 'Units are those the LAS headers state; RD, RS and ROP5_RM state none (UNKNOWN) and are shown as such, not converted. RD is plotted on the RT ohm.m scale by mnemonic convention.',
    source: [{ dataset: 'Well_logs/05.PETROPHYSICAL INTERPRETATION/15_9-F-12/WLC_PETRO_COMPUTED_INPUT_1.LAS' }],
    processing: [{ step: LOGS_PROCESSING, script: 'field-lab-source/pipeline/build_logs.py' }, { step: LOGS_FILL_STEP, script: 'field-lab-source/pipeline/build_logs.py' }], datasetVersion: LOGS_F12_VERSION,
    assumptions: ['MD is RKB with the Equinor datum of 54.9 m above MSL (stated in the LAS header).', 'Null (-999.25) is shown as a gap, never as zero.',
      'The GR curve ends with 4,448 samples of 100.669 API from 3,509.01 to 4,186.73 m MD: constant padding, not a measurement. It is set to null and shown as a gap.'], attribution: EQ,
    note: 'Equinor wireline and LWD data as delivered in the input LAS file.' }),
  logs_interpreted_f12: meta({ class: 'interpreted', interpreter: 'Equinor', name: 'Petrophysical interpretation curves, 15/9-F-12 (PHIF, SW, VSH, BVW, KLOGH, flags)', units: 'v/v, mD, flags', unitStatus: 'inferred',
    unitEvidence: 'Units are those the LAS headers state; the flags and KLOGH_NEW state none (UNKNOWN) and are shown as such. KLOGH_NEW is plotted on the KLOGH mD scale.',
    source: [{ dataset: 'Well_logs/05.PETROPHYSICAL INTERPRETATION/15_9-F-12/WLC_PETRO_COMPUTED_OUTPUT_1.LAS' }, { dataset: 'Well_logs/05.PETROPHYSICAL INTERPRETATION/15_9-F-12/geomod09/NO_15_9-F-12_KLOGH_NEW.las' },
      { dataset: 'Well_logs/05.PETROPHYSICAL INTERPRETATION/15_9-F-12/WLC_PETRO_COMPUTED_INPUT_1.LAS' }],
    processing: [{ step: LOGS_PROCESSING, script: 'field-lab-source/pipeline/build_logs.py' }], datasetVersion: LOGS_F12_VERSION,
    assumptions: ['MD is RKB with the Equinor datum of 54.9 m above MSL: stated in the OUTPUT and INPUT headers, inferred for KLOGH_NEW (no elevation stated; both ends tie to the Hugin picks within 0.13 m).',
      'The flags CARB_FLAG, COAL_FLAG and SAND_FLAG are in the INPUT file; they are Equinor interpretation, not measurements.', 'Null (-999.25) is shown as a gap, never as zero.'], attribution: EQ, note: LOGS_INTERPRETED_NOTE }),
  logs_measured_f4: dlisMeasured('F-4', LOGS_F4_VERSION, 'GR, RHOB, NPHI, RT, RD'), logs_interpreted_f4: dlisInterpreted('F-4', LOGS_F4_VERSION, 'PHIF, SW, VSH, KLOGH'),
  logs_measured_f11b: measuredLogs('F-11 B', LOGS_F11B_VERSION), logs_interpreted_f11b: interpretedLogs('F-11 B', LOGS_F11B_VERSION),
  logs_measured_f15d: measuredLogs('F-15 D', LOGS_F15D_VERSION), logs_interpreted_f15d: interpretedLogs('F-15 D', LOGS_F15D_VERSION),
  logs_measured_f1c: measuredLogs('F-1 C', LOGS_F1C_VERSION), logs_interpreted_f1c: interpretedLogs('F-1 C', LOGS_F1C_VERSION),
  logs_measured_f14: dlisMeasured('F-14', LOGS_F14_VERSION, 'GR, RHOB, NPHI, RT, RD'), logs_interpreted_f14: dlisInterpreted('F-14', LOGS_F14_VERSION, 'VSH, KLOGH'),
  logs_measured_f5: dlisMeasured('F-5', LOGS_F5_VERSION, 'GR, CALI, RHOB, NPHI, RT, RD'), logs_interpreted_f5: dlisInterpreted('F-5', LOGS_F5_VERSION, 'PHIF, SW, VSH, KLOGH'),
  gr_well_path_f12: meta({ class: 'computed', kind: 'geometry', name: 'Gamma ray along the 15/9-F-12 well path', method: 'GR samples (Equinor, measured) coloured along the F-12 well path; the path is computed by Kerogenix: positions are interpolated in the browser, linear in MD, from the scene well points (the minimum-curvature stations of the G1-sample survey)',
    units: 'API', unitStatus: 'documented', source: [{ dataset: 'logs_measured_f12' }, { dataset: 'trajectory_xyz' }],
    processing: [{ step: LOGS_PROCESSING, script: 'field-lab-source/pipeline/build_logs.py' }, { step: LOGS_FILL_STEP, script: 'field-lab-source/pipeline/build_logs.py' },
      { step: 'path interpolated in the browser from the scene well points, linear in MD, outside the surveyed range no position', script: 'field-lab-source/src/scene/grpath.ts' },
      { step: 'drawn as a line along the path; null samples break the line', script: 'field-lab-source/src/scene/grpath.ts' }], datasetVersion: LOGS_F12_VERSION,
    assumptions: ['The GR values are Measured (Equinor); the path they are drawn on is computed.', 'Vertical exaggeration applies below the seabed, as for the well tube.', 'Samples are drawn about 1 m apart (the run ends are always kept); the sleeve is 12 m wide around the 8 m well tube, not to scale.',
      'The constant padding below 3,509 m in the source file is not drawn: the sleeve ends there.'], attribution: EQ }),
  sim_grid: meta({ ...SIM_CELLS, name: 'Cells of Equinor’s reservoir model (corner-point grid)', units: 'm', assumptions: ['The grid is an input of Equinor’s model, drawn as delivered; it is not Kerogenix geometry and its top is not Top Hugin.', 'Inactive cells are not drawn; gaps between cells (pinch-outs) are left empty.'] }),
  sim_pressure: meta({ ...SIM_CELLS, name: 'Oil-phase pressure in Equinor’s reservoir model', units: 'bar' }),
  sim_swat: meta({ ...SIM_CELLS, name: 'Water saturation in Equinor’s reservoir model', units: 'fraction of pore space',
    assumptions: [...SIM_CELLS.assumptions, 'The delivered output has some cells slightly outside 0 to 1 (lowest −0.018, highest 1.049). They are kept in the data and drawn in the end colours; the legend counts them.'] }),
  sim_sgas: meta({ ...SIM_CELLS, name: 'Gas saturation in Equinor’s reservoir model', units: 'fraction of pore space' }),
  sim_series_model: meta({ class: 'simulated', model: 'operator', reportStep: 'monthly, report steps 0 to 333 (2007-12 to 2016-10)', name: 'Model water cut, gas-oil ratio and bottom-hole pressure, five producers',
    units: 'fraction, Sm3/Sm3, bar', unitStatus: 'documented',
    source: [{ dataset: 'Equinor Volve Eclipse model VOLVE_2016 (VOLVE_2016.UNSMRY, .SMSPEC)' }],
    processing: [{ step: 'Equinor’s Eclipse 100 run as delivered; read by this project’s own readers (pipeline/eclbin.py, simgrid.py); not re-run or adjusted', script: 'field-lab-source/pipeline/build_sim.py' },
      { step: 'monthly: the rate vectors WOPR, WWPR, WGPR integrated over the month’s time steps; WBHP time-weighted over steps with oil flowing', script: 'field-lab-source/pipeline/build_sim.py' }],
    datasetVersion: SIM_SERIES_VERSION,
    assumptions: ['Oil rate is close to the history by construction (the producers are given the measured reservoir-voidage rate, WHISTCTL RESV), so it is not compared.', 'A month with no model value is a gap, never zero.'],
    attribution: EQ, note: 'Always shown with the measured series beside it.' }),
  sim_series_measured: meta({ class: 'measured', allocated: true, name: 'Measured monthly water cut, gas-oil ratio and bottom-hole pressure, five producers (comparison with the model)',
    units: 'fraction, Sm3/Sm3, bar', unitStatus: 'inferred', unitEvidence: 'Fraction and Sm3/Sm3 follow from the documented volume units; bar for the downhole pressure is inferred from values consistent with the PDO (G1 report), as for the daily production file.',
    source: [{ dataset: 'Volve production data.xlsx', path: 'Daily' }],
    processing: [{ step: 'monthly from daily allocated volumes and the mean downhole pressure on producing days (pipeline/build_sim.py)', script: 'field-lab-source/pipeline/build_sim.py' }],
    datasetVersion: SIM_SERIES_VERSION, assumptions: ['Per-well volumes are allocated, not metered per well.', 'A month with no measured value is a gap, never zero.'], attribution: EQ }),
  rig_maersk_inspirer: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Mærsk Inspirer (jack-up rig)',
    method: 'Named parts; leg spacing, leg length, hull plan and drill-floor height from cited figures, other parts a generic jack-up arrangement', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Volve production file (facility name)' }, { dataset: 'Semco Maritime; NOV CJ70 page (hull size not yet confirmed, A11)' }], processing: [],
    datasetVersion: 'code:src/scene/Rig.tsx', assumptions: ['Parts other than the cited ones are schematic.'], attribution: EQ }),
  storage_vessel_navion_saga: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Navion Saga (storage vessel)',
    method: 'Length and beam cited; hull form, draft, colours, superstructure and position schematic', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Public ship register, IMO 8914740' }], processing: [], datasetVersion: 'code:src/scene/Objects.tsx',
    assumptions: ['Position and heading are illustrative (A12 open).'], attribution: 'Ship register data (facts).' }),
  wellheads_template: meta({ class: 'measured', legacyClass: 'measured', name: 'Wellhead positions on the F template', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'wellbore_registry' }, { dataset: 'Volve F.edm.xml' }], processing: [], datasetVersion: NX, assumptions: [], attribution: SODIR, note: 'Positions measured; drawn geometry computed.' }),
  well_tubes: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Well 15/9-F-12 path', method: 'tube along the minimum-curvature path, drawn 8 m wide',
    units: 'm', unitStatus: 'documented', source: [{ dataset: 'trajectory_xyz' }], processing: [{ step: 'scene frame', script: 'field-lab-source/pipeline/build_scene_data.py' }],
    datasetVersion: SCENE_VERSION, assumptions: ['The tube width is not to scale.'], attribution: EQ }),
  field_wells: meta({ class: 'computed', kind: 'geometry', name: 'Paths of the seven Volve wells', method: 'tubes along the minimum-curvature paths, drawn 8 m wide',
    units: 'm', unitStatus: 'documented', source: [{ dataset: 'trajectory_xyz' }, { dataset: 'wellbore_registry' }], processing: [{ step: 'EDM definitive surveys to the scene frame', script: 'field-lab-source/pipeline/build_field.py' }],
    datasetVersion: FIELD_VERSION, assumptions: ['The tube width is not to scale.', 'A well is drawn from its completion, or its first hours on stream if earlier, until it was plugged.'], attribution: EQ }),
  field_picks: meta({ class: 'interpreted', interpreter: 'Equinor', name: 'Top and Base Hugin picks in the seven wells', units: 'm', unitStatus: 'documented',
    source: [{ dataset: 'Well_picks_Volve_v1.dat' }], processing: [{ step: 'ED50 / UTM 31N to scene frame', script: 'field-lab-source/pipeline/build_field.py' }],
    datasetVersion: FIELD_VERSION, assumptions: [], attribution: EQ, note: 'Qualifiers FP and NR are shown as reported.' }),
  pipes_schematic: meta({ class: 'illustrative', name: 'Pipes above the seabed and the line to the storage vessel', units: 'none', unitStatus: 'documented', source: [], processing: [],
    datasetVersion: 'code:src/scene/Wells.tsx', assumptions: ['Vertical pipes stand at the measured wellhead positions. The route and equipment of the oil line are not known to us (assumption A12).'], attribution: NONE }),
  seabed: meta({ class: 'computed', kind: 'geometry', legacyClass: 'reconstructed', name: 'Seabed', method: 'EMODnet cells transformed WGS 84 to ED50 / UTM 31N (EPSG:1133), cropped, drawn as a mesh',
    units: 'm', unitStatus: 'documented', source: [{ dataset: 'bathymetry' }], processing: [{ step: 'datum transform and crop', script: 'field-lab-source/pipeline/build_scene_data.py' }],
    datasetVersion: SCENE_VERSION, assumptions: ['Cells about 115 m wide, so the seabed is smoothed.'], attribution: EMOD, note: '−90.98 m at the template against the regulator’s 91.0 m.' }),
  flowline_animation: meta({ class: 'illustrative', legacyClass: 'visual encoding', name: 'Flow animation', units: 'none', unitStatus: 'documented', source: [], processing: [], datasetVersion: 'code:src/scene/Wells.tsx',
    assumptions: [], attribution: NONE, note: 'Visual representation of reported daily volumes. Not a fluid-flow simulation; speed and spacing are illustrative.' }),
  ocean_waves_lighting: meta({ class: 'illustrative', legacyClass: 'visual encoding', name: 'Sea surface', units: 'none', unitStatus: 'documented', source: [], processing: [],
    datasetVersion: 'code:src/scene/Objects.tsx', assumptions: [], attribution: NONE, note: 'Atmosphere only; waves, colour and light carry no data.' }),
  block_rock_fill: meta({ class: 'illustrative', name: 'Rock fill of the cut-away block', units: 'none', unitStatus: 'documented', source: [], processing: [],
    datasetVersion: 'code:src/scene/Block.tsx', assumptions: [], attribution: NONE, note: 'Colour and grain carry no data; the edges follow the seabed and Top Hugin.' }),
  m1_load_placeholder: meta({ class: 'illustrative', name: 'Milestone 1 load-test placeholders (?load=m1)', units: 'none', unitStatus: 'documented', source: [], processing: [],
    datasetVersion: 'code:src/scene/Placeholder.tsx', assumptions: [], attribution: NONE, note: 'Grey and orange shapes at Milestone 1 scale for performance tests; not Volve data.' }),
  background_lighting: meta({ class: 'illustrative', name: 'Background, base and light', units: 'none', unitStatus: 'documented', source: [], processing: [],
    datasetVersion: 'code:src/app/App.tsx', assumptions: [], attribution: NONE }),
} as const satisfies Record<string, Meta>

export type PropertyId = keyof typeof REGISTRY

// ---- labelled values -----------------------------------------------------------------------------------------
declare const brand: unique symbol
/** A value that cannot exist without its metadata. Only labelled() and derive() create one. */
export type Labelled<T, C extends DataClass = DataClass> = { readonly id: PropertyId; readonly value: T; readonly meta: Extract<Meta, { class: C }>; readonly [brand]: true }

export function labelled<T>(id: PropertyId, value: T): Labelled<T> {
  const m = (REGISTRY as Record<string, Meta>)[id]
  if (!m) throw new Error(`no registry entry for ${String(id)}`)
  return Object.freeze({ id, value, meta: m }) as unknown as Labelled<T>
}

/** Lowest class of the inputs (measured > interpreted > computed > simulated > illustrative). */
export const lowest = (cs: DataClass[]): DataClass => cs.reduce((a, b) => (RANK[b] > RANK[a] ? b : a), 'measured' as DataClass)

/**
 * A value computed only by arithmetic on labelled inputs. Its registry entry must carry exactly the lowest input
 * class (the inheritance rule); otherwise this throws, so a derived value can never be filed above its inputs.
 */
export function derive<T, I extends Labelled<unknown>[]>(id: PropertyId, fn: (...v: { [K in keyof I]: I[K]['value'] }) => T, ...inputs: I): Labelled<T> {
  const want = lowest(inputs.map((i) => i.meta.class))
  const m = (REGISTRY as Record<string, Meta>)[id]
  if (!m) throw new Error(`no registry entry for ${String(id)}`)
  if (m.class !== want) throw new Error(`${String(id)} is filed as ${m.class} but its inputs give ${want}`)
  return labelled(id, fn(...(inputs.map((i) => i.value) as { [K in keyof I]: I[K]['value'] })))
}

// ---- presentation by class (rule 2: the only place that chooses the class look) ------------------------------
export const CLASS_TEXT: Record<DataClass, string> = {
  measured: 'Measured',
  interpreted: 'Interpreted',
  computed: 'Computed by Kerogenix',
  simulated: 'Simulated (operator’s model)',
  illustrative: 'Illustrative',
}
/** CSS class of the legend swatch. Scenario values keep their own approved look whatever their class. */
export const SWATCH: Record<DataClass | 'scenario', string> = {
  measured: 'cls measured', interpreted: 'cls interpreted', computed: 'cls computed', simulated: 'cls simulated', illustrative: 'cls illustrative', scenario: 'cls scenario',
}
export const swatchFor = (m: Meta): string => (m.class === 'computed' && m.kind === 'scenario' ? SWATCH.scenario : SWATCH[m.class])
/** Fixed text of the banner every simulated value carries (rule 3). */
export const SIMULATED_BANNER = 'Simulation model output — not measurement'

/**
 * Sequential colour scale of simulated pressure (G4.5d): reserved for the simulated class. No measured or interpreted scale (thickness, gamma ray) uses any of these
 * colours (tests/simmodel.test.ts), so a simulated colour is never read as a measurement. Dark (low) to light (high), magma-like.
 */
export const SIM_SCALE_STOPS = ['#4a0f1d', '#9c2f3a', '#d6572a', '#f3a431', '#fdf3b5'] as const
/** Colour of the model lines in the model-versus-measurement charts: dashed, never the measured look. */
export const SIM_LINE_STYLE = { dash: '7 3 1.5 3', colourVar: '--sim' } as const

/** registry.json v2, generated from REGISTRY. */
export const LICENCES: readonly { name: string; url: string; covers: string }[] = [
  { name: 'Equinor Open Data Licence (Volve)', url: 'https://www.equinor.com/energy/volve-data-sharing', covers: 'Volve field data and the reservoir model' },
  { name: 'Norwegian Licence for Open Government Data (NLOD) 2.0', url: 'https://data.norge.no/nlod/en/2.0', covers: 'Data of the Norwegian Offshore Directorate' },
  { name: 'Creative Commons Attribution 4.0', url: 'https://creativecommons.org/licenses/by/4.0/', covers: 'EMODnet bathymetry; the plate model of Merdith and others' },
  { name: 'Public domain (Natural Earth)', url: 'https://www.naturalearthdata.com/about/terms-of-use/', covers: 'Coastlines of the location map' },
]
/** Entries that only a developer's test switch shows; not on the public lists. */
export const INTERNAL: readonly PropertyId[] = ['m1_load_placeholder']
/** The short list that the site's sources pages read (data/field-lab.json). */
export const siteSourcesJson = (asOf: string) => ({ as_of: asOf, generated_from: 'field-lab-source/src/data/meta.ts (do not edit by hand)', licences: LICENCES,
  entries: Object.entries(REGISTRY).filter(([id]) => !INTERNAL.includes(id as PropertyId)).map(([id, m]) => ({ id, name: m.name, class: m.class, source: m.source.map((s) => s.dataset), attribution: m.attribution })) })

export function registryJson(asOf: string) {
  return {
    version: 2,
    as_of: asOf,
    generated_from: 'field-lab-source/src/data/meta.ts (do not edit by hand)',
    classes: CLASSES,
    rules: [
      'A value that is only arithmetic on its inputs keeps the lowest class of its inputs (measured > interpreted > computed > simulated > illustrative) and records the formula.',
      'Anything computed by Kerogenix with a method or assumption is class computed and names its method.',
      'Every simulated value shows the banner "' + SIMULATED_BANNER + '".',
      'Exaggeration, decimation and simplification are disclosed where shown.',
    ],
    entries: Object.entries(REGISTRY).map(([id, m]) => ({ id, ...m })),
  }
}
