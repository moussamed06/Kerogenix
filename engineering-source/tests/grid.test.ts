import { describe, expect, it } from 'vitest'
import { type GridIn, problems, run, type Well } from '../src/res/grid'
import { DARCY } from '../src/res/ipr'
import { front, type Kr, recovery } from '../src/res/bl'
import { permMap } from '../src/res/perm'
import { json } from './helpers'
const kr: Kr = { swc: 0.2, sor: 0.25, krw: 0.4, kro: 0.9, nw: 2, no: 2 }
const base: GridIn = { nx: 20, ny: 20, dx: 25, dy: 25, h: 10, phi: 0.22, perm: new Float64Array(400).fill(200), kr, oil: { b: 1.25, c: 1.2e-4, mu: 2 }, water: { b: 1.02, c: 4.5e-5, mu: 0.5 }, cf: 5e-5, pref: 250, p0: 250, sw0: 0.2, pb: 1, wells: [], days: 1800, every: 30 }
const inj = (i: number, j: number, rate: number, bhp = 400): Well => ({ name: 'INJ', kind: 'inj', i, j, rw: 0.1, skin: 0, rate, bhp }), prod = (i: number, j: number, rate: number, bhp: number): Well => ({ name: 'PROD', kind: 'prod', i, j, rw: 0.1, skin: 0, rate, bhp })
const last = <T,>(a: T[]): T => a[a.length - 1]

