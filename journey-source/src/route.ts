// The route as data: nine stops, the parcel's path, the camera's path and the captions. No three.js here, so it can be tested.
// u is the place in the story: stop 1 is 0 to 1, stop 9 is 8 to 9. World units are model units, not metres: the model is not to scale.
export type V3 = [number, number, number]
export interface Key<T> { u: number; v: T }
export interface Tag { text: string; at: V3; from: number; to: number; water?: boolean }

export const STOPS = ['Reservoir', 'Drilling', 'Production', 'Separation', 'Transport', 'Refinery', 'Conversion and blending', 'Distribution', 'Car'] as const
/** Seconds each stop takes in the automatic run. */
export const SECONDS = [16, 17, 14, 13, 17, 17, 14, 14, 15] as const
export const TOTAL = SECONDS.reduce<number>((a, b) => a + b, 0)

export const uAt = (s: number): number => { let t = Math.max(0, Math.min(TOTAL, s)); for (let i = 0; i < 9; i++) { if (t <= SECONDS[i]) return i + t / SECONDS[i]; t -= SECONDS[i] } return 9 }
export const secondsAt = (u: number): number => { const i = Math.min(8, Math.floor(u)); return SECONDS.slice(0, i).reduce<number>((a, b) => a + b, 0) + (u - i) * SECONDS[i] }

// ---- places --------------------------------------------------------------------------------------------------
/** Depth of the top of the reservoir under a place on the route: a gentle arch with its crest under the well. */
export const arch = (x: number, crest: number): number => crest - 0.022 * x * x * (Math.abs(x) < 16 ? 1 : 256 / (x * x))
export const CREST = -21.4, RES_THICK = 3.6, PORE: V3 = [-0.9, -23.6, 0.42]
export const SHIP_A = 91, SHIP_B = 121, TRUCK_A = 201.5, TRUCK_B = 224, CAR_X = 233

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t))
export const smooth = (a: number, b: number, u: number): number => { const t = clamp01((u - a) / (b - a)); return t * t * (3 - 2 * t) }
export const shipX = (u: number): number => lerp(SHIP_A, SHIP_B, smooth(4.62, 4.9, u))
export const truckX = (u: number): number => lerp(TRUCK_A, TRUCK_B, smooth(7.32, 7.6, u))
export const carDx = (u: number): number => 34 * Math.pow(clamp01((u - 8.8) / 0.2), 2)

