// The route as data: nine stops, the parcel's path, the camera's path and the captions. No three.js here, so it can be tested.
// u is the place in the story: stop 1 is 0 to 1, stop 9 is 8 to 9. World units are model units, not metres: the model is not to scale.
export type V3 = [number, number, number]
export interface Key<T> { u: number; v: T }
export interface Tag { text: string; at: V3; from: number; to: number; water?: boolean; note?: string; /** height above the bit: the tag travels with it */ bit?: number }

export const STOPS = ['Reservoir', 'Drilling', 'Production', 'Separation', 'Transport', 'Refinery', 'Conversion and blending', 'Distribution', 'Car'] as const
/** Seconds each stop takes in the automatic run. */
export const SECONDS = [18, 26, 21, 13, 17, 17, 14, 14, 15] as const
export const TOTAL = SECONDS.reduce<number>((a, b) => a + b, 0)

export const uAt = (s: number): number => { let t = Math.max(0, Math.min(TOTAL, s)); for (let i = 0; i < 9; i++) { if (t <= SECONDS[i]) return i + t / SECONDS[i]; t -= SECONDS[i] } return 9 }
export const secondsAt = (u: number): number => { const i = Math.min(8, Math.floor(u)); return SECONDS.slice(0, i).reduce<number>((a, b) => a + b, 0) + (u - i) * SECONDS[i] }

