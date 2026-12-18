// Well-log display helpers (G4.5c): pure functions, no DOM. Null samples (NaN) are gaps: a line is split there, never drawn to zero.
import type { LogCurveMeta, LogFill, LogSeries, LogWell, WellLogMeta } from './access'
import type { Pick } from './scene'

/** A run of consecutive plottable samples, as inclusive indices into the depth and value arrays. */
export interface Run { from: number; to: number }

/** Index of the first sample whose depth is >= d (depth is non-decreasing; a null depth does not occur). */
export function lowerBound(depth: ArrayLike<number>, d: number): number {
  let lo = 0, hi = depth.length
  while (lo < hi) { const mid = (lo + hi) >>> 1; if (depth[mid] < d) lo = mid + 1; else hi = mid }
  return lo
}

/**
 * Splits samples into runs of consecutive plottable values. A sample is plottable when depth and value are finite (and, on a log axis, the value is
 * above zero, which a log scale cannot show). Everything else ends the run, so nothing is interpolated across a gap. With a window, only samples inside
 * it are used, plus one sample either side so a line reaches the edge of the window.
 */
export function splitRuns(depth: ArrayLike<number>, values: ArrayLike<number>, opts: { log?: boolean; window?: [number, number] } = {}): Run[] {
  let i0 = 0, i1 = values.length - 1
  if (opts.window) { i0 = Math.max(0, lowerBound(depth, opts.window[0]) - 1); i1 = Math.min(values.length - 1, lowerBound(depth, opts.window[1])) }
  const ok = (i: number) => Number.isFinite(depth[i]) && Number.isFinite(values[i]) && (!opts.log || values[i] > 0)
  const runs: Run[] = []
  let from = -1
  for (let i = i0; i <= i1; i++) {
    if (ok(i)) { if (from < 0) from = i } else if (from >= 0) { runs.push({ from, to: i - 1 }); from = -1 }
  }
  if (from >= 0) runs.push({ from, to: i1 })
  return runs
}

/** Track scale: value range left to right (a > b is allowed, as for NPHI), linear or log10. */
export interface Scale { min: number; max: number; log?: boolean }
/** Position 0 to 1 across the track; values outside the scale are pinned to the track edge, null and (on a log axis) non-positive values give null. */
export function fraction(v: number, s: Scale): number | null {
  if (!Number.isFinite(v)) return null
  let t: number
  if (s.log) { if (v <= 0) return null; t = (Math.log10(v) - Math.log10(s.min)) / (Math.log10(s.max) - Math.log10(s.min)) } else t = (v - s.min) / (s.max - s.min)
  return Math.min(1, Math.max(0, t))
}

/** SVG path of a curve: one `M ... L ...` per run, so a null sample leaves a gap. A one-sample run is drawn as a dot. */
export function curvePath(depth: ArrayLike<number>, values: ArrayLike<number>, scale: Scale, xOf: (t: number) => number, yOf: (md: number) => number, window?: [number, number]): { d: string; runs: Run[] } {
  const runs = splitRuns(depth, values, { log: scale.log, window })
  const parts: string[] = []
  for (const r of runs) {
    const pts: string[] = []
    for (let i = r.from; i <= r.to; i++) pts.push(`${xOf(fraction(values[i], scale)!).toFixed(1)},${yOf(depth[i]).toFixed(1)}`)
    parts.push(pts.length === 1 ? `M${pts[0]}h0.01` : `M${pts.join('L')}`)
  }
  return { d: parts.join(''), runs }
}

export interface CurveStats { n: number; nulls: number; valid: number; min: number | null; median: number | null; max: number | null; depthFrom: number | null; depthTo: number | null }
/** Text alternative of a track: sample count, null count, min/median/max of the non-null values and the depth range they cover. */
export function curveStats(depth: ArrayLike<number>, values: ArrayLike<number>): CurveStats {
  const v: number[] = []; let first = -1, last = -1
  for (let i = 0; i < values.length; i++) if (Number.isFinite(values[i])) { v.push(values[i]); if (first < 0) first = i; last = i }
  if (v.length === 0) return { n: values.length, nulls: values.length, valid: 0, min: null, median: null, max: null, depthFrom: null, depthTo: null }
  v.sort((a, b) => a - b)
  const median = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2
  return { n: values.length, nulls: values.length - v.length, valid: v.length, min: v[0], median, max: v[v.length - 1], depthFrom: depth[first], depthTo: depth[last] }
}

/** 'Nice' tick positions in [a, b]: a step of 1, 2, 5 times a power of ten that gives about `target` ticks. */
export function niceTicks(a: number, b: number, target = 8): number[] {
  const span = b - a, raw = span / target, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p
  const step = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p
  const out: number[] = []
  for (let t = Math.ceil(a / step) * step; t <= b + 1e-9; t += step) out.push(Math.round(t / step) * step)
  return out
}

