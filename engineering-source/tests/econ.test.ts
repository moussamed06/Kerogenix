import { describe, expect, it } from 'vitest'
import { breakEven, dcf, ECON, type Econ, irrOf, npvOf, tornado, widest, yearly } from '../src/econ/dcf'
import { FLOW, fluid, gridOf, PATTERNS, planProblems, cleanWells, tankOf, totals, YEAR } from '../src/res/plan'
import { run } from '../src/res/grid'
import { json } from './helpers'
interface Case { in: Record<string, number>; vol: { oil: number[]; water: number[]; inj: number[] }; wells: number[]; last: number; out: { npv: number; irr: number | null; sum: number } }
const E = (c: Case): Econ => ({ ...ECON, stop: false, price: c.in.price, perOil: c.in.per_oil, perWater: c.in.per_water, perInj: c.in.per_inj, fixed: c.in.fixed, well: c.in.well, plant: c.in.plant, end: c.in.end, royalty: c.in.royalty, tax: c.in.tax, disc: c.in.disc, dep: c.in.dep }), V = (c: Case) => ({ ...c.vol, frac: c.vol.oil.map((_, i) => (i === c.vol.oil.length - 1 ? c.last : 1)) })
describe('cash flow', () => {
  const cases = json<Case[]>('econ.json')
  it('equals an independent Python calculation with numpy-financial', () => { for (const c of cases) { const r = dcf(E(c), V(c), c.wells); expect(r.npv).toBeCloseTo(c.out.npv, 8); if (c.out.irr !== null) expect(r.irr).toBeCloseTo(c.out.irr, 6); expect(r.undiscounted).toBeCloseTo(c.out.sum, 8); expect(npvOf(r.flows, c.in.disc)).toBeCloseTo(r.npv, 8) } })
  it('textbook annuity: 100 a year for 5 years at 10% is worth 379.08', () => expect(npvOf([1, 2, 3, 4, 5].map((t) => ({ t, v: 100 })), 0.1)).toBeCloseTo(379.08, 2))
  it('no return exists without income', () => expect(irrOf([{ t: 0, v: -5 }, { t: 1, v: -1 }])).toBeNaN())
  it('break-even price gives a value of zero, payback lies where the sum turns positive', () => { const c = cases[2], e = E(c), p = breakEven(e, V(c), c.wells); expect(Math.abs(dcf({ ...e, price: p }, V(c), c.wells).npv)).toBeLessThan(1e-6); const r = dcf(e, V(c), c.wells); let s = 0; for (const q of r.rows.slice(0, Math.floor(r.payback))) s += q.net; expect(s).toBeLessThan(0); expect(s + r.rows[Math.floor(r.payback)].net).toBeGreaterThan(0) })
  it('stopping when the field no longer pays never lowers the running income', () => { const c = cases[3], e = { ...E(c), price: 40, end: 0 }, a = dcf(e, V(c), [0, 0]), b = dcf({ ...e, stop: true }, V(c), [0, 0]); expect(b.lastYear).toBeLessThan(a.lastYear); expect(b.undiscounted).toBeGreaterThan(a.undiscounted) })
  it('sensitivity: price matters most here and moves the right way', () => { const c = cases[2], s = widest(tornado(E(c), V(c), c.wells, 0.2)); expect(s[0].name).toBe('Oil price'); expect(s[0].high).toBeGreaterThan(s[0].low); expect(s.find((q) => q.name === 'Wells and plant')!.high).toBeLessThan(s.find((q) => q.name === 'Wells and plant')!.low) })
  it('yearly volumes add up, also with a part year', () => { const s = Array.from({ length: 31 }, (_, i) => ({ t: i * 30, np: i * i, wp: i, wi: 2 * i })), v = yearly(s); expect(v.oil.length).toBe(3); expect(v.oil.reduce((a, b) => a + b, 0)).toBeCloseTo(900, 9); expect(v.frac[2]).toBeCloseTo(900 / YEAR - 2, 9) })
})
describe('plans', () => {
  it('every ready pattern runs with the starting values, balances, and agrees with the tank on oil in place', () => { for (const [k, q] of Object.entries(PATTERNS)) { const p = { name: k, flow: { ...FLOW, n: 15 }, wells: q.wells }; expect(planProblems(p)).toEqual([]); const r = run(gridOf(p.flow, p.wells)), t = totals(r); expect(r.errO).toBeLessThan(1e-9); expect(r.ooip / tankOf(p.flow).ooip).toBeCloseTo(1, 9); expect(t.ok, k).toBe(true); console.log(k, `RF ${(100 * t.rf).toFixed(1)}%, water cut ${(100 * t.cut).toFixed(0)}%, breakthrough ${t.breakthrough.toFixed(1)} y, p ${t.p.toFixed(0)} bar, ${r.nsteps} steps, ${r.ms.toFixed(0)} ms`) } }, 60000)
  it('refuses a reservoir below its bubble point and wells that never start', () => { expect(planProblems({ name: '', flow: { ...FLOW, p0: 100 }, wells: PATTERNS.one.wells }).join()).toMatch(/bubble point/); expect(planProblems({ name: '', flow: FLOW, wells: [] }).join()).toMatch(/producer/); expect(planProblems({ name: '', flow: FLOW, wells: [{ kind: 'prod', x: 0, y: 0, from: 20 }] }).join()).toMatch(/year 0/); expect(planProblems({ name: '', flow: { ...FLOW, phi: NaN }, wells: PATTERNS.one.wells }).length).toBeGreaterThan(0) })
  it('keeps only sound wells from a file', () => expect(cleanWells([{ kind: 'prod', x: 0.5, y: 0.5, from: 0 }, { kind: 'x' }, null, { kind: 'inj', x: 3, y: 0, from: 0 }]).length).toBe(1))
  it('fluid', () => { const q = fluid(FLOW); console.log(q); expect(q.pb).toBeLessThan(FLOW.bhpP) })
})
