// G5: the seven wells of Milestone 1 and their monthly history. Types and pure helpers (no React, no three), unit-tested.
// A month without a value stays empty: nothing is drawn to zero, and a ratio with nothing under the line has no value.
import { interpolatePath, type XYZ } from './scene'

export const WELL_IDS = ['F-12', 'F-14', 'F-11 B', 'F-15 D', 'F-1 C', 'F-4', 'F-5'] as const
export type WellId = (typeof WELL_IDS)[number]
type Series = (number | null)[]
export interface FieldPick { surface: 'top' | 'base'; obs: number; qlf: string | null; md_rkb_m: number; x: number; y: number; z: number }
/** A formation top or base exactly as the picks file reports it; qlf is the file's own qualifier. */
export interface FieldTop { name: string; obs: number; qlf: string | null; md_rkb_m: number; tvdss_m: number }
export interface FieldWell {
  id: WellId; name: string; npdid: number; production_file: string; role: 'producer' | 'injector'
  entry: string; completed: string; plugged: string; td_md_rkb_m: number
  points: [number, number, number, number][]
  picks: FieldPick[]
  tops: FieldTop[]
  perforations: { top_md_rkb_m: number; base_md_rkb_m: number | null }[]
}
export interface History { on_h?: Series; oil?: Series; gas?: Series; water?: Series; wi?: Series; bhp?: Series; whp?: Series; choke?: Series }
export interface Scenario {
  well: WellId; fit_from: string; fit_to: string; months_fitted: number; qi_sm3_d: number; di_per_month: number; b: number; rms_ln: number
  months: string[]; rate_sm3_d: number[]; forecast_from: string
}
export interface FieldDoc {
  wells: FieldWell[]; months: string[]; days: number[]; history: Record<WellId, History>
  regulator_by_year: { year: number; oil_file_sm3: number; oil_regulator_sm3: number; gas_file_sm3: number; gas_regulator_sm3: number }[]
  scenario: Scenario
}

/** The qualifiers of Well_picks_Volve_v1.dat, in its own words. */
export const QUALIFIERS: Record<string, string> = { ER: 'eroded', FP: 'faulted pick', FO: 'faulted out', NL: 'not logged', NR: 'not reached' }
/** "NORDLAND GP. Top" as "Nordland Group, top"; "Hugin Fm. VOLVE Top" as "Hugin, top". */
export function topName(raw: string): string {
  const m = /^(.+?) (GP|Fm)\. ?(Sand)? ?(VOLVE)? (Top|Base)$/.exec(raw)
  if (!m) return raw
  const n = m[2] === 'GP' ? m[1].charAt(0) + m[1].slice(1).toLowerCase() : m[1]
  return `${n}${m[2] === 'GP' ? ' Group' : m[3] ? ' sand' : ''}, ${m[5].toLowerCase()}`
}
/** The tops in order along the well. A line that repeats another one word for word is shown once. */
export function topRows(w: FieldWell): FieldTop[] {
  const seen = new Set<string>()
  return w.tops.filter((t) => { const k = `${t.name}|${t.md_rkb_m}|${t.qlf}`; if (seen.has(k)) return false; seen.add(k); return true }).sort((a, b) => a.md_rkb_m - b.md_rkb_m)
}

const at = (s: Series | undefined, i: number): number | null => s?.[i] ?? null
const ratio = (a: number | null, b: number | null) => (a === null || b === null || b <= 0 ? null : a / b)

export interface MonthValues { oil: number | null; gas: number | null; water: number | null; wi: number | null; wct: number | null; gor: number | null; bhp: number | null; whp: number | null; choke: number | null; onH: number | null }
/** One well in one month: rates are the month's volume divided by its calendar days (Sm3/d). */
export function monthValues(f: FieldDoc, id: WellId, i: number): MonthValues {
  const h = f.history[id], d = f.days[i], oil = at(h.oil, i), gas = at(h.gas, i), water = at(h.water, i), wi = at(h.wi, i)
  const per = (v: number | null) => (v === null ? null : v / d)
  return { oil: per(oil), gas: per(gas), water: per(water), wi: per(wi), wct: oil === null || water === null || water < 0 ? null : ratio(water, oil + water), gor: ratio(gas, oil), bhp: at(h.bhp, i), whp: at(h.whp, i), choke: at(h.choke, i), onH: at(h.on_h, i) }
}
/** The whole field in one month: sums over the seven wells, and injected water over produced oil and water, at surface conditions. */
export function fieldValues(f: FieldDoc, i: number): { oil: number | null; gas: number | null; water: number | null; wi: number | null; injectionRatio: number | null } {
  const all = WELL_IDS.map((id) => monthValues(f, id, i))
  const sum = (k: 'oil' | 'gas' | 'water' | 'wi') => { const v = all.map((x) => x[k]).filter((x): x is number => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null } // no well has a value: no value
  const oil = sum('oil'), water = sum('water'), wi = sum('wi')
  return { oil, gas: sum('gas'), water, wi, injectionRatio: oil === null || water === null ? null : ratio(wi, oil + water) }
}
export const cumulativeOil = (f: FieldDoc, i: number): number => WELL_IDS.reduce((s, id) => s + (f.history[id].oil ?? []).slice(0, i + 1).reduce<number>((t, v) => t + (v ?? 0), 0), 0)

export type WellState = 'not yet' | 'producing' | 'injecting' | 'shut in' | 'plugged'
/** State in a month (plan section 2): a well exists from the month it was completed, or from its first hours on stream if that is earlier, until the month it was plugged. */
export function wellState(f: FieldDoc, w: FieldWell, i: number): WellState {
  const m = f.months[i], first = (f.history[w.id].on_h ?? []).findIndex((v) => v !== null && v > 0)
  if (m > w.plugged.slice(0, 7)) return 'plugged'
  if (m < w.completed.slice(0, 7) && (first < 0 || i < first)) return 'not yet'
  const v = monthValues(f, w.id, i)
  return (v.oil ?? 0) > 0 ? 'producing' : (v.wi ?? 0) > 0 ? 'injecting' : 'shut in'
}
export const drawn = (s: WellState) => s !== 'not yet' && s !== 'plugged'

const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const monthText = (m: string) => `${NAMES[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`
export const DEFAULT_MONTH = '2014-06'

/** Scene position at a measured depth on a well (linear between survey stations), or null outside the survey. */
export function wellPoint(w: FieldWell, md: number): XYZ | null {
  const p = interpolatePath(w.points, [md])
  return Number.isFinite(p.x[0]) ? [p.x[0], -p.tvdss[0], p.z[0]] : null
}
/** Scene points of an interval on a well, ends included. An interval without a base depth is a single point. */
export function wellInterval(w: FieldWell, top: number, base: number | null, step = 5): XYZ[] {
  const md = [top]; if (base !== null) { for (let d = top + step; d < base; d += step) md.push(d); md.push(base) }
  return md.map((d) => wellPoint(w, d)).filter((p): p is XYZ => !!p)
}
/** Runs of consecutive months with a value, as [index, value]. */
export function runs(s: Series): [number, number][][] {
  const out: [number, number][][] = []; let cur: [number, number][] = []
  s.forEach((v, i) => { if (v === null) { if (cur.length) out.push(cur); cur = [] } else cur.push([i, v]) })
  if (cur.length) out.push(cur)
  return out
}
