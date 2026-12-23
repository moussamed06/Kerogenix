// The gas route as data: from the separator to a kitchen flame. Same rules as route.ts: no three.js here, u is the place in the story.
// The plant lies to the left of the well, so the story runs toward smaller x.
import { RACK_Z, type Key, type Part, type Shot, type Tag, type V3 } from './route'

export const GAS_STOPS = ['Out of the separator', 'Acid gas out', 'Drying', 'The cold box', 'Compressor station', 'Pipeline', 'City gate', 'The flame'] as const
export const GAS_SECONDS = [20, 18, 18, 28, 23, 20, 20, 24] as const

// ---- places: vessels are cut along z = -2.6, pipes in the ground along z = 0 ------------------------------------
export const Z = -2.6, AMINE = -21, REGEN = -24.6, GLYCOL = -29, BOX = -35.4, EXPANDER: V3 = [-38.2, 1.5, Z], DEMETH = -41.8
export const SHAFT_Y = 1.9, STAGES = [-46.9, -47.85, -48.8], TURBINE = -53.2
/** The buried pipelines: axis depth, outer radius, and where they go down and come up. */
export const LINE = { y: -1.2, r: 0.3, a: -59.6, b: -103.4 }, MAIN = { y: -0.8, r: 0.16, a: -109.4, b: -122.2 }
export const REGULATOR: V3 = [-105.4, 1.15, Z], HOUSE = { x0: -132.4, x1: -123.2 }, BURNER: V3 = [-127.2, 0.98, -2]
export const PIG = (u: number): number => LINE.a - 4 + (LINE.b - LINE.a + 4.4) * Math.max(0, Math.min(1, (u - 4.96) / 0.99))

