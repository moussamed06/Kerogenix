// M2c: what stands inside the steel pipes of the seven wells: tubing, valves, packers, gauges, perforations and later plugs. Types and plain-word helpers (no React), unit-tested.
import type { WellId } from './field'

export const COMPLETION_BASIS = ['parts list', 'well drawing', 'planned drawing', 'daily report', 'worked out'] as const
export type CompletionBasis = (typeof COMPLETION_BASIS)[number]
interface Sourced { basis: CompletionBasis; document?: string; page?: number; report?: string }
export type PartKind = 'valve' | 'annulus' | 'pocket' | 'chemical' | 'gauge' | 'joint' | 'packer'
/** `about`: the depth is not exact. `between`: only the two limits are known. */
export interface Part extends Sourced { kind: PartKind; top: number; base: number; about?: boolean; between?: boolean; note?: string }
export interface Shot { top: number; base: number; date: string; report: string; records: string[]; note?: string }
export interface Barrier { kind: 'plug' | 'straddle'; top: number; base: number; date: string; report: string }
export interface Tubing extends Sourced { od_in: number; id_in: number | null; lb_ft: number | null; grade: string | null; end: number; about: boolean; landed: string }
export interface CompletionWell { id: WellId; tubing: Tubing; parts: Part[]; shots: Shot[]; barriers: Barrier[]; notes: string[] }
export interface CompletionDoc { version: 1; datum: string; basis: Record<CompletionBasis, string>; wells: CompletionWell[] }

export const PART_TEXT: Record<PartKind, { name: string; what: string }> = {
  valve: { name: 'Safety valve', what: 'shuts the well by itself if control from the platform is lost' },
  annulus: { name: 'Upper packer, valve', what: 'a second packer, with a valve for the space around the tubing' },
  pocket: { name: 'Side pocket', what: 'a pocket in the tubing wall that holds a small valve' },
  chemical: { name: 'Chemical injection', what: 'a port that lets chemicals from the platform into the tubing' },
  gauge: { name: 'Gauge', what: 'measures pressure and temperature deep in the well' },
  joint: { name: 'Sliding joint', what: 'lets the tubing grow and shrink with heat' },
  packer: { name: 'Packer', what: 'seals the space between the tubing and the casing' },
}
export const metres = (v: number, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d })
/** The depth of a part in words, for the table. */
export function partDepth(p: Part): string {
  if (p.between) return `between ${metres(p.top)} and ${metres(p.base)}`
  const a = p.about ? 'about ' : ''
  return p.base > p.top ? `${a}${metres(p.top, 1)} to ${metres(p.base, 1)}` : `${a}${metres(p.top, 1)}`
}
export interface CompletionMark { md: number; text: string }
/** What the drawing of the whole well names, in order of depth. */
export function completionMarks(w: CompletionWell): CompletionMark[] {
  const out = w.parts.map((p) => ({ md: (p.top + p.base) / 2, text: p.kind === 'chemical' && p.basis === 'worked out' ? `${PART_TEXT[p.kind].name}, at gauge` : p.between ? `${PART_TEXT[p.kind].name}, depth not recorded` : `${PART_TEXT[p.kind].name}, ${p.about ? 'about ' : ''}${metres(p.top)} m` }))
  out.push({ md: w.tubing.end, text: `Tubing ends, ${w.tubing.about ? 'about ' : ''}${metres(w.tubing.end)} m` })
  return out.sort((a, b) => a.md - b.md)
}
/** The first later plug or straddle that shut a perforated interval off, or null. A plug shuts off all that lies below it. */
export function closedBy(s: Shot, w: CompletionWell): Barrier | null {
  return w.barriers.filter((b) => b.date >= s.date && (b.kind === 'plug' ? s.top >= b.top : b.top <= s.top && b.base >= s.base)).sort((a, b) => a.date.localeCompare(b.date))[0] ?? null
}
/** What had been shot by the end of a month, and whether a plug or straddle had shut it off by then (3D view). */
export function shotsBy(w: CompletionWell, month: string): { top: number; base: number; open: boolean }[] {
  return w.shots.filter((s) => s.date.slice(0, 7) <= month).map((s) => { const b = closedBy(s, w); return { top: s.top, base: s.base, open: !b || b.date.slice(0, 7) > month } })
}
/** Metres of pipe perforated, with metres shot twice counted once; `open` leaves out what a later plug or straddle shut off. */
export function shotLength(w: CompletionWell, open = false): number {
  let end = -Infinity, sum = 0
  for (const s of w.shots.filter((x) => !open || !closedBy(x, w)).sort((a, b) => a.top - b.top)) { sum += Math.max(0, s.base - Math.max(s.top, end)); end = Math.max(end, s.base) }
  return sum
}
