// From what the student types to what the engines need: one set of rock, fluid and well settings, shared by the Flow and Decide pages.
import { tx } from '../core/i18n'
import { boAt, coVasquez, muOil, type OilIn, pbStanding } from './pvt'
import { type GridIn, type GridOut, problems, type Well } from './grid'
import type { Kr } from './bl'
import { BARRIER, type PermKind, permMap } from './perm'
import type { TankIn } from './mbal'
import type { TubingIn, WellIn } from './ipr'
export const YEAR = 365.25, AIR = 1.225e-3 // days; g/cm3 at 15 degC and 1.01325 bar
export interface Flow {
  k: number; phi: number; h: number; sw: number; sor: number; krw: number; kro: number; nw: number; no: number; cf: number
  lx: number; ly: number; n: number; map: PermKind; sd: number; seed: number
  api: number; gg: number; rs: number; t: number; p0: number; muw: number; bw: number; cw: number
  liq: number; inj: number; bhpP: number; bhpI: number; rw: number; skin: number; years: number
  depth: number; id: number; whp: number
}
export interface Spot { kind: 'prod' | 'inj'; x: number; y: number; from: number } // place as a share of length and width; first year of use
export interface Plan { name: string; flow: Flow; wells: Spot[] }
export const FLOW: Flow = { k: 300, phi: 0.22, h: 15, sw: 0.2, sor: 0.25, krw: 0.4, kro: 0.9, nw: 2, no: 2, cf: 5e-5, lx: 800, ly: 800, n: 25, map: 'even', sd: 0.8, seed: 1, api: 35, gg: 0.75, rs: 100, t: 100, p0: 300, muw: 0.4, bw: 1.03, cw: 4.5e-5, liq: 400, inj: 430, bhpP: 180, bhpI: 420, rw: 0.1, skin: 0, years: 15, depth: 2800, id: 100, whp: 20 }
export const BOUNDS: Partial<Record<keyof Flow, [number, number]>> = { k: [0.1, 20000], phi: [0.03, 0.45], h: [0.5, 300], sw: [0.02, 0.7], sor: [0.02, 0.6], krw: [0.02, 1], kro: [0.1, 1], nw: [1, 6], no: [1, 6], cf: [1e-6, 1e-3], lx: [50, 10000], ly: [50, 10000], sd: [0, 2.5], seed: [1, 99999], api: [16, 58], gg: [0.56, 1.18], rs: [4, 370], t: [24, 145], p0: [20, 1000], muw: [0.1, 2], bw: [0.95, 1.2], cw: [1e-5, 1e-4], liq: [0.1, 20000], inj: [0, 20000], bhpP: [5, 990], bhpI: [20, 1500], rw: [0.03, 0.3], skin: [-3, 50], years: [0.5, 40], depth: [100, 7000], id: [25, 250], whp: [1, 300] }
export const FLOW_ALLOWED = { n: [15, 25, 40], map: ['even', 'patchy', 'channel', 'barrier'] }
export const PATTERNS: Record<string, { name: string; wells: Spot[] }> = {
  one: { name: tx`One producer, no water`, wells: [{ kind: 'prod', x: 0.5, y: 0.5, from: 0 }] },
  pair: { name: tx`One injector, one producer`, wells: [{ kind: 'inj', x: 0.02, y: 0.02, from: 0 }, { kind: 'prod', x: 0.98, y: 0.98, from: 0 }] },
  five: { name: tx`Injector in the middle, four producers`, wells: [{ kind: 'inj', x: 0.5, y: 0.5, from: 0 }, ...[[0.02, 0.02], [0.98, 0.02], [0.02, 0.98], [0.98, 0.98]].map(([x, y]) => ({ kind: 'prod' as const, x, y, from: 0 }))] },
  line: { name: tx`Two injectors opposite two producers`, wells: [{ kind: 'inj', x: 0.02, y: 0.25, from: 0 }, { kind: 'inj', x: 0.02, y: 0.75, from: 0 }, { kind: 'prod', x: 0.98, y: 0.25, from: 0 }, { kind: 'prod', x: 0.98, y: 0.75, from: 0 }] },
}
export const krOf = (f: Flow): Kr => ({ swc: f.sw, sor: f.sor, krw: f.krw, kro: f.kro, nw: f.nw, no: f.no })
export const oilOf = (f: Flow): OilIn => ({ api: f.api, gg: f.gg, rs: f.rs, t: f.t })
/** Oil properties at the starting pressure, from the correlations. */
export function fluid(f: Flow) { const o = oilOf(f), bo = boAt(o, f.p0), sg = 141.5 / (131.5 + f.api); return { pb: pbStanding(o), bo, mu: muOil(o, f.p0), co: coVasquez(o, f.p0), rho: (sg * 0.999 + f.gg * AIR * f.rs) / bo } }
export function tankOf(f: Flow): TankIn { const q = fluid(f); return { ooip: (f.lx * f.ly * f.h * f.phi * (1 - f.sw)) / q.bo, boi: q.bo, co: q.co, cw: f.cw, cf: f.cf, sw: f.sw, bw: f.bw, pi: f.p0 } }
export function wellOf(f: Flow, producers: number): WellIn { const q = fluid(f); return { k: f.k * f.kro, h: f.h, mu: q.mu, bo: q.bo, re: Math.sqrt((f.lx * f.ly) / Math.max(1, producers) / Math.PI), rw: f.rw, skin: f.skin } }
export function tubeOf(f: Flow): TubingIn { const q = fluid(f); return { depth: f.depth, length: f.depth, id: f.id, rho: q.rho, mu: q.mu, whp: f.whp, rough: 0.045 } }
export function flowProblems(f: Flow): string[] {
  const e: string[] = []; for (const [k, b] of Object.entries(BOUNDS)) { const v = f[k as keyof Flow] as number; if (!(v >= b[0] && v <= b[1])) e.push(tx`${k} must be between ${b[0]} and ${b[1]}.`) }
  if (e.length) return e
  if (1 - f.sw - f.sor < 0.1) e.push(tx`Starting water and residual oil together leave less than 10% of the pores for flow.`)
  const q = fluid(f); if (f.p0 < q.pb) e.push(tx`The bubble point is ${q.pb.toFixed(0)} bar, above the reservoir pressure of ${f.p0.toFixed(0)} bar. Free gas would be present, which these models do not have. Lower the dissolved gas or raise the pressure.`)
  if (!(q.co > 0)) e.push(tx`The compressibility correlation does not hold for this oil.`)
  return e
}
export function gridOf(f: Flow, spots: Spot[]): GridIn {
  const q = fluid(f), d = Math.max(f.lx, f.ly) / f.n, nx = Math.max(1, Math.round(f.lx / d)), ny = Math.max(1, Math.round(f.ly / d)), np = spots.filter((s) => s.kind === 'prod').length, ni = spots.length - np, c = { prod: 0, inj: 0 }
  const wells: Well[] = spots.map((s) => ({ name: `${s.kind === 'prod' ? 'P' : 'I'}${++c[s.kind]}`, kind: s.kind, i: Math.min(nx - 1, Math.floor(s.x * nx)), j: Math.min(ny - 1, Math.floor(s.y * ny)), rw: f.rw, skin: f.skin, rate: s.kind === 'prod' ? f.liq / np : f.inj / ni, bhp: s.kind === 'prod' ? f.bhpP : f.bhpI, from: s.from * YEAR }))
  const days = f.years * YEAR
  return { nx, ny, dx: f.lx / nx, dy: f.ly / ny, h: f.h, phi: f.phi, perm: permMap(f.map, nx, ny, f.k, f.sd, f.seed), kr: krOf(f), oil: { b: q.bo, c: q.co, mu: q.mu }, water: { b: f.bw, c: f.cw, mu: f.muw }, cf: f.cf, pref: f.p0, p0: f.p0, sw0: f.sw, pb: q.pb, wells, days, every: Math.max(YEAR / 12, days / 180) }
}
export function planProblems(p: Plan): string[] {
  const e = flowProblems(p.flow); if (e.length) return e
  if (!p.wells.some((w) => w.kind === 'prod')) return [tx`Place at least one producer.`]
  if (!p.wells.some((w) => w.from === 0)) return [tx`At least one well must start in year 0.`]
  if (p.wells.some((w) => w.from >= p.flow.years)) return [tx`A well starts after the end of the forecast.`]
  const g = gridOf(p.flow, p.wells), w = p.flow.map === 'barrier' && g.wells.find((q) => q.i === Math.floor(g.nx * BARRIER) && q.j < Math.round(g.ny * 0.7)); if (w) return [tx`${w.name} stands inside the barrier, where almost nothing can flow. Move it.`]
  return problems(g)
}
/** Wells from a study file: only sound entries are kept. */
export function cleanWells(raw: unknown, dropped: string[] = []): Spot[] {
  const o: Spot[] = []; if (!Array.isArray(raw)) return o
  for (const r of raw.slice(0, 40)) { const q = (typeof r === 'object' && r !== null ? r : {}) as Record<string, unknown>, ok = (v: unknown, hi: number): v is number => typeof v === 'number' && v >= 0 && v <= hi; if ((q.kind === 'prod' || q.kind === 'inj') && ok(q.x, 1) && ok(q.y, 1) && ok(q.from, 40)) o.push({ kind: q.kind, x: q.x, y: q.y, from: q.from }); else dropped.push('well') }
  return o
}
export const planKey = (p: Omit<Plan, 'name'>) => JSON.stringify([p.flow, p.wells])
export interface Totals { oil: number; water: number; injected: number; rf: number; cut: number; years: number; breakthrough: number; p: number; ok: boolean; gas: boolean }
export function totals(r: GridOut): Totals { const l = r.steps[r.steps.length - 1], b = r.steps.find((s) => s.qw / (s.qo + s.qw) > 0.01); return { oil: l.np, water: l.wp, injected: l.wi, rf: l.np / r.ooip, cut: l.qo + l.qw > 0 ? l.qw / (l.qo + l.qw) : 0, years: l.t / YEAR, breakthrough: b ? b.t / YEAR : NaN, p: l.p, ok: r.belowPb === null, gas: r.gasAtWell !== null } }
