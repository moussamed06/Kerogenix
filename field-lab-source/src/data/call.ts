// "You make the call": the reader chooses where to perforate F-12, then sees what Equinor did. Pure helpers (no React), unit-tested.
// Nothing here predicts what the reader's choice would have produced: that needs a reservoir simulation.
import type { CompletionWell, Shot } from './completion'
import { closedBy } from './completion'
import { monthValues, type FieldDoc, type FieldWell } from './field'
import { lowerBound, type LogSeries, type TrackDef } from './logs'

export type Span = [number, number]
/** Length of one block, and how many the reader may use: about what Equinor shot in 2008 (checked in the tests). A rule of the exercise, not a Volve figure. */
export const BLOCK_M = 5, MAX_BLOCKS = 18
export const CURVES = ['GR', 'RT', 'PHIF', 'SW', 'KLOGH'] as const
export type CurveId = (typeof CURVES)[number]
export const FIRST_SHOT = '2008-02-11'
export const CALL_TRACKS: readonly (TrackDef & { how: string })[] = [
  { id: 'gr', title: 'Gamma ray', curves: [{ id: 'GR', scale: { min: 0, max: 150 }, style: 'a' }], how: 'Low usually means clean sand. High usually means shale, which hardly lets fluid through.' },
  { id: 'rt', title: 'Resistivity', curves: [{ id: 'RT', scale: { min: 0.2, max: 2000, log: true }, style: 'a' }], how: 'In a clean sand, high points to oil and low to salt water. Shale reads low too, so look at the gamma ray first.' },
  { id: 'phi-sw', title: 'Porosity, water', curves: [{ id: 'PHIF', scale: { min: 0, max: 0.4 }, style: 'a' }, { id: 'SW', scale: { min: 0, max: 1 }, style: 'b' }], how: 'Porosity is the space between the grains. SW is the share of that space filled with water: low is good.' },
  { id: 'k', title: 'Permeability', curves: [{ id: 'KLOGH', scale: { min: 0.01, max: 10000, log: true }, style: 'a' }], how: 'How easily fluid moves through the rock. Each line to the right is ten times more.' },
]

/** The Hugin Formation in F-12, from the well picks: the part of the well the exercise covers. */
export function layerOf(w: FieldWell): Span {
  const at = (s: 'top' | 'base') => w.picks.find((p) => p.surface === s && !p.qlf)?.md_rkb_m
  const a = at('top'), b = at('base')
  if (a === undefined || b === undefined || !(b > a)) throw new Error(`no Hugin top and base for ${w.id}`)
  return [a, b]
}
/** The layer in blocks of BLOCK_M from its top; the last one ends at the base and may be shorter. */
export function blocksOf([a, b]: Span): Span[] {
  const n = Math.ceil((b - a) / BLOCK_M - 1e-9)
  return Array.from({ length: n }, (_, i) => [a + i * BLOCK_M, Math.min(b, a + (i + 1) * BLOCK_M)])
}
/** Spans in order, with touching and overlapping ones joined. */
export function join(spans: readonly Span[]): Span[] {
  const out: Span[] = []
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) { const l = out[out.length - 1]; if (l && a <= l[1] + 1e-6) l[1] = Math.max(l[1], b); else out.push([a, b]) }
  return out
}
export const length = (spans: readonly Span[]): number => join(spans).reduce((s, [a, b]) => s + b - a, 0)
export function overlap(p: readonly Span[], q: readonly Span[]): Span[] {
  return join(p).flatMap(([a, b]) => join(q).flatMap(([c, d]): Span[] => (Math.min(b, d) > Math.max(a, c) ? [[Math.max(a, c), Math.min(b, d)]] : [])))
}
/** The parts of `whole` that `spans` leave out. */
export function gaps(whole: Span, spans: readonly Span[]): Span[] {
  const out: Span[] = []; let at = whole[0]
  for (const [a, b] of overlap([whole], spans)) { if (a > at + 1e-6) out.push([at, a]); at = b }
  return at < whole[1] - 1e-6 ? [...out, [at, whole[1]]] : out
}
/** What Equinor shot first, in 2008, and what it added later. */
export const shotsOn = (w: CompletionWell, first: boolean): Shot[] => w.shots.filter((s) => (s.date === FIRST_SHOT) === first).sort((a, b) => a.top - b.top)
export const spansOf = (s: readonly Shot[]): Span[] => s.map((x) => [x.top, x.base])
/** The longest stretch between two intervals of 2008 that was left closed. */
export function widestGap(shots: readonly Span[]): Span {
  const s = join(shots)
  return gaps([s[0][0], s[s.length - 1][1]], s).reduce((m, g) => (g[1] - g[0] > m[1] - m[0] ? g : m))
}

