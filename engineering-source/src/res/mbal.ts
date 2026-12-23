// Material balance: a reservoir as one tank.
import { tx } from '../core/i18n'
import { linfit, type Fit } from '../core/stats'
import { bgas, zFactor } from './pvt'
import { register } from '../core/registry'
// ---- undersaturated oil tank with water injection, water influx none -------------------------------------------------
export interface TankIn { ooip: number; boi: number; co: number; cw: number; cf: number; sw: number; bw: number; pi: number }
/** Effective compressibility of oil, water and pore space per unit of oil volume, 1/bar. */
export const ceff = (t: TankIn): number => t.co + (t.cw * t.sw + t.cf) / (1 - t.sw)
/** Pressure after producing np (oil) and wp (water) and injecting wi, all surface m3; valid above the bubble point. */
export const tankPressure = (t: TankIn, np: number, wp = 0, wi = 0): number => {
  // N Boi ceff (pi - p) = Np Bo + (Wp - Wi) Bw with Bo = Boi (1 + co (pi - p)): linear in the pressure drop
  const v = np * t.boi + (wp - wi) * t.bw, k = t.ooip * t.boi * ceff(t) - np * t.boi * t.co; return k > 0 ? t.pi - v / k : NaN
}
/** Oil in place in surface m3 from volumes: area m2, net thickness m. */
export const volumetric = (area: number, h: number, phi: number, sw: number, bo: number): number => (area * h * phi * (1 - sw)) / bo
// ---- gas tank, p/z ---------------------------------------------------------------------------------------------------
export interface GasPoint { p: number; gp: number }
export interface GasFit extends Fit { giip: number; pz: number[] }
export function gasPz(gg: number, t: number, pts: GasPoint[]): GasFit { const pz = pts.map((q) => q.p / zFactor(gg, q.p, t)), f = linfit(pts.map((q) => q.gp), pz); return { ...f, giip: f.slope < 0 ? -f.intercept / f.slope : NaN, pz } }
/** Pressure of a gas tank after producing gp of giip: the root of p/z = pi/zi (1 - gp/giip). */
export function gasPressure(gg: number, t: number, pi: number, giip: number, gp: number): number { const want = (pi / zFactor(gg, pi, t)) * (1 - gp / giip); if (!(want > 0)) return NaN; let lo = 0.01, hi = pi; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (m / zFactor(gg, m, t) < want) lo = m; else hi = m } return (lo + hi) / 2 }
export { bgas }
// ---- Havlena-Odeh straight line, undersaturated oil without influx -----------------------------------------------------
/** Slope of F = N Et is the oil in place. F: withdrawal at reservoir conditions; Et: expansion per surface m3. */
export function havlenaOdeh(F: number[], Et: number[]): { n: number; r2: number } { let a = 0, b = 0; for (let i = 0; i < F.length; i++) { a += F[i] * Et[i]; b += Et[i] * Et[i] } const n = a / b, m = F.reduce((x, y) => x + y, 0) / F.length, sse = F.reduce((x, y, i) => x + (y - n * Et[i]) ** 2, 0), sst = F.reduce((x, y) => x + (y - m) ** 2, 0); return { n, r2: 1 - sse / sst } }
register({ id: 'mb.volumetric', name: tx`Oil in place from volumes`, equation: 'N = A h φ (1 − Sw) / Bo', inputs: [{ sym: 'A', name: tx`area`, kind: 'area' }, { sym: 'h', name: tx`net thickness`, kind: 'length' }, { sym: 'φ', name: tx`porosity`, kind: 'fraction', lo: 0, hi: 0.5 }, { sym: 'Sw', name: tx`water saturation`, kind: 'fraction', lo: 0, hi: 1 }, { sym: 'Bo', name: tx`oil formation volume factor`, kind: 'none', lo: 1, hi: 3 }], output: tx`N, surface volume`, cls: 'computed', reference: tx`Dake (1978), Fundamentals of Reservoir Engineering, chapter 1`, limits: tx`One average value for the whole reservoir.`, status: 'standard' })
register({ id: 'mb.oil', name: tx`Material balance of an undersaturated oil tank`, equation: 'N Boi ce (pi − p) = Np Bo + (Wp − Wi) Bw, ce = co + (cw Sw + cf) / (1 − Sw)', inputs: [{ sym: 'co, cw, cf', name: tx`compressibility of oil, water and pore space`, kind: 'compr', lo: 1e-6, hi: 1e-3 }], output: tx`average pressure`, cls: 'computed', reference: tx`Dake (1978), chapter 3; Havlena and Odeh (1963)`, limits: tx`Pressure must stay above the bubble point: no free gas. No water influx from outside. One pressure for the whole tank.`, status: 'standard' })
register({ id: 'mb.gas', name: tx`Material balance of a gas tank, p/z`, equation: 'p/z = (pi/zi) (1 − Gp/G)', inputs: [{ sym: 'Gp', name: tx`gas produced`, kind: 'gasvol' }], output: tx`gas in place G`, cls: 'computed', reference: tx`Dake (1978), chapter 1`, limits: tx`No water influx, no change of pore volume. A curved p/z plot means that one of these is wrong.`, status: 'standard' })