const turn = (deg: number, r: number): V3 => [EXPANDER[0] + r * Math.cos((deg * Math.PI) / 180), EXPANDER[1] + r * Math.sin((deg * Math.PI) / 180), Z + 0.05]
export const GAS_PARCEL: Key<V3>[] = [
  // with the mix into the separator, up out of the oil, through the mesh and out at the top
  { u: 0, v: [14.2, 2.9, Z] }, { u: 0.2, v: [14.9, 2.3, -2.5] }, { u: 0.36, v: [16.4, 2.2, -2.5] }, { u: 0.44, v: [17.1, 2.6, -2.5] }, { u: 0.55, v: [19.2, 2.85, -2.5] }, { u: 0.62, v: [20.55, 2.95, -2.5] }, { u: 0.66, v: [21.15, 3.0, -2.7] }, { u: 0.68, v: [21.15, 3.4, -2.9] }, { u: 0.71, v: [21.15, 4.3, -2.9] }, { u: 0.76, v: [21.15, 4.3, RACK_Z] },
  { u: 0.97, v: [-18.6, 4.3, RACK_Z] }, { u: 1.03, v: [-18.6, 4.3, Z] }, { u: 1.07, v: [-18.6, 2, Z] }, { u: 1.13, v: [-20.1, 2, Z] }, { u: 1.18, v: [-20.8, 2.15, -2.55] },
  // up the amine tower against the liquid
  { u: 1.28, v: [-21.35, 3.2, -2.55] }, { u: 1.38, v: [-20.7, 4.4, -2.55] }, { u: 1.48, v: [-21.3, 5.6, -2.55] }, { u: 1.58, v: [-20.9, 6.8, -2.55] }, { u: 1.63, v: [-21, 8.1, Z] }, { u: 1.66, v: [-21, 8.9, Z] },
  { u: 1.93, v: [-27.4, 8.9, Z] }, { u: 2.07, v: [-27.4, 1.9, Z] }, { u: 2.11, v: [-28.3, 1.9, Z] }, { u: 2.17, v: [-28.9, 2.1, -2.55] },
  // up the glycol tower
  { u: 2.3, v: [-29.15, 3.3, -2.55] }, { u: 2.42, v: [-28.8, 4.6, -2.55] }, { u: 2.54, v: [-29.1, 5.9, -2.55] }, { u: 2.62, v: [-29, 7.4, Z] }, { u: 2.66, v: [-29, 8.3, Z] }, { u: 2.92, v: [-34.9, 8.3, Z] },
  // down through the cold box, through the expander, into the column, and back up through the box
  { u: 3.06, v: [-34.9, 5.1, -2.55] }, { u: 3.25, v: [-34.9, 0.95, -2.55] }, { u: 3.27, v: [-34.9, 0.45, Z] }, { u: 3.32, v: [-36.7, 0.45, Z] }, { u: 3.35, v: [-36.7, 1.95, Z] }, { u: 3.385, v: [-37.8, 1.97, Z] },
  { u: 3.4, v: turn(75, 0.5) }, { u: 3.415, v: turn(130, 0.44) }, { u: 3.43, v: turn(190, 0.36) }, { u: 3.445, v: turn(250, 0.26) }, { u: 3.46, v: turn(320, 0.14) }, { u: 3.475, v: turn(0, 0) }, { u: 3.49, v: [-38.2, 1.5, -1.7] }, { u: 3.52, v: [-39.9, 1.5, -1.7] }, { u: 3.54, v: [-39.9, 1.5, Z] },
  { u: 3.6, v: [-39.9, 5.6, Z] }, { u: 3.63, v: [-41, 5.6, Z] }, { u: 3.67, v: [-41.7, 5.8, -2.55] }, { u: 3.73, v: [-41.8, 7.2, -2.55] }, { u: 3.75, v: [-41.8, 8.3, Z] }, { u: 3.77, v: [-41.8, 8.3, -4.4] }, { u: 3.82, v: [-37, 8.3, -4.4] }, { u: 3.86, v: [-37, 0.45, -4.4] }, { u: 3.875, v: [-35.9, 0.45, Z] }, { u: 3.885, v: [-35.9, 0.95, -2.55] }, { u: 3.96, v: [-35.9, 5.1, -2.55] }, { u: 3.98, v: [-35.9, 5.9, Z] }, { u: 4.0, v: [-35.9, 5.9, -5] },
  // three stages of the compressor: thrown out, turned, led back to the shaft
  { u: 4.1, v: [-46.45, 5.9, -5] }, { u: 4.13, v: [-46.45, 5.9, Z] }, { u: 4.18, v: [-46.45, 3.1, Z] }, { u: 4.21, v: [-46.55, 2.4, -2.55] },
  ...STAGES.flatMap((x, i): Key<V3>[] => [{ u: 4.24 + 0.1 * i, v: [x, 2.32, -2.55] }, { u: 4.27 + 0.1 * i, v: [x - 0.1, 2.88, -2.55] }, { u: 4.29 + 0.1 * i, v: [x - 0.42, 2.88, -2.55] }, ...(i < 2 ? [{ u: 4.32 + 0.1 * i, v: [x - 0.5, 2.36, -2.55] as V3 }] : [])]),
  { u: 4.51, v: [-49.4, 2.8, -2.55] }, { u: 4.54, v: [-49.4, 3.2, Z] }, { u: 4.6, v: [-49.4, 4.9, Z] }, { u: 4.7, v: [-49.4, 4.9, -8.5] }, { u: 4.74, v: [-49.4, 3, -8.5] }, { u: 4.76, v: [-50.6, 3, -8.5] }, { u: 4.87, v: [-56.4, 3, -8.5] }, { u: 4.9, v: [-57.6, 3, -8.5] }, { u: 4.92, v: [-57.6, 0.5, -8.5] }, { u: 4.96, v: [-57.6, 0.5, -0.9] }, { u: 4.98, v: [LINE.a, 0.5, -0.05] }, { u: 5.03, v: [LINE.a, LINE.y, 0] },
  { u: 5.96, v: [LINE.b, LINE.y, 0] }, { u: 6.01, v: [LINE.b, 1.15, 0] }, { u: 6.05, v: [LINE.b, 1.15, Z] },
  // through the regulator: under the plug, up through its seat, and on
  { u: 6.2, v: [-104.75, 1.12, Z] }, { u: 6.27, v: [-105.15, 0.9, -2.55] }, { u: 6.34, v: [-105.4, 0.98, -2.55] }, { u: 6.4, v: [-105.5, 1.3, -2.55] }, { u: 6.47, v: [-105.9, 1.25, -2.55] }, { u: 6.52, v: [-106.3, 1.15, Z] }, { u: 6.72, v: [MAIN.a, 1.15, Z] }, { u: 6.76, v: [MAIN.a, 1.15, 0] }, { u: 6.8, v: [MAIN.a, MAIN.y, 0] },
  { u: 7.04, v: [MAIN.b, MAIN.y, 0] }, { u: 7.08, v: [MAIN.b, 1.0, 0] }, { u: 7.12, v: [MAIN.b, 1.0, -1.4] }, { u: 7.18, v: [-123.4, 1.0, -1.9] }, { u: 7.22, v: [-123.7, 0.34, -1.95] }, { u: 7.31, v: [-126.5, 0.34, -1.95] }, { u: 7.35, v: [-126.5, 0.86, -1.98] }, { u: 7.4, v: [-126.68, 0.86, -1.98] }, { u: 7.47, v: [-127.05, 0.86, -1.98] }, { u: 7.5, v: [-127.2, 0.88, -1.98] }, { u: 7.53, v: [-127.2, 0.985, -1.98] }, { u: 7.56, v: [-127.08, 0.985, -1.98] }, { u: 7.59, v: [-127.04, 1.05, -1.98] }, { u: 8, v: [-127.04, 1.05, -1.98] },
]

