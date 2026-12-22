// The route as data: nine stops, the parcel's path, the camera's path and the captions. No three.js here, so it can be tested.
// u is the place in the story: stop 1 is 0 to 1, stop 9 is 8 to 9. World units are model units, not metres: the model is not to scale.
export type V3 = [number, number, number]
export interface Key<T> { u: number; v: T }
export interface Tag { text: string; at: V3; from: number; to: number; water?: boolean; note?: string; /** height above the bit: the tag travels with it */ bit?: number; /** the tag travels with the pig in the gas pipeline */ pig?: boolean }

export const STOPS = ['Reservoir', 'Drilling', 'Production', 'Separation', 'Transport', 'Refinery', 'Conversion and blending', 'Distribution', 'Car'] as const
/** Seconds each stop takes in the automatic run. */
export const SECONDS = [18, 26, 21, 14, 18, 24, 20, 16, 22] as const
export const TOTAL = SECONDS.reduce<number>((a, b) => a + b, 0)

export const uAt = (s: number): number => { let t = Math.max(0, Math.min(TOTAL, s)); for (let i = 0; i < 9; i++) { if (t <= SECONDS[i]) return i + t / SECONDS[i]; t -= SECONDS[i] } return 9 }
export const secondsAt = (u: number): number => { const i = Math.min(8, Math.floor(u)); return SECONDS.slice(0, i).reduce<number>((a, b) => a + b, 0) + (u - i) * SECONDS[i] }

// ---- places --------------------------------------------------------------------------------------------------
/** Depth of the top of the reservoir under a place on the route: a gentle arch with its crest under the well. */
export const arch = (x: number, crest: number): number => crest - 5.632 * (1 - Math.exp(-x * x / 256))
export const CREST = -21.4, RES_THICK = 3.6, PORE: V3 = [-2.216, -23.152, 0]
export const SHIP_A = 93, SHIP_B = 120, TRUCK_A = 201.5, TRUCK_B = 224, CAR_X = 233

/** The gas pipe leaves the separator on a rack this far behind it. */
export const RACK_Z = -10.5, rackPosts = [16, 10, 4, -2, -8, -14]

/** The furnace coil: down through the warm gases first, then past the flames. */
export const COIL: V3[] = [[149.4, 5.9, -3], [153, 5.9, -3], [153, 5.45, -3], [150.9, 5.45, -3], [150.9, 4.4, -3], [153.5, 4.4, -3], [153.5, 3.7, -3], [150.6, 3.7, -3], [150.6, 3, -3], [153.5, 3, -3], [153.5, 2.3, -3], [155.4, 2.3, -3]]
export const COLUMN: V3 = [160.6, 0, -2.8], REACTORS = [177, 179.9, 182.8]
/** Crankshaft of the one cylinder that is shown, and its size. */
export const ENGINE: V3 = [234.75, 0.31, -2.5], ENGINE_SIZE = 0.57
/** A place in the engine, in the engine's own units. */
const inEngine = (x: number, y: number): V3 => [ENGINE[0] + x * ENGINE_SIZE, ENGINE[1] + y * ENGINE_SIZE, -2.47]
/** Crank angle, 0 with the piston at the top: intake, compression, power, exhaust; then the engine runs. */
export const crankAt = (u: number): number => Math.PI * (smooth(8.44, 8.52, u) + smooth(8.52, 8.59, u) + smooth(8.61, 8.74, u) + smooth(8.74, 8.8, u) + 24 * clamp01((u - 8.8) / 0.2))

