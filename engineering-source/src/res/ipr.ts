// Well inflow. Rates in surface m3/d, pressures in bar.
import { tx } from '../core/i18n'
import { register } from '../core/registry'
/** 2 pi in these units: q[m3/d] = C k[mD] h[m] dp[bar] / (mu[mPa.s] ln(...)). 1 mD = 9.869233e-16 m2. */
export const DARCY = 9.869233e-16 * 1e5 * 86400 / 1e-3 // k A dp / (mu L) in m3/d
export interface WellIn { k: number; h: number; mu: number; bo: number; re: number; rw: number; skin: number }
/** Productivity index above the bubble point; semi-steady state, average reservoir pressure. */
export const pi = (w: WellIn): number => (2 * Math.PI * DARCY * w.k * w.h) / (w.mu * w.bo * (Math.log(w.re / w.rw) - 0.75 + w.skin))
export const vogel = (qmax: number, pr: number, pwf: number): number => qmax * (1 - 0.2 * (pwf / pr) - 0.8 * (pwf / pr) ** 2)
/** Straight line above the bubble point, Vogel's curve below it, joined with the same slope. */
export function inflow(J: number, pr: number, pb: number, pwf: number): number {
  if (pwf >= pr) return 0
  if (pr <= pb) return vogel((J * pr) / 1.8, pr, pwf)
  if (pwf >= pb) return J * (pr - pwf)
  return J * (pr - pb) + vogel((J * pb) / 1.8, pb, pwf)
}
/** Pressure needed at the bottom of the tubing for a liquid rate: head, friction (Haaland) and wellhead pressure. */
export interface TubingIn { depth: number; length: number; id: number; rho: number; mu: number; whp: number; rough: number }
export function tubing(t: TubingIn, q: number): number {
  const d = t.id / 1000, v = (4 * q) / 86400 / (Math.PI * d * d), re = (t.rho * 1000 * v * d) / (t.mu / 1000)
  const f = re <= 0 ? 0 : re < 2300 ? 64 / re : (-1.8 * Math.log10((t.rough / 1000 / d / 3.7) ** 1.11 + 6.9 / re)) ** -2
  return t.whp + (t.rho * 1000 * (9.80665 * t.depth + (f * t.length * v * v) / (2 * d))) / 1e5
}
/** Where the well can flow: inflow meets the tubing curve. NaN when the well cannot flow by itself. qf is the rate factor from surface to tubing volume. */
export function operating(J: number, pr: number, pb: number, t: TubingIn, bo = 1): { q: number; pwf: number } {
  const g = (p: number) => tubing(t, inflow(J, pr, pb, p) * bo) - p // falls as p rises
  if (!(g(pr) < 0)) return { q: NaN, pwf: NaN }
  if (!(g(0) > 0)) return { q: inflow(J, pr, pb, 0), pwf: 0 }
  let lo = 0, hi = pr; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m }
  const p = (lo + hi) / 2; return { q: inflow(J, pr, pb, p), pwf: p }
}
register({ id: 'ipr.pi', name: tx`Productivity index`, equation: 'J = 2π k h / (μ Bo (ln(re/rw) − 3/4 + S))', inputs: [{ sym: 'k', name: tx`permeability`, kind: 'perm', lo: 0.01, hi: 20000 }, { sym: 'h', name: tx`net thickness`, kind: 'length', lo: 0.5, hi: 500 }, { sym: 'μ', name: tx`oil viscosity`, kind: 'visc', lo: 0.1, hi: 1000 }, { sym: 're, rw', name: tx`drainage and well radius`, kind: 'length' }, { sym: 'S', name: tx`skin`, kind: 'none', lo: -5, hi: 50 }], output: tx`J, rate per pressure drop`, cls: 'computed', reference: tx`Dake (1978), chapter 6 (semi-steady state, average pressure)`, limits: tx`Vertical well in the middle of a round drainage area, one fluid flowing.`, status: 'standard' })
register({ id: 'ipr.vogel', name: tx`Vogel inflow curve`, equation: tx`q/qmax = 1 − 0.2 (pwf/pr) − 0.8 (pwf/pr)²; straight line above the bubble point`, inputs: [{ sym: 'pwf', name: tx`flowing bottom-hole pressure`, kind: 'pressure' }], output: 'q', cls: 'computed', reference: tx`Vogel (1968), J. Pet. Tech. 20 (1), 83; joined to the straight line as in Ahmed, Reservoir Engineering Handbook, chapter 7`, limits: tx`Solution-gas drive, no skin in the original curve.`, status: 'approximation' })
register({ id: 'ipr.tubing', name: tx`Tubing pressure for one liquid`, equation: tx`pwf = pwh + ρ g D + f (L/d) ρ v²/2, f from Haaland (laminar 64/Re)`, inputs: [{ sym: 'd', name: tx`tubing inner diameter`, kind: 'dia', lo: 25, hi: 250 }], output: 'pwf', cls: 'computed', reference: tx`Darcy-Weisbach; Haaland (1983), J. Fluids Eng. 105, 89`, limits: tx`Liquid only. Gas coming out of the oil makes the column lighter and the well stronger than shown, so near or below the bubble point this is only a rough guide.`, status: 'approximation' })