export const GAS_SHOTS: Shot[] = [
  { u: 0, pos: [15.6, 3.7, 6.4], look: [16.1, 1.95, Z] }, { u: 0.34, pos: [17, 3.7, 6], look: [17.2, 1.95, Z] }, { u: 0.62, pos: [20.4, 4.1, 6.2], look: [19.6, 2.3, Z] }, { u: 0.74, pos: [15, 6.4, 13], look: [13, 3, -7] }, { u: 0.92, pos: [-10, 7, 15], look: [-12, 4, -9] },
  { u: 1.12, pos: [-19.2, 4.2, 8.4], look: [-20.8, 3, Z] }, { u: 1.36, pos: [-20.6, 5, 10.6], look: [-21.5, 4, Z] }, { u: 1.62, pos: [-22, 6.2, 13], look: [-22.8, 4.6, Z] }, { u: 1.86, pos: [-23.6, 5.4, 12.6], look: [-24, 4.2, Z] },
  { u: 2.14, pos: [-28.2, 4, 8], look: [-28.8, 3.4, Z] }, { u: 2.5, pos: [-28.8, 5.2, 9.8], look: [-29.5, 4.2, Z] }, { u: 2.74, pos: [-30.4, 5.8, 14.4], look: [-30.8, 5.7, -3] },
  { u: 3.0, pos: [-34.6, 5.8, 12], look: [-36, 4, Z] }, { u: 3.2, pos: [-35, 3.8, 7.8], look: [-35.9, 2.8, Z] }, { u: 3.38, pos: [-37.2, 2.8, 4.4], look: [-37.7, 1.6, Z] }, { u: 3.5, pos: [-38, 2.8, 4.6], look: [-38.5, 1.7, Z] }, { u: 3.7, pos: [-41, 5.2, 10.4], look: [-41.2, 4.2, Z] }, { u: 3.88, pos: [-38, 5.6, 13], look: [-38.6, 4.2, -3] }, { u: 4.0, pos: [-39, 6, 13], look: [-40.4, 4, -3] },
  { u: 4.2, pos: [-46.8, 3.4, 3.8], look: [-47.7, 2.1, Z] }, { u: 4.5, pos: [-48, 3.3, 4], look: [-48.4, 2.1, Z] }, { u: 4.64, pos: [-51.6, 3.8, 6.4], look: [-52, 2, Z] }, { u: 4.84, pos: [-53.4, 7.4, 9], look: [-53.6, 2.4, -6] },
  { u: 5.02, pos: [-61.4, 2.6, 9.4], look: [-61.8, -0.5, -1] }, { u: 5.3, pos: [-72, 1.4, 7.6], look: [-73, -0.7, 0] }, { u: 5.52, pos: [-81, 1.8, 9], look: [-81.6, -0.2, -1] }, { u: 5.74, pos: [-89, 5, 15], look: [-88.6, 0.6, -5] }, { u: 5.95, pos: [-101.6, 3.2, 9.6], look: [-102.6, 0.1, -1.4] },
  { u: 6.18, pos: [-104.7, 2.1, 1.7], look: [-105.3, 1.35, Z] }, { u: 6.46, pos: [-105.2, 2.1, 1.6], look: [-105.6, 1.35, Z] }, { u: 6.66, pos: [-107.6, 2.6, 4.4], look: [-107.8, 1.2, Z] }, { u: 6.86, pos: [-114, 3.4, 11.6], look: [-114.6, 0.6, -2] },
  { u: 7.06, pos: [-122.6, 2.6, 8], look: [-123.6, 0.8, -1.4] }, { u: 7.24, pos: [-125.4, 1.9, 4.2], look: [-125.8, 0.95, -2] }, { u: 7.38, pos: [-126.8, 1.2, -0.45], look: [-126.95, 0.96, -2] }, { u: 7.8, pos: [-126.95, 1.24, -0.35], look: [-127.12, 1.03, -2] }, { u: 7.9, pos: [-126.6, 2.2, 5.2], look: [-126.9, 1.35, -2.2] }, { u: 8, pos: [-126, 4, 13], look: [-125.6, 1.8, -2.6] },
]
export const GAS_STILLS = [0.5, 1.62, 2.5, 3.5, 4.4, 5.35, 6.4, 7.6] as const

