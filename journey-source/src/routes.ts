// The three routes behind one shape, so that the player, the page and the tests treat them alike.
import * as O from './route'
import * as G from './gas'
import * as W from './water'
import * as F from './fuels'

export type RouteId = 'oil' | 'gas' | 'water' | 'jet' | 'diesel'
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
/** Steps in one stop of the clock's table, and over how many of them a change of pace is spread. */
const GRID = 200, EASE = 14
function make(d: Data): Route {
  const n = d.seconds.length, C = d.captions
  // the story keeps the pace of its stops, but slows down where a caption would pass before it can be read; the pace changes gradually
  const N = n * GRID, at = new Float64Array(N + 1), slower = C.map(() => 1), first = C.map((c) => Math.round(c.u * GRID)), clock = (u: number) => { const x = u * GRID, i = Math.min(N - 1, Math.floor(x)); return at[i] + (x - i) * (at[i + 1] - at[i]) }
  for (let round = 0; round < 60; round++) {
    const pace = Array.from({ length: N }, (_, i) => (d.seconds[Math.floor(i / GRID)] / GRID) * slower[first.filter((f) => f <= i).length - 1])
    for (let i = 0; i < N; i++) { let sum = 0, w = 0; for (let k = -EASE; k <= EASE; k++) { const h = EASE + 1 - Math.abs(k); sum += h * pace[Math.max(0, Math.min(N - 1, i + k))]; w += h } at[i + 1] = at[i] + sum / w }
    C.forEach((c, i) => { slower[i] *= Math.max(1, (c.text.split(' ').length * READ) / (clock(C[i + 1]?.u ?? n) - clock(c.u))) })
  }
  const total = at[N], parcelAt = (u: number) => O.sample(d.parcel, u)
  return { ...d, n, total, parcelAt, cameraAt: O.camera(d.shots), captionAt: (u) => O.captionIn(d.captions, u), world: () => 3.55,
    uAt: (s) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] <= s) lo = m; else hi = m } return (lo + Math.max(0, Math.min(1, (s - at[lo]) / (at[hi] - at[lo])))) / GRID },
    secondsAt: clock,
    followAt: (u) => { const p = parcelAt(u), r = d.near(u); return { pos: [p[0] + r * 0.28, p[1] + r * 0.3, p[2] + r], look: p } } }
}
const s = O.smooth
export const OIL: Route = { ...make({ id: 'oil', stops: O.STOPS, seconds: O.SECONDS, stills: O.STILLS, parcel: O.PARCEL, captions: O.CAPTIONS, tags: O.TAGS, parts: O.PARTS, shots: O.SHOTS, ends: 8.6, size: (u) => (u > 8 ? 0.012 : 0.02), colour: 0xff7a24, near: () => 5 }), parcelAt: O.parcelAt, followAt: O.followAt, world: (u) => u }
export const GAS: Route = make({ id: 'gas', stops: G.GAS_STOPS, seconds: G.GAS_SECONDS, stills: G.GAS_STILLS, parcel: G.GAS_PARCEL, captions: G.GAS_CAPTIONS, tags: G.GAS_TAGS, parts: G.GAS_PARTS, shots: G.GAS_SHOTS, ends: 7.6, size: (u) => (u > 7.2 ? 0.01 : 0.02), colour: 0xffcf7a, near: (u) => 5.5 - 2.3 * s(6.05, 6.2, u) + 2.3 * s(6.5, 6.7, u) - 4.1 * s(7.15, 7.36, u) })
export const WATER: Route = make({ id: 'water', stops: W.WATER_STOPS, seconds: W.WATER_SECONDS, stills: W.WATER_STILLS, parcel: W.WATER_PARCEL, captions: W.WATER_CAPTIONS, tags: W.WATER_TAGS, parts: W.WATER_PARTS, shots: W.WATER_SHOTS, ends: 9, size: () => 0.02, colour: 0x8fd6ff, near: (u) => 5.5 - 1.5 * s(0.5, 0.6, u) + 1.5 * s(1.6, 1.8, u) })
export const JET: Route = make({ id: 'jet', stops: F.JET_STOPS, seconds: F.JET_SECONDS, stills: F.JET_STILLS, parcel: F.JET_PARCEL, captions: F.JET_CAPTIONS, tags: F.JET_TAGS, parts: F.JET_PARTS, shots: F.JET_SHOTS, ends: 4.52, size: (u) => (u > 4.05 ? 0.014 : 0.02), colour: 0xe9b46c, near: (u) => 5.5 - 2.6 * s(3.9, 4.1, u) })
export const DIESEL: Route = make({ id: 'diesel', stops: F.DIESEL_STOPS, seconds: F.DIESEL_SECONDS, stills: F.DIESEL_STILLS, parcel: F.DIESEL_PARCEL, captions: F.DIESEL_CAPTIONS, tags: F.DIESEL_TAGS, parts: F.DIESEL_PARTS, shots: F.DIESEL_SHOTS, ends: 3.5, size: (u) => (u > 3.2 ? 0.014 : 0.02), colour: 0xd7955a, near: (u) => 5.5 - 2.4 * s(3.2, 3.4, u) })
export const ROUTES: Record<RouteId, Route> = { oil: OIL, gas: GAS, water: WATER, jet: JET, diesel: DIESEL }
