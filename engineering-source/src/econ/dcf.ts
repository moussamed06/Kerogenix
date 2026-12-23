// Discounted cash flow of one plan. All money is in million US dollars of today; volumes are in m³ at the surface.
import { tx } from '../core/i18n'
import { register } from '../core/registry'
import { YEAR } from '../res/plan'
export const BBL = 1 / 0.158987294928 // barrels in a m³
export interface Econ {
  price: number; perOil: number; perWater: number; perInj: number; fixed: number; well: number; plant: number; end: number
  royalty: number; tax: number; disc: number; dep: number; stop: boolean
  co2Up: number; co2Burn: number; co2Price: number
}
/** Prices per barrel, fractions for rates. Round, invented values for practice, except the two emission factors. */
export const ECON: Econ = { price: 70, perOil: 6, perWater: 1, perInj: 0.5, fixed: 4, well: 12, plant: 40, end: 10, royalty: 0.1, tax: 0.3, disc: 0.1, dep: 8, stop: true, co2Up: 6.7, co2Burn: 0.43, co2Price: 0 }
export const ECON_BOUNDS: Partial<Record<keyof Econ, [number, number]>> = { price: [0, 1000], perOil: [0, 500], perWater: [0, 100], perInj: [0, 100], fixed: [0, 10000], well: [0, 1000], plant: [0, 100000], end: [0, 100000], royalty: [0, 0.9], tax: [0, 0.95], disc: [0, 0.5], dep: [1, 40], co2Up: [0, 1000], co2Burn: [0, 2], co2Price: [0, 1000] }
export interface Vol { oil: number[]; water: number[]; inj: number[]; frac: number[] } // per year, m³; frac: share of the year that is covered
export interface Curve3 { t: number; np: number; wp: number; wi: number }
/** Yearly volumes from the cumulative curves, by straight lines between report times. */
export function yearly(s: readonly Curve3[]): Vol {
  const end = s[s.length - 1].t / YEAR, n = Math.ceil(end - 1e-9), v: Vol = { oil: [], water: [], inj: [], frac: [] }
  const at = (y: number, k: 'np' | 'wp' | 'wi') => { const t = Math.min(y, end) * YEAR; let i = 1; while (i < s.length - 1 && s[i].t < t) i++; const a = s[i - 1], b = s[i]; return a[k] + ((b[k] - a[k]) * Math.min(1, (t - a.t) / (b.t - a.t))) }
  for (let y = 0; y < n; y++) { v.oil.push(at(y + 1, 'np') - at(y, 'np')); v.water.push(at(y + 1, 'wp') - at(y, 'wp')); v.inj.push(at(y + 1, 'wi') - at(y, 'wi')); v.frac.push(Math.min(1, end - y)) }
  return v
}
export interface Row { year: number; oil: number; revenue: number; royalty: number; opex: number; capex: number; tax: number; net: number; pv: number; cum: number }
export interface Result { rows: Row[]; npv: number; irr: number; signs: number; payback: number; capex: number; undiscounted: number; oil: number; lastYear: number; up: number; burn: number; flows: { t: number; v: number }[] }
export const npvOf = (flows: { t: number; v: number }[], r: number) => flows.reduce((a, f) => a + f.v * (1 + r) ** -f.t, 0)
/** Internal rate of return: the rate nearest to zero at which the present value falls from above to below zero. A closing cost at the
 *  end can add a second, meaningless rate where it rises instead; that one is passed over. Searched between −90% and 1000%. */