describe('grid model: conservation and bounds', () => {
  it('conserves oil and water, keeps saturation inside its limits, on an uneven map with four wells', () => {
    const r = run({ ...base, nx: 24, ny: 16, perm: permMap('patchy', 24, 16, 300, 1.2, 5), wells: [inj(0, 0, 150), { ...inj(23, 15, 100), name: 'I2', from: 300 }, prod(23, 0, 130, 150), { ...prod(0, 15, 130, 150), name: 'P2' }] })
    expect(r.errO).toBeLessThan(1e-10); expect(r.errW).toBeLessThan(1e-10); /* immobile water is squeezed when the pressure rises: Sw may dip by Swc (cw + cf) dp, and no more */ const up = Math.max(...r.pr.flatMap((q) => [...q])) - 250; expect(r.swRange[0]).toBeGreaterThan(0.2 * (1 - 9.5e-5 * up) - 1e-6); expect(r.swRange[1]).toBeLessThan(0.75 + 1e-6); for (const s of r.steps) expect(Number.isFinite(s.p)).toBe(true)
  })
  it('is symmetric when the reservoir is', () => { const r = run({ ...base, wells: [inj(0, 0, 120), prod(19, 19, 1000, 200)], days: 600 }), s = last(r.sw); for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) expect(Math.abs(s[j * 20 + i] - s[i * 20 + j])).toBeLessThan(1e-5) })
  it('stays at rest without flow', () => { const r = run({ ...base, wells: [prod(3, 3, 0, 100)], days: 100 }); expect(last(r.steps).p).toBeCloseTo(250, 8); expect(last(r.steps).np).toBe(0) })
  it('keeps the well limits', () => { const r = run({ ...base, wells: [inj(0, 0, 5000, 300), prod(19, 19, 5000, 200)], days: 300 }); for (const s of r.steps.slice(1)) { expect(s.bhp[0]).toBeLessThanOrEqual(300 + 1e-6); expect(s.bhp[1]).toBeGreaterThanOrEqual(200 - 1e-6) } })
  it('says when the pressure falls below the bubble point', () => { const r = run({ ...base, pb: 200, wells: [prod(10, 10, 200, 60)], days: 600 }); expect(r.belowPb).not.toBeNull() })
  it('refuses impossible input with a reason', () => {
    expect(problems({ ...base, wells: [] }).join()).toMatch(/wells/); expect(problems({ ...base, wells: [prod(30, 0, 1, 100)] }).join()).toMatch(/outside/); expect(problems({ ...base, phi: 0, wells: [prod(0, 0, 1, 100)] }).join()).toMatch(/Porosity/)
    expect(problems({ ...base, pb: 300, wells: [prod(0, 0, 1, 100)] }).join()).toMatch(/bubble/); expect(problems({ ...base, wells: [prod(0, 0, 1, 260)] }).join()).toMatch(/below the reservoir/); expect(problems({ ...base, wells: [prod(0, 0, 1, 100), inj(0, 0, 1)] }).join()).toMatch(/shares/); expect(() => run({ ...base, days: NaN, wells: [prod(0, 0, 1, 100)] })).toThrow(/Duration/)
  })
})
describe('grid model against Buckley-Leverett', () => {
  const inc = 1e-8, line = (n: number, pv: number): { rf: number; tbt: number } => { const L = 500, q = 10, g: GridIn = { ...base, nx: n, ny: 1, dx: L / n, dy: 20, perm: new Float64Array(n).fill(500), oil: { b: 1, c: inc, mu: 2 }, water: { b: 1, c: inc, mu: 0.5 }, cf: 0, wells: [{ ...inj(0, 0, q, 1900), rw: 0.01 }, { ...prod(n - 1, 0, q, 1), rw: 0.01 }], p0: 250 }; const PV = L * 20 * 10 * 0.22; g.days = (pv * PV) / q; g.every = g.days / 200; const r = run(g), l = last(r.steps), k = r.steps.findIndex((s) => s.qw / (s.qo + s.qw) > 0.4); return { rf: l.np / PV, tbt: (r.steps[k].t * q) / PV } }
  it('converges to the exact recovery and breakthrough as the grid is refined', () => {
    const F = front(kr, 0.5, 2), exact = recovery(kr, 0.5, 2, 0.6).rpv, e = [25, 100, 400].map((n) => line(n, 0.6)), err = e.map((v) => Math.abs(v.rf - exact)); console.log('BL recovery error (pore volumes)', err.map((v) => v.toFixed(5)), 'breakthrough', e.map((v) => v.tbt.toFixed(3)), 'exact', F.tbt.toFixed(3))
    expect(err[1]).toBeLessThan(err[0] / 2); expect(err[2]).toBeLessThan(err[1] / 2); expect(err[2]).toBeLessThan(0.001); expect(Math.abs(e[2].tbt - F.tbt)).toBeLessThan(0.01)
  }, 30000)
})
describe('grid model against closed-form pressure solutions', () => {
  // one flowing phase: water saturation at connate, no injection
  const one: Kr = { ...kr, kro: 1 }, ct = 1.2e-4 * 0.8 + 4.5e-5 * 0.2 + 5e-5, B = 1.25, mu = 2
  it('closed square, pseudo-steady state (Dietz shape factor 30.88)', () => {
    const n = 21, D = 20, q = 1, k = 200, r = run({ ...base, nx: n, ny: n, dx: D, dy: D, kr: one, perm: new Float64Array(n * n).fill(k), wells: [prod(10, 10, q, 20)], days: 400, every: 100 }), l = last(r.steps), A = (n * D) ** 2
    const dp = ((q * B * mu) / (4 * Math.PI * DARCY * k * 10)) * Math.log((4 * A) / (1.781 * 30.8828 * 0.1 ** 2)); console.log('PSS drawdown', (l.p - l.bhp[0]).toFixed(3), 'exact', dp.toFixed(3)); expect(Math.abs((l.p - l.bhp[0]) / dp - 1)).toBeLessThan(0.01)
  })
  it('average pressure of the tank (compressibility balance)', () => { const r = run({ ...base, kr: one, wells: [prod(10, 10, 20, 20)], days: 400 }), l = last(r.steps), pv = 500 * 500 * 10 * 0.22; expect((250 - l.p) / ((l.np * B) / (pv * ct))).toBeCloseTo(1, 1) })
  it('early time: line source in an endless reservoir (exponential integral)', () => {
    const e1 = json<{ e1: { x: number; v: number }[] }>('res.json').e1, n = 59, D = 20, q = 20, k = 200, dd = (0.2 * 0 + DARCY * k) / (0.22 * mu * ct) // diffusivity, m2/d
    for (const { x, v } of e1.filter((q) => q.x >= 0.3 && q.x <= 1)) { const R = 6 * D, t = (R * R) / (4 * dd * x); const r = run({ ...base, nx: n, ny: n, dx: D, dy: D, kr: one, perm: new Float64Array(n * n).fill(k), wells: [prod(29, 29, q, 20)], days: t, every: t / 100 }); const got = 250 - last(r.pr)[29 * n + 35], want = ((q * B * mu) / (4 * Math.PI * DARCY * k * 10)) * v; console.log(`line source x=${x}`, got.toFixed(3), want.toFixed(3)); expect(Math.abs(got / want - 1)).toBeLessThan(0.05) }
  }, 30000)
})
describe('grid model against OPM Flow 2026.10', () => {
  type Case = { labels: string[]; params: number[][]; swat: number[]; pressure: number[] }
  const ref = json<{ perm: number[]; cases: Record<'bhp' | 'lrat', Case> }>('opm.json')
  for (const [name, w] of [['bhp', prod(19, 19, 1e4, 200)], ['lrat', prod(19, 19, 110, 100)]] as const) it(name, () => {
    const c = ref.cases[name], at = (l: string) => c.labels.indexOf(l), r = run({ ...base, perm: Float64Array.from(ref.perm), wells: [inj(0, 0, 120), w] })
    let eo = 0, ep = 0, ec = 0; for (const s of r.steps.slice(1)) { const q = c.params.find((v) => Math.abs(v[0] - s.t) < 0.01)!; eo = Math.max(eo, Math.abs(s.np - q[at('FOPT')]) / q[at('FOPT')]); let a = 0, m = 0; const K = r.steps.indexOf(s); r.pr[K].forEach((v, i) => { const o = 1 - r.sw[K][i]; a += v * o; m += o }); ep = Math.max(ep, Math.abs(a / m - q[at('FPR')])) /* FPR is weighted by the oil volume */; ec = Math.max(ec, Math.abs(s.qw / (s.qo + s.qw) - q[at('FWPR')] / (q[at('FOPR')] + q[at('FWPR')]))) }
    let es = 0; last(r.sw).forEach((v, i) => { es += Math.abs(v - c.swat[i]) / 400 }); let pm = 0; last(r.pr).forEach((v, i) => { pm = Math.max(pm, Math.abs(v - c.pressure[i])) })
    console.log(name, `max error: cumulative oil ${(100 * eo).toFixed(2)}%, average pressure ${ep.toFixed(2)} bar, water cut ${ec.toFixed(3)}; mean |dSw| ${es.toFixed(4)}, max |dp| ${pm.toFixed(2)} bar; ${r.nsteps} steps, ${r.ms.toFixed(0)} ms`)
    expect(eo).toBeLessThan(0.02); expect(ep).toBeLessThan(1.5) /* only on the days of breakthrough */; expect(pm).toBeLessThan(0.1); expect(es).toBeLessThan(0.01); expect(ec).toBeLessThan(0.05)
  }, 30000)
})
describe('speed', () => { it('50 by 50 cells, ten years', () => { const n = 50, r = run({ ...base, nx: n, ny: n, dx: 20, dy: 20, perm: permMap('patchy', n, n, 300, 1, 2), wells: [inj(0, 0, 300), prod(49, 49, 300, 150)], days: 3650 }); console.log(`2,500 cells, ${r.nsteps} steps, ${r.ms.toFixed(0)} ms`); expect(r.errO).toBeLessThan(1e-9) }, 60000) })