/** The parcel's path. Between keys it moves in a straight line. */
export const PARCEL: Key<V3>[] = [
  { u: 0, v: PORE }, { u: 2.28, v: PORE },
  { u: 2.4, v: [-0.28, -23.6, 0.42] }, { u: 2.45, v: [0, -23.4, 0.42] }, { u: 2.8, v: [0, 1.3, 0.42] }, { u: 2.86, v: [0.9, 1.3, 0.3] }, { u: 2.92, v: [2.2, 0.45, -0.6] },
  { u: 3.1, v: [12.6, 0.45, -2.6] }, { u: 3.16, v: [12.6, 2.9, -2.6] }, { u: 3.24, v: [14.2, 2.9, -2.6] }, { u: 3.32, v: [14.9, 2.35, -2.5] }, { u: 3.62, v: [19.3, 2.42, -2.5] }, { u: 3.7, v: [20.4, 1.75, -2.5] }, { u: 3.78, v: [20.6, 0.45, -2.5] },
  { u: 4.0, v: [30, 0.45, -2.6] }, { u: 4.12, v: [41, 0.45, -2.6] }, { u: 4.24, v: [60.4, 0.45, -2.6] }, { u: 4.3, v: [62.5, 1.4, -3.2] }, { u: 4.38, v: [64.5, 0.45, -2.6] }, { u: 4.5, v: [83, 1.0, -3.2] }, { u: 4.56, v: [SHIP_A - 1, 1.9, -4] }, { u: 4.6, v: [SHIP_A - 1, 0.2, -3.6] }, { u: 4.62, v: [SHIP_A - 1, 0.2, -3.6] },
  { u: 4.9, v: [SHIP_B - 1, 0.2, -3.6] }, { u: 4.93, v: [SHIP_B - 1, 1.9, -4] }, { u: 4.98, v: [133, 1.0, -3.2] },
  { u: 5.06, v: [141.2, 0.9, -2.6] }, { u: 5.1, v: [142.6, 1.88, -2.5] }, { u: 5.18, v: [146.6, 1.88, -2.5] }, { u: 5.24, v: [150, 0.9, -2.6] }, { u: 5.28, v: [150.4, 1.4, -2.5] }, { u: 5.38, v: [153.6, 3.4, -2.5] }, { u: 5.48, v: [159.6, 4.1, -2.5] }, { u: 5.54, v: [160.6, 4.4, -2.4] },
  { u: 5.78, v: [160.7, 13.2, -2.4] }, { u: 5.86, v: [162.4, 13.2, -2.4] }, { u: 5.96, v: [165.5, 6, -2.5] },
  { u: 6.1, v: [172, 5.4, -2.5] }, { u: 6.24, v: [172, 1.0, -2.5] }, { u: 6.34, v: [177, 5.0, -2.5] }, { u: 6.42, v: [177, 1.2, -2.5] }, { u: 6.5, v: [179.4, 5.0, -2.5] }, { u: 6.58, v: [179.4, 1.2, -2.5] }, { u: 6.7, v: [187.6, 2.6, -2.6] }, { u: 6.86, v: [188.4, 1.2, -2.4] }, { u: 6.96, v: [191, 0.45, -2.6] },
  { u: 7.08, v: [196, 0.9, -3] }, { u: 7.16, v: [199.6, 0.45, -3] }, { u: 7.22, v: [199.9, 3.6, -3] }, { u: 7.28, v: [TRUCK_A - 0.6, 3.2, -3] }, { u: 7.31, v: [TRUCK_A - 0.6, 1.5, -2.7] }, { u: 7.32, v: [TRUCK_A - 0.6, 1.5, -2.7] },
  { u: 7.6, v: [TRUCK_B - 0.6, 1.5, -2.7] }, { u: 7.66, v: [TRUCK_B - 0.6, 0.2, -1.6] }, { u: 7.74, v: [224.6, -2.6, 0.1] }, { u: 7.82, v: [227.6, -2.7, 0.1] }, { u: 7.9, v: [228.6, 0.4, -1.4] }, { u: 7.95, v: [228.6, 1.5, -1.5] }, { u: 8.0, v: [230.4, 1.05, -1.9] },
  { u: 8.1, v: [231.3, 0.62, -2.35] }, { u: 8.22, v: [231.3, 0.5, -2.35] }, { u: 8.42, v: [234.2, 0.36, -2.35] }, { u: 8.5, v: [234.62, 1.0, -2.3] }, { u: 8.54, v: [234.62, 1.0, -2.3] }, { u: 8.6, v: [234.75, 0.93, -2.3] }, { u: 9, v: [234.75, 0.93, -2.3] },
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
  { u: 0, ...WIDE }, { u: 0.16, ...WIDE },
  { u: 0.58, pos: [4, -16, 26], look: [0, -22, 0] }, { u: 0.78, pos: [0.2, -23, 3.6], look: [-0.9, -23.6, 0] }, { u: 1.0, pos: [0.4, -23.2, 4.2], look: [-0.8, -23.6, 0] },
  { u: 1.2, pos: [9, 5, 17], look: [0, 4, 0] }, { u: 1.38, pos: [5, -3, 11], look: [0, -4, 0] }, { u: 1.72, pos: [4, -18, 9], look: [0, -20, 0] }, { u: 1.9, pos: [3.2, -21.6, 6.5], look: [0, -22.6, 0] }, { u: 2.1, pos: [8, 4, 16], look: [0, 1.5, 0] },
  { u: 2.3, pos: [1.2, -23, 4], look: [-0.4, -23.5, 0] }, { u: 2.46, pos: [2.4, -21.5, 6], look: [0, -22, 0] }, { u: 2.8, pos: [4.5, 2.6, 8.5], look: [0.4, 0.9, 0] }, { u: 3.0, pos: [10, 5, 13], look: [8, 1, -2] },
  { u: 3.22, pos: [16, 4.4, 8], look: [16, 2.1, -2.5] }, { u: 3.7, pos: [18.8, 4, 7], look: [18, 2, -2.5] }, { u: 3.95, pos: [28, 7, 16], look: [32, 1, -3] },
  { u: 4.12, pos: [42, 6, 14], look: [42, 1, -3] }, { u: 4.32, pos: [66, 9, 20], look: [66, 1.5, -4] }, { u: 4.56, pos: [87, 8, 22], look: [89, 0.6, -4] }, { u: 4.76, pos: [106, 13, 32], look: [108, 0, -4] }, { u: 4.95, pos: [131, 9, 22], look: [133, 1.5, -3] },
  { u: 5.14, pos: [147, 6, 15], look: [147, 1.8, -3] }, { u: 5.36, pos: [156, 7, 17], look: [156, 5, -3] }, { u: 5.6, pos: [162, 9, 15], look: [161.4, 8.2, -3] }, { u: 5.84, pos: [165, 12.5, 14], look: [162.5, 10.5, -3] }, { u: 5.98, pos: [168, 8, 18], look: [168, 4, -3] },
  { u: 6.2, pos: [174, 6, 14], look: [174, 2.8, -3] }, { u: 6.5, pos: [180, 6, 14], look: [179.5, 2.8, -3] }, { u: 6.84, pos: [189, 5, 11], look: [188.4, 2, -3] }, { u: 7.0, pos: [195, 7, 16], look: [196, 1.5, -3] },
  { u: 7.26, pos: [203, 5.4, 12], look: [201, 1.8, -3] }, { u: 7.46, pos: [213, 6, 17], look: [213.5, 1, -3] }, { u: 7.68, pos: [226, 3, 13], look: [225.5, -0.4, -1] }, { u: 7.86, pos: [228, 1.4, 10], look: [227.8, -0.6, -1] }, { u: 8.02, pos: [231.4, 2.6, 5.6], look: [230.6, 0.9, -2.2] },
  { u: 8.24, pos: [231.9, 1.6, 2.6], look: [232, 0.6, -2.4] }, { u: 8.46, pos: [234.6, 1.5, 0.6], look: [234.6, 0.85, -2.4] }, { u: 8.76, pos: [234.9, 1.3, 0.1], look: [234.75, 0.88, -2.4] }, { u: 8.88, pos: [240, 4, 12], look: [240, 0.9, -2.4] }, { u: 9, pos: [250, 8, 26], look: [256, 1, -3] },
]
/** Smooth curve through the shots: monotone in u, no overshoot (Fritsch-Carlson on each coordinate). */
function curve(get: (s: Shot) => number): (u: number) => number {
  const x = SHOTS.map((s) => s.u), y = SHOTS.map(get), n = x.length, d = y.slice(1).map((v, i) => (v - y[i]) / (x[i + 1] - x[i])), m = y.map(() => 0)
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (3 * (x[i + 1] - x[i - 1])) / ((2 * (x[i + 1] - x[i]) + x[i] - x[i - 1]) / d[i - 1] + (x[i + 1] - x[i] + 2 * (x[i] - x[i - 1])) / d[i])
  return (u) => {
    if (u <= x[0]) return y[0]; if (u >= x[n - 1]) return y[n - 1]
    let i = 0; while (u > x[i + 1]) i++
    const h = x[i + 1] - x[i], t = (u - x[i]) / h, t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]
  }
}
const cp = [0, 1, 2].map((k) => curve((s) => s.pos[k])), cl = [0, 1, 2].map((k) => curve((s) => s.look[k]))
export const cameraAt = (u: number): { pos: V3; look: V3 } => ({ pos: cp.map((f) => f(u)) as V3, look: cl.map((f) => f(u)) as V3 })
/** Follow the oil: the same story from close to the parcel. */
export function followAt(u: number): { pos: V3; look: V3 } {
  const p = parcelAt(u), near = u < 2.9 ? 4.5 : u < 4 ? 6 : u < 4.95 ? 8.5 : u < 8 ? 7 : 3.4
  return { pos: [p[0] + near * 0.28, p[1] + near * 0.3, p[2] + near], look: p }
}
/** One still view for each stop, used when the reader asks for reduced motion. */
export const STILLS = [0.8, 1.74, 2.8, 3.55, 4.56, 5.62, 6.5, 7.72, 8.6] as const