export const GAS_CAPTIONS: { u: number; text: string }[] = [
  { u: 0, text: 'The same separator, but now we follow the gas. Here it is still mixed with oil and water.' },
  { u: 0.28, text: 'The flow slows down. Gas is by far the lightest part, so it bubbles up out of the oil.' },
  { u: 0.55, text: 'A mesh catches the last small drops, and the gas leaves at the top.' },
  { u: 0.76, text: 'Where there is no pipeline, such gas is often burnt in a flare, or put back underground.' },
  { u: 1.03, text: 'Raw gas can hold two acid gases: carbon dioxide and hydrogen sulphide, which is poisonous.' },
  { u: 1.26, text: 'The gas rises in this tower. A liquid with amine runs down and takes the acid gases out.' },
  { u: 1.66, text: 'A second tower heats the liquid, and it lets the acid gases go. Then it is used again.' },
  { u: 2.02, text: 'Wet gas can form hydrate in a cold pipe: a solid like ice that can block the flow.' },
  { u: 2.29, text: 'So a second liquid, glycol, runs down over the packing and takes the water out.' },
  { u: 2.66, text: 'The glycol is heated, loses its water as steam and goes round again.' },
  { u: 2.98, text: 'Ethane, propane and butane are still in the gas. They are worth more on their own.' },
  { u: 3.14, text: 'To take them out, the gas must get very cold. First, cold gas on its way out chills it.' },
  { u: 3.35, text: 'Then it turns a small turbine, the expander. It loses pressure and energy, and turns far colder.' },
  { u: 3.62, text: 'The heavier gases turn liquid and run down. Methane stays a gas and leaves at the top.' },
  { u: 3.79, text: 'On its way out, the cold methane chills the gas that comes in.' },
  { u: 4.04, text: 'To travel far, the gas needs pressure. This is a compressor.' },
  { u: 4.22, text: 'Spinning wheels throw the gas outward, one after the other. Each wheel adds pressure.' },
  { u: 4.55, text: 'A gas turbine turns the shaft. It burns a little of the same gas.' },
  { u: 4.72, text: 'Squeezing makes the gas hot, so fans cool it before it enters the pipeline.' },
  { u: 5.0, text: 'Now it travels under the ground, in a long pipe of welded steel.' },
  { u: 5.24, text: 'The gas pushes a cleaning tool along the pipe. It is called a pig.' },
  { u: 5.44, text: 'Valves along the way can shut off one section of the pipe.' },
  { u: 5.64, text: 'Some of the gas leaves here. A power station burns it to make electricity.' },
  { u: 5.98, text: 'At the edge of the city, the pressure has to come down.' },
  { u: 6.2, text: 'A regulator does this. The gas squeezes through a gap that opens and closes by itself.' },
  { u: 6.55, text: 'Natural gas has almost no smell. A strong smell is added, so that people notice a leak.' },
  { u: 6.8, text: 'Smaller plastic pipes carry it under the streets.' },
  { u: 7.04, text: 'A thin pipe brings it to the house. The meter measures how much is used.' },
  { u: 7.33, text: 'In the burner, the jet of gas pulls air in with it.' },
  { u: 7.52, text: 'The mix burns with a blue flame. Methane and oxygen turn into carbon dioxide and water.' },
  { u: 7.85, text: 'From the well to the kitchen: this was the way of the gas.' },
]

