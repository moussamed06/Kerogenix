// "You make the call" (F-12): the arithmetic, and the figures and comparisons the page states, against the data files. The sentences themselves are not rendered here.
import { readdirSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { BLOCK_M, blocksOf, CALL_TRACKS, CURVES, factsAt, FIRST_SHOT, gaps, jobsOf, join, lastOil, layerOf, length, MAX_BLOCKS, mean, oilOf, opensShown, overlap, parsePicks, picksText, shotsOn, spansOf, summary, widestGap, type CallSeries, type Span } from '../src/data/call'
import type { CompletionWell } from '../src/data/completion'
import { monthValues, WELL_IDS, type FieldDoc } from '../src/data/field'
import type { LogSeries } from '../src/data/logs'

const read = (f: string) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'))
const f = read('field.json') as FieldDoc, c = read('completion.json').wells.find((w: { id: string }) => w.id === 'F-12') as CompletionWell
const dir = new URL('../data/logs/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL(readdirSync(dir).find((x) => x.startsWith('15_9-F-12.meta.'))!, dir), 'utf8'))
const arr = (p: string) => { const b = gunzipSync(readFileSync(new URL('../data/' + p, import.meta.url))); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
const curve = (id: string) => { const m = meta.curves.find((x: { id: string }) => x.id === id); return { depth: arr(meta.files.find((x: { tag: string }) => x.tag === m.file).depth.file), values: arr(m.data.file) } as unknown as LogSeries }
const s = Object.fromEntries(CURVES.map((id) => [id, curve(id)])) as CallSeries
const layer = layerOf(f.wells.find((w) => w.id === 'F-12')!), blocks = blocksOf(layer), first = shotsOn(c, true), later = shotsOn(c, false), eq = spansOf(first)

describe('spans', () => {
  it('joins, measures, intersects and inverts', () => {
    expect(join([[5, 7], [0, 2], [2, 3], [6, 9]])).toEqual([[0, 3], [5, 9]])
    expect(length([[0, 2], [1, 3]])).toBe(3); expect(length([])).toBe(0)
    expect(overlap([[0, 5], [8, 10]], [[4, 9]])).toEqual([[4, 5], [8, 9]]); expect(overlap([[0, 1]], [[1, 2]])).toEqual([])
    expect(gaps([0, 10], [[2, 3], [9, 12]])).toEqual([[0, 2], [3, 9]]); expect(gaps([0, 1], [])).toEqual([[0, 1]])
    expect(widestGap([[0, 1], [3, 4], [9, 10]])).toEqual([4, 9])
  })
  it('does not change the spans it is given', () => { const a: Span[] = [[0, 2], [1, 5]]; join(a); expect(a).toEqual([[0, 2], [1, 5]]) })
  it('averages the samples inside the spans and leaves gaps in the log out', () => {
    const l = { depth: Float32Array.from([0, 1, 2, 3]), values: Float32Array.from([1, NaN, 3, 100]) } as unknown as LogSeries
    expect(mean(l, [[0, 3]])).toBe(2); expect(mean(l, [[1, 2]])).toBeNull(); expect(mean(l, [])).toBeNull(); expect(mean(l, [[0, 1], [0, 1]])).toBe(1)
  })
})
describe('blocks and links', () => {
  it('cover the Hugin layer of F-12 without a gap', () => {
    expect(layer).toEqual([3126, 3280.34]); expect(blocks).toHaveLength(31); expect(blocks[0]).toEqual([3126, 3131]); expect(blocks[30][1]).toBe(3280.34)
    expect(length(blocks)).toBeCloseTo(layer[1] - layer[0], 6); expect(join(blocks)).toHaveLength(1)
  })
  it('allows about as many metres as Equinor shot in 2008', () => { expect(length(eq)).toBeCloseTo(87.6, 6); expect(Math.abs(MAX_BLOCKS * BLOCK_M - length(eq))).toBeLessThan(BLOCK_M) })
  it('shows the answer at once only for a link that holds a choice', () => { expect(opensShown('2', [])).toBe(false); expect(opensShown('2', [3])).toBe(true); expect(opensShown('1', [3])).toBe(false); expect(opensShown(null, [3])).toBe(false) })
  it('reads and writes the picks of a link, and ignores what is not a block', () => {
    expect(parsePicks('1,3-5', 31)).toEqual([0, 2, 3, 4]); expect(picksText([0, 2, 3, 4])).toBe('1,3-5'); expect(parsePicks(picksText([4, 30]), 31)).toEqual([4, 30])
    expect(parsePicks(null, 31)).toEqual([]); expect(parsePicks('0,32,x,-1,2.5,5-3,<b>', 31)).toEqual([]); expect(parsePicks('1-999', 31)).toHaveLength(MAX_BLOCKS)
  })
})
describe('what the page says about F-12', () => {
  it('Equinor shot five intervals first and one more in 2014', () => { expect(FIRST_SHOT).toBe('2008-02-11'); expect(first).toHaveLength(5); expect(spansOf(later)).toEqual([[3126.2, 3130.7]]); expect(later[0].date).toBe('2014-11-26') })
  it('the rock left closed is more permeable than the rock opened, on every comparison made in the text', () => {
    const open = summary(s, eq, layer), whole = summary(s, [layer], layer), gap = widestGap(eq)
    expect(gap).toEqual([3180.48, 3219.48]); expect(whole.share).toBeCloseTo(1, 9)
    expect(open.k!).toBeCloseTo(18.03, 1); expect(mean(s.KLOGH, [gap])!).toBeCloseTo(296.3, 0); expect(mean(s.KLOGH, gaps(layer, eq))!).toBeGreaterThan(10 * open.k!)
    expect(mean(s.KLOGH, spansOf(later))!).toBeGreaterThan(whole.k!); expect(mean(s.SW, [gap])!).toBeLessThan(open.sw!)
    expect(mean(s.KLOGH, gaps(layer, eq))!).toBeCloseTo(281, 0); expect(mean(s.SW, [gap])!).toBeCloseTo(0.092, 3); expect(mean(s.KLOGH, spansOf(later))!).toBeCloseTo(514, 0); expect(open.share!).toBeCloseTo(0.077, 2)
    expect(open.share! + summary(s, gaps(layer, eq), layer).share!).toBeCloseTo(1, 2)
    const max = (x: Span[]) => { let m = 0; for (const [a, b] of x) s.KLOGH.depth.forEach((d, i) => { if (d >= a && d < b && s.KLOGH.values[i] > m) m = s.KLOGH.values[i] }); return m }
    expect(max(gaps(layer, eq))).toBeGreaterThan(3 * max(overlap([layer], eq)))
  })
  it('two choices, worked out separately in Python by the reviewer', () => {
    const you = (q: string) => { const x = parsePicks(q, 31).map((i) => blocks[i]), r = summary(s, x, layer); return [length(x), r.gr!, r.phif! * 100, r.sw! * 100, r.k!, r.share! * 100, length(overlap(x, eq))].map((v, i) => (i === 0 || i === 6 ? +v.toFixed(1) : Math.round(v))) }
    expect(you('1,12-18')).toEqual([40, 41, 24, 8, 346, 68, 0.3]); expect(you('20-31')).toEqual([59.3, 57, 23, 24, 5, 2, 49.3])
  })
  it('the lowest interval of 2008 holds the most water on the logs', () => { const w = eq.map((x) => mean(s.SW, [x])!); expect(Math.max(...w)).toBe(w[w.length - 1]); expect(w[w.length - 1]).toBeCloseTo(0.33, 2); expect(eq[eq.length - 1]).toEqual([3247.68, 3280.68]) })
  it('the two later jobs shut off what the text says, with the figures of the production file', () => {
    const [a, b] = jobsOf(f, c)
    expect(a).toMatchObject({ date: '2010-09-23', plug: 3210, added: [], before: { month: '2010-08' }, after: { month: '2010-10' } }); expect(a.shut.map((x) => x.top)).toEqual([3219.48, 3235.68, 3247.68])
    expect(b).toMatchObject({ date: '2014-11-26', plug: 3150, before: { month: '2014-10' }, after: { month: '2015-01' } }); expect(b.shut.map((x) => x.top)).toEqual([3160.48]); expect(b.before.choke).toBeCloseTo(99.2, 1); expect(b.after.choke).toBeCloseTo(29.6, 1); expect(f.history['F-12'].oil![f.months.indexOf('2014-12')]).toBe(0); expect(b.added).toHaveLength(1)
    expect(a.after.wct!).toBeGreaterThan(a.before.wct!); expect(b.before.wct!).toBeCloseTo(0.967, 2); expect(b.after.wct!).toBeCloseTo(0.311, 2)
    // per day on stream: 30,117.4 Sm³ in 427.4 h, 51,430.6 in 743.0 h, 5,385.6 in 745.0 h, 25,712.5 in 715.6 h
    expect(a.before.rate!).toBeCloseTo(1691, 0); expect(a.after.rate!).toBeCloseTo(1661, 0); expect(b.before.rate!).toBeCloseTo(173, 0); expect(b.after.rate!).toBeCloseTo(862, 0)
    expect((Date.parse(b.date) - Date.parse(FIRST_SHOT)) / 3.15576e10).toBeGreaterThan(6)
  })
  it('its first full month and its share of the field', () => {
    const i = f.months.indexOf('2008-03'); expect(monthValues(f, 'F-12', i).wct!).toBeLessThan(0.005); expect(f.history['F-12'].oil!.slice(0, i - 1).every((v) => !v)).toBe(true)
    expect(lastOil(f, 'F-12')).toBe('2016-08'); const end = factsAt(f, c, '2016-08'), rise = factsAt(f, c, '2009-12')
    expect(end.wct!).toBeCloseTo(0.88, 2); expect(end.rate!).toBeCloseTo(121, 0); expect(rise.wct!).toBeCloseTo(0.099, 3)
    const all = WELL_IDS.map((w) => oilOf(f, w)); expect(Math.max(...all)).toBe(all[0]); expect(all[0] / all.reduce((x, y) => x + y)).toBeCloseTo(0.456, 2)
    expect(f.history['F-12'].oil!.slice(f.months.indexOf('2016-09')).every((v) => !v)).toBe(true)
  })
  it('shows only curves it loads', () => { for (const t of CALL_TRACKS) for (const x of t.curves) expect(CURVES).toContain(x.id) })
})
