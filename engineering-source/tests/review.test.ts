// Faults found by the independent review of 23 December 2026, one test each, so that they stay fixed.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { readCsv } from '../src/io/csv'
import { readLas } from '../src/io/las'
import { datasetCsv, cell } from '../src/core/export'
import { sorted, curve } from '../src/core/dataset'
import { lithology, porosity, rhoMaa } from '../src/petro/methods'
import { DEFAULTS, evaluate } from '../src/petro/evaluate'
import { cv, log, ref, volve } from './helpers'
import { FLOW, type Flow, gridOf, krOf, PATTERNS, planProblems, totals } from '../src/res/plan'
import { type GridOut, run } from '../src/res/grid'
import { front, profile } from '../src/res/bl'
import { permMap } from '../src/res/perm'
import { linfit } from '../src/core/stats'
import { dcf, ECON, tornado } from '../src/econ/dcf'
const x = Array.from({ length: 21 }, (_, i) => 1000 + i), p = { ...DEFAULTS, top: 1000, base: 1020 }
const mk = (o: Partial<Record<'gr' | 'rhob' | 'nphi' | 'rt', number>> = {}, d = x) => log(d, [cv('GR', d.map(() => o.gr ?? 20), 'API'), cv('RHOB', d.map(() => o.rhob ?? 2.3), 'g/cm3'), cv('NPHI', d.map(() => o.nphi ?? 0.22), 'v/v'), cv('RT', d.map(() => o.rt ?? 100), 'ohmm')])
describe('review findings', () => {
  it('1: impossible readings never become pay', () => { expect(() => evaluate(mk({ nphi: 22 }), p)).toThrow(/per cent/); for (const o of [{ rhob: -999.25 }, { gr: -999.25 }, { nphi: -999.25 }]) { const e = evaluate(mk(o), p); expect(e.pay.pay).toBe(0); expect(e.refused).toBeGreaterThan(0) } })
  it('3: one missing value in a wrapped LAS file spoils one record only', () => { const l = readFileSync(ref('fixtures/v2_wrap.las'), 'utf8').split('\n'), k = l.findIndex((q) => q.startsWith('1002.0000')); for (const cut of [k + 1, k + 2]) { const m = [...l]; if (cut === k + 2) m.splice(cut, 1); else m[cut] = m[cut].split(' ').slice(0, -1).join(' '); const d = readLas(m.join('\n')); expect(d.index.data.length).toBe(39); expect([...d.index.data]).not.toContain(1002); expect(d.index.data[38]).toBe(1019.5) } })
  it('4, 5: hours and the time of day are kept', () => { const d = readCsv('Time (hours),BHP (bar)\n0,1\n24,2\n48,3\n'); expect([...d.index.data]).toEqual([0, 1, 2]); expect(d.notes.join()).toMatch(/converted to days/); expect([...readCsv('date,oil\n2020-01-01 00:00,1\n2020-01-01 06:00,2\n2020-01-01 12:00,3\n2020-01-02 00:00,4\n').index.data]).toEqual([0, 0.25, 0.5, 1]) })
  it('6: quoted decimal commas and thousands', () => { expect([...readCsv('DEPT,PHI\n"1000,5","0,215"\n"1001,5","0,220"\n').curves[0].data]).toEqual([0.215, 0.22]); expect(readCsv('DEPT (m),Q\n1,"1,200"\n2,"1,300"\n').notes.join()).toMatch(/thousands/) })
  it('7: limestone and sandstone are told apart when the neutron log is on their scale', () => { for (const f of [0.02, 0.1, 0.2, 0.3]) { expect(lithology(0.05, rhoMaa(2.71 - f * 1.71, f, 1))).toBe('carbonate-like'); expect(lithology(0.05, rhoMaa(2.65 - f * 1.65, f, 1))).toBe('sand') } })
  it('9: repeated depths are refused, and can be sorted', () => { const d = mk({}, [...x.slice(0, 15), ...x.slice(8)]); expect(() => evaluate(d, p)).toThrow(/Sort by depth/); expect(evaluate(sorted(d), p).pay.gross).toBeCloseTo(20, 9) })
  it('10: anhydrite has no gas porosity', () => expect(porosity('dn_rms', -0.2, -0.01)).toBe(0))
  it('11: no resistivity means unknown water, no pores is not a missing input', () => { const e = evaluate(mk(), { ...p, rt: '' }); expect(e.net[5]).toBe(3); expect(evaluate(mk({ rhob: 2.7, nphi: 0 }), p).pay.missing).toBe(0) })
  it('12: the page opens its own exports', async () => { for (const d of [await volve().logs('F-12'), await volve().production('F-12')]) { const r = readCsv(datasetCsv(d), 'x.csv'); expect(r.index.data.length).toBe(d.index.data.length); expect(r.index.data[50]).toBeCloseTo(d.index.data[50], 3); const c = d.curves[0]; expect(summed(curve(r, c.id)!.data)).toBeCloseTo(summed(c.data), 2) } expect(cell('GR;=1+1')).toMatch(/^'/) }, 20000)
  it('13: samples at the edge of the interval count', () => { const e = evaluate(mk(), { ...p, top: 1000.3, base: 1002.7 }); expect(e.pay.ntg).toBeCloseTo(1, 9); expect(e.pay.missing).toBe(0) })
})
describe('review of flow and money, one test per finding', () => {
  const go = (f: Partial<Flow>, w = PATTERNS.pair.wells) => run(gridOf({ ...FLOW, n: 15, ...f }, w)), rf = (r: GridOut) => totals(r).rf
  it('1: a barrier slows the ready patterns but does not swallow a well', () => { for (const [k, q] of Object.entries(PATTERNS)) expect(planProblems({ name: k, flow: { ...FLOW, map: 'barrier' }, wells: q.wells }), k).toEqual([]); expect(rf(go({ map: 'barrier' }, PATTERNS.five.wells))).toBeGreaterThan(0.4); expect(planProblems({ name: '', flow: { ...FLOW, map: 'barrier' }, wells: [{ kind: 'prod', x: 0.66, y: 0.2, from: 0 }] }).join()).toMatch(/inside the barrier/) })
  it('5: a piston front is drawn as one', () => { const k = { ...krOf(FLOW), no: 1 }, F = front(k, 0.4, 0.61), q = profile(k, 0.4, 0.61, 0.3); expect(q.x[0]).toBe(0); expect(Math.max(...q.x.slice(0, -2))).toBeLessThanOrEqual(0.3 * F.slope + 1e-9); let a = 0; for (let i = 1; i < q.x.length; i++) a += (q.x[i] - q.x[i - 1]) * ((q.s[i] + q.s[i - 1]) / 2 - k.swc); expect(a).toBeCloseTo(0.3, 3) })
  it('6: gas at a producer is reported although every cell is above the bubble point', () => { const r = go({ lx: 8000, ly: 8000, k: 5, liq: 4000, inj: 4600, bhpP: 100, years: 5 }, PATTERNS.five.wells); expect(r.belowPb).toBeNull(); expect(totals(r).gas).toBe(true) })
  it('7: rates far beyond tight rock run at the pressure limit', () => { for (const [k, h, liq] of [[1, 1, 5000], [5, 1, 20000], [1, 5, 20000]]) for (const n of [15, 25]) { const a = totals(go({ k, h, liq, n, years: 5 }, PATTERNS.one.wells)).oil, b = totals(go({ k, h, liq: 400, n, years: 5 }, PATTERNS.one.wells)).oil; expect(a / b).toBeCloseTo(1, 1) } }, 30000)
  it('9: the same pattern number is the same rock on every grid', () => { const a = permMap('patchy', 20, 20, 100, 1, 3), b = permMap('patchy', 40, 40, 100, 1, 3), m = Float64Array.from(a, (_, c) => { const i = c % 20, j = Math.floor(c / 20); let s = 0; for (const d of [0, 1, 40, 41]) s += Math.log(b[2 * j * 40 + 2 * i + d]) / 4; return s }); expect(linfit(Float64Array.from(a, Math.log), m).r).toBeGreaterThan(0.99) })
  it('11, 13: payback is before closing, no tax above its limit', () => { const v = { oil: [1e5, 1e5, 1e5], water: [0, 0, 0], inj: [0, 0, 0], frac: [1, 1, 1] }; expect(dcf({ ...ECON, well: 0, plant: 0 }, v, [0]).payback).toBe(0); expect(tornado({ ...ECON, tax: 0.78, royalty: 0 }, v, [0], 0.5).find((s) => s.name.startsWith('Tax'))!.high).toBeCloseTo(dcf({ ...ECON, tax: 0.95, royalty: 0 }, v, [0]).npv, 9) })
})
const summed = (a: Float64Array) => a.reduce((s, v) => (Number.isFinite(v) ? s + v : s), 0)