export const GAS_TAGS: Tag[] = [
  { text: 'Gas', at: [17.4, 2.95, Z], from: 0, to: 0.66, note: 'separator' }, { text: 'Oil', at: [17, 2.12, Z], from: 0, to: 0.62, note: 'separator' }, { text: 'Water', at: [16.4, 1.4, Z], from: 0, to: 0.62, water: true, note: 'separator' }, { text: 'Mist extractor', at: [20.7, 3.0, Z], from: 0.42, to: 0.72, note: 'mist' }, { text: 'Flare', at: [-13, 9.2, -24], from: 0.78, to: 1.02, note: 'flare' },
  { text: 'Amine tower', at: [-20.2, 7.4, Z], from: 1.1, to: 1.96, note: 'amine' }, { text: 'Trays', at: [-20.4, 4.2, Z], from: 1.2, to: 1.6, note: 'amine' }, { text: 'Clean amine in', at: [-21.8, 7.1, -2.8], from: 1.3, to: 1.96, water: true, note: 'amine' }, { text: 'Regenerator', at: [-24.2, 5.9, Z], from: 1.62, to: 1.98, note: 'regenerator' }, { text: 'Acid gas out', at: [-24.6, 7, -3.6], from: 1.66, to: 1.96, note: 'regenerator' }, { text: 'Sulphur unit', at: [REGEN - 0.4, 2, -17], from: 1.72, to: 1.99, note: 'regenerator' },
  { text: 'Glycol tower', at: [-28.4, 6.9, Z], from: 2.12, to: 2.92, note: 'glycol' }, { text: 'Packing', at: [-28.5, 4.4, Z], from: 2.22, to: 2.62, note: 'glycol' }, { text: 'Glycol heater', at: [-31.4, 2.2, -4.8], from: 2.62, to: 2.96, note: 'reboiler' },
  { text: 'Cold box', at: [-34.4, 4.6, Z], from: 2.98, to: 3.34, note: 'coldbox' }, { text: 'Expander', at: [-37.7, 1.2, Z], from: 3.32, to: 3.56, note: 'expander' }, { text: 'Demethaniser', at: [-41.1, 6.7, Z], from: 3.56, to: 3.99, note: 'demethaniser' }, { text: 'Ethane, propane, butane', at: [-41.6, 1.9, Z], from: 3.6, to: 3.99, note: 'ngl' }, { text: 'Cold box', at: [-34.6, 4.6, Z], from: 3.78, to: 4.0, note: 'coldbox' },
  { text: 'Compressor', at: [-46.4, 2.9, Z], from: 4.1, to: 4.6, note: 'compressor' }, { text: 'Impeller', at: [STAGES[1], 2.5, -2.5], from: 4.2, to: 4.54, note: 'compressor' }, { text: 'Gas turbine', at: [-53.6, 2.9, Z], from: 4.54, to: 4.78, note: 'turbine' }, { text: 'Burner', at: [-53.1, 2.45, -2.5], from: 4.56, to: 4.76, note: 'turbine' }, { text: 'Cooling fans', at: [-53, 3.6, -8], from: 4.72, to: 4.96, note: 'cooler' },
  { text: 'Pipeline', at: [-63.4, LINE.y + 0.2, 0.1], from: 5.0, to: 5.24, note: 'gasline' }, { text: 'Pig', at: [0, LINE.y + 0.1, 0.1], pig: true, from: 5.2, to: 5.5, note: 'pig' }, { text: 'Block valve', at: [-80, 0.9, -0.6], from: 5.38, to: 5.62, note: 'blockvalve' }, { text: 'Power station', at: [-91, 3.8, -13], from: 5.6, to: 5.86, note: 'powerplant' },
  { text: 'Regulator', at: [-105.2, 2.05, Z], from: 6.06, to: 6.56, note: 'regulator' }, { text: 'Plug and seat', at: [-105.3, 1.12, -2.5], from: 6.18, to: 6.5, note: 'regulator' }, { text: 'Diaphragm', at: [-105.05, 1.78, -2.5], from: 6.18, to: 6.5, note: 'regulator' }, { text: 'Odorant', at: [-107.6, 2.3, -3.3], from: 6.54, to: 6.76, note: 'odorant' }, { text: 'Gas main', at: [-113.4, MAIN.y + 0.1, 0.1], from: 6.78, to: 7.04, note: 'gasmain' },
  { text: 'Gas meter', at: [-122.0, 1.25, -1.5], from: 7.03, to: 7.24, note: 'meter' }, { text: 'Air goes in', at: [-126.72, 0.8, -1.96], from: 7.37, to: 7.82, water: true, note: 'burner' }, { text: 'Burner', at: [-127.36, 0.93, -1.96], from: 7.37, to: 7.82, note: 'burner' }, { text: 'Flame', at: [-127.02, 1.06, -1.96], from: 7.56, to: 7.82, note: 'flame' },
]
export const GAS_PARTS: Part[] = [
  ['separator', [13.8, 0.85, -3.8], [21.8, 3.4, Z], 0, 0.74], ['flare', [-13.8, 0, -24.8], [-12.2, 11, -23.2], 0.74, 1.04], ['amine', [-22, 0.8, -3.6], [-20, 8.3, Z], 1.02, 2.0], ['regenerator', [-26.8, 0.4, -5], [-23.9, 6.8, Z], 1.5, 2.04], ['glycol', [-29.8, 0.8, -3.4], [-28.2, 7.7, Z], 2.04, 2.98], ['reboiler', [-33, 0.4, -5.6], [-30.2, 3.4, -4], 2.4, 2.98],
  ['coldbox', [-36.4, 0.8, -3.6], [-34.4, 5.2, -2.5], 2.9, 4.02], ['expander', [-38.9, 0.7, -4], [-37.5, 2.3, -2.4], 3.24, 4.0], ['demethaniser', [-42.7, 2.0, -3.5], [-40.9, 7.8, Z], 3.4, 4.02], ['ngl', [-42.7, 0.9, -3.5], [-40.9, 2.0, Z], 3.4, 4.02], ['ngl', [-46, 0.2, -11], [-39, 2.4, -7.6], 3.6, 4.02], ['compressor', [-49.9, 0.6, -4], [-46.1, 3.2, -2.5], 4.04, 4.96], ['turbine', [-55.4, 0.8, -3.8], [-51.3, 3.0, -2.5], 4.4, 4.98], ['cooler', [-56.4, 0.4, -10], [-50.6, 3.8, -7], 4.62, 4.98],
  ['gasline', [LINE.b, LINE.y - 0.3, -0.3], [LINE.a, LINE.y + 0.3, 0.05], 4.96, 6.04], ['blockvalve', [-80.8, 0, -1.4], [-79.2, 1.4, 0.1], 5.3, 5.74], ['powerplant', [-94, 0, -17], [-83.6, 6.4, -11], 5.5, 5.92], ['regulator', [-106.2, 0.6, -3.3], [-104.6, 2.3, -2.5], 6.02, 6.72], ['odorant', [-108.4, 0.4, -4], [-107.2, 2.4, -3], 6.4, 6.84], ['gasmain', [MAIN.b, MAIN.y - 0.16, -0.2], [MAIN.a, MAIN.y + 0.16, 0.05], 6.76, 7.1],
  ['meter', [-122.6, 0.6, -1.9], [-121.8, 1.4, -1.2], 7.0, 7.28], ['burner', [-127.4, 0.8, -2.2], [-126.6, 1.02, -1.95], 7.34, 7.84], ['flame', [-127.4, 1.02, -2.2], [-126.98, 1.12, -1.95], 7.5, 7.84],
]