// ---- tracks --------------------------------------------------------------------------------------------------------------
export interface TrackCurve { id: string; scale: Scale; style: 'a' | 'b' | 'c' }
export interface TrackDef { id: string; title: string; unitNote?: string; curves: TrackCurve[] }
/** The five tracks, in order, with the standard scales (RHOB and NPHI use the usual overlay, NPHI reversed). */
export const TRACKS: readonly TrackDef[] = [
  { id: 'gr', title: 'Gamma ray', curves: [{ id: 'GR', scale: { min: 0, max: 150 }, style: 'a' }] },
  { id: 'rhob-nphi', title: 'Density and neutron', curves: [{ id: 'RHOB', scale: { min: 1.95, max: 2.95 }, style: 'a' }, { id: 'NPHI', scale: { min: 0.45, max: -0.15 }, style: 'b' }] },
  { id: 'resistivity', title: 'Resistivity', curves: [{ id: 'RT', scale: { min: 0.2, max: 2000, log: true }, style: 'a' }, { id: 'RD', scale: { min: 0.2, max: 2000, log: true }, style: 'b' }] },
  { id: 'interpreted', title: 'Interpreted (CPI)', curves: [{ id: 'PHIF', scale: { min: 0, max: 0.4 }, style: 'a' }, { id: 'SW', scale: { min: 0, max: 1 }, style: 'b' }, { id: 'VSH', scale: { min: 0, max: 1 }, style: 'c' }] },
  { id: 'klogh', title: 'Permeability', curves: [{ id: 'KLOGH', scale: { min: 0.01, max: 10000, log: true }, style: 'a' }, { id: 'KLOGH_NEW', scale: { min: 0.01, max: 10000, log: true }, style: 'b' }] },
]
/** The tracks a wellbore can show: only curves its meta lists, tracks without any are left out. */
export function tracksFor(meta: WellLogMeta): { def: TrackDef; curves: (TrackCurve & { meta: LogCurveMeta; byDefault: boolean })[] }[] {
  return TRACKS.flatMap((def) => {
    const curves = def.curves.flatMap((c) => { const m = meta.curves.find((x) => x.id === c.id); return m ? [{ ...c, meta: m, byDefault: meta.default_layer.curves.includes(c.id) }] : [] })
    return curves.length ? [{ def, curves }] : []
  })
}
/** The curves the panel loads on open: the meta's default layer, nothing else. */
export const defaultCurves = (meta: WellLogMeta): string[] => [...meta.default_layer.curves]

// ---- picks and the depth window -------------------------------------------------------------------------------------------
export interface LogPick { key: 'hugin_top' | 'hugin_base' | 'heather_top' | 'skagerrak_top'; name: string; label: string; md: number }
const WANT: { key: LogPick['key']; match: RegExp; label: string }[] = [
  { key: 'hugin_top', match: /^Hugin Fm\. VOLVE Top$/, label: 'Hugin Top' },
  { key: 'hugin_base', match: /^Hugin Fm\. VOLVE Base$/, label: 'Hugin Base' },
  { key: 'heather_top', match: /^Heather Fm\. Top$/, label: 'Heather Top' },
  { key: 'skagerrak_top', match: /^Skagerrak Fm\. Top$/, label: 'Skagerrak Top' },
]
/**
 * Formation tops for a wellbore. F-12 has the full pick list in the scene data (Well_picks_Volve_v1, Equinor); other wellbores take the picks their meta
 * names in its interval ties (the same file). Flagged picks (FP, NR, ER) are not used.
 */
export function logPicks(well: LogWell, scene: Pick[] | null, meta: WellLogMeta | null): LogPick[] {
  const raw: { name: string; md: number }[] = []
  if (well === 'F-12' && scene) for (const p of scene) if (!p.qlf) raw.push({ name: p.surface, md: p.md_rkb_m })
  if (!raw.length && meta) for (const f of meta.files) for (const t of [f.tie?.first, f.tie?.last]) if (t && Number.isFinite(t.pick_md_rkb_m)) raw.push({ name: t.pick, md: t.pick_md_rkb_m })
  const out: LogPick[] = []
  for (const w of WANT) { const p = raw.find((r) => w.match.test(r.name)); if (p) out.push({ key: w.key, name: p.name, label: w.label, md: p.md }) }
  return out
}
/** Depth extent (MD, m) of everything the meta lists. */
export function wellExtent(meta: WellLogMeta): [number, number] {
  return [Math.min(...meta.curves.map((c) => c.depth_range_m[0])), Math.max(...meta.curves.map((c) => c.depth_range_m[1]))]
}
/** Default view: the reservoir interval, Heather top minus 50 m to Skagerrak top plus 20 m. Where a wellbore has no such picks, Hugin top minus 50 m to Hugin base plus 20 m; with neither, the whole well. */
export function reservoirWindow(picks: LogPick[], extent: [number, number]): { window: [number, number]; basis: string } {
  const at = (k: LogPick['key']) => picks.find((p) => p.key === k)?.md
  const h = at('heather_top'), s = at('skagerrak_top'), t = at('hugin_top'), b = at('hugin_base')
  if (h !== undefined && s !== undefined) return { window: [h - 50, s + 20], basis: 'Heather top minus 50 m to Skagerrak top plus 20 m' }
  if (t !== undefined && b !== undefined) return { window: [t - 50, b + 20], basis: 'Hugin top minus 50 m to Hugin base plus 20 m (no Heather or Skagerrak pick for this wellbore)' }
  return { window: extent, basis: 'the whole well (no formation picks for this wellbore)' }
}

/** The disclosure of a constant fill that the pipeline removed from a curve (meta fill_nulled): padding in the source file, not a measurement, shown as a gap. */
export function fillText(f: LogFill): string {
  const n = (v: number, d: number) => v.toLocaleString('en-US', { maximumFractionDigits: d })
  return `Source fill of ${n(f.n_samples, 0)} samples (value ${n(f.value, 3)}) from ${n(f.from_md_m, 2)} to ${n(f.to_md_m, 2)} m MD removed: padding, not a measurement.`
}

export type { LogSeries }