// ---- words ---------------------------------------------------------------------------------------------------
export const CAPTIONS: { u: number; text: string }[] = [
  { u: 0, text: 'This is the whole route: from rock deep underground to a car engine.' },
  { u: 0.4, text: 'Oil formed in the source rock below and rose until the cap rock stopped it.' },
  { u: 0.66, text: 'It sits in the tiny pores between sand grains, not in an underground lake.' },
  { u: 1.05, text: 'A rig turns a long pipe with a drill bit at its end.' },
  { u: 1.36, text: 'Mud goes down inside the pipe and comes back up around it, carrying the rock chips.' },
  { u: 1.8, text: 'Steel casing is cemented in place so the hole stays open and sealed.' },
  { u: 2.02, text: 'The rig leaves. Valves, called a Christmas tree, now close the well.' },
  { u: 2.24, text: 'Oil enters through small holes shot through the casing, called perforations.' },
  { u: 2.46, text: 'Pressure pushes it up the tubing to the surface.' },
  { u: 3.0, text: 'What comes up is a mix of oil, gas and water.' },
  { u: 3.26, text: 'The separator lets gas rise and water sink. The oil spills over a wall and leaves on its own.' },
  { u: 3.86, text: 'A pipeline carries the oil away. Pumps keep it moving.' },
  { u: 4.26, text: 'Tanks hold it until a ship is ready.' },
  { u: 4.5, text: 'A tanker takes the crude oil across the sea.' },
  { u: 4.98, text: 'At the refinery, water washes the salt out first.' },
  { u: 5.26, text: 'A furnace heats the oil until much of it turns to vapour.' },
  { u: 5.48, text: 'In the tall column the vapour rises and cools. Each part turns liquid at its own height.' },
  { u: 5.76, text: 'Here the parcel splits. Only part of each barrel becomes gasoline.' },
  { u: 5.98, text: 'We follow the naphtha. First, hydrogen takes the sulphur out.' },
  { u: 6.28, text: 'The reformer changes its molecules to raise the octane.' },
  { u: 6.62, text: 'Then it is blended with other streams into gasoline.' },
  { u: 6.96, text: 'A depot stores it and fills road tankers.' },
  { u: 7.32, text: 'The tanker drives to a filling station.' },
  { u: 7.6, text: 'It empties into a tank under the ground.' },
  { u: 7.8, text: 'The pump lifts the gasoline to the nozzle.' },
  { u: 8.04, text: 'Now it is in the car’s tank.' },
  { u: 8.24, text: 'A small pump sends it along the fuel line to the engine.' },
  { u: 8.44, text: 'The injector sprays it into the cylinder.' },
  { u: 8.6, text: 'It burns, pushes the piston down, and the car moves.' },
]
export const captionAt = (u: number): string => { let c = CAPTIONS[0].text; for (const k of CAPTIONS) if (u >= k.u) c = k.text; return c }