/** Plain mean of the samples that lie inside the spans; gaps in the log are left out. Null when there is none. */
export function mean(s: LogSeries, spans: readonly Span[]): number | null {
  let sum = 0, n = 0
  for (const [a, b] of join(spans)) for (let i = lowerBound(s.depth, a); i < s.depth.length && s.depth[i] < b; i++) if (Number.isFinite(s.values[i])) { sum += s.values[i]; n++ }
  return n ? sum / n : null
}
export interface Summary { metres: number; gr: number | null; phif: number | null; sw: number | null; k: number | null; /** Share of the whole layer's permeability times length. */ share: number | null }
export type CallSeries = Record<CurveId, LogSeries>
export function summary(s: CallSeries, spans: readonly Span[], layer: Span): Summary {
  const inside = overlap([layer], spans), k = mean(s.KLOGH, inside), all = mean(s.KLOGH, [layer])
  return { metres: length(spans), gr: mean(s.GR, inside), phif: mean(s.PHIF, inside), sw: mean(s.SW, inside), k, share: all === null ? null : ((k ?? 0) * length(inside)) / (all * length([layer])) }
}

/** `?picks=1,3-5`: block numbers from the top, counted from 1. Anything that is not a block is ignored, and no more than the budget is kept. */
export function parsePicks(q: string | null, n: number): number[] {
  const out = new Set<number>()
  for (const p of (q ?? '').split(',')) { const m = /^(\d{1,3})(?:-(\d{1,3}))?$/.exec(p.trim()); if (m) for (let i = Number(m[1]); i <= Math.min(n, Number(m[2] ?? m[1])); i++) if (i >= 1) out.add(i - 1) }
  return [...out].sort((a, b) => a - b).slice(0, MAX_BLOCKS)
}
/** Whether a link may open with the answer shown: only with a choice in it. */
export const opensShown = (call: string | null, picks: readonly number[]): boolean => call === '2' && picks.length > 0
/** The same list as text, for a link: neighbours are written as a range. */
export function picksText(picks: readonly number[]): string {
  const out: [number, number][] = []
  for (const p of [...picks].sort((a, b) => a - b)) { const l = out[out.length - 1]; if (l && p === l[1] + 1) l[1] = p; else out.push([p, p]) }
  return out.map(([a, b]) => (a === b ? `${a + 1}` : `${a + 1}-${b + 1}`)).join(',')
}

export interface MonthFacts { month: string; /** Sm³ per day on stream: a month in which the well stood still for days does not look worse than it was. */ rate: number | null; wct: number | null; /** How far the choke stood open, %: the mean of the days on stream. */ choke: number | null }
/** Oil of one month (allocated volume over the hours on stream) and the share of water. */
export function factsAt(f: FieldDoc, w: CompletionWell, month: string): MonthFacts {
  const i = f.months.indexOf(month); if (i < 0) throw new Error(`no month ${month}`)
  const oil = f.history[w.id].oil?.[i] ?? null, h = f.history[w.id].on_h?.[i] ?? null
  return { month, rate: oil === null || !h ? null : oil / (h / 24), wct: monthValues(f, w.id, i).wct, choke: monthValues(f, w.id, i).choke }
}
export interface Job { date: string; plug: number; shut: Shot[]; added: Shot[]; before: MonthFacts; after: MonthFacts }
/** The later jobs on the well: the depth of the plug, what it shut off, what was shot on the same day, and the last month before and the first month after with oil. */
export function jobsOf(f: FieldDoc, w: CompletionWell): Job[] {
  return w.barriers.filter((b) => b.kind === 'plug').sort((a, b) => a.date.localeCompare(b.date)).map((b) => {
    const i = f.months.indexOf(b.date.slice(0, 7)), oil = f.history[w.id].oil ?? []
    let p = i - 1, n = i + 1
    while (p > 0 && !oil[p]) p--
    while (n < f.months.length - 1 && !oil[n]) n++
    return { date: b.date, plug: b.top, shut: w.shots.filter((s) => closedBy(s, w) === b).sort((x, y) => x.top - y.top), added: w.shots.filter((s) => s.date === b.date), before: factsAt(f, w, f.months[p]), after: factsAt(f, w, f.months[n]) }
  })
}
/** The last month in which the well made oil. */
export const lastOil = (f: FieldDoc, id: FieldWell['id']): string => f.months.reduce((l, m, i) => (f.history[id].oil?.[i] ? m : l), '')
export const oilOf = (f: FieldDoc, id: FieldWell['id']): number => (f.history[id].oil ?? []).reduce<number>((s, v) => s + (v ?? 0), 0)
