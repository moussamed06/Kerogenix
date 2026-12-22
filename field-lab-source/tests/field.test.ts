// G5: the seven wells, their months, the cards, the tour and the well names.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CATALOG } from '../src/catalog'
import { ALIASES } from '../src/app/field'
import { QUESTIONS, TOUR } from '../src/app/learn'
import { CARDS } from '../src/data/cards'
import { cumulativeOil, DEFAULT_MONTH, fieldValues, monthValues, runs, topName, topRows, WELL_IDS, wellInterval, wellPoint, wellState, type FieldDoc } from '../src/data/field'
import { REGISTRY } from '../src/data/meta'

const f = JSON.parse(readFileSync(new URL('../data/field.json', import.meta.url), 'utf8')) as FieldDoc
const well = (id: string) => f.wells.find((w) => w.id === id)!
const at = (m: string) => f.months.indexOf(m)

describe('field.json', () => {
  it('holds the seven wells and unbroken months', () => {
    expect(f.wells.map((w) => w.id)).toEqual([...WELL_IDS])
    f.months.forEach((m, i) => { if (i) { const [y, k] = f.months[i - 1].split('-').map(Number); expect(m).toBe(k === 12 ? `${y + 1}-01` : `${y}-${String(k + 1).padStart(2, '0')}`) } })
    for (const id of WELL_IDS) for (const s of Object.values(f.history[id])) expect(s).toHaveLength(f.months.length)
  })
  it('adds up to the regulator’s oil within 1.2% in every year', () => {
    for (const y of f.regulator_by_year) expect(Math.abs(y.oil_file_sm3 / y.oil_regulator_sm3 - 1), String(y.year)).toBeLessThan(0.012)
    const total = f.regulator_by_year.reduce((s, y) => s + y.oil_file_sm3, 0)
    expect(cumulativeOil(f, f.months.length - 1) / total).toBeCloseTo(1, 3)
  })
})
describe('formation tops', () => {
  it('lists every well’s tops, and the Hugin ones match the drawn picks', () => {
    expect(f.wells.map((w) => w.tops.length)).toEqual([14, 21, 32, 13, 15, 14, 13])
    for (const w of f.wells) {
      for (const p of w.picks) expect(w.tops.some((t) => t.name === `Hugin Fm. VOLVE ${p.surface === 'top' ? 'Top' : 'Base'}` && t.md_rkb_m === p.md_rkb_m && t.tvdss_m === -p.y && t.qlf === p.qlf), `${w.id} ${p.md_rkb_m}`).toBe(true)
      const r = topRows(w); r.forEach((t, i) => { if (i) expect(t.md_rkb_m).toBeGreaterThanOrEqual(r[i - 1].md_rkb_m) })
      expect(r.every((t) => /^[A-Z][a-z]+( Bank)?( Group| sand)?, (top|base)$/.test(topName(t.name)))).toBe(true)
    }
  })
  it('drops only word-for-word repeats', () => {
    expect(topRows(well('F-12'))).toHaveLength(14)
    expect(topRows(well('F-11 B')).length).toBeLessThan(32)
    expect(topName('NORDLAND GP. Top')).toBe('Nordland Group, top'); expect(topName('Heather Fm. Sand VOLVE Top')).toBe('Heather sand, top')
  })
})
describe('months', () => {
  it('gives rates per calendar day and leaves missing values empty', () => {
    const i = at(DEFAULT_MONTH), v = monthValues(f, 'F-12', i)
    expect(v.oil! * f.days[i]).toBeCloseTo(f.history['F-12'].oil![i]!, 6)
    expect(monthValues(f, 'F-4', i).oil).toBeNull(); expect(monthValues(f, 'F-4', i).wct).toBeNull()
  })
  it('has the measured ratio 1.09 in June 2014, and none in a month without production', () => {
    expect(fieldValues(f, at(DEFAULT_MONTH)).injectionRatio).toBeCloseTo(1.09, 2)
    const none = f.months.findIndex((_, i) => !fieldValues(f, i).oil && !fieldValues(f, i).water)
    expect(none).toBeGreaterThanOrEqual(0); expect(fieldValues(f, none).injectionRatio).toBeNull()
  })
  it('knows when a well exists, flows and is gone', () => {
    expect(wellState(f, well('F-12'), at('2008-06'))).toBe('producing')
    expect(wellState(f, well('F-4'), at('2008-06'))).toBe('injecting')
    expect(wellState(f, well('F-15 D'), at('2008-06'))).toBe('not yet')
    for (const w of f.wells) { const i = at(w.plugged.slice(0, 7)); if (i >= 0 && i + 1 < f.months.length) expect(wellState(f, w, i + 1)).toBe('plugged') }
    // a well that flows is always drawn
    for (const w of f.wells) f.months.forEach((_, i) => { const v = monthValues(f, w.id, i); if ((v.oil ?? 0) > 0 || (v.wi ?? 0) > 0) expect(['producing', 'injecting'], `${w.id} ${f.months[i]}`).toContain(wellState(f, w, i)) })
  })
  it('breaks a line at a gap', () => { expect(runs([1, 2, null, 3])).toEqual([[[0, 1], [1, 2]], [[3, 3]]]) })
})
describe('places on a well', () => {
  it('returns survey points, stays inside the survey, and keeps interval ends', () => {
    const w = well('F-14'), mid = w.points[Math.floor(w.points.length / 2)]
    expect(wellPoint(w, mid[3])![1]).toBeCloseTo(mid[1], 3); expect(wellPoint(w, 99999)).toBeNull()
    expect(wellInterval(w, mid[3], mid[3] + 12)).toHaveLength(4); expect(wellInterval(w, mid[3], null)).toHaveLength(1)
  })
  it('puts every perforation on its path', () => { for (const w of f.wells) for (const p of w.perforations) expect(wellInterval(w, p.top_md_rkb_m, p.base_md_rkb_m).length, w.id).toBeGreaterThan(0) })
})
describe('names, cards, tour, questions', () => {
  it('uses the names that stand in the model and the production file', () => {
    const sim = readFileSync(new URL('../data/sim-checks.json', import.meta.url), 'utf8')
    for (const id of WELL_IDS) for (const n of ALIASES[id].deck.split(', ')) expect(sim, n).toContain(`"${n}"`)
    expect(new Set(f.wells.map((w) => w.npdid)).size).toBe(7)
  })
  it('gives every card its text, source, registry entries and real glossary terms', () => {
    const glossary = readFileSync(new URL('../../glossary.html', import.meta.url), 'utf8') + readFileSync(new URL('../../data/glossary.json', import.meta.url), 'utf8')
    const names = (JSON.stringify(JSON.parse(readFileSync(new URL('../../data/glossary.json', import.meta.url), 'utf8'))).match(/"term":"[^"]+"/g) ?? []).map((t) => t.slice(8, -1).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    expect(CARDS).toHaveLength(13); expect(glossary.length).toBeGreaterThan(1000)
    for (const c of CARDS) {
      for (const t of [c.what, c.why, c.how, c.volve, c.source]) expect(t.length, c.id).toBeGreaterThan(5)
      for (const r of c.regs) expect(REGISTRY[r], `${c.id} ${r}`).toBeDefined()
      for (const t of c.terms) expect(names, `${c.id}: ${t}`).toContain(t)
      if (c.sel) expect(CATALOG[c.sel], c.sel).toBeDefined()
    }
  })
  it('has at least eight tour steps, each pointing at something that exists', () => {
    expect(TOUR.length).toBeGreaterThanOrEqual(8)
    for (const s of TOUR) { expect(CATALOG[s.stage.sel], s.id).toBeDefined(); expect(REGISTRY[s.reg], s.id).toBeDefined(); if (s.stage.month) expect(f.months).toContain(s.stage.month) }
  })
  it('has three questions with one right answer and a reason', () => {
    expect(QUESTIONS).toHaveLength(3)
    for (const q of QUESTIONS) { expect(q.options[q.right]).toBeTruthy(); expect(q.why.length).toBeGreaterThan(20) }
    expect(600 / (200 + 600)).toBe(0.75)
  })
})
