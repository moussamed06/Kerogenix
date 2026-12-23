import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { headerLine, readLas } from '../src/io/las'
import { readCsv } from '../src/io/csv'
import { readSummary } from '../src/io/eclsum'
import { curve } from '../src/core/dataset'
import { bytes, json, ref } from './helpers'

describe('LAS against lasio', () => {
  const want = json<Record<string, { well: string; units: string[]; data: (number | null)[][] }>>('las.json')
  for (const [f, w] of Object.entries(want)) it(f, () => {
    const d = readLas(readFileSync(ref(`fixtures/${f}`), 'utf8'), f), cols = [d.index, ...d.curves]
    expect(d.name).toBe('Teaching well No. 1'); expect(d.index.data.length).toBe(40); expect(cols.length).toBe(5)
    expect(d.curves.map((c) => c.id)).toEqual(['GR', 'RHOB', 'RHOB:2', 'ILD']); expect(d.curves.map((c) => c.unit)).toEqual(w.units.slice(1))
    w.data.forEach((r, i) => r.forEach((v, c) => { if (v === null) expect(cols[c].data[i]).toBeNaN(); else expect(cols[c].data[i]).toBeCloseTo(v, 9) }))
  })
  it('header lines', () => { expect(headerLine('DATE.   12:30 1 Jan : when')).toEqual({ mnem: 'DATE', unit: '', value: '12:30 1 Jan', desc: 'when' }); expect(headerLine(' GR .GAPI  45 310 : Gamma')).toMatchObject({ mnem: 'GR', unit: 'GAPI', value: '45 310' }) })
  const mk = (a: string, c = ' DEPT.M :\n GR.API :\n', v = ' VERS. 2.0 :\n WRAP. NO :\n') => `~V\n${v}~W\n NULL. -999.25 :\n~C\n${c}~A\n${a}`
  it('splits columns that ran together', () => expect(readLas(mk('100.0-999.25\n101.0 50\n')).curves[0].data[0]).toBeNaN())
  it('skips and reports broken rows and words', () => { const d = readLas(mk('100 50\n101\n102 abc\n103 60\n')); expect(d.index.data.length).toBe(3); expect(d.notes.join()).toMatch(/1 row skipped.*1 entry is not a number/) })
  it('refuses what it cannot read, with a reason', () => {
    expect(() => readLas('')).toThrow(/Not a LAS file/); expect(() => readLas('hello\nworld')).toThrow(/Not a LAS file/); expect(() => readLas('a\u0000b')).toThrow(/binary/)
    expect(() => readLas(mk('100 50\n', undefined, ' VERS. 3.0 :\n'))).toThrow(/LAS 3.0/); expect(() => readLas(mk(''))).toThrow(/empty/); expect(() => readLas('~V\n VERS. 2.0 :\n~A\n1 2\n')).toThrow(/curve section/)
  })
  it('says when there is no NULL', () => expect(readLas(mk('1 2\n').replace(' NULL. -999.25 :\n', '')).notes.join()).toMatch(/no NULL/))
})
describe('CSV', () => {
  it('reads units in the header, percent and feet', () => { const d = readCsv('Depth (ft),GR [API],NPHI (%)\n1000,50,20\n1001,60,\n'); expect(d.kind).toBe('log'); expect(d.index.data[0]).toBeCloseTo(304.8, 9); expect(d.curves[1].unit).toBe('%'); expect(d.curves[1].data[1]).toBeNaN() })
  it('reads semicolons with decimal commas', () => { const d = readCsv('DEPT;PHI\n1000,5;0,21\n1001,5;0,25\n'); expect([...d.index.data]).toEqual([1000.5, 1001.5]); expect([...d.curves[0].data]).toEqual([0.21, 0.25]) })
  it('works out the order of day and month', () => {
    expect([...readCsv('date,oil\n01/13/2020,5\n01/14/2020,6\n').index.data]).toEqual([0, 1])
    expect([...readCsv('date,oil\n13.01.2020,5\n14.01.2020,6\n').index.data]).toEqual([0, 1])
    const d = readCsv('date,oil\n2020-01-01,5\n2020-02-01,6\n'); expect(d.start).toBe('2020-01-01'); expect(d.index.data[1]).toBe(31); expect(d.kind).toBe('production')
    expect(readCsv('date,oil\n01/02/2020,5\n02/02/2020,6\n').notes.join()).toMatch(/two ways/)
    expect([...readCsv('date,oil\n1-Jan-2020,5\n1-Feb-2020,6\n').index.data]).toEqual([0, 31])
  })
  it('handles quotes, thousands, a units row, text columns and unsorted rows', () => {
    const d = readCsv('MD,Rate,Remark\nm,m3/d,\n102,"1,200",late\n101,900,"a ""quoted"", note"\n'); expect([...d.index.data]).toEqual([101, 102]); expect([...d.curves[0].data]).toEqual([900, 1200]); expect(d.curves[0].unit).toBe('m3/d'); expect(d.notes.join()).toMatch(/text column.*sorted/)
  })
  it('refuses bad files with a reason', () => { expect(() => readCsv('')).toThrow(/empty/); expect(() => readCsv('1,2\n3,4\n')).toThrow(/header/); expect(() => readCsv('a,b\n')).toThrow(/no rows/); expect(() => readCsv('a,b\n"x,1\n')).toThrow(/never closed/); expect(() => readCsv('onlytext')).toThrow(/separator/); expect(() => readCsv('a,b\nx,y\nz,w\n')).toThrow(/No column of numbers/) })
})
describe('Eclipse summary against resfo, on files written by OPM Flow', () => {
  const want = json<{ cases: { bhp: { labels: string[]; params: number[][] } } }>('opm.json').cases.bhp
  const S = () => bytes(ref('fixtures/OPM.SMSPEC')), U = () => bytes(ref('fixtures/OPM.UNSMRY'))
  it('reads every vector and value', () => {
    const d = readSummary(S(), U(), 'OPM'); expect(d.start).toBe('2025-01-01'); const every = [...d.index.data.keys()].filter((i) => Math.round(d.index.data[i]) % 30 === 0); expect(every.length).toBe(want.params.length) /* opm.json keeps every 15th report */
    for (const l of want.labels.filter((q) => q !== 'YEARS')) { const j = want.labels.indexOf(l), c = l === 'TIME' ? d.index : curve(d, l)!; expect(c, l).toBeTruthy(); want.params.forEach((r, i) => expect(Math.abs(c.data[every[i]] - r[j])).toBeLessThanOrEqual(1e-6 * Math.abs(r[j]) + 1e-12)) }
    expect(d.curves.every((c) => c.cls === 'simulated')).toBe(true); expect(curve(d, 'WBHP:INJ')!.unit).toBe('BARSA')
  })
  it('refuses damaged or foreign files', () => { expect(() => readSummary(S(), U().slice(0, 700), 'x')).toThrow(/cut short|damaged/); expect(() => readSummary(new TextEncoder().encode('not eclipse at all, just text').buffer as ArrayBuffer, U(), 'x')).toThrow(/not an Eclipse/); expect(() => readSummary(U(), S(), 'x')).toThrow(/list of vectors/) })
})