/** The well, from the surface down: wide hole with surface casing, then a narrower hole to the bottom. */
export const WELL = { shoe: 7, deep: 24.4, r1: 0.62, r2: 0.42, packer: 20.3, tail: 21.1, perfs: [21.8, 22.3, 22.8, 23.3, 23.8], reach: 1.45 }
/** Oil fills the top of the arch; below this level the same rock holds water. */
export const CONTACT = -24.9
/** The parcel's way through the pore throats to the tip of a perforation (traced on the grain pattern of pore.ts, checked in the tests). */
export const PORE_WAY: V3[] = [PORE, [-2.174, -23.116, 0], [-2.15, -23.116, 0], [-2.072, -23.086, 0], [-2.036, -23.044, 0], [-2.024, -22.984, 0], [-2, -22.96, 0], [-1.952, -22.942, 0], [-1.88, -22.864, 0], [-1.844, -22.864, 0], [-1.748, -22.906, 0], [-1.712, -22.906, 0], [-1.64, -22.81, 0], [-1.556, -22.786, 0], [-1.52, -22.786, 0]]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t))
export const smooth = (a: number, b: number, u: number): number => { const t = clamp01((u - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Depth of the drill bit. Negative: the bit is up in the rig. */
export const bitAt = (u: number): number => u < 1.31 ? 0.3 + (WELL.shoe - 0.3) * lin(1.13, 1.3, u) : u < 1.43 ? WELL.shoe - 9 * smooth(1.31, 1.345, u) : u < 1.48 ? -2 + 9 * smooth(1.43, 1.48, u) : u < 1.76 ? WELL.shoe + (WELL.deep - WELL.shoe) * lin(1.48, 1.75, u) : WELL.deep - 27 * smooth(1.76, 1.81, u)
/** Deepest point drilled so far. */
export const holeAt = (u: number): number => u < 1.1 ? 0 : u < 1.31 ? bitAt(u) : u < 1.48 ? WELL.shoe : u < 1.75 ? bitAt(u) : WELL.deep
const lin = (a: number, b: number, u: number) => clamp01((u - a) / (b - a))
export const shipX = (u: number): number => lerp(SHIP_A, SHIP_B, smooth(4.62, 4.9, u))
export const truckX = (u: number): number => lerp(TRUCK_A, TRUCK_B, smooth(7.32, 7.6, u))
export const carDx = (u: number): number => 34 * Math.pow(clamp01((u - 8.8) / 0.2), 2)

const wayLength = (n: number) => { let l = 0; for (let i = 1; i <= n; i++) l += Math.hypot(PORE_WAY[i][0] - PORE_WAY[i - 1][0], PORE_WAY[i][1] - PORE_WAY[i - 1][1]); return l }
/** The parcel's path. Between keys it moves in a straight line. */
export const PARCEL: Key<V3>[] = [
  // it starts in the source rock, rises with the rest of the oil and waits in its pore
  { u: 0, v: [-5.4, -31.4, 0] }, { u: 0.34, v: [-5.4, -31.4, 0] }, { u: 0.48, v: [-4.3, -25.6, 0] }, { u: 0.62, v: PORE },
  ...PORE_WAY.map((v, i, l) => ({ u: 2.36 + 0.1 * wayLength(i) / wayLength(l.length - 1), v })),
  { u: 2.49, v: [-0.5, -22.8, 0] }, { u: 2.52, v: [-0.1, -22.62, 0] }, { u: 2.56, v: [0, -21.4, 0] }, { u: 2.8, v: [0, 1.62, 0] }, { u: 2.85, v: [1.24, 1.62, 0] }, { u: 2.89, v: [1.24, 0.45, 0] }, { u: 2.93, v: [2.4, 0.45, -0.6] },
  { u: 3.1, v: [12.6, 0.45, -2.6] }, { u: 3.16, v: [12.6, 2.9, -2.6] }, { u: 3.24, v: [14.2, 2.9, -2.6] }, { u: 3.32, v: [14.9, 2.35, -2.5] }, { u: 3.6, v: [19.15, 2.42, -2.5] }, { u: 3.63, v: [19.5, 2.47, -2.5] }, { u: 3.65, v: [19.62, 2.2, -2.5] }, { u: 3.67, v: [19.66, 1.7, -2.5] }, { u: 3.72, v: [20.4, 1.4, -2.5] }, { u: 3.78, v: [20.6, 0.45, -2.5] },
  { u: 3.95, v: [30, 0.45, -2.6] }, { u: 4.06, v: [38.9, 0.45, -2.6] }, { u: 4.075, v: [39.6, 0.45, -1.6] }, { u: 4.095, v: [41, 0.45, -1.6] }, { u: 4.105, v: [41, 0.95, -1.6] }, { u: 4.12, v: [41, 0.95, -2.5] }, { u: 4.13, v: [40.75, 0.62, -2.55] }, { u: 4.137, v: [40.42, 0.9, -2.55] }, { u: 4.143, v: [40.56, 1.35, -2.55] }, { u: 4.15, v: [41, 1.55, -2.55] }, { u: 4.17, v: [42.6, 1.53, -2.55] }, { u: 4.185, v: [43.4, 0.45, -2.6] },
  { u: 4.27, v: [58.6, 0.45, -2.6] }, { u: 4.29, v: [59.4, 0.45, -5.5] }, { u: 4.32, v: [61.6, 0.6, -5.5] }, { u: 4.36, v: [62.6, 1.5, -5.5] }, { u: 4.4, v: [65.2, 0.45, -5.5] }, { u: 4.42, v: [66.6, 0.45, -2.6] }, { u: 4.49, v: [77.6, 0.45, -2.6] }, { u: 4.492, v: [78, 0.45, -2.6] }, { u: 4.5, v: [79.4, 0.95, -2.6] }, { u: 4.55, v: [SHIP_A, 0.95, -2.6] }, { u: 4.565, v: [SHIP_A, 3.2, -2.6] }, { u: 4.585, v: [SHIP_A, 3.0, -5] }, { u: 4.6, v: [SHIP_A, 1.4, -5.2] }, { u: 4.62, v: [SHIP_A, 0, -4.6] },
  { u: 4.9, v: [SHIP_B, 0, -4.6] }, { u: 4.92, v: [SHIP_B, 1.4, -5.2] }, { u: 4.935, v: [SHIP_B, 3.0, -5] }, { u: 4.95, v: [SHIP_B, 3.2, -2.6] }, { u: 4.965, v: [SHIP_B, 0.95, -2.6] }, { u: 5.03, v: [133.6, 0.95, -2.6] }, { u: 5.045, v: [135.4, 0.45, -2.6] },
  // refinery: through the desalter from below, down the furnace coil, up the column, out at its top, condensed, then freed of LPG
  { u: 5.09, v: [143, 0.45, -2.55] }, { u: 5.11, v: [143, 1.72, -2.55] }, { u: 5.13, v: [144, 1.76, -2.55] }, { u: 5.18, v: [146.4, 2.75, -2.55] }, { u: 5.2, v: [146.6, 3.8, -2.6] }, { u: 5.215, v: [148.2, 3.8, -3] }, { u: 5.23, v: [148.8, 5.9, -3] },
  ...COIL.map((v, i) => ({ u: 5.24 + 0.012 * i, v })), { u: 5.39, v: [156.8, 2.3, -3] }, { u: 5.41, v: [156.8, 4.1, -2.8] }, { u: 5.45, v: [159.2, 4.1, -2.7] }, { u: 5.49, v: [160.4, 4.4, -2.7] },
  { u: 5.74, v: [160.6, 16, -2.7] }, { u: 5.76, v: [160.6, 17.2, -2.8] }, { u: 5.79, v: [164.6, 17.2, -5.4] }, { u: 5.815, v: [164.6, 11.4, -5.4] }, { u: 5.822, v: [166.2, 11.4, -5.4] }, { u: 5.832, v: [166.2, 9.6, -5.4] }, { u: 5.836, v: [165.6, 9.6, -5.4] }, { u: 5.845, v: [165.6, 8.4, -5.4] }, { u: 5.85, v: [166.2, 8.4, -5.4] }, { u: 5.87, v: [166.2, 5.2, -5.4] }, { u: 5.9, v: [168.4, 5.2, -2.7] }, { u: 5.96, v: [168.9, 1.2, -2.7] }, { u: 5.968, v: [168.9, 0.5, -2.7] }, { u: 5.984, v: [170.6, 0.5, -2.7] },
  { u: 6.02, v: [170.6, 6.5, -2.7] }, { u: 6.05, v: [172, 6.5, -2.7] }, { u: 6.2, v: [172, 1.2, -2.7] }, { u: 6.212, v: [172, 0.5, -2.7] }, { u: 6.25, v: [174.7, 0.5, -2.7] },
  ...REACTORS.flatMap((x, i) => [{ u: 6.27 + 0.11 * i, v: [x - 1.4, 0.6, -6.2] as V3 }, { u: 6.285 + 0.11 * i, v: [x - 1.4, 3.3, -6.2] as V3 }, { u: 6.29 + 0.11 * i, v: [x - 0.85, 3.8, -5.8] as V3 }, { u: 6.304 + 0.11 * i, v: [x - 0.85, 6.3, -5.4] as V3 }, { u: 6.312 + 0.11 * i, v: [x, 6.3, -4.4] as V3 }, { u: 6.32 + 0.11 * i, v: [x, 6.3, -2.7] as V3 }, { u: 6.365 + 0.11 * i, v: [x, 0.5, -2.7] as V3 }]),
  { u: 6.64, v: [185.2, 0.6, -2.6] }, { u: 6.72, v: [187, 0.6, -2.6] }, { u: 6.76, v: [188.4, 0.7, -3.1] }, { u: 6.86, v: [189.6, 1.6, -3.1] }, { u: 6.93, v: [191.2, 0.5, -3.1] }, { u: 6.96, v: [192.2, 0.45, -3.1] },
  { u: 7.0, v: [194, 0.45, -5.6] }, { u: 7.06, v: [195.6, 1.2, -6] }, { u: 7.1, v: [198.4, 0.45, -6] }, { u: 7.13, v: [199.2, 0.45, -5.2] }, { u: 7.16, v: [199.2, 4.3, -5.2] }, { u: 7.19, v: [199.2, 4.3, -0.9] }, { u: 7.21, v: [200.9, 4.3, -0.9] }, { u: 7.24, v: [200.9, 0.62, -0.92] }, { u: 7.248, v: [200.9, 0.5, -1.8] }, { u: 7.26, v: [TRUCK_A - 0.6, 0.72, -2.3] }, { u: 7.3, v: [TRUCK_A - 0.9, 1.5, -2.6] }, { u: 7.32, v: [TRUCK_A - 0.9, 1.5, -2.6] },
  { u: 7.6, v: [TRUCK_B - 0.9, 1.5, -2.6] }, { u: 7.63, v: [TRUCK_B - 0.6, 0.72, -2.3] }, { u: 7.66, v: [224.3, 0.1, -1.1] }, { u: 7.7, v: [224.3, -2.75, -1.1] }, { u: 7.8, v: [227.9, -2.7, -1.1] }, { u: 7.85, v: [227.9, -0.35, -1.1] }, { u: 7.88, v: [229.9, -0.3, -1.6] }, { u: 7.92, v: [230.1, 1.6, -1.6] }, { u: 7.93, v: [230.4, 1.7, -1.5] }, { u: 7.96, v: [230.7, 0.55, -1.5] }, { u: 7.985, v: [231.25, 0.95, -1.72] }, { u: 8.0, v: [231.55, 0.9, -1.9] },
  { u: 8.05, v: [231.68, 0.58, -2.4] }, { u: 8.08, v: [231.8, 0.46, -2.45] }, { u: 8.18, v: [232.16, 0.42, -2.45] }, { u: 8.21, v: [232.16, 0.64, -2.45] }, { u: 8.24, v: [232.45, 0.64, -2.45] }, { u: 8.26, v: [232.5, 0.24, -2.45] }, { u: 8.37, v: [234.1, 0.24, -2.45] }, { u: 8.4, v: [234.2, 0.76, -2.45] }, { u: 8.42, v: [234.5, 0.76, -2.45] }, { u: 8.43, v: inEngine(-0.34, 0.77) }, { u: 8.455, v: inEngine(-0.19, 0.665) }, { u: 8.52, v: inEngine(-0.02, 0.54) }, { u: 8.59, v: inEngine(0, 0.665) }, { u: 9, v: inEngine(0, 0.665) },
]
export function sample(keys: Key<V3>[], u: number, ease = false): V3 {
  if (u <= keys[0].u) return [...keys[0].v]
  for (let i = 1; i < keys.length; i++) if (u <= keys[i].u) {
    const a = keys[i - 1], b = keys[i], t = (u - a.u) / (b.u - a.u || 1), k = ease ? t * t * (3 - 2 * t) : t
    return [lerp(a.v[0], b.v[0], k), lerp(a.v[1], b.v[1], k), lerp(a.v[2], b.v[2], k)]
  }
  return [...keys[keys.length - 1].v]
}
export const parcelAt = (u: number): V3 => { const p = sample(PARCEL, u); if (u > 8.8) p[0] += carDx(u); return p }

// ---- camera --------------------------------------------------------------------------------------------------
export interface Shot { u: number; pos: V3; look: V3 }
export const WIDE: Omit<Shot, 'u'> = { pos: [118, 78, 232], look: [121, -8, -6] }
/** The Journey camera. Still views for reduced motion are the shots at STILLS. */
export const SHOTS: Shot[] = [
  { u: 0, ...WIDE }, { u: 0.09, ...WIDE },
  { u: 0.36, pos: [3, -15, 34], look: [-1, -25, 0] }, { u: 0.6, pos: [0, -18, 24], look: [-1.6, -23.6, 0] }, { u: 0.76, pos: [-2, -22.75, 3.2], look: [-2.2, -23.12, 0] }, { u: 1.0, pos: [-1.95, -22.9, 2.3], look: [-2.15, -23.1, 0] },
  { u: 1.12, pos: [13, 6.2, 25], look: [-1.6, 5, 0] }, { u: 1.2, pos: [6.5, 0.6, 14], look: [-0.2, -1.6, 0] }, { u: 1.31, pos: [4, -3.4, 10.5], look: [0, -4.6, 0] }, { u: 1.42, pos: [4.6, 1.3, 10.5], look: [0, -0.3, 0] }, { u: 1.51, pos: [3.4, -5.6, 9], look: [0, -7, 0] }, { u: 1.6, pos: [3, -11, 9], look: [0, -12.7, 0] }, { u: 1.74, pos: [2.2, -22, 6], look: [0, -23.3, 0] }, { u: 1.9, pos: [2.2, -20.6, 5.8], look: [0, -21.9, 0] }, { u: 1.95, pos: [2.2, -19.4, 5.8], look: [0, -20.6, 0] }, { u: 2.04, pos: [9, 4.6, 17], look: [0.2, 2.6, 0] }, { u: 2.14, pos: [5.4, 3.2, 10], look: [0.4, 1.3, 0] },
  { u: 2.23, pos: [1.2, -21.4, 5.4], look: [-0.4, -22.5, 0] }, { u: 2.36, pos: [-0.9, -22.2, 3.6], look: [-1.5, -22.8, 0] }, { u: 2.5, pos: [0.3, -21.8, 4.2], look: [-0.4, -22.4, 0] }, { u: 2.56, pos: [1.4, -20.2, 5], look: [0, -21.3, 0] }, { u: 2.74, pos: [2.8, -2.2, 7], look: [0.1, -3.6, 0] }, { u: 2.81, pos: [3.2, 2.9, 6.4], look: [0.6, 1.3, 0] }, { u: 3.0, pos: [10, 5, 13], look: [8, 1, -2] },
  { u: 3.22, pos: [16.4, 3.7, 6.4], look: [16.9, 1.85, -2.6] }, { u: 3.7, pos: [19.2, 3.5, 5.6], look: [18.6, 1.7, -2.6] }, { u: 3.9, pos: [28, 7, 16], look: [31, 1, -3] },
  { u: 4.08, pos: [42.4, 2.9, 5], look: [41.4, 0.8, -2.8] }, { u: 4.17, pos: [43.8, 3, 5.6], look: [42.2, 0.8, -2.8] }, { u: 4.34, pos: [65, 6.6, 13], look: [64.8, 1.2, -5] }, { u: 4.55, pos: [90, 6.4, 18], look: [92.4, 0.6, -4.4] }, { u: 4.76, pos: [104, 9, 27], look: [107, -0.2, -4] }, { u: 4.95, pos: [126, 7.5, 19], look: [126, 0.8, -3.6] },
  { u: 5.1, pos: [145, 3.9, 6.4], look: [145, 1.75, -2.6] }, { u: 5.2, pos: [147, 4.4, 8], look: [147.4, 2.6, -2.8] }, { u: 5.33, pos: [153, 4.8, 9.4], look: [153, 3.4, -3] }, { u: 5.5, pos: [161.6, 6, 13], look: [160.9, 4.6, -3] }, { u: 5.68, pos: [163.6, 10, 20], look: [161.9, 8.8, -3] }, { u: 5.8, pos: [166, 12, 20], look: [163.4, 10.4, -4] }, { u: 5.93, pos: [169, 6.4, 12], look: [167.8, 4.8, -3.4] },
  { u: 6.12, pos: [173, 4.8, 8.4], look: [172.4, 3, -3] }, { u: 6.28, pos: [177.6, 7, 13], look: [178, 3, -4] }, { u: 6.5, pos: [182, 7, 13], look: [181, 3, -4] }, { u: 6.72, pos: [187.8, 3.8, 7], look: [187.6, 1.3, -3] }, { u: 6.88, pos: [190.4, 4, 8], look: [189.6, 1.4, -3.2] }, { u: 7.02, pos: [197, 6.6, 14], look: [197, 1.6, -4] },
  { u: 7.24, pos: [203.4, 3.8, 9.4], look: [201.6, 1.5, -2.6] }, { u: 7.46, pos: [213, 5, 14], look: [213, 1, -3] }, { u: 7.64, pos: [225.8, 2.6, 10.4], look: [225.4, -0.5, -1.4] }, { u: 7.78, pos: [227, 0.8, 8.6], look: [226.6, -1.2, -1.2] }, { u: 7.92, pos: [231.2, 2.3, 6.6], look: [231, 0.7, -1.9] }, { u: 8.04, pos: [232.2, 1.9, 4.2], look: [232.2, 0.65, -2.2] },
  { u: 8.24, pos: [233, 1.45, 1.7], look: [233, 0.55, -2.5] }, { u: 8.4, pos: [234.92, 0.86, -0.75], look: [234.75, 0.52, -2.5] }, { u: 8.76, pos: [234.98, 0.82, -0.95], look: [234.78, 0.52, -2.5] }, { u: 8.88, pos: [239, 3.4, 9], look: [238.4, 0.8, -2.4] }, { u: 9, pos: [250, 7, 22], look: [257, 1, -3] },
]
/** Smooth curve through the shots: monotone in u, no overshoot (Fritsch-Carlson on each coordinate). */
function curve(SHOTS: Shot[], get: (s: Shot) => number): (u: number) => number {
  const x = SHOTS.map((s) => s.u), y = SHOTS.map(get), n = x.length, d = y.slice(1).map((v, i) => (v - y[i]) / (x[i + 1] - x[i])), m = y.map(() => 0)
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (x[i + 1] - x[i - 1])) / ((2 * (x[i + 1] - x[i]) + x[i] - x[i - 1]) / d[i - 1] + (x[i + 1] - x[i] + 2 * (x[i] - x[i - 1])) / d[i])
  return (u) => {
    if (u <= x[0]) return y[0]; if (u >= x[n - 1]) return y[n - 1]
    let i = 0; while (u > x[i + 1]) i++
    const h = x[i + 1] - x[i], t = (u - x[i]) / h, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]
  }
}
/** The camera through a list of shots. */
export function camera(shots: Shot[]): (u: number) => { pos: V3; look: V3 } { const p = [0, 1, 2].map((k) => curve(shots, (s) => s.pos[k])), l = [0, 1, 2].map((k) => curve(shots, (s) => s.look[k])); return (u) => ({ pos: p.map((f) => f(u)) as V3, look: l.map((f) => f(u)) as V3 }) }
export const cameraAt = camera(SHOTS)
/** Follow the oil: the same story from close to the parcel. */
export function followAt(u: number): { pos: V3; look: V3 } {
  const p = parcelAt(u), near = u < 0.6 ? 12 : u < 1 ? 12 - 9.6 * smooth(0.6, 0.8, u) : u < 2.5 ? 2.4 : u < 2.9 ? 2.4 + 2.6 * smooth(2.5, 2.6, u) : u < 4.45 ? 5.5 : u < 5.03 ? 5.5 + 5 * smooth(4.45, 4.6, u) : u < 7.95 ? 5.5 + 5 * (1 - smooth(5.03, 5.1, u)) : 5.5 - 3.7 * smooth(7.95, 8.4, u)
  return { pos: [p[0] + near * 0.28, p[1] + near * 0.3, p[2] + near], look: p }
}
/** One still view for each stop, used when the reader asks for reduced motion. */
export const STILLS = [0.88, 1.62, 2.84, 3.55, 4.55, 5.62, 6.46, 7.72, 8.66] as const

// ---- words ---------------------------------------------------------------------------------------------------
export const CAPTIONS: { u: number; text: string }[] = [
  { u: 0, text: 'This is the whole route: from rock deep underground to a car engine.' },
  { u: 0.28, text: 'Buried deep, the source rock warms up. Some of the remains of tiny sea life in it turn into oil.' },
  { u: 0.45, text: 'Oil is lighter than water, so it rises until the cap rock stops it.' },
  { u: 0.7, text: 'It sits in tiny pores between sand grains, not in an underground lake.' },
  { u: 1.03, text: 'A rig turns a long steel pipe with a drill bit at its end.' },
  { u: 1.17, text: 'Mud goes down inside the pipe and comes back up around it, carrying the rock chips.' },
  { u: 1.315, text: 'Surface casing, a wide steel pipe, is cemented in. It protects fresh water near the surface.' },
  { u: 1.4, text: 'Large valves go on top: the blowout preventer. It can shut the well in.' },
  { u: 1.49, text: 'A smaller bit goes through the casing and drills on, down into the reservoir.' },
  { u: 1.77, text: 'A longer, narrower casing is cemented in, so the hole stays open and sealed.' },
  { u: 1.895, text: 'A thinner pipe goes inside: the tubing. The oil will travel up through it.' },
  { u: 2.0, text: 'The rig moves on. A set of valves, the Christmas tree, now controls the well.' },
  { u: 2.2, text: 'Small charges, lowered on a cable through the tubing, shoot holes into the rock: perforations.' },
  { u: 2.36, text: 'The pressure in the rock pushes the oil through the pores into the well.' },
  { u: 2.56, text: 'The oil rises up the tubing to the surface.' },
  { u: 2.8, text: 'The tree’s valves open or shut the well. The choke sets how fast it flows.' },
  { u: 3.0, text: 'What comes up is a mix of oil, gas and water.' },
  { u: 3.22, text: 'The mix slows down in the separator. Gas rises and water sinks.' },
  { u: 3.5, text: 'The oil floats on the water, spills over a wall and leaves on its own.' },
  { u: 3.84, text: 'A pipeline carries the oil away.' },
  { u: 4.03, text: 'Pumps keep it moving. A spinning wheel throws the oil outward and raises its pressure.' },
  { u: 4.24, text: 'Tanks hold it until a ship is ready. The roof floats on the oil, so little vapour escapes.' },
  { u: 4.48, text: 'At the terminal, loading arms fill a crude oil tanker.' },
  { u: 4.66, text: 'The tanker takes the crude oil across the sea.' },
  { u: 5.0, text: 'At the refinery, water washes the salt out. An electric field helps the water settle.' },
  { u: 5.21, text: 'A furnace heats the oil until much of it turns to vapour.' },
  { u: 5.45, text: 'In the tall column the vapour rises and cools. Each part turns liquid at its own height.' },
  { u: 5.56, text: 'The parcel splits here. Only part of each barrel becomes gasoline.' },
  { u: 5.82, text: 'The lightest part leaves at the top and is cooled to a liquid. Then the LPG is taken out.' },
  { u: 5.97, text: 'We follow the rest, the naphtha. With hydrogen, a catalyst takes its sulphur out.' },
  { u: 6.25, text: 'The reformer rearranges its molecules to raise the octane. Heaters keep it hot on the way.' },
  { u: 6.6, text: 'Then it is blended with other streams into gasoline.' },
  { u: 6.95, text: 'A depot stores the gasoline and fills road tankers.' },
  { u: 7.32, text: 'The road tanker drives to a filling station.' },
  { u: 7.6, text: 'It empties into a tank under the ground.' },
  { u: 7.79, text: 'A pump in the tank pushes the gasoline up to the nozzle.' },
  { u: 8.02, text: 'Now it is in the car’s fuel tank.' },
  { u: 8.2, text: 'A small pump sends it along the fuel line to the engine.' },
  { u: 8.41, text: 'The injector sprays it into the cylinder, where it mixes with air.' },
  { u: 8.52, text: 'The piston squeezes the mix, and a spark lights it.' },
  { u: 8.62, text: 'It burns and pushes the piston down. That turns the crankshaft.' },
  { u: 8.735, text: 'Then the piston pushes the burnt gas out, and the cycle starts again.' },
  { u: 8.86, text: 'And the car drives away: from the drill to the car.' },
]
export const captionIn = (list: { u: number; text: string }[], u: number): string => { let c = list[0].text; for (const k of list) if (u >= k.u) c = k.text; return c }
export const captionAt = (u: number): string => captionIn(CAPTIONS, u)

export const TAGS: Tag[] = [
  { text: 'Cap rock', at: [5.5, -20.9, 0], from: 0.3, to: 0.7, note: 'cap' }, { text: 'Reservoir rock', at: [-8.2, -24.6, 0], from: 0.3, to: 0.7, note: 'reservoir' }, { text: 'Source rock', at: [5.5, -31.4, 0], from: 0.24, to: 0.66, note: 'source' }, { text: 'Water below the oil', at: [9.6, -25.6, 0], from: 0.56, to: 0.69, water: true, note: 'contact' },
  { text: 'Sand grain', at: [-2.5, -22.86, 0], from: 0.78, to: 1.02, note: 'pore' }, { text: 'Water film', at: [-2.42, -23.4, 0], from: 0.8, to: 1.02, water: true, note: 'film' },
  { text: 'Derrick', at: [0.9, 9.6, 0], from: 1.05, to: 1.17, note: 'derrick' }, { text: 'Mud tanks', at: [-7.4, 1.5, -3], from: 1.07, to: 1.16, note: 'mud' },
  { text: 'Fresh water layer', at: [1.6, -3.4, 0], from: 1.2, to: 1.38, water: true }, { text: 'Mud goes down', at: [0.02, -1.9, 0], from: 1.2, to: 1.3, water: true, note: 'mud' }, { text: 'Mud and rock chips rise', at: [0.42, -4.6, 0], from: 1.23, to: 1.31, water: true, note: 'mud' }, { text: 'Surface casing', at: [0.5, -4.4, 0], from: 1.36, to: 1.54, note: 'casing' }, { text: 'Blowout preventer', at: [0.42, 0.95, 0.1], from: 1.375, to: 1.45, note: 'bop' },
  { text: 'Drill pipe', at: [0.1, 0, 0], bit: 3.75, from: 1.55, to: 1.65, note: 'pipe' }, { text: 'Annulus: the gap around the pipe', at: [0.3, 0, 0], bit: 1.9, from: 1.55, to: 1.7, water: true, note: 'mud' }, { text: 'Drill collar', at: [0.18, -22.2, 0], from: 1.735, to: 1.758, note: 'collar' }, { text: 'Bit', at: [0.2, 0, 0.3], bit: 0.35, from: 1.735, to: 1.762, note: 'bit' },
  { text: 'Casing', at: [0.32, -21.3, 0], from: 1.835, to: 1.99, note: 'casing' }, { text: 'Cement', at: [0.39, -22.5, 0], from: 1.86, to: 1.99, note: 'cement' }, { text: 'Tubing', at: [0.13, -19.9, 0], from: 1.915, to: 1.98, note: 'tubing' }, { text: 'Christmas tree', at: [0.35, 2.1, 0], from: 2.03, to: 2.18, note: 'tree' },
  { text: 'Packer', at: [0.25, -20.3, 0], from: 1.935, to: 1.98, note: 'packer' }, { text: 'Packer', at: [0.25, -20.3, 0], from: 2.21, to: 2.33, note: 'packer' }, { text: 'Perforations', at: [-0.95, -22.3, 0], from: 2.26, to: 2.5, note: 'perforations' }, { text: 'Grains drawn far larger than real', at: [-2.3, -22.3, 0], from: 2.2, to: 2.55, note: 'pore' }, { text: 'Tubing', at: [0.12, -17, 0], from: 2.57, to: 2.66, note: 'tubing' }, { text: 'Christmas tree', at: [0.2, 2.5, 0], from: 2.75, to: 2.97, note: 'tree' }, { text: 'Choke', at: [1.36, 1.86, 0.1], from: 2.79, to: 2.95, note: 'choke' },
  { text: 'Gas', at: [17.4, 2.95, -2.6], from: 3.2, to: 3.82, note: 'separator' }, { text: 'Oil', at: [17, 2.12, -2.6], from: 3.2, to: 3.82, note: 'separator' }, { text: 'Water', at: [16.4, 1.4, -2.6], from: 3.2, to: 3.82, water: true, note: 'separator' }, { text: 'Weir', at: [19.45, 1.6, -2.5], from: 3.4, to: 3.82, note: 'weir' }, { text: 'Mist extractor', at: [20.7, 3.0, -2.6], from: 3.3, to: 3.82, note: 'mist' },
  { text: 'Pipeline', at: [33, 0.6, -2.6], from: 3.86, to: 4.02, note: 'pipeline' }, { text: 'Impeller', at: [41.2, 0.8, -2.5], from: 4.05, to: 4.2, note: 'pump' }, { text: 'Electric motor', at: [41.1, 1.6, -4.4], from: 4.05, to: 4.2, note: 'pump' },
  { text: 'Floating roof', at: [63.4, 2.5, -5.6], from: 4.26, to: 4.45, note: 'tank' }, { text: 'Loading arms', at: [SHIP_A + 0.9, 3.3, -3.4], from: 4.49, to: 4.63, note: 'arms' }, { text: 'Crude oil tanker', at: [SHIP_A - 5, 1.1, -4], from: 4.5, to: 4.62, note: 'ship' },
  { text: 'Desalter', at: [144.4, 3.0, -2.8], from: 5.03, to: 5.2, note: 'desalter' }, { text: 'Electric grids', at: [145.6, 2.4, -2.6], from: 5.05, to: 5.2, note: 'desalter' }, { text: 'Salty water', at: [144.6, 1.3, -2.6], from: 5.05, to: 5.2, water: true, note: 'desalter' }, { text: 'Heat exchangers', at: [148.4, 4.4, -3.4], from: 5.17, to: 5.27, note: 'exchanger' }, { text: 'Furnace', at: [154.2, 4.9, -3], from: 5.22, to: 5.44, note: 'furnace' }, { text: 'Burners', at: [153.2, 1.1, -3.4], from: 5.24, to: 5.42, note: 'furnace' },
  { text: 'Trays', at: [159.2, 6.2, -2.8], from: 5.47, to: 5.74, note: 'column' }, { text: 'Kerosene', at: [161.2, 9.35, -2.8], from: 5.62, to: 5.84, note: 'cuts' }, { text: 'Diesel', at: [161.2, 7.6, -2.8], from: 5.56, to: 5.84, note: 'cuts' }, { text: 'Residue', at: [162.4, 1.0, -2.8], from: 5.48, to: 5.62, note: 'cuts' }, { text: 'Condenser', at: [165.6, 11.8, -5.4], from: 5.74, to: 5.88, note: 'condenser' }, { text: 'Stabiliser', at: [169.35, 5.6, -2.8], from: 5.84, to: 5.99, note: 'stabiliser' }, { text: 'LPG', at: [168.95, 9.4, -2.8], from: 5.84, to: 5.99, note: 'cuts' }, { text: 'Naphtha: goes here', at: [169.2, 1.3, -2.8], from: 5.88, to: 5.99, note: 'cuts' },
  { text: 'Hydrotreater', at: [172.8, 5.8, -2.8], from: 6.02, to: 6.26, note: 'hydrotreater' }, { text: 'Hydrogen', at: [171, 7.2, -2.9], from: 6.03, to: 6.24, water: true, note: 'hydrotreater' }, { text: 'Catalyst', at: [172.5, 2.7, -2.7], from: 6.06, to: 6.24, note: 'catalyst' }, { text: 'Reformer', at: [REACTORS[1] + 0.7, 5, -2.8], from: 6.28, to: 6.62, note: 'reformer' }, { text: 'Heaters', at: [REACTORS[2] - 1, 6.9, -6.2], from: 6.28, to: 6.6, note: 'reformer' },
  { text: 'Other streams', at: [186.2, 1.9, -4.4], from: 6.63, to: 6.86, note: 'blend' }, { text: 'Gasoline', at: [189.8, 1.1, -3.1], from: 6.76, to: 6.97, note: 'blend' },
  { text: 'Product depot', at: [195.6, 3.4, -6], from: 6.99, to: 7.16, note: 'depot' }, { text: 'Road tanker', at: [TRUCK_A + 0.4, 2.2, -2.6], from: 7.15, to: 7.32, note: 'truck' }, { text: 'Underground tank', at: [225.4, -1.3, -1.2], from: 7.6, to: 7.88, note: 'ust' }, { text: 'Pump', at: [228, -2.4, -1.1], from: 7.7, to: 7.88, note: 'ust' }, { text: 'Dispenser', at: [230.2, 1.7, -1.5], from: 7.84, to: 8.02, note: 'dispenser' },
  { text: 'Fuel tank', at: [231.7, 0.66, -2.4], from: 8.08, to: 8.3, note: 'fueltank' }, { text: 'Fuel line', at: [233.2, 0.24, -2.45], from: 8.18, to: 8.4, note: 'fueltank' }, { text: 'Injector', at: [234.33, 0.83, -2.47], from: 8.4, to: 8.56, note: 'injector' }, { text: 'Spark plug', at: [234.76, 0.85, -2.47], from: 8.5, to: 8.72, note: 'spark' }, { text: 'Piston', at: [234.85, 0.54, -2.47], from: 8.44, to: 8.8, note: 'piston' }, { text: 'Crankshaft', at: [234.82, 0.31, -2.47], from: 8.56, to: 8.8, note: 'piston' },
]

/** Boxes around the equipment, for clicks on the model itself: note, two corners, and when it is there. */
export type Part = [note: string, min: V3, max: V3, from: number, to: number]
export const PARTS: Part[] = [
  ['cap', [-16, -21.6, -0.1], [16, -19.2, 0], 0.3, 0.72], ['reservoir', [-14, -25, -0.1], [14, -21.6, 0], 0.3, 0.68], ['source', [-14, -34, -0.1], [14, -29.2, 0], 0.24, 0.68], ['pore', [-6, -25, -0.1], [4, -21.4, 0], 0.76, 1.02],
  ['derrick', [-1.2, 2.4, -1.2], [1.2, 13.6, 1.2], 1.03, 2.06], ['mud', [-13, 0, -4.8], [-4, 2, -2.4], 1.03, 2.03], ['bop', [-1.1, 0.4, -0.5], [1.1, 1.7, 0.6], 1.39, 1.97],
  ['mud', [-0.4, -24, -0.3], [0.4, 0, 0.01], 1.16, 1.76], ['pipe', [-0.13, -2, 0], [0.13, 0, 0.05], 1.27, 1.31], ['pipe', [-0.13, -4.5, 0], [0.13, 0, 0.05], 1.5, 1.7], ['casing', [-0.5, -6.8, -0.4], [0.5, 0, 0.02], 1.36, 1.52], ['collar', [-0.2, -23.8, 0], [0.2, -21, 0.05], 1.735, 1.76], ['bit', [-0.45, -24.6, 0], [0.45, -23.7, 0.45], 1.735, 1.76],
  ['cement', [-0.43, -24.4, -0.4], [0.43, -6, 0], 1.88, 2.5], ['casing', [-0.33, -24.4, -0.3], [0.33, -7, 0.01], 1.84, 2.5], ['tubing', [-0.15, -21, -0.1], [0.15, 0, 0.02], 1.95, 2.72], ['packer', [-0.3, -21, -0.2], [0.3, -20.2, 0.03], 1.96, 2.5], ['perforations', [-1.45, -23.95, -0.1], [-0.42, -21.7, 0.02], 2.26, 2.52], ['perforations', [0.42, -23.95, -0.1], [1.45, -21.7, 0.02], 2.26, 2.52],
  ['tree', [-0.9, 0.4, -0.3], [0.85, 2.7, 0.6], 2.02, 3.02], ['choke', [1.0, 1.2, -0.25], [1.5, 2.1, 0.25], 2.02, 3.02],
  ['separator', [13.8, 0.85, -3.8], [21.8, 3.4, -2.6], 3.12, 3.95], ['pipeline', [22, 0.25, -2.8], [38.6, 0.65, -2.4], 3.7, 4.1], ['pump', [40.2, 0.1, -5.2], [42, 1.9, -1.5], 3.95, 4.26], ['tank', [59.8, 0, -8.3], [72.7, 3.4, -2.9], 4.2, 4.56], ['arms', [SHIP_A - 0.8, 0.8, -4], [SHIP_A + 1.8, 3.6, -2.2], 4.45, 4.62], ['ship', [SHIP_A - 10, 0, -7.4], [SHIP_A + 11, 2.6, -3.8], 4.45, 4.62],
  ['desalter', [141.8, 1, -3.6], [147.4, 3, -2.6], 5, 5.26], ['exchanger', [148.1, 3.2, -4.6], [149.3, 4.4, -2.2], 5.12, 5.3], ['furnace', [150, 0.4, -4.6], [154.2, 9, -2.6], 5.16, 5.5], ['column', [159, 0.3, -4.4], [162.2, 16.8, -2.8], 5.36, 5.9], ['condenser', [163, 10.8, -6.8], [166.6, 12, -4], 5.68, 5.92], ['condenser', [163.4, 8, -6], [166.6, 9.2, -4.8], 5.72, 5.94], ['stabiliser', [168.3, 0.3, -3.4], [169.5, 9.4, -2.8], 5.8, 6.1],
  ['hydrotreater', [171.1, 0.6, -3.7], [172.9, 6.2, -2.8], 5.98, 6.32], ['reformer', [176.2, 0.4, -3.6], [183.6, 6, -2.8], 6.2, 6.7], ['reformer', [174.8, 0.2, -7.4], [182.6, 7.4, -5.2], 6.2, 6.7], ['blend', [187.6, 0, -5], [191.2, 3.4, -3.2], 6.58, 7.02], ['depot', [193.6, 0, -8], [197.6, 3, -4], 6.9, 7.3], ['truck', [TRUCK_A - 4, 0, -4], [TRUCK_A + 3.4, 2.4, -2.2], 7.06, 7.32],
  ['ust', [223.2, -3.1, -2], [228.8, -1, -1.2], 7.56, 7.94], ['dispenser', [229.5, 0, -1.9], [230.3, 1.9, -1.3], 7.76, 8.1], ['fueltank', [231.4, 0.3, -2.9], [232.4, 0.7, -2.4], 8.06, 8.36], ['injector', [234.4, 0.7, -2.7], [234.66, 0.9, -2.45], 8.38, 8.56], ['piston', [234.6, 0.2, -2.7], [234.9, 0.78, -2.45], 8.42, 8.8], ['spark', [234.68, 0.78, -2.7], [234.82, 1.0, -2.45], 8.48, 8.76],
]