// ---- places --------------------------------------------------------------------------------------------------
/** Depth of the top of the reservoir under a place on the route: a gentle arch with its crest under the well. */
export const arch = (x: number, crest: number): number => crest - 5.632 * (1 - Math.exp(-x * x / 256))
export const CREST = -21.4, RES_THICK = 3.6, PORE: V3 = [-2.216, -23.152, 0]
export const SHIP_A = 91, SHIP_B = 121, TRUCK_A = 201.5, TRUCK_B = 224, CAR_X = 233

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
  { u: 0, ...WIDE }, { u: 0.09, ...WIDE },
  { u: 0.36, pos: [3, -15, 34], look: [-1, -25, 0] }, { u: 0.6, pos: [0, -18, 24], look: [-1.6, -23.6, 0] }, { u: 0.76, pos: [-2, -22.75, 3.2], look: [-2.2, -23.12, 0] }, { u: 1.0, pos: [-1.95, -22.9, 2.3], look: [-2.15, -23.1, 0] },
  { u: 1.12, pos: [13, 6.2, 25], look: [-1.6, 5, 0] }, { u: 1.2, pos: [6.5, 0.6, 14], look: [-0.2, -1.6, 0] }, { u: 1.31, pos: [4, -3.4, 10.5], look: [0, -4.6, 0] }, { u: 1.42, pos: [4.6, 1.3, 10.5], look: [0, -0.3, 0] }, { u: 1.51, pos: [3.4, -5.6, 9], look: [0, -7, 0] }, { u: 1.6, pos: [3, -11, 9], look: [0, -12.7, 0] }, { u: 1.74, pos: [2.2, -22, 6], look: [0, -23.3, 0] }, { u: 1.9, pos: [2.2, -20.6, 5.8], look: [0, -21.9, 0] }, { u: 1.95, pos: [2.2, -19.4, 5.8], look: [0, -20.6, 0] }, { u: 2.04, pos: [9, 4.6, 17], look: [0.2, 2.6, 0] }, { u: 2.14, pos: [5.4, 3.2, 10], look: [0.4, 1.3, 0] },
  { u: 2.23, pos: [1.2, -21.4, 5.4], look: [-0.4, -22.5, 0] }, { u: 2.36, pos: [-0.9, -22.2, 3.6], look: [-1.5, -22.8, 0] }, { u: 2.5, pos: [0.3, -21.8, 4.2], look: [-0.4, -22.4, 0] }, { u: 2.56, pos: [1.4, -20.2, 5], look: [0, -21.3, 0] }, { u: 2.74, pos: [2.8, -2.2, 7], look: [0.1, -3.6, 0] }, { u: 2.81, pos: [3.2, 2.9, 6.4], look: [0.6, 1.3, 0] }, { u: 3.0, pos: [10, 5, 13], look: [8, 1, -2] },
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
  const p = parcelAt(u), near = u < 0.6 ? 12 : u < 1 ? 12 - 9.6 * smooth(0.6, 0.8, u) : u < 2.5 ? 2.4 : u < 2.9 ? 2.4 + 2.6 * smooth(2.5, 2.6, u) : u < 4 ? 6 : u < 4.95 ? 8.5 : u < 8 ? 7 : 3.4
  return { pos: [p[0] + near * 0.28, p[1] + near * 0.3, p[2] + near], look: p }
}
/** One still view for each stop, used when the reader asks for reduced motion. */
export const STILLS = [0.88, 1.62, 2.84, 3.55, 4.56, 5.62, 6.5, 7.72, 8.6] as const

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
  { text: 'Cap rock', at: [5.5, -20.9, 0], from: 0.3, to: 0.7, note: 'cap' }, { text: 'Reservoir rock', at: [-8.2, -24.6, 0], from: 0.3, to: 0.7, note: 'reservoir' }, { text: 'Source rock', at: [5.5, -31.4, 0], from: 0.24, to: 0.66, note: 'source' }, { text: 'Water below the oil', at: [9.6, -25.6, 0], from: 0.56, to: 0.69, water: true, note: 'contact' },
  { text: 'Sand grain', at: [-2.5, -22.86, 0], from: 0.78, to: 1.02, note: 'pore' }, { text: 'Water film', at: [-2.42, -23.4, 0], from: 0.8, to: 1.02, water: true, note: 'film' },
  { text: 'Derrick', at: [0.9, 9.6, 0], from: 1.05, to: 1.17, note: 'derrick' }, { text: 'Mud tanks', at: [-7.4, 1.5, -3], from: 1.07, to: 1.16, note: 'mud' },
  { text: 'Fresh water layer', at: [1.6, -3.4, 0], from: 1.2, to: 1.38, water: true }, { text: 'Mud goes down', at: [0.02, -1.9, 0], from: 1.2, to: 1.3, water: true, note: 'mud' }, { text: 'Mud and rock chips rise', at: [0.42, -4.6, 0], from: 1.23, to: 1.31, water: true, note: 'mud' }, { text: 'Surface casing', at: [0.5, -4.4, 0], from: 1.36, to: 1.54, note: 'casing' }, { text: 'Blowout preventer', at: [0.42, 0.95, 0.1], from: 1.375, to: 1.45, note: 'bop' },
  { text: 'Drill pipe', at: [0.1, 0, 0], bit: 3.75, from: 1.55, to: 1.65, note: 'pipe' }, { text: 'Annulus: the gap around the pipe', at: [0.3, 0, 0], bit: 1.9, from: 1.55, to: 1.7, water: true, note: 'mud' }, { text: 'Drill collar', at: [0.18, -22.2, 0], from: 1.735, to: 1.758, note: 'collar' }, { text: 'Bit', at: [0.2, 0, 0.3], bit: 0.35, from: 1.735, to: 1.762, note: 'bit' },
  { text: 'Casing', at: [0.32, -21.3, 0], from: 1.835, to: 1.99, note: 'casing' }, { text: 'Cement', at: [0.39, -22.5, 0], from: 1.86, to: 1.99, note: 'cement' }, { text: 'Tubing', at: [0.13, -19.9, 0], from: 1.915, to: 1.98, note: 'tubing' }, { text: 'Christmas tree', at: [0.35, 2.1, 0], from: 2.03, to: 2.18, note: 'tree' },
  { text: 'Packer', at: [0.25, -20.3, 0], from: 1.935, to: 1.98, note: 'packer' }, { text: 'Packer', at: [0.25, -20.3, 0], from: 2.21, to: 2.33, note: 'packer' }, { text: 'Perforations', at: [-0.95, -22.3, 0], from: 2.26, to: 2.5, note: 'perforations' }, { text: 'Grains drawn far larger than real', at: [-2.3, -22.3, 0], from: 2.2, to: 2.55, note: 'pore' }, { text: 'Tubing', at: [0.12, -17, 0], from: 2.57, to: 2.66, note: 'tubing' }, { text: 'Christmas tree', at: [0.2, 2.5, 0], from: 2.75, to: 2.97, note: 'tree' }, { text: 'Choke', at: [1.36, 1.86, 0.1], from: 2.79, to: 2.95, note: 'choke' },
  { text: 'Gas', at: [16.6, 3.3, -2.4], from: 3.2, to: 3.8 }, { text: 'Oil', at: [18, 2.36, -1.3], from: 3.2, to: 3.6 }, { text: 'Water', at: [16.6, 1.55, -1.3], from: 3.2, to: 3.8, water: true }, { text: 'Weir', at: [19.4, 1.6, -1.3], from: 3.4, to: 3.8 },
  { text: 'Pumping station', at: [41, 2.6, -2.8], from: 3.98, to: 4.2 }, { text: 'Storage tanks', at: [62.5, 4.4, -4], from: 4.2, to: 4.44 }, { text: 'Loading terminal', at: [83, 2, -3.4], from: 4.42, to: 4.6 },
  { text: 'Desalter', at: [145, 3.3, -2.6], from: 5.02, to: 5.24 }, { text: 'Furnace', at: [152, 6.6, -2.8], from: 5.2, to: 5.44 }, { text: 'Trays', at: [159.3, 9.4, -1.2], from: 5.46, to: 5.74 },
  { text: 'LPG', at: [165.2, 16.4, -2.8], from: 5.66, to: 5.98 }, { text: 'Naphtha: goes here', at: [163.4, 13.7, -2.4], from: 5.66, to: 5.92 }, { text: 'Kerosene', at: [165.2, 10.8, -3.2], from: 5.66, to: 5.98 }, { text: 'Diesel', at: [165.2, 8, -3.2], from: 5.66, to: 5.98 }, { text: 'Residue', at: [165.2, 1.6, -3.2], from: 5.66, to: 5.98 },
  { text: 'Hydrotreater', at: [172, 6.6, -2.5], from: 6.0, to: 6.3 }, { text: 'Reformer', at: [178.2, 6.4, -2.5], from: 6.24, to: 6.66 }, { text: 'Blending tank', at: [188.4, 4.4, -2.8], from: 6.62, to: 6.98 },
  { text: 'Product depot', at: [195.6, 4.4, -4], from: 6.94, to: 7.24 }, { text: 'Road tanker', at: [TRUCK_A, 2.9, -3], from: 7.12, to: 7.32 }, { text: 'Underground tank', at: [225.4, -1.7, 0.4], from: 7.56, to: 7.86 }, { text: 'Pump', at: [228.6, 2.2, -1.7], from: 7.76, to: 8.02 },
  { text: 'Fuel tank', at: [231.2, 0.95, -1.9], from: 8.08, to: 8.32 }, { text: 'Fuel line', at: [232.9, 0.24, -2], from: 8.2, to: 8.42 }, { text: 'Injector', at: [234.62, 1.16, -2.2], from: 8.42, to: 8.62 }, { text: 'Piston', at: [234.95, 0.62, -2.2], from: 8.46, to: 8.8 },
]

