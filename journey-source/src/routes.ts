// The three routes behind one shape, so that the player, the page and the tests treat them alike.
import * as O from './route'
import * as G from './gas'
import * as W from './water'

export type RouteId = 'oil' | 'gas' | 'water'
export interface Route {
  id: RouteId; stops: readonly string[]; n: number; total: number; stills: readonly number[]; parcel: O.Key<O.V3>[]; captions: { u: number; text: string }[]; tags: O.Tag[]; parts: O.Part[]; shots: O.Shot[]
  uAt(s: number): number; secondsAt(u: number): number; parcelAt(u: number): O.V3; cameraAt(u: number): { pos: O.V3; look: O.V3 }; followAt(u: number): { pos: O.V3; look: O.V3 }; captionAt(u: number): string
  /** Where the oil story stands while this route plays: all equipment is built and the well flows. */
  world(u: number): number
  /** The followed light is not drawn after `ends`; `size` is its smallest radius. */
  ends: number; size(u: number): number; colour: number
}
type Data = Pick<Route, 'id' | 'stops' | 'stills' | 'parcel' | 'captions' | 'tags' | 'parts' | 'shots' | 'ends' | 'size' | 'colour'> & { seconds: readonly number[]; near(u: number): number }
/** Seconds a reader needs for one word of a caption, with some time left to look at the picture. */
export const READ = 0.28
function make(d: Data): Route {
  const n = d.seconds.length, C = d.captions
  // the story keeps the pace of its stops, but slows down where a caption would pass before it can be read
  const plain = (u: number) => { const i = Math.min(n - 1, Math.floor(u)); return d.seconds.slice(0, i).reduce((a, b) => a + b, 0) + (u - i) * d.seconds[i] }
  const slower = C.map((c, i) => Math.max(1, (c.text.split(' ').length * READ) / (plain(C[i + 1]?.u ?? n) - plain(c.u))))
  const knots = [...new Set([...Array.from({ length: n + 1 }, (_, i) => i), ...C.map((c) => c.u)])].sort((a, b) => a - b), at = [0]
  for (let i = 1; i < knots.length; i++) at.push(at[i - 1] + (plain(knots[i]) - plain(knots[i - 1])) * slower[C.filter((c) => c.u <= knots[i - 1]).length - 1])
  const total = at[at.length - 1], parcelAt = (u: number) => O.sample(d.parcel, u)
  return { ...d, n, total, parcelAt, cameraAt: O.camera(d.shots), captionAt: (u) => O.captionIn(d.captions, u), world: () => 3.55,
    uAt: (s) => { let i = 1; while (i < at.length - 1 && at[i] < s) i++; const k = (s - at[i - 1]) / (at[i] - at[i - 1]); return knots[i - 1] + Math.max(0, Math.min(1, k)) * (knots[i] - knots[i - 1]) },
    secondsAt: (u) => { let i = 1; while (i < knots.length - 1 && knots[i] < u) i++; return at[i - 1] + ((u - knots[i - 1]) / (knots[i] - knots[i - 1])) * (at[i] - at[i - 1]) },
    followAt: (u) => { const p = parcelAt(u), r = d.near(u); return { pos: [p[0] + r * 0.28, p[1] + r * 0.3, p[2] + r], look: p } } }
}
const s = O.smooth
export const OIL: Route = { ...make({ id: 'oil', stops: O.STOPS, seconds: O.SECONDS, stills: O.STILLS, parcel: O.PARCEL, captions: O.CAPTIONS, tags: O.TAGS, parts: O.PARTS, shots: O.SHOTS, ends: 8.6, size: (u) => (u > 8 ? 0.012 : 0.02), colour: 0xff7a24, near: () => 5 }), parcelAt: O.parcelAt, followAt: O.followAt, world: (u) => u }
export const GAS: Route = make({ id: 'gas', stops: G.GAS_STOPS, seconds: G.GAS_SECONDS, stills: G.GAS_STILLS, parcel: G.GAS_PARCEL, captions: G.GAS_CAPTIONS, tags: G.GAS_TAGS, parts: G.GAS_PARTS, shots: G.GAS_SHOTS, ends: 7.6, size: (u) => (u > 7.2 ? 0.01 : 0.02), colour: 0xffcf7a, near: (u) => 5.5 - 2.3 * s(6.05, 6.2, u) + 2.3 * s(6.5, 6.7, u) - 4.1 * s(7.15, 7.36, u) })
export const WATER: Route = make({ id: 'water', stops: W.WATER_STOPS, seconds: W.WATER_SECONDS, stills: W.WATER_STILLS, parcel: W.WATER_PARCEL, captions: W.WATER_CAPTIONS, tags: W.WATER_TAGS, parts: W.WATER_PARTS, shots: W.WATER_SHOTS, ends: 9, size: () => 0.02, colour: 0x8fd6ff, near: (u) => 5.5 - 1.5 * s(0.5, 0.6, u) + 1.5 * s(1.6, 1.8, u) })
export const ROUTES: Record<RouteId, Route> = { oil: OIL, gas: GAS, water: WATER }