export function irrOf(flows: { t: number; v: number }[]): number {
  let best = NaN, r0 = -0.9, a = npvOf(flows, r0)
  for (let i = 1; i <= 600; i++) { const r1 = 0.1 * (110 ** (i / 600)) - 1, b = npvOf(flows, r1); if (a > 0 && b <= 0) { let lo = r0, hi = r1; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (npvOf(flows, m) > 0) lo = m; else hi = m } if (!(Math.abs(lo) > Math.abs(best))) best = lo } r0 = r1; a = b }
  return best
}
/** `wells`: the year in which each well starts. Money spent at the start of a year is discounted to that moment, a year's income to its middle. */
export function dcf(e: Econ, v: Vol, wells: readonly number[]): Result {
  const N = v.oil.length, B = BBL / 1e6, capex = Array.from({ length: N }, (_, y) => e.well * wells.filter((w) => Math.floor(w) === y).length + (y === 0 ? e.plant : 0))
  const up = v.oil.map((q) => (q * BBL * e.co2Up) / 1000) // t CO2
  const rev = v.oil.map((q) => q * B * e.price), roy = rev.map((q) => q * e.royalty), opex = v.oil.map((q, y) => q * B * e.perOil + v.water[y] * B * e.perWater + v.inj[y] * B * e.perInj + e.fixed * v.frac[y] + (up[y] * e.co2Price) / 1e6)
  let last = N - 1; if (e.stop) { while (last > 0 && rev[last] - roy[last] - opex[last] <= 0 && !capex.slice(last).some((q) => q > 0)) last-- }
  const rows: Row[] = [], flows: { t: number; v: number }[] = []; let carry = 0, cum = 0, pay = NaN, tot = 0, before = 0
  for (let y = 0; y <= last; y++) {
    let dep = 0; for (let z = 0; z <= y; z++) if (y - z < Math.round(e.dep)) dep += (capex[z] / Math.round(e.dep)) * (y === last ? Math.round(e.dep) - (y - z) : 1) // what is left is written off when the field closes
    const base = rev[y] - roy[y] - opex[y] - dep + carry, tax = Math.max(0, base) * e.tax; carry = Math.min(0, base)
    const income = rev[y] - roy[y] - opex[y] - tax, end = y === last ? e.end : 0, f = v.frac[y]
    if (capex[y]) flows.push({ t: y, v: -capex[y] }); flows.push({ t: y + f / 2, v: income }); if (end) flows.push({ t: y + f, v: -end })
    const pv = -capex[y] * (1 + e.disc) ** -y + income * (1 + e.disc) ** -(y + f / 2) - end * (1 + e.disc) ** -(y + f); cum += pv
    before = tot - capex[y]; const after = before + income; if (Number.isNaN(pay) && after >= 0 && before < 0) pay = y - (f * before) / income; else if (after < 0) pay = NaN; tot = after - end
    rows.push({ year: y + 1, oil: v.oil[y], revenue: rev[y], royalty: roy[y], opex: opex[y], capex: capex[y] + end, tax, net: income - capex[y] - end, pv, cum })
  }
  let signs = 0, s = 0; for (const f of [...flows].sort((a, b) => a.t - b.t)) { const k = Math.sign(f.v); if (k && s && k !== s) signs++; if (k) s = k }
  const oil = rows.reduce((a, r) => a + r.oil, 0)
  return { rows, npv: cum, irr: irrOf(flows), signs, payback: capex.some((q) => q > 0) ? pay : 0, capex: capex.slice(0, last + 1).reduce((a, b) => a + b, 0), undiscounted: tot, oil, lastYear: last + v.frac[last], up: up.slice(0, last + 1).reduce((a, b) => a + b, 0), burn: oil * BBL * e.co2Burn, flows }
}
/** The oil price at which the plan just earns the discount rate. */
export function breakEven(e: Econ, v: Vol, wells: readonly number[]): number { const f = (price: number) => dcf({ ...e, price }, v, wells).npv; let lo = 0, hi = 1000; if (f(hi) < 0 || f(lo) > 0) return NaN; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m } return (lo + hi) / 2 }
export interface Swing { name: string; low: number; high: number }
/** One input at a time, down and up by the share `by`; the widest change comes first. */
export const MONEY: [string, (keyof Econ)[]][] = [[tx`Oil price`, ['price']], [tx`Wells and plant`, ['well', 'plant']], [tx`Running costs`, ['perOil', 'perWater', 'perInj', 'fixed']], [tx`Discount rate`, ['disc']], [tx`Tax and royalty`, ['tax', 'royalty']]]
export function tornado(e: Econ, v: Vol, wells: readonly number[], by: number): Swing[] { const at = (ks: (keyof Econ)[], s: number) => { const q = { ...e }; for (const k of ks) (q[k] as number) = Math.min(ECON_BOUNDS[k]?.[1] ?? Infinity, (e[k] as number) * (1 + s)); return dcf(q, v, wells).npv }; return MONEY.map(([name, ks]) => ({ name, low: at(ks, -by), high: at(ks, by) })) }
export const widest = (s: Swing[]) => [...s].sort((a, b) => Math.abs(b.high - b.low) - Math.abs(a.high - a.low))
register({ id: 'econ.npv', name: tx`Net present value`, equation: tx`NPV = Σ CFt / (1 + r)^t; spending at the start of a year, a year’s income at its middle, the closing cost at the end of the last year`, inputs: [{ sym: 'CFt', name: tx`net cash flow`, kind: 'none' }, { sym: 'r', name: tx`yearly discount rate`, kind: 'fraction', lo: 0, hi: 0.3 }], output: tx`NPV, rate of return, payback time`, cls: 'computed', reference: tx`Standard discounted cash flow; mid-year convention. Checked against an independent calculation in Python with numpy-financial`, limits: tx`Money of today, without inflation. One simple tax: a royalty on sales and a tax on profit after straight-line depreciation; losses are carried forward; spending not yet written off is deducted in the last year; the closing cost gives no tax relief. Real contracts differ from country to country.`, status: 'approximation' })
register({ id: 'econ.co2', name: tx`Carbon dioxide`, equation: tx`producing: barrels × kg per barrel; burning: barrels × t per barrel`, inputs: [], output: 't CO₂', cls: 'estimated', reference: tx`Producing: 6.7 kg CO₂ per barrel of oil equivalent, average of the Norwegian shelf in 2024 (Offshore Norge). Burning: 0.43 t CO₂ per barrel of crude (US EPA, Greenhouse Gas Equivalencies)`, limits: tx`Averages of others, not of this plan. Water injection and old fields need far more energy per barrel. Carbon dioxide only; methane is not included.`, status: 'approximation' })
