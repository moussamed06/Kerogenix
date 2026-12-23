import { describe, expect, it } from 'vitest'
import { gammaIndex, permeability, phiDensity, porosity, rwAt, swRaw, VSH } from '../src/petro/methods'
import { DEFAULTS, evaluate, validate, weights } from '../src/petro/evaluate'
import { porPerm, scanShift, syntheticCore } from '../src/petro/core'
import { curve, tvdAt } from '../src/core/dataset'
import { linfit, summary } from '../src/core/stats'
import { methods } from '../src/core/registry'
import { cv, log, volve } from './helpers'

describe('published worked examples', () => {
  // reservoir-risk-solutions.com, "Shale volume from gamma ray" (after Asquith and Krygowski): 30/120 API lines, reading 66
  it('shale volume', () => { const i = gammaIndex(66, 30, 120); expect(i).toBeCloseTo(0.4, 12); expect(VSH.larionov_tertiary(i)).toBeCloseTo(0.149, 3); expect(VSH.larionov_older(i)).toBeCloseTo(0.245, 3); expect(VSH.clavier(i)).toBeCloseTo(0.227, 3); expect(VSH.steiber(i)).toBeCloseTo(0.182, 3) })
  // campetro.com, Indonesian equation page: Rt 10, Rw 0.05, phi 0.18, Rcl 2.5, a 1, m 2, n 2
  it('water saturation', () => {
    const p = { rt: 10, phi: 0.18, rw: 0.05, a: 1, m: 2, n: 2, rsh: 2.5 }
    expect(swRaw('archie', { ...p, vsh: 0 })).toBeCloseTo(0.393, 3)
    for (const [v, ind, sim] of [[0.2, 0.332, 0.336], [0.4, 0.285, 0.288], [0.6, 0.254, 0.249]]) { expect(swRaw('indonesia', { ...p, vsh: v })).toBeCloseTo(ind, 3); expect(swRaw('simandoux', { ...p, vsh: v })).toBeCloseTo(sim, 3) }
    for (const [n, s] of [[1.8, 0.269], [2, 0.306], [2.2, 0.341]]) expect(swRaw('indonesia', { ...p, vsh: 0.3, n })).toBeCloseTo(s, 3)
    expect(swRaw('simandoux', { rt: 30, phi: 0.18, rw: 0.5, a: 1, m: 2, n: 2, rsh: 3, vsh: 0.3 })).toBeCloseTo(0.282, 3)
  })
  // ogbonlab.com, "The Timur and Tixier estimators": phi 0.2, Swi 0.2 gives 180 and 100 mD
  it('permeability', () => { expect(permeability('timur', 0.2, 0.2)).toBeCloseTo(180, 0); expect(permeability('tixier', 0.2, 0.2)).toBeCloseTo(100, 6); expect(permeability('coates', 0.2, 0.2)).toBeCloseTo(256, 6) })
})
describe('equations hold together', () => {
  it('shaly-sand equations become Archie in clean rock', () => { for (const n of [1.8, 2, 2.45]) { const p = { rt: 20, phi: 0.2, rw: 0.04, a: 1, m: 1.9, n, vsh: 0, rsh: 3 }, a = swRaw('archie', p); expect(swRaw('indonesia', p)).toBeCloseTo(a, 9); expect(swRaw('simandoux', p)).toBeCloseTo(a, 9) } })
  it('Simandoux satisfies its own equation when n is not 2', () => { const p = { rt: 6, phi: 0.18, rw: 0.05, a: 1, m: 2, n: 2.4, vsh: 0.3, rsh: 2 }, s = swRaw('simandoux', p); expect((p.phi ** 2 * s ** 2.4) / 0.05 + (0.3 / 2) * s).toBeCloseTo(1 / 6, 10) })
  it('water resistivity falls with heat', () => expect(rwAt(0.07, 20, 111)).toBeCloseTo((0.07 * 41.5) / 132.5, 12))
  it('missing in, missing out', () => { expect(phiDensity(NaN, 2.65, 1)).toBeNaN(); expect(porosity('dn_mean', 0.2, NaN)).toBeNaN(); expect(swRaw('archie', { rt: -1, phi: 0.2, rw: 0.05, a: 1, m: 2, n: 2, vsh: 0, rsh: 3 })).toBeNaN(); expect(permeability('timur', 0.2, 0)).toBeNaN() })
  it('every method states its reference and limits', () => { expect(methods().length).toBeGreaterThan(18); for (const m of methods()) { expect(m.reference.length, m.id).toBeGreaterThan(10); expect(m.limits.length, m.id).toBeGreaterThan(10) } })
})
describe('net pay', () => {
  // 10 m of sand (porosity 0.25 by density, Rt 100) over 10 m of shale, one sample per metre at mid-depth
  const x = Array.from({ length: 20 }, (_, i) => 1000.5 + i), sand = (i: number) => i < 10
  const d = log(x, [cv('GR', x.map((_, i) => (sand(i) ? 20 : 120))), cv('RHOB', x.map((_, i) => (sand(i) ? 2.65 - 0.25 * 1.65 : 2.5))), cv('NPHI', x.map((_, i) => (sand(i) ? 0.25 : 0.35))), cv('RT', x.map((_, i) => (sand(i) ? 100 : 3)))])
  const p = { ...DEFAULTS, top: 1000, base: 1020 }
  it('gives the hand-worked answer', () => { const r = evaluate(d, p).pay; expect(r.gross).toBeCloseTo(20, 9); expect(r.netRes).toBeCloseTo(10, 9); expect(r.pay).toBeCloseTo(10, 9); expect(r.ntg).toBeCloseTo(0.5, 9); expect(r.phi).toBeCloseTo(0.25, 9); expect(r.sw).toBeCloseTo(Math.sqrt(0.05 / (0.0625 * 100)), 9); expect(r.hcpt).toBeCloseTo(10 * 0.25 * (1 - r.sw), 9); expect(r.vertical).toBe(false) })
  it('uses true vertical thickness when there is a path', () => { const r = evaluate({ ...d, path: [[0, 0], [900, 900], [1100, 1000]] }, p).pay; expect(r.gross).toBeCloseTo(10, 9); expect(r.pay).toBeCloseTo(5, 9); expect(r.vertical).toBe(true); expect(r.phi).toBeCloseTo(0.25, 9) })
  it('does not count a gap as rock', () => expect(weights(Float64Array.of(1, 2, 3, 50, 51), 0, 100).reduce((a, b) => a + b)).toBeCloseTo(5, 9))
  it('refuses impossible parameters', () => { expect(validate({ ...p, base: 900 }).length).toBe(1); expect(validate({ ...p, grClean: 130 }).length).toBe(1); expect(validate({ ...p, m: NaN }).length).toBeGreaterThan(0); expect(() => evaluate(d, { ...p, rw: 0 })).toThrow(/resistivity/) })
  it('leaves the original curves untouched', () => { const e = evaluate(d, p); expect(curve(e.data, 'GR')).toBe(curve(d, 'GR')); expect(curve(e.data, 'K_calc')!.cls).toBe('estimated'); expect(curve(e.data, 'SW_calc')!.cls).toBe('computed') })
})
describe('core-log integration', () => {
  const x = Array.from({ length: 800 }, (_, i) => 2000 + i * 0.1), l = log(x, [cv('PHI', x.map((v) => 0.18 + 0.06 * Math.sin(v * 0.9) + 0.03 * Math.sin(v * 2.3)))])
  it('finds the hidden depth error of the practice core', () => { const c = syntheticCore(l, 'PHI', 2010, 2060); expect(c.curves.every((q) => q.cls === 'illustrative')).toBe(true); expect(scanShift(c, 'CPOR', l, 'PHI').best).toBeCloseTo(1.8, 1) })
  it('recovers a line it was given', () => { const p = Float64Array.from({ length: 30 }, (_, i) => 0.1 + i * 0.005); const f = porPerm(p, p.map((v) => 10 ** (-1.5 + 17 * v))); expect(f.slope).toBeCloseTo(17, 9); expect(f.intercept).toBeCloseTo(-1.5, 9) })
  it('refuses a core that does not overlap', () => { const c = syntheticCore(l, 'PHI', 2010, 2060); expect(() => scanShift({ ...c, index: { ...c.index, data: c.index.data.map((v) => v + 5000) } }, 'CPOR', l, 'PHI')).toThrow(/too few/) })
})
describe('real Volve data', () => {
  const N = () => volve()
  // Equinor's own curves are an independent answer: their software, their parameters. Parameters as quoted in the literature.
  it('reproduces Equinor’s water saturation from Equinor’s porosity', async () => {
    for (const w of ['F-12', 'F-11 B', 'F-4', 'F-1 C'] as const) {
      const d = await N().logs(w), g = (i: string) => curve(d, i)!.data, rt = g('RT'), ph = g('PHIF'), k = g('KLOGH'), sw = g('SW'), rw = rwAt(0.07, 20, 111)
      const s = summary(ph.map((p, i) => (sw[i] < 0.95 ? Math.abs(swRaw('archie', { rt: rt[i], phi: p, rw, a: 1, m: 1.865 * k[i] ** -0.0083, n: 2.45, vsh: 0, rsh: 3 }) - sw[i]) : NaN)))
      expect(s.n).toBeGreaterThan(1500); expect(s.p50, w).toBeLessThan(0.01)
    }
  }, 30000)
  it('comes close to Equinor’s porosity in five wells, less so in F-4, with one set of parameters', async () => {
    const mid: Record<string, number> = {}
    for (const w of ['F-12', 'F-11 B', 'F-15 D', 'F-1 C', 'F-5', 'F-4'] as const) {
      const d = await N().logs(w), x = d.index.data, ph = curve(d, 'PHIF')!.data; let a = Infinity, b = -Infinity
      ph.forEach((v, i) => { if (Number.isFinite(v)) { a = Math.min(a, x[i]); b = Math.max(b, x[i]) } })
      const c = curve(evaluate(d, { ...DEFAULTS, top: a, base: b, phi: 'volve', rhoFl: 0.9 }).data, 'PHI_calc')!.data
      mid[w] = summary(ph.map((v, i) => Math.abs(c[i] - v))).p50
    }
    for (const w of ['F-12', 'F-11 B', 'F-15 D', 'F-1 C', 'F-5']) expect(mid[w], w).toBeLessThan(0.006)
    expect(mid['F-4']).toBeLessThan(0.04)
  }, 30000)
  it('finds the straight-line shale volume of F-1 C', async () => { const d = await N().logs('F-1 C'), v = curve(d, 'VSH')!.data, f = linfit(curve(d, 'GR')!.data.map((q, i) => (v[i] > 0.02 && v[i] < 0.98 ? q : NaN)), v); expect(f.r).toBeGreaterThan(0.9999); expect(-f.intercept / f.slope).toBeCloseTo(7, 1); expect((1 - f.intercept) / f.slope).toBeCloseTo(120, 0) }, 30000)
  it('brings wells, tops, path and production together', async () => {
    const d = await N().logs('F-12'); expect(d.index.data.length).toBe(25899); expect(d.tops!.some((t) => t.name.startsWith('Hugin') && t.md === 3126)).toBe(true); expect(tvdAt(d.path!, 3126)).toBeGreaterThan(2700)
    const q = await N().production('F-12'); expect(q.index.data.length).toBe(112); expect(q.credit).toMatch(/Equinor/); expect(curve(q, 'OIL')!.data.some((v) => v > 1000)).toBe(true)
  }, 30000)
})
