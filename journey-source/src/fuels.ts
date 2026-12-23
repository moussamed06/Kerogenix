// Two more ways out of the column: kerosene to an aircraft, diesel to a ship. Same shape as the other routes.
import { smooth, type Key, type Part, type Shot, type Tag, type V3 } from './route'

const start: V3 = [160.4, 4.4, -2.7]
// ---- jet fuel ----------------------------------------------------------------------------------------------------
export const JET_STOPS = ['Kerosene cut', 'Tank and tests', 'To the airport', 'Into the wing', 'Jet engine'] as const
export const JET_SECONDS = [22, 18, 16, 20, 26] as const
/** The buried line to the airport, and the aircraft: nose toward +x. */
export const JETLINE = { a: 262, b: 163.6, y: -4.2, r: 0.24, top: -0.7 }, PLANE: V3 = [268, 0, -9.5], TURBOFAN = { x: 270.1, y: 1.3, z: -4.9 }
/** Take-off: how far the aircraft has moved. */
export const planeAt = (u: number): V3 => { const r = smooth(4.72, 5.06, u), c = smooth(4.8, 5.1, u); return [60 * r * r, 24 * c * c, 0] }
const E = (dx: number, dy = 0, dz = 0.12): V3 => [TURBOFAN.x + dx, TURBOFAN.y + dy, TURBOFAN.z + dz]
export const JET_PARCEL: Key<V3>[] = [
  { u: 0, v: start }, { u: 0.42, v: [160.2, 9.9, -2.7] }, { u: 0.5, v: [161.8, 9.9, -2.7] }, { u: 0.54, v: [162.05, 9.35, -2.8] }, { u: 0.6, v: [162.9, 9.35, -2.8] }, { u: 0.84, v: [162.9, 0.7, -2.8] }, { u: 1.06, v: [162.9, 0.4, -12.4] },
  { u: 1.12, v: [162.7, 0.5, -13.7] }, { u: 1.3, v: [162.2, 1.1, -14.6] }, { u: 1.7, v: [163.2, 1.0, -14.4] }, { u: 1.84, v: [163.6, 0.4, -13.4] }, { u: 1.94, v: [163.6, -4.2, -12.6] },
  { u: 2.06, v: [163.6, -4.2, 0] }, { u: 2.8, v: [262, -4.2, 0] }, { u: 2.88, v: [262, -0.7, 0] }, { u: 2.96, v: [262, -0.6, -3.4] }, { u: 3.02, v: [262, 0.3, -3.4] },
  { u: 3.1, v: [263, 0.4, -3.6] }, { u: 3.18, v: [263.6, 0.95, -4.4] }, { u: 3.34, v: [264.6, 0.95, -4.4] }, { u: 3.42, v: [265.4, 0.9, -4.2] }, { u: 3.52, v: [266.6, 2.3, -4.4] }, { u: 3.6, v: [266.8, 2.5, -4.1] }, { u: 3.86, v: [267.5, 2.52, -4.05] },
  { u: 4.0, v: [268.5, 2.5, -4.4] }, { u: 4.08, v: E(-0.2, 1.0, 0) }, { u: 4.16, v: E(0.05, 0.62) }, { u: 4.24, v: E(0.02, 0.36) }, { u: 4.4, v: E(-0.12, 0.34) }, { u: 4.48, v: E(-0.5, 0.36) }, { u: 4.6, v: E(-1.2, 0.3) }, { u: 5, v: E(-1.25, 0.3) },
]
const with_ = (u: number, p: V3): V3 => { const o = planeAt(u); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]] }
export const JET_SHOTS: Shot[] = [
  { u: 0, pos: [162.4, 7.6, 11.4], look: [161, 6.8, -3] }, { u: 0.4, pos: [162.4, 10, 9.6], look: [161, 9, -3] }, { u: 0.62, pos: [164.4, 9.4, 11], look: [162.4, 7.4, -3] }, { u: 0.88, pos: [162, 9.4, 6], look: [162.4, 2, -8] },
  { u: 1.14, pos: [159.6, 5.4, -7], look: [161.6, 1.1, -14.8] }, { u: 1.66, pos: [158.6, 4.2, -7.6], look: [161.8, 1.2, -14.8] }, { u: 1.84, pos: [164, 7, 4], look: [163.2, -0.5, -9] },
  { u: 2.08, pos: [168, 1, 12], look: [167.4, -2.6, -1] }, { u: 2.42, pos: [212, 4.4, 20], look: [212, -0.6, -2] }, { u: 2.72, pos: [253, 5.4, 18], look: [256.4, 0.4, -4] }, { u: 2.96, pos: [264.4, 5, 12.4], look: [265.6, 1.4, -5] },
  { u: 3.16, pos: [264, 2.9, 5.4], look: [264.6, 1.3, -4.4] }, { u: 3.5, pos: [266.6, 3.4, 5], look: [267, 2.1, -4.4] }, { u: 3.84, pos: [268.4, 3.3, 4.6], look: [268.6, 2.1, -4.4] },
  { u: 4.12, pos: [270.3, 2.1, 1.3], look: [270.1, 1.45, -4.9] }, { u: 4.5, pos: [269.6, 1.9, 1.6], look: [269.8, 1.4, -4.9] }, { u: 4.68, pos: [274, 4.4, 15], look: [268.6, 3, -8] },
  ...[4.76, 4.82, 4.88, 4.94, 5].map((u): Shot => ({ u, pos: with_(u, [276 + 6 * (u - 4.76), 4 - 14 * (u - 4.76), 17 + 26 * (u - 4.76)]), look: with_(u, [268, 3.2, -8.5]) })),
]
export const JET_STILLS = [0.42, 1.5, 2.4, 3.6, 4.4] as const
export const JET_CAPTIONS: { u: number; text: string }[] = [
  { u: 0, text: 'Back in the column. This time we follow the kerosene, one of the middle parts of the oil.' },
  { u: 0.36, text: 'It turns liquid on these trays: heavier than gasoline, lighter than diesel.' },
  { u: 0.6, text: 'A pipe draws it off at the side. Cooled and cleaned, it becomes jet fuel.' },
  { u: 1.02, text: 'It rests in a tank, so that water and dirt can sink to the bottom.' },
  { u: 1.3, text: 'Every batch is tested. At flying height the air is extremely cold, and the fuel must not freeze.' },
  { u: 1.94, text: 'A buried pipeline takes it to the airport. Elsewhere, trains, ships or trucks do.' },
  { u: 2.62, text: 'At a large airport it flows on, under the ground, to where the aircraft are parked.' },
  { u: 3.02, text: 'It comes out of a hydrant in the ground. This vehicle filters it again and measures it.' },
  { u: 3.46, text: 'A hose brings it up into the wing. The hollow wing itself is the fuel tank.' },
  { u: 3.98, text: 'The fan pulls in air. Most of it flows around the core and gives most of the push.' },
  { u: 4.22, text: 'The rest is squeezed, mixed with fuel and burnt. The hot gas turns the turbine.' },
  { u: 4.5, text: 'The turbine drives the fan and the compressor through shafts in the middle.' },
  { u: 4.74, text: 'And the aircraft takes off: from the drill to the sky.' },
]
export const JET_TAGS: Tag[] = [
  { text: 'Kerosene', at: [162.2, 9.7, -2.6], from: 0.3, to: 0.84, note: 'kerosene' }, { text: 'Diesel', at: [162.1, 7.9, -2.6], from: 0.05, to: 0.6, note: 'cuts' }, { text: 'Trays', at: [159.6, 5.9, -2.6], from: 0.04, to: 0.5, note: 'column' },
  { text: 'Jet fuel tank', at: [161.4, 2.5, -14.2], from: 1.1, to: 1.86, note: 'jettank' }, { text: 'Buried pipeline', at: [170, -3.9, 0.1], from: 2.0, to: 2.26, note: 'jetline' }, { text: 'Buried pipeline', at: [214, -3.9, 0.1], from: 2.3, to: 2.56, note: 'jetline' },
  { text: 'Hydrant', at: [262, 0.3, -3.3], from: 2.84, to: 3.3, note: 'hydrant' }, { text: 'Filter and meter', at: [264, 1.6, -4], from: 2.98, to: 3.44, note: 'dispenserjet' }, { text: 'Fuel in the wing', at: [267.6, 2.62, -3.8], from: 3.44, to: 4.02, note: 'wingtank' },
  { text: 'Fan', at: E(1.35, 0.55, 0.05), from: 4.02, to: 4.7, note: 'turbofan' }, { text: 'Compressor', at: E(0.62, -0.32, 0.05), from: 4.04, to: 4.7, note: 'turbofan' }, { text: 'Combustor', at: E(-0.1, 0.42, 0.05), from: 4.16, to: 4.7, note: 'combustor' }, { text: 'Turbine', at: E(-0.72, -0.3, 0.05), from: 4.24, to: 4.7, note: 'turbofan' }, { text: 'Bypass air', at: E(-0.3, 0.72, 0.05), from: 4.02, to: 4.42, water: true, note: 'bypass' },
]
export const JET_PARTS: Part[] = [
  ['column', [159, 0.4, -4.4], [162.2, 16.6, -2.7], 0, 0.95], ['jettank', [160.4, 0, -17.6], [164.4, 2.6, -13.6], 1.0, 1.95], ['jetline', [JETLINE.b, JETLINE.y - 0.3, -0.3], [JETLINE.a, JETLINE.y + 0.3, 0.05], 1.98, 2.9], ['dispenserjet', [262.4, 0, -5.4], [265.2, 1.8, -3.8], 2.8, 3.5], ['wingtank', [266, 2.2, -4.6], [269.2, 2.8, -3.8], 3.4, 4.04], ['turbofan', [268.4, 0.4, -5.8], [272, 2.2, -4.8], 3.4, 4.72], ['aircraft', [257, 1.4, -11], [279.4, 6.5, -8], 2.7, 4.72],
]

