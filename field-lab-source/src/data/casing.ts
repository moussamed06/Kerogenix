// M2b: the steel pipes (casing) of the seven wells. Types, plain-word helpers and the layout of the drawing (no React), unit-tested.
import type { WellId } from './field'

/** The seabed, in metres along the well from the drill floor: 54.9 m of air and 91 m of water. */
export const SEABED = 146
export type CementBasis = 'logged' | 'reported' | 'theoretical'
export interface CasingSegment { od_in: number; top: number; base: number; id_in: number | null; lb_ft: number | null; grade: string | null; thread: string | null }
export interface CasingString {
  kind: 'conductor' | 'casing' | 'liner' | 'tie-back'; name: string; date: string; bore: string; hole_in: number | null; hole_base?: number | null
  /** One segment for each outside diameter, wide to narrow. */
  segments: CasingSegment[]
  source: 'pipe list' | 'report text'; reports: string[]; about?: number[]; note?: string
  check?: { daily_last_casing: number | null; well_database: number | null }
  cement?: { top: number; basis: CementBasis; document: string; page?: number; note?: string }
}
export interface CasingWell { id: WellId; strings: CasingString[] }
export interface CasingDoc { version: 1; datum: string; basis: Record<CementBasis, string>; wells: CasingWell[] }

export const shoe = (s: CasingString): number => s.segments[s.segments.length - 1].base
export const topOf = (s: CasingString): number => s.segments[0].top
export const KIND_TEXT: Record<CasingString['kind'], string> = { conductor: 'Conductor: first, widest pipe', casing: 'Casing: runs up to the wellhead', liner: 'Liner: hangs inside the pipe above', 'tie-back': 'Tie-back: joins a liner to the wellhead' }
/** How many of the operator's records give this shoe depth, in words. */
export function agreement(s: CasingString): string {
  const list = s.source === 'pipe list', own = [list ? 'pipe list' : 'daily reports (text)'], c = s.check
  if (list && c && c.daily_last_casing !== null) own.push('daily reports')
  if (c && c.well_database !== null) own.push('well database')
  return own.join(', ')
}

export interface Mark { md: number; text: string; kind: 'shoe' | 'top' | 'change' }
/** What the drawing names: every shoe, every liner top and every change of size, in order of depth. */
export function marks(w: CasingWell): Mark[] {
  const out: Mark[] = []
  const d = (v: number, about?: number[]) => `${about?.includes(v) ? 'about ' : ''}${Math.round(v).toLocaleString('en-US')} m`
  for (const s of w.strings) {
    const last = s.segments[s.segments.length - 1], size = s.name.split(' x ')
    if (s.kind === 'tie-back') out.push({ md: shoe(s), kind: 'change', text: `tie-back to ${d(shoe(s), s.about)}` })
    else out.push({ md: last.base, kind: 'shoe', text: `${size[size.length - 1]} shoe, ${d(last.base, s.about)}` })
    if (s.kind === 'liner') out.push({ md: topOf(s), kind: 'top', text: `${size[size.length - 1]} liner top, ${d(topOf(s))}` })
    if (s.segments.length > 1) out.push({ md: s.segments[0].base, kind: 'change', text: `${size[1]} from ${d(s.segments[0].base, s.about)}` })
  }
  return out.sort((a, b) => a.md - b.md)
}
