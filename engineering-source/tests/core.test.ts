import { describe, expect, it } from 'vitest'
import { fmt, fromDisplay, toDisplay, UNITS, type Kind } from '../src/core/units'
import { histogram, linfit, summary } from '../src/core/stats'
import { check } from '../src/core/check'
import { nearest, tvdAt } from '../src/core/dataset'
import { cv, json, log } from './helpers'

describe('units', () => {
  it('matches known equivalents', () => {
    expect(toDisplay('pressure', 1, 'field')).toBeCloseTo(14.5037738, 6)
    expect(toDisplay('volume', 1, 'field')).toBeCloseTo(6.28981077, 7)
    expect(toDisplay('temp', 100, 'field')).toBeCloseTo(212, 10)
    expect(toDisplay('gor', 100, 'field')).toBeCloseTo(561.458, 2)
    expect(toDisplay('area', 4046.8564224e-6, 'field')).toBeCloseTo(1, 10)
    expect(toDisplay('pricevol', 1, 'field')).toBeCloseTo(0.158987, 6)
  })
  it('goes there and back for every kind', () => { for (const k of Object.keys(UNITS) as Kind[]) expect(fromDisplay(k, toDisplay(k, 12.34, 'field'), 'field')).toBeCloseTo(12.34, 9) })
  it('writes missing values as words, never as 0', () => { expect(fmt(NaN)).toBe('no value'); expect(fmt(null)).toBe('no value'); expect(fmt(0)).toBe('0'); expect(fmt(1.23e6)).toBe('1.23 million') })
})
describe('statistics against numpy and scipy', () => {
  const r = json<{ a: number[]; b: number[]; mean: number; sd: number; p10: number; p50: number; p90: number; slope: number; intercept: number; r: number }>('stats.json')
  it('summary', () => { const s = summary([...r.a, NaN]); for (const k of ['mean', 'sd', 'p10', 'p50', 'p90'] as const) expect(s[k]).toBeCloseTo(r[k], 10); expect(s.missing).toBe(1) })
  it('line', () => { const f = linfit(r.a, r.b); expect(f.slope).toBeCloseTo(r.slope, 10); expect(f.intercept).toBeCloseTo(r.intercept, 10); expect(f.r).toBeCloseTo(r.r, 10) })
  it('degenerate input gives no value', () => { expect(linfit([1, 1], [1, 2]).slope).toBeNaN(); expect(summary([NaN]).mean).toBeNaN(); expect(histogram([])).toEqual([]) })
  it('histogram keeps every value', () => expect(histogram(r.a, 12).reduce((a, b) => a + b.n, 0)).toBe(201))
})
describe('checks', () => {
  const codes = (d: ReturnType<typeof log>) => check(d).map((i) => `${i.curve}:${i.code}`)
  const x = Array.from({ length: 200 }, (_, i) => 1000 + i * 0.1)
  it('passes a clean log', () => expect(codes(log(x, [cv('GR', x.map((v) => 60 + 20 * Math.sin(v)), 'API')]))).toEqual([]))
  it('finds undeclared null codes', () => expect(codes(log(x, [cv('GR', x.map((_, i) => (i === 5 ? -999.25 : 50 + (i % 7))), 'API')]))).toContain('GR:null-code'))
  it('finds a wrong scale and a missing unit', () => { const c = codes(log(x, [cv('RHOB', x.map((v) => 2300 + 50 * Math.sin(v)), ''), cv('NPHI', x.map((v) => 20 + 5 * Math.sin(v)), '%')])); expect(c).toContain('RHOB:unit-scale'); expect(c).toContain('RHOB:unit-missing'); expect(c).toContain('NPHI:unit-scale') })
  it('finds depth problems', () => { const y = [...x]; y[50] = y[49]; y[100] = 900; expect(codes(log(y, [cv('X', x)]))).toEqual(expect.arrayContaining(['DEPT:index-duplicate', 'DEPT:index-order'])); expect(codes(log(x.map((v, i) => (i > 100 ? v + 5 : v)), [cv('X', x)]))).toContain('DEPT:index-gap') })
  it('finds a stuck tool, a spike and impossible values', () => { const g = x.map((v, i) => (i > 80 && i < 160 ? 55 : 60 + 2 * Math.sin(v))), d = x.map((v, i) => (i === 40 ? 1.4 : 2.4 + 0.01 * Math.sin(v))); const c = codes(log(x, [cv('GR', g, 'API'), cv('RHOB', d, 'g/cc'), cv('SW', x.map((_, i) => (i === 3 ? 1.4 : 0.5)), 'v/v')])); expect(c).toContain('GR:flat'); expect(c).toContain('RHOB:spike'); expect(c).toContain('SW:range') })
})
describe('sampling', () => {
  it('takes the nearest sample within the tolerance only', () => expect([...nearest(Float64Array.of(1, 2, 3), Float64Array.of(10, 20, 30), Float64Array.of(1.04, 2.4, 9), 0.1)]).toEqual([10, NaN, NaN]))
  it('interpolates the path and stops at its ends', () => { const p: [number, number][] = [[0, 0], [100, 100], [200, 150]]; expect(tvdAt(p, 150)).toBe(125); expect(tvdAt(p, 201)).toBeNaN() })
})
