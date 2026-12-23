import { describe, expect, it } from 'vitest'
import { bgas, boAt, bobStanding, coVasquez, muOil, pbStanding, zFactor, zReduced } from '../src/res/pvt'
import { fromField, toField } from '../src/core/units'
import { ceff, gasPressure, gasPz, havlenaOdeh, tankPressure, volumetric } from '../src/res/mbal'
import { DARCY, inflow, operating, pi, tubing, vogel } from '../src/res/ipr'
import { dfw, front, fw, type Kr, mobility, profile, recovery } from '../src/res/bl'
import { json } from './helpers'
const psi = (v: number) => fromField('pressure', v)
describe('fluid correlations against published examples', () => {
  // calcbaseonline.com, Vasquez-Beggs oil compressibility example: 35 API, 600 scf/STB, gas 0.75, 200 F
  const o = { api: 35, gg: 0.75, rs: fromField('gor', 600), t: fromField('temp', 200) }
  it('bubble point, volume factor, compressibility', () => { expect(toField('pressure', pbStanding(o))).toBeCloseTo(2569.51, 1); expect(bobStanding(o)).toBeCloseTo(1.3489, 4); expect(toField('compr', coVasquez(o, psi(3000))) * 1e6).toBeCloseTo(15.211, 2); expect(bobStanding(o) * Math.exp(coVasquez(o, psi(3000)) * (pbStanding(o) - psi(3000)))).toBeCloseTo(1.3401, 3) /* the example keeps co constant */; expect(boAt(o, psi(3000))).toBeCloseTo(1.3394, 4) /* exact integral of the same co */ })
  it('viscosity rises above the bubble point and is continuous at it', () => { const pb = pbStanding(o); expect(muOil(o, pb * 1.0001)).toBeCloseTo(muOil(o, pb), 4); expect(muOil(o, pb + 100)).toBeGreaterThan(muOil(o, pb)) })
})
describe('gas', () => {
  const ref = json<{ z: { ppr: number; tpr: number; z: number }[]; methane: { p: number; t: number; z: number }[] }>('res.json')
  it('solves the published equation (independent root finder)', () => { for (const q of ref.z) expect(zReduced(q.ppr, q.tpr)).toBeCloseTo(q.z, 6) })
  it('stays within 3% of the reference equation of state for methane (CoolProp)', () => { for (const q of ref.methane) expect(Math.abs(zFactor(0.5539, q.p, q.t) / q.z - 1), `${q.p} bar ${q.t} C`).toBeLessThan(0.03) })
  it('p/z gives back the gas in place', () => { const pts = [0, 0.1, 0.25, 0.4].map((f) => ({ gp: f * 5e9, p: gasPressure(0.65, 90, 300, 5e9, f * 5e9) })), f = gasPz(0.65, 90, pts); expect(f.giip / 5e9).toBeCloseTo(1, 6); expect(bgas(0.65, 300, 90)).toBeLessThan(0.005) })
})
describe('material balance', () => {
  const t = { ooip: 1e6, boi: 1.3, co: 2e-4, cw: 4.5e-5, cf: 6e-5, sw: 0.25, bw: 1.02, pi: 300 }
  it('volumes', () => expect(volumetric(1e6, 10, 0.2, 0.25, 1.25)).toBeCloseTo(1.2e6, 6))
  it('satisfies its own balance and holds pressure under full replacement', () => { const p = tankPressure(t, 5000), bo = 1.3 * (1 + 2e-4 * (300 - p)); expect(1e6 * 1.3 * ceff(t) * (300 - p)).toBeCloseTo(5000 * bo, 4); expect(tankPressure(t, 1000, 0, 1300 / 1.02)).toBeCloseTo(300, 3) })
  it('Havlena-Odeh finds the oil in place', () => { const dp = [10, 20, 40], Et = dp.map((d) => 1.3 * ceff(t) * d); expect(havlenaOdeh(Et.map((e) => e * 1e6), Et).n).toBeCloseTo(1e6, 3) })
})
describe('inflow', () => {
  it('Darcy constant', () => expect(DARCY).toBeCloseTo(8.527e-3, 6))
  // Ahmed, Reservoir Engineering Handbook, examples 7-2 and 7-5
  it('Vogel example', () => { const p = 2500, qm = 350 / (1 - 0.2 * (2000 / p) - 0.8 * (2000 / p) ** 2); const q = 1067.1; for (const [pw, r] of [[2200, 218.2], [1500, 631.7], [1000, 845.1], [500, 990.3], [0, 1067.1]]) expect(vogel(q, p, pw)).toBeCloseTo(r, 0); expect(qm).toBeGreaterThan(0); for (const [pw, r] of [[1800, 255], [1500, 418], [500, 776]]) expect(Math.abs(vogel(849, 2200, pw) - r)).toBeLessThan(3) })
  it('joins smoothly at the bubble point', () => { const J = 10, e = 1e-4; expect((inflow(J, 300, 200, 200 - e) - inflow(J, 300, 200, 200)) / e).toBeCloseTo(J, 2); expect(inflow(J, 300, 200, 320)).toBe(0) })
  it('gives the field-unit textbook index', () => { const w = { k: 100, h: 20 * 0.3048, mu: 2, bo: 1.2, re: 745 * 0.3048, rw: 0.25 * 0.3048, skin: 0 }; expect(toField('pi', pi(w))).toBeCloseTo((0.00708 * 100 * 20) / (2 * 1.2 * (Math.log(745 / 0.25) - 0.75)), 3) })
  it('tubing: static head, friction and the operating point', () => { const t = { depth: 2500, length: 3000, id: 100, rho: 0.75, mu: 0.8, whp: 20, rough: 0.045 }; expect(tubing(t, 0)).toBeCloseTo(20 + (750 * 9.80665 * 2500) / 1e5, 9); const o = operating(15, 320, 150, t); expect(tubing(t, o.q)).toBeCloseTo(o.pwf, 6); expect(inflow(15, 320, 150, o.pwf)).toBeCloseTo(o.q, 9); expect(operating(15, 150, 100, t).q).toBeNaN() })
})
describe('tubing friction', () => it('within 2% of the friction pressure with the Colebrook factor solved exactly (scipy)', () => { const t = { depth: 2500, length: 3000, id: 100, rho: 0.75, mu: 0.8, whp: 20, rough: 0.045 }, z = tubing(t, 0); for (const { q, p } of json<{ tubing: { q: number; p: number }[] }>('res.json').tubing) expect(Math.abs((tubing(t, q) - z) / (p - z) - 1), String(q)).toBeLessThan(0.02) }))
describe('Buckley-Leverett', () => {
  // munaihub.com, waterflood example: Swi .22, Sor .25, kro' .85, krw' .25, no 2.5, nw 3, oil 3.0 and water 0.5 mPa.s
  const k: Kr = { swc: 0.22, sor: 0.25, kro: 0.85, krw: 0.25, no: 2.5, nw: 3 }, w = 0.5, o = 3
  it('front, breakthrough and mobility ratio', () => { const f = front(k, w, o); expect(mobility(k, w, o)).toBeCloseTo(1.76, 2); expect(f.sf).toBeCloseTo(0.564, 2); expect(f.ff).toBeCloseTo(0.869, 2); expect(f.savg).toBeCloseTo(0.616, 2); expect(f.tbt).toBeCloseTo(0.396, 2); const g = front(k, w, 1.2); expect(g.sf).toBeCloseTo(0.617, 2); expect(g.tbt).toBeCloseTo(0.439, 2) })
  it('front is a tangent and the slope is exact', () => { const f = front(k, w, o), e = 1e-6; expect(dfw(k, w, o, f.sf)).toBeCloseTo(f.slope, 4); expect((fw(k, w, o, 0.5 + e) - fw(k, w, o, 0.5 - e)) / (2 * e)).toBeCloseTo(dfw(k, w, o, 0.5), 6) })
  it('recovery is continuous, never exceeds the movable oil and equals the area of the profile', () => { const F = front(k, w, o); expect(recovery(k, w, o, F.tbt * 1.0001).rpv).toBeCloseTo(F.tbt, 3); expect(recovery(k, w, o, 500).rf).toBeLessThan((1 - 0.25 - 0.22) / 0.78); const p = profile(k, w, o, 0.3, 4000); let a = 0; for (let i = 1; i < p.x.length; i++) a += Math.abs(p.x[i] - p.x[i - 1]) * ((p.s[i] + p.s[i - 1]) / 2 - 0.22); expect(a).toBeCloseTo(0.3, 3) })
})

