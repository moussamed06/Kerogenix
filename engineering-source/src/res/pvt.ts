// Fluid properties from correlations. Published in field units: converted at the door (core/units.ts).
import { tx } from '../core/i18n'
import { register } from '../core/registry'
import { fromField, toField } from '../core/units'
export interface OilIn { api: number; gg: number; rs: number; t: number } // rs in m3/m3, t in degC
const F = (t: number) => toField('temp', t)
const oilSg = (api: number) => 141.5 / (api + 131.5)
/** Standing bubble-point pressure, bar. */
export function pbStanding({ api, gg, rs, t }: OilIn): number { const R = toField('gor', rs); if (!(R > 0)) return 1.01325; return fromField('pressure', Math.max(14.7, 18.2 * ((R / gg) ** 0.83 * 10 ** (0.00091 * F(t) - 0.0125 * api) - 1.4))) }
/** Standing formation volume factor at the bubble point. */
export function bobStanding({ api, gg, rs, t }: OilIn): number { return 0.9759 + 0.00012 * (toField('gor', rs) * Math.sqrt(gg / oilSg(api)) + 1.25 * F(t)) ** 1.2 }
/** Vasquez-Beggs compressibility of undersaturated oil, 1/bar. */
export function coVasquez(o: OilIn, p: number): number { return fromField('compr', (-1433 + 5 * toField('gor', o.rs) + 17.2 * F(o.t) - 1180 * o.gg + 12.61 * o.api) / (1e5 * toField('pressure', p))) }
/** Above the bubble point the oil shrinks with pressure: Bo = Bob (pb/p)^(co p), the exact integral of co = const/p. */
export function boAt(o: OilIn, p: number): number { const pb = pbStanding(o); const b = bobStanding(o); return p <= pb ? b : b * (pb / p) ** (coVasquez(o, p) * p) }
/** Beggs-Robinson viscosity at the bubble point and Vasquez-Beggs above it, mPa.s. */
export function muOil(o: OilIn, p: number): number {
  const R = toField('gor', o.rs), dead = 10 ** (10 ** (3.0324 - 0.02023 * o.api) * F(o.t) ** -1.163) - 1, live = 10.715 * (R + 100) ** -0.515 * dead ** (5.44 * (R + 150) ** -0.338), pb = pbStanding(o)
  if (p <= pb) return live
  const P = toField('pressure', p); return live * (p / pb) ** (2.6 * P ** 1.187 * Math.exp(-11.513 - 8.98e-5 * P))
}
/** Gas deviation factor: Dranchuk and Abou-Kassem fit of the Standing-Katz chart, with Sutton's pseudo-critical values. */
export function zFactor(gg: number, p: number, t: number): number { const T = F(t) + 459.67, tc = 169.2 + 349.5 * gg - 74 * gg * gg, pc = 756.8 - 131 * gg - 3.6 * gg * gg; return zReduced(toField('pressure', p) / pc, T / tc) }
export function zReduced(ppr: number, tpr: number): number {
  const A = [0.3265, -1.07, -0.5339, 0.01569, -0.05165, 0.5475, -0.7361, 0.1844, 0.1056, 0.6134, 0.721], [a1, a2, a3, a4, a5, a6, a7, a8, a9, a10, a11] = A
  const c1 = a1 + a2 / tpr + a3 / tpr ** 3 + a4 / tpr ** 4 + a5 / tpr ** 5, c2 = a6 + a7 / tpr + a8 / tpr ** 2, c3 = a9 * (a7 / tpr + a8 / tpr ** 2)
  const f = (r: number) => 1 + c1 * r + c2 * r * r - c3 * r ** 5 + a10 * (1 + a11 * r * r) * (r * r / tpr ** 3) * Math.exp(-a11 * r * r) - (0.27 * ppr) / (r * tpr)
  // f rises from minus infinity at r = 0; the first root is the gas root
  let lo = 1e-9, hi = 1e-9; const top = 3; while (hi < top && f(hi) < 0) { lo = hi; hi += 0.01 }
  if (hi >= top) return NaN
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m }
  return (0.27 * ppr) / (((lo + hi) / 2) * tpr)
}
/** Gas formation volume factor, reservoir m3 per standard m3 (1.01325 bar, 15 degC). */
export const bgas = (gg: number, p: number, t: number): number => ((1.01325 / p) * zFactor(gg, p, t) * (t + 273.15)) / 288.15
const OIL = [{ sym: 'API', name: tx`stock-tank oil gravity`, kind: 'none' as const, lo: 16, hi: 58 }, { sym: 'γg', name: tx`gas gravity (air = 1)`, kind: 'none' as const, lo: 0.56, hi: 1.2 }, { sym: 'Rs', name: tx`dissolved gas`, kind: 'gor' as const, lo: 3.6, hi: 254 }, { sym: 'T', name: tx`reservoir temperature`, kind: 'temp' as const, lo: 38, hi: 126 }]
register({ id: 'pvt.pb', name: tx`Bubble-point pressure, Standing`, equation: tx`pb = 18.2 [(Rs/γg)^0.83 · 10^(0.00091 T − 0.0125 API) − 1.4] (psi, scf/STB, °F)`, inputs: OIL, output: 'pb', cls: 'estimated', reference: tx`Standing (1947); constants as in Ahmed, Reservoir Engineering Handbook`, limits: tx`Fitted to Californian oils. Errors of 5 to 20% are normal; a laboratory measurement always wins.`, status: 'approximation' })
register({ id: 'pvt.bo', name: tx`Oil formation volume factor, Standing and Vasquez-Beggs`, equation: tx`Bob = 0.9759 + 0.00012 [Rs (γg/γo)^0.5 + 1.25 T]^1.2; above pb: Bo = Bob (pb/p)^(co p), co = (−1433 + 5 Rs + 17.2 T − 1180 γg + 12.61 API) / (10⁵ p)`, inputs: OIL, output: tx`Bo, reservoir volume per surface volume`, cls: 'estimated', reference: tx`Standing (1947); Vasquez and Beggs (1980)`, limits: tx`Black oil only. The separator-gas correction of Vasquez and Beggs is left out.`, status: 'approximation' })
register({ id: 'pvt.muo', name: tx`Oil viscosity, Beggs-Robinson and Vasquez-Beggs`, equation: tx`μod = 10^(10^(3.0324 − 0.02023 API) T^−1.163) − 1; μob = 10.715 (Rs+100)^−0.515 μod^(5.44 (Rs+150)^−0.338); above pb: μob (p/pb)^(2.6 p^1.187 e^(−11.513 − 8.98·10⁻⁵ p))`, inputs: OIL, output: 'μo, mPa·s', cls: 'estimated', reference: tx`Beggs and Robinson (1975); Vasquez and Beggs (1980)`, limits: tx`Viscosity is the least certain correlation of all: measure it when it matters.`, status: 'approximation' })
register({ id: 'pvt.z', name: tx`Gas deviation factor, Dranchuk and Abou-Kassem`, equation: tx`11-constant equation of state for reduced density, pseudo-critical values from gas gravity (Sutton)`, inputs: [{ sym: 'γg', name: tx`gas gravity (air = 1)`, kind: 'none', lo: 0.57, hi: 1.68 }, { sym: 'p', name: tx`pressure`, kind: 'pressure', lo: 1, hi: 1000 }, { sym: 'T', name: tx`temperature`, kind: 'temp', lo: 20, hi: 200 }], output: 'z', cls: 'estimated', reference: tx`Dranchuk and Abou-Kassem (1975); Sutton (1985)`, limits: tx`Sweet gas: H2S and CO2 are not corrected for. Reduced pressure 0.2 to 30, reduced temperature 1 to 3.`, status: 'approximation' })