/** Boxes around the equipment, for clicks on the model itself: note, two corners, and when it is there. */
export const PARTS: [note: string, min: V3, max: V3, from: number, to: number][] = [
  ['cap', [-16, -21.6, -0.1], [16, -19.2, 0], 0.3, 0.72], ['reservoir', [-14, -25, -0.1], [14, -21.6, 0], 0.3, 0.68], ['source', [-14, -34, -0.1], [14, -29.2, 0], 0.24, 0.68], ['pore', [-6, -25, -0.1], [4, -21.4, 0], 0.76, 1.02],
  ['derrick', [-1.2, 2.4, -1.2], [1.2, 13.6, 1.2], 1.03, 2.06], ['mud', [-13, 0, -4.8], [-4, 2, -2.4], 1.03, 2.03], ['bop', [-1.1, 0.4, -0.5], [1.1, 1.7, 0.6], 1.39, 1.97],
  ['mud', [-0.4, -24, -0.3], [0.4, 0, 0.01], 1.16, 1.76], ['pipe', [-0.13, -2, 0], [0.13, 0, 0.05], 1.27, 1.31], ['pipe', [-0.13, -4.5, 0], [0.13, 0, 0.05], 1.5, 1.7], ['casing', [-0.5, -6.8, -0.4], [0.5, 0, 0.02], 1.36, 1.52], ['collar', [-0.2, -23.8, 0], [0.2, -21, 0.05], 1.735, 1.76], ['bit', [-0.45, -24.6, 0], [0.45, -23.7, 0.45], 1.735, 1.76],
  ['cement', [-0.43, -24.4, -0.4], [0.43, -6, 0], 1.88, 2.5], ['casing', [-0.33, -24.4, -0.3], [0.33, -7, 0.01], 1.84, 2.5], ['tubing', [-0.15, -21, -0.1], [0.15, 0, 0.02], 1.95, 2.72], ['packer', [-0.3, -21, -0.2], [0.3, -20.2, 0.03], 1.96, 2.5], ['perforations', [-1.45, -23.95, -0.1], [-0.42, -21.7, 0.02], 2.26, 2.52], ['perforations', [0.42, -23.95, -0.1], [1.45, -21.7, 0.02], 2.26, 2.52],
  ['tree', [-0.9, 0.4, -0.3], [0.85, 2.7, 0.6], 2.02, 3.02], ['choke', [1.0, 1.2, -0.25], [1.5, 2.1, 0.25], 2.02, 3.02],
]