// ---- marine diesel -----------------------------------------------------------------------------------------------
export const DIESEL_STOPS = ['Diesel cut', 'Sulphur out', 'To the ship', 'Ship engine', 'At sea'] as const
export const DIESEL_SECONDS = [22, 24, 18, 28, 16] as const
/** Reactor; and the ship, bow toward -x: five cylinders in a row along its shaft. */
export const DHT = { x: 138.2, z: -4.4, r: 0.78 }, SHIP3 = { z: -7, bow: 92.4, stern: 114.4, half: 2.5, deck: 1.7, cyl: [105.2, 106.05, 106.9, 107.75, 108.6], crank: 0.42, stroke: 0.33, top: 3.05, bore: 0.31 }
export const cargoAt = (u: number): number => -11 * smooth(4.12, 5.1, u)
/** Angle of the crank, in radians: the engine turns from the moment the fuel arrives. */
export const shipCrank = (u: number, t: number): number => (u < 3.2 ? 0 : t * 1.5)
const EZ = SHIP3.z + 0.55, C1 = SHIP3.cyl[1]
export const DIESEL_PARCEL: Key<V3>[] = [
  { u: 0, v: start }, { u: 0.4, v: [161, 8.2, -2.7] }, { u: 0.48, v: [161.8, 8.2, -2.7] }, { u: 0.52, v: [162.05, 7.6, -2.8] }, { u: 0.58, v: [162.5, 7.6, -2.8] }, { u: 0.78, v: [162.5, 0.7, -2.8] }, { u: 0.9, v: [162.5, 0.45, -11.4] },
  { u: 1.14, v: [141.7, 0.45, -11.4] }, { u: 1.24, v: [141.7, 0.45, -4.6] }, { u: 1.34, v: [141.7, 6.9, -4.5] }, { u: 1.42, v: [138.2, 6.9, -4.45] }, { u: 1.47, v: [138.2, 5.7, -4.3] }, { u: 1.86, v: [138.2, 1.4, -4.3] }, { u: 1.91, v: [138.2, 0.45, -4.4] },
  { u: 2.0, v: [135.2, 0.45, -4.4] }, { u: 2.06, v: [133.8, 0.95, -3.1] }, { u: 2.4, v: [118.6, 0.95, -3.1] }, { u: 2.46, v: [118.2, 1.9, -3.2] }, { u: 2.58, v: [116, 2.5, -3.9] }, { u: 2.7, v: [113.8, 1.9, -5] }, { u: 2.77, v: [112.6, 1.9, -5.2] }, { u: 2.81, v: [112.6, 0.08, -5.1] },
  { u: 2.96, v: [103.4, 0.08, -5.1] }, { u: 3.0, v: [103.4, 0.08, EZ] }, { u: 3.1, v: [103.4, 0.1, EZ] }, { u: 3.2, v: [104.4, 0.0, EZ + 0.1] }, { u: 3.3, v: [104.5, 3.4, EZ + 0.1] }, { u: 3.38, v: [C1 - 0.3, 3.4, EZ + 0.1] }, { u: 3.42, v: [C1 - 0.2, 3.1, EZ + 0.1] }, { u: 3.46, v: [C1 - 0.02, 2.92, EZ + 0.1] }, { u: 5, v: [C1 - 0.02, 2.92, EZ + 0.1] },
]
export const DIESEL_SHOTS: Shot[] = [
  { u: 0, pos: [162.4, 7, 11.4], look: [161, 6.2, -3] }, { u: 0.4, pos: [162.8, 8.4, 9.4], look: [161, 7.4, -3] }, { u: 0.6, pos: [164, 7.6, 11], look: [162, 5.4, -3] }, { u: 0.82, pos: [160, 7, 13], look: [158.4, 2.6, -8] }, { u: 1.04, pos: [147, 11, 12], look: [146, 2, -7] },
  { u: 1.28, pos: [139.8, 4.8, 9], look: [139.2, 3.8, -4.4] }, { u: 1.5, pos: [138.4, 4.4, 6.4], look: [138.3, 3.6, -4.4] }, { u: 1.84, pos: [138.2, 3.2, 6.6], look: [137.8, 2.6, -4.4] },
  { u: 2.08, pos: [131, 4.4, 11], look: [129.4, 1, -4] }, { u: 2.36, pos: [119.2, 5.2, 14.4], look: [116.6, 1.4, -5.6] }, { u: 2.56, pos: [117, 5.2, 14.4], look: [114, 1.5, -6] }, { u: 2.74, pos: [113, 5.2, 14], look: [110.4, 1.6, -6.6] },
  { u: 2.96, pos: [105.6, 2.9, 4.8], look: [105.8, 1.5, -7] }, { u: 3.3, pos: [106, 2.9, 2.2], look: [106.2, 1.8, -7] }, { u: 3.5, pos: [106.7, 2.7, 0.2], look: [106.6, 2.0, -7] }, { u: 3.84, pos: [107.2, 2.5, 1.4], look: [107.2, 1.6, -7] },
  { u: 4.06, pos: [106, 4.2, 11], look: [104.6, 1.7, -7] }, { u: 4.4, pos: [98, 7, 21], look: [99, 1.6, -8] }, { u: 5, pos: [86, 8.6, 25], look: [92, 1.2, -10] },
]
export const DIESEL_STILLS = [0.4, 1.6, 2.5, 3.6, 4.6] as const
export const DIESEL_CAPTIONS: { u: number; text: string }[] = [
  { u: 0, text: 'Back in the column. This time we follow the diesel, a heavier part of the oil.' },
  { u: 0.36, text: 'It turns liquid lower down, below the kerosene, where the column is hotter.' },
  { u: 0.6, text: 'A pipe draws it off at the side. It still holds much of the sulphur from the crude oil.' },
  { u: 1.14, text: 'Hydrogen and a hot catalyst take the sulphur out. Burnt sulphur in the air makes acid rain.' },
  { u: 1.52, text: 'The diesel gets cleaner as it runs down through the catalyst, and leaves at the bottom.' },
  { u: 1.94, text: 'A pipe takes it to the harbour. In many ports a small tanker brings fuel to the ship.' },
  { u: 2.42, text: 'A hose fills the ship’s own tanks. Filling up a ship is called bunkering.' },
  { u: 2.9, text: 'Many big ships burn a thick, heavy fuel, and change to a cleaner one near many coasts.' },
  { u: 3.18, text: 'A pump sends the fuel to the top of the engine.' },
  { u: 3.42, text: 'The rising piston squeezes the air until it is very hot. The fuel sprayed in catches fire.' },
  { u: 3.68, text: 'Each push goes down two rods to the crankshaft, which turns the propeller directly.' },
  { u: 4.08, text: 'The propeller pushes water back, and the ship moves forward.' },
  { u: 4.5, text: 'Ships like this one carry goods between countries all over the world.' },
]
export const DIESEL_TAGS: Tag[] = [
  { text: 'Diesel', at: [162.1, 7.9, -2.6], from: 0.2, to: 0.82, note: 'dieselcut' }, { text: 'Kerosene', at: [162.2, 9.7, -2.6], from: 0.05, to: 0.6, note: 'cuts' }, { text: 'Trays', at: [159.6, 5.9, -2.6], from: 0.04, to: 0.5, note: 'column' },
  { text: 'Diesel hydrotreater', at: [138.9, 5.2, -4.3], from: 1.2, to: 2.0, note: 'dht' }, { text: 'Hose', at: [116.4, 2.5, -3.7], from: 2.3, to: 2.86, note: 'bunkering' }, { text: 'Container ship', at: [97, 3.4, -5], from: 2.2, to: 2.8, note: 'cargo' },
  { text: 'Fuel tank', at: [103, 0.9, EZ], from: 2.86, to: 3.32, note: 'shipfuel' }, { text: 'Injector', at: [C1 + 0.12, 3.12, EZ + 0.1], from: 3.36, to: 4.0, note: 'shipinjector' }, { text: 'Piston', at: [SHIP3.cyl[2] + 0.2, 2.3, EZ + 0.1], from: 3.4, to: 4.02, note: 'twostroke' }, { text: 'Crosshead', at: [SHIP3.cyl[3] + 0.16, 1.3, EZ + 0.1], from: 3.6, to: 4.02, note: 'crosshead' }, { text: 'Crankshaft', at: [SHIP3.cyl[4] + 0.3, 0.42, EZ + 0.1], from: 3.6, to: 4.06, note: 'crosshead' },
]
export const DIESEL_PARTS: Part[] = [
  ['column', [159, 0.4, -4.4], [162.2, 16.6, -2.7], 0, 0.95], ['dht', [137.4, 0.6, -5.2], [139, 6.4, -4.3], 1.1, 2.06], ['bunkering', [114, 1, -5], [118.4, 2.8, -3], 2.2, 2.9], ['shipfuel', [102.6, -0.2, -7], [104.1, 1.3, EZ], 2.86, 4.04], ['twostroke', [104.8, 1.75, -7], [109, 3.3, EZ + 0.1], 2.9, 4.06], ['crosshead', [104.8, -0.1, -7], [109, 1.75, EZ + 0.1], 2.9, 4.06], ['cargo', [92.4, -0.3, -9.5], [114.4, 5, -4.5], 2.1, 4.02],
]