export const TAGS: Tag[] = [
  { text: 'Cap rock', at: [5.5, -19.8, 0.1], from: 0.4, to: 0.7 }, { text: 'Reservoir rock', at: [5.5, -23.8, 0.1], from: 0.4, to: 0.7 }, { text: 'Source rock', at: [5.5, -30.5, 0.1], from: 0.4, to: 0.66 }, { text: 'Sand grain', at: [-1.9, -23.1, 0.5], from: 0.76, to: 1.02 },
  { text: 'Derrick', at: [0.9, 9, 0], from: 1.08, to: 1.32 }, { text: 'Drill pipe', at: [0.1, -6, 0.5], from: 1.34, to: 1.62 }, { text: 'Annulus: mud and cuttings rise', at: [0.36, -8.5, 0.5], from: 1.38, to: 1.66, water: true }, { text: 'Bit', at: [0.2, -23.2, 0.5], from: 1.72, to: 1.88 }, { text: 'Casing', at: [0.42, -20.6, 0.5], from: 1.82, to: 1.98 },
  { text: 'Christmas tree', at: [0.4, 2.1, 0.4], from: 2.04, to: 2.2 }, { text: 'Christmas tree', at: [0.4, 2.1, 0.4], from: 2.72, to: 2.94 }, { text: 'Perforations', at: [-0.4, -23.2, 0.5], from: 2.24, to: 2.44 }, { text: 'Tubing', at: [0.15, -19.8, 0.5], from: 2.44, to: 2.62 },
  { text: 'Gas', at: [16.6, 3.3, -2.4], from: 3.2, to: 3.8 }, { text: 'Oil', at: [18, 2.36, -1.3], from: 3.2, to: 3.6 }, { text: 'Water', at: [16.6, 1.55, -1.3], from: 3.2, to: 3.8, water: true }, { text: 'Weir', at: [19.4, 1.6, -1.3], from: 3.4, to: 3.8 },
  { text: 'Pumping station', at: [41, 2.6, -2.8], from: 3.98, to: 4.2 }, { text: 'Storage tanks', at: [62.5, 4.4, -4], from: 4.2, to: 4.44 }, { text: 'Loading terminal', at: [83, 2, -3.4], from: 4.42, to: 4.6 },
  { text: 'Desalter', at: [145, 3.3, -2.6], from: 5.02, to: 5.24 }, { text: 'Furnace', at: [152, 6.6, -2.8], from: 5.2, to: 5.44 }, { text: 'Trays', at: [159.3, 9.4, -1.2], from: 5.46, to: 5.74 },
  { text: 'LPG', at: [165.2, 16.4, -2.8], from: 5.66, to: 5.98 }, { text: 'Naphtha: goes here', at: [163.4, 13.7, -2.4], from: 5.66, to: 5.92 }, { text: 'Kerosene', at: [165.2, 10.8, -3.2], from: 5.66, to: 5.98 }, { text: 'Diesel', at: [165.2, 8, -3.2], from: 5.66, to: 5.98 }, { text: 'Residue', at: [165.2, 1.6, -3.2], from: 5.66, to: 5.98 },
  { text: 'Hydrotreater', at: [172, 6.6, -2.5], from: 6.0, to: 6.3 }, { text: 'Reformer', at: [178.2, 6.4, -2.5], from: 6.24, to: 6.66 }, { text: 'Blending tank', at: [188.4, 4.4, -2.8], from: 6.62, to: 6.98 },
  { text: 'Product depot', at: [195.6, 4.4, -4], from: 6.94, to: 7.24 }, { text: 'Road tanker', at: [TRUCK_A, 2.9, -3], from: 7.12, to: 7.32 }, { text: 'Underground tank', at: [225.4, -1.7, 0.4], from: 7.56, to: 7.86 }, { text: 'Pump', at: [228.6, 2.2, -1.7], from: 7.76, to: 8.02 },
  { text: 'Fuel tank', at: [231.2, 0.95, -1.9], from: 8.08, to: 8.32 }, { text: 'Fuel line', at: [232.9, 0.24, -2], from: 8.2, to: 8.42 }, { text: 'Injector', at: [234.62, 1.16, -2.2], from: 8.42, to: 8.62 }, { text: 'Piston', at: [234.95, 0.62, -2.2], from: 8.46, to: 8.8 },
]
