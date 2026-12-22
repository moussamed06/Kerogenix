// G4.5d model-versus-measurement series: pure helpers (no React), unit-tested. A month with no value is a gap: the line stops and starts again, and nothing is drawn to zero.
import type { SimSeriesRow } from './access'

export interface SeriesDef { id: 'wct' | 'gor' | 'bhp'; title: string; unit: string; model: 'model_wct' | 'model_gor' | 'model_bhp_bar'; meas: 'meas_wct' | 'meas_gor' | 'meas_bhp_bar'; fixed?: [number, number] }
/** The three compared quantities. Oil rate is not compared: the history controls (WCONHIST) impose it. */
export const SERIES: readonly SeriesDef[] = [
  { id: 'wct', title: 'Water cut', unit: 'fraction', model: 'model_wct', meas: 'meas_wct', fixed: [0, 1] },
  { id: 'gor', title: 'Gas-oil ratio', unit: 'Sm3/Sm3', model: 'model_gor', meas: 'meas_gor' },
  { id: 'bhp', title: 'Bottom-hole pressure', unit: 'bar', model: 'model_bhp_bar', meas: 'meas_bhp_bar' },
]
export const NOT_COMPARED_NOTE = 'Oil rate is close to the history by construction (the producers are given the measured reservoir-voidage rate, WHISTCTL RESV), so it is not compared.'
/** The producers that are in both the model and the production file. (P-F-5 produced on 129 days from April to August 2016 and is left out: too few months to compare; the production file has no downhole pressure for the injectors.) */
export const SIM_WELLS = ['P-F-12', 'P-F-14', 'P-F-11B', 'P-F-15D', 'P-F-1C'] as const

/** 'YYYY-MM' to a month number (year * 12 + month - 1). */
export const monthNumber = (m: string): number => Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1
export const present = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Runs of consecutive months that have a value. A missing value, or a month missing from the rows, ends a run. */
export function seriesRuns(rows: SimSeriesRow[], key: keyof SimSeriesRow): { m: number; v: number }[][] {
  const runs: { m: number; v: number }[][] = []
  let cur: { m: number; v: number }[] = [], prev = -Infinity
  for (const r of rows) {
    const v = r[key], m = monthNumber(r.month)
    if (!present(v)) { if (cur.length) runs.push(cur); cur = []; prev = -Infinity; continue }
    if (cur.length && m !== prev + 1) { runs.push(cur); cur = [] }
    cur.push({ m, v }); prev = m
  }
  if (cur.length) runs.push(cur)
  return runs
}
/** SVG path data of the runs: one 'M' per run, so a gap is a break. A run of a single month has no line and is drawn as a dot by the chart (listed in `dots`). */
export function runsPath(runs: { m: number; v: number }[][], x: (m: number) => number, y: (v: number) => number): { d: string; dots: [number, number][] } {
  const parts: string[] = [], dots: [number, number][] = []
  for (const r of runs) {
    if (r.length === 1) { dots.push([x(r[0].m), y(r[0].v)]); continue }
    parts.push(r.map((p, i) => `${i ? 'L' : 'M'}${x(p.m).toFixed(1)} ${y(p.v).toFixed(1)}`).join(''))
  }
  return { d: parts.join(''), dots }
}
/** y range of a chart: the fixed range when the series has one, else from 0 (gas-oil ratio) or the data (pressure) to the largest value, padded to a round number. */
export function yRange(def: SeriesDef, rows: SimSeriesRow[]): [number, number] {
  if (def.fixed) return def.fixed
  const v = rows.flatMap((r) => [r[def.model], r[def.meas]]).filter(present)
  if (!v.length) return [0, 1]
  const lo = Math.min(...v), hi = Math.max(...v)
  if (def.id === 'gor') return [0, Math.ceil(hi / 50) * 50 || 50]
  return [Math.floor(lo / 20) * 20, Math.ceil(hi / 20) * 20]
}
export interface SeriesStat { n: number; min: number | null; max: number | null }
export const seriesStat = (rows: SimSeriesRow[], key: keyof SimSeriesRow): SeriesStat => {
  const v = rows.map((r) => r[key]).filter(present)
  return { n: v.length, min: v.length ? Math.min(...v) : null, max: v.length ? Math.max(...v) : null }
}
