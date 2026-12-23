import { tx } from './i18n'
// The one dataset model used by every module. A missing value is NaN, never 0. Data are never changed silently:
// each reader and each edit adds a line to `notes`.
export type DataClass = 'measured' | 'interpreted' | 'computed' | 'estimated' | 'simulated' | 'illustrative' | 'unstated'
export const CLASS_TEXT: Record<DataClass, { label: string; text: string }> = {
  measured: { label: tx`Measured`, text: tx`An instrument or accounting record.` },
  interpreted: { label: tx`Interpreted`, text: tx`Worked out by the data owner’s specialists from measurements.` },
  computed: { label: tx`Calculated`, text: tx`Worked out here with a stated equation and the parameters you chose.` },
  estimated: { label: tx`Estimated`, text: tx`From a correlation or a rule of thumb. Can be wrong by a factor of ten.` },
  simulated: { label: tx`Simulated`, text: tx`Output of a numerical model, not a measurement.` },
  illustrative: { label: tx`Synthetic`, text: tx`Made up for teaching. Not data.` },
  unstated: { label: tx`Not stated`, text: tx`The file does not say how this was obtained.` },
}
export interface Curve { id: string; unit: string; desc: string; cls: DataClass; data: Float64Array; method?: string }
export type DatasetKind = 'log' | 'production' | 'core' | 'summary' | 'table'
export type IndexKind = 'depth' | 'time' | 'row'
export interface Top { name: string; md: number }
export interface Dataset {
  id: string; name: string; kind: DatasetKind
  /** Depth in metres along the well, days since `start`, or row number. */
  index: Curve; indexKind: IndexKind
  start?: string
  curves: Curve[]
  source: string; credit?: string
  meta: Record<string, string>
  notes: string[]
  tops?: Top[]
  /** Well path stations [MD m, TVDSS m], used for true vertical thickness. */
  path?: [number, number][]
}
export const curve = (d: Dataset, id: string): Curve | undefined => (d.index.id === id ? d.index : d.curves.find((c) => c.id === id))

/** Replaces or adds curves, and says so. */
export function withCurves(d: Dataset, add: Curve[], note: string): Dataset {
  for (const c of add) if (c.data.length !== d.index.data.length) throw new Error(`${c.id}: ${c.data.length} values for ${d.index.data.length} rows`)
  const ids = new Set(add.map((c) => c.id))
  return { ...d, curves: [...d.curves.filter((c) => !ids.has(c.id)), ...add], notes: d.notes.includes(note) ? d.notes : [...d.notes, note] }
}

/** Value of `y` at each `at`, from the nearest sample of `x` within `tol`; NaN otherwise. x must rise. No interpolation. */
export function nearest(x: Float64Array, y: Float64Array, at: Float64Array, tol: number): Float64Array {
  const out = new Float64Array(at.length).fill(NaN), n = x.length
  if (!n) return out
  for (let i = 0; i < at.length; i++) {
    let lo = 0, hi = n - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (x[m] <= at[i]) lo = m; else hi = m }
    const j = Math.abs(x[lo] - at[i]) <= Math.abs(x[hi] - at[i]) ? lo : hi
    if (Math.abs(x[j] - at[i]) <= tol) out[i] = y[j]
  }
  return out
}

/** Median spacing of an index. */
export function step(x: Float64Array): number {
  const d: number[] = []
  const s = Math.max(1, Math.floor(x.length / 5000))
  for (let i = s; i < x.length; i += s) { const v = Math.abs(x[i] - x[i - 1]); if (v > 0) d.push(v) }
  d.sort((a, b) => a - b)
  return d.length ? d[d.length >> 1] : NaN
}

/** TVDSS at a measured depth, linear between path stations; NaN outside the path. */
export function tvdAt(path: [number, number][], md: number): number {
  if (!path.length || md < path[0][0] || md > path[path.length - 1][0]) return NaN
  let lo = 0, hi = path.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path[m][0] <= md) lo = m; else hi = m }
  const [a, ta] = path[lo], [b, tb] = path[hi]
  return b === a ? ta : ta + ((tb - ta) * (md - a)) / (b - a)
}
/** Rows in rising order of the index; of rows with the same index the first one stays. */
export function sorted(d: Dataset): Dataset {
  const x = d.index.data, o = Array.from(x.keys()).filter((i) => Number.isFinite(x[i])).sort((a, b) => x[a] - x[b] || a - b).filter((i, k, a) => !k || x[i] !== x[a[k - 1]]), cut = (c: Curve): Curve => ({ ...c, data: Float64Array.from(o, (i) => c.data[i]) })
  return { ...d, index: cut(d.index), curves: d.curves.map(cut), notes: [...d.notes, tx`Sorted by ${d.index.id} at your request; ${x.length - o.length} rows with a repeated or missing ${d.index.id} were left out.`] }
}
/** Rows whose index lies in [from, to]. */
export function slice(d: Dataset, from: number, to: number): Dataset {
  const keep: number[] = []
  for (let i = 0; i < d.index.data.length; i++) if (d.index.data[i] >= from && d.index.data[i] <= to) keep.push(i)
  const cut = (c: Curve): Curve => ({ ...c, data: Float64Array.from(keep, (i) => c.data[i]) })
  return { ...d, index: cut(d.index), curves: d.curves.map(cut) }
}
