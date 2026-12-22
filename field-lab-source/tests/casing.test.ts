// M2b: the casing export, its checks and the drawing.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { validateCasing } from '../src/data/access'
import { agreement, marks, shoe, topOf, type CasingDoc } from '../src/data/casing'
import { WELL_IDS, type FieldDoc } from '../src/data/field'
import { CasingView } from '../src/app/casing'
import { labelled } from '../src/data/meta'

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const doc: CasingDoc = read('../data/casing.json'), field: FieldDoc = read('../data/field.json'), hand = read('../pipeline/casing_reports.json')
const hashes = readFileSync(new URL('../../docs/field-lab/m2/inventory/hashes.csv', import.meta.url), 'utf8')

describe('casing export', () => {
  it('is valid, and a broken copy is refused', () => {
    expect(() => validateCasing(doc)).not.toThrow()
    const broken: ((d: CasingDoc) => void)[] = [(d) => { d.wells.pop() }, (d) => { d.wells[0].strings[1].segments[0].base = 10 }, (d) => { d.wells[0].strings[1].hole_in = 5 }, (d) => { d.wells[1].strings[0].cement!.top = 9999 }]
    for (const f of broken) { const d = structuredClone(doc); f(d); expect(() => validateCasing(d)).toThrow(/casing data/) }
  })
  it('every pipe fits inside the one before it, and no pipe is deeper than the well', () => {
    for (const w of doc.wells) {
      const td = field.wells.find((x) => x.id === w.id)!.td_md_rkb_m, main = w.strings.filter((s) => s.kind !== 'tie-back')
      for (const s of main) expect(shoe(s), `${w.id} ${s.name}`).toBeLessThanOrEqual(td)
      main.slice(1).forEach((s, i) => { expect(s.segments[0].od_in, `${w.id} ${s.name}`).toBeLessThan(main[i].segments.at(-1)!.od_in); expect(shoe(s)).toBeGreaterThan(shoe(main[i])) })
      for (const s of main.filter((x) => x.kind === 'liner')) expect(topOf(s), `${w.id} liner hangs inside a pipe`).toBeLessThan(shoe(main[main.indexOf(s) - 1]))
    }
  })
  it('every cemented shoe is in the daily reports, and in the well database except the two conductors that it leaves out', () => {
    const lone = doc.wells.flatMap((w) => w.strings.filter((s) => s.kind !== 'tie-back').flatMap((s) => { expect(s.check!.daily_last_casing, w.id + s.name).not.toBeNull(); return s.check!.well_database === null ? [`${w.id} ${s.name}`] : [] }))
    expect(lone).toEqual(['F-15 D 30"', 'F-1 C 30"'])
  })
  it('every cement top comes from the hand-read file and names a document that was copied', () => {
    let n = 0
    for (const w of doc.wells) for (const s of w.strings) if (s.cement) { n++; expect(hand.cement[w.id][String(s.segments.at(-1)!.od_in)].top).toBe(s.cement.top); expect(hashes).toContain(s.cement.document) }
    expect(n).toBe(Object.values(hand.cement as Record<string, object>).reduce((a, c) => a + Object.keys(c).length, 0))
  })
  it('carries no names of people', () => { expect(JSON.stringify(doc)).not.toMatch(/@|[Pp]repared|[Aa]uthor|\bby [A-Z]/) })
})
describe('casing drawing', () => {
  it('names every shoe once, in order of depth, and is the same as the table', () => {
    for (const id of WELL_IDS) {
      const c = doc.wells.find((w) => w.id === id)!, m = marks(c)
      expect(m.map((x) => x.md)).toEqual([...m.map((x) => x.md)].sort((a, b) => a - b)); expect(m.filter((x) => x.kind === 'shoe')).toHaveLength(c.strings.filter((s) => s.kind !== 'tie-back').length)
      const html = renderToStaticMarkup(createElement(CasingView, { data: labelled('casing_strings', doc), w: field.wells.find((w) => w.id === id)! }))
      expect(html).not.toMatch(/NaN|undefined|height="-/)
      for (const s of c.strings) expect(html).toContain(agreement(s))
      expect(html).toContain('widths are drawn far too wide')
    }
  })
  it('says “about” for depths that were worked out', () => { expect(marks(doc.wells.find((w) => w.id === 'F-12')!).map((m) => m.text)).toContain('9 5/8" from about 1,604 m') })
})
