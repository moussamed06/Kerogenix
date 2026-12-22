// M2c: the completion export, its checks and the drawings.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { validateCompletion } from '../src/data/access'
import { shoe, topOf, type CasingDoc } from '../src/data/casing'
import { closedBy, completionMarks, partDepth, shotLength, shotsBy, type CompletionDoc } from '../src/data/completion'
import { WELL_IDS, type FieldDoc, type WellId } from '../src/data/field'
import { CompletionView } from '../src/app/completion'
import { labelled } from '../src/data/meta'

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const doc: CompletionDoc = read('../data/completion.json'), casing: CasingDoc = read('../data/casing.json'), field: FieldDoc = read('../data/field.json')
const hashes = readFileSync(new URL('../../docs/field-lab/m2/inventory/hashes.csv', import.meta.url), 'utf8')
const well = (id: WellId) => doc.wells.find((w) => w.id === id)!, open = (id: WellId) => well(id).shots.filter((s) => !closedBy(s, well(id))).map((s) => s.top)

describe('completion export', () => {
  it('3D view: an interval appears in its month and goes dark in the month a plug shut it off', () => {
    const n = (id: WellId, m: string) => { const s = shotsBy(well(id), m); return [s.length, s.filter((x) => x.open).length] }
    expect(n('F-14', '2008-06')).toEqual([0, 0]); expect(n('F-14', '2008-07')).toEqual([6, 6]); expect(n('F-14', '2010-09')).toEqual([6, 3]); expect(n('F-14', '2012-01')).toEqual([6, 2])
    expect(n('F-15 D', '2014-06')).toEqual([7, 7]); expect(n('F-15 D', '2015-08')).toEqual([11, 11]); expect(n('F-11 B', '2016-04')).toEqual([12, 10])
  })
  it('is valid, and a broken copy is refused', () => {
    expect(() => validateCompletion(doc)).not.toThrow()
    const broken: ((d: CompletionDoc) => void)[] = [(d) => { d.wells.pop() }, (d) => { d.wells[0].parts = [] }, (d) => { d.wells[0].shots[0].base = 1 }, (d) => { d.wells[0].shots[0].date = '2007-01-01' }, (d) => { d.wells[1].barriers[0].top = 100 }, (d) => { delete d.wells[1].tubing.document }]
    for (const f of broken) { const d = structuredClone(doc); f(d); expect(() => validateCompletion(d)).toThrow(/completion data/) }
  })
  it('fits the casing: the tubing ends just inside the top of the 7 inch liner, the packer sits above it, and every interval is inside the liner', () => {
    for (const w of doc.wells) {
      const liner = casing.wells.find((c) => c.id === w.id)!.strings.filter((s) => s.kind === 'liner').at(-1)!, into = w.tubing.end - topOf(liner)
      expect(into, w.id).toBeGreaterThan(0); expect(into, w.id).toBeLessThan(10)
      expect(w.parts.find((p) => p.kind === 'packer')!.base, w.id).toBeLessThan(topOf(liner))
      for (const s of w.shots) expect(s.base, `${w.id} ${s.top}`).toBeLessThan(shoe(liner))
    }
  })
  it('holds every interval of the perforation file; the extra ones come from the reports', () => {
    for (const w of field.wells) for (const p of w.perforations) expect(well(w.id).shots.some((s) => s.top === p.top_md_rkb_m && s.base === p.base_md_rkb_m) || (w.id === 'F-4' && p.base_md_rkb_m === null && well('F-4').shots.some((s) => s.base === p.top_md_rkb_m)), `${w.id} ${p.top_md_rkb_m}`).toBe(true)
    expect(doc.wells.map((w) => w.shots.length)).toEqual(WELL_IDS.map((id) => ({ 'F-12': 6, 'F-14': 6, 'F-11 B': 12, 'F-15 D': 11, 'F-1 C': 15, 'F-4': 2, 'F-5': 7 })[id]))
  })
  it('names documents that were copied, and no people', () => {
    for (const w of doc.wells) for (const s of [w.tubing, ...w.parts]) if (s.document) expect(hashes).toContain(s.document)
    expect(JSON.stringify(doc)).not.toMatch(/@|[Pp]repared|[Aa]uthor|\bby [A-Z]/)
  })
})
describe('later plugs and straddles', () => {
  it('shut off what lies below a plug or behind a straddle, and nothing shot after them higher up', () => {
    expect(open('F-12')).toEqual([3126.2, 3130.68]); expect(open('F-14')).toEqual([3005, 3021]); expect(open('F-5')).toEqual([3474, 3501]); expect(open('F-1 C')).toHaveLength(15)
    expect(well('F-11 B').shots.filter((s) => closedBy(s, well('F-11 B'))).map((s) => s.top)).toEqual([3475, 3675])
    expect(closedBy(well('F-12').shots.at(-1)!, well('F-12'))!.top).toBe(3210)
  })
  it('counts overlapping metres once', () => { expect(shotLength(well('F-1 C'))).toBeCloseTo(226.2, 6); expect(shotLength(well('F-12'))).toBeCloseTo(3147.08 - 3126.2 + 20 + 11.2 + 7 + 33, 6) })
})
describe('completion drawing', () => {
  it('names every part once, in order of depth, with short labels, and lists every interval', () => {
    for (const id of WELL_IDS) {
      const c = well(id), m = completionMarks(c); expect(m).toHaveLength(c.parts.length + 1); expect(m.map((x) => x.md)).toEqual(m.map((x) => x.md).sort((a, b) => a - b))
      for (const x of m) expect(x.text.length, x.text).toBeLessThanOrEqual(30)
      const html = renderToStaticMarkup(createElement(CompletionView, { data: labelled('completion_parts', doc), casing, w: field.wells.find((w) => w.id === id)! }))
      expect(html).not.toMatch(/NaN|undefined|height="-/); expect(html).toContain('widths and small parts are drawn far too large')
      for (const p of c.parts) expect(html).toContain(partDepth(p))
      for (const s of c.shots) if (s.note) expect(html).toContain(s.note)
    }
  })
  it('calls the parts of F-15 D planned, not measured', () => { const html = renderToStaticMarkup(createElement(CompletionView, { data: labelled('completion_parts', doc), casing, w: field.wells.find((w) => w.id === 'F-15 D')! })); expect(html).toContain('Planned depths, checked against the lengths run. The tubing') })
  it('does not give a depth for the packer that no record gives', () => { const p = well('F-12').parts.find((x) => x.kind === 'packer')!; expect(partDepth(p)).toBe('between 2,972 and 3,014'); expect(completionMarks(well('F-12')).map((m) => m.text)).toContain('Packer, depth not recorded') })
})
