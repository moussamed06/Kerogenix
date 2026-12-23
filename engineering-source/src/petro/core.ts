// Core-log integration: depth shift, comparison, and a porosity-permeability line. Plus a synthetic core for practice.
import { tx } from '../core/i18n'
import { type Curve, type Dataset, curve, nearest, step } from '../core/dataset'
import { type Fit, linfit } from '../core/stats'
import { register } from '../core/registry'

export interface ShiftScan { shifts: number[]; r: number[]; rms: number[]; best: number; n: number[] }
register({ id: 'core.shift', name: tx`Core-to-log depth shift`, equation: tx`choose the shift s in ±range that gives the smallest root-mean-square of core φ − log φ(depth + s), using at least 80% of the plugs`, inputs: [], output: tx`shift, m`, cls: 'computed', reference: tx`Common core-log practice; the search rule is Kerogenix’s own`, limits: tx`One shift for the whole core. Plugs sample centimetres and logs about half a metre, so a perfect match is not possible. If the curve of misfit is flat, there is no unique answer.`, status: 'approximation' })
export function scanShift(core: Dataset, coreId: string, log: Dataset, logId: string, range = 6, ds = 0.1): ShiftScan {
  const c = curve(core, coreId), l = curve(log, logId); if (!c || !l) throw new Error(tx`Choose a porosity curve in the core data and in the log.`)
  const x = core.index.data, tol = Math.max(0.1, step(log.index.data)), shifts: number[] = [], r: number[] = [], rms: number[] = [], n: number[] = []
  for (let k = -Math.round(range / ds); k <= Math.round(range / ds); k++) {
    const s = k * ds, y = nearest(log.index.data, l.data, Float64Array.from(x, (v) => v + s), tol)
    let m = 0, e = 0; for (let i = 0; i < x.length; i++) if (Number.isFinite(y[i]) && Number.isFinite(c.data[i])) { m++; e += (y[i] - c.data[i]) ** 2 }
    shifts.push(+s.toFixed(3)); n.push(m); r.push(linfit(c.data, y).r); rms.push(m ? Math.sqrt(e / m) : NaN)
  }
  const most = Math.max(...n); let b = -1
  for (let i = 0; i < shifts.length; i++) if (n[i] >= 0.8 * most && n[i] >= 5 && (b < 0 || rms[i] < rms[b])) b = i
  if (b < 0) throw new Error(tx`The core and the log share too few depths: at least five plugs must fall on the log.`)
  return { shifts, r, rms, n, best: shifts[b] }
}
export function shifted(core: Dataset, s: number): Dataset { return { ...core, index: { ...core.index, data: Float64Array.from(core.index.data, (v) => v + s) }, notes: [...core.notes, tx`Depths shifted by ${s > 0 ? '+' : ''}${s.toFixed(2)} m to match the log.`] } }

register({ id: 'core.porperm', name: tx`Porosity-permeability line from core`, equation: tx`log10 k = c0 + c1 φ (least squares)`, inputs: [{ sym: 'φ', name: tx`core porosity`, kind: 'fraction', lo: 0, hi: 0.5 }], output: 'k, mD', cls: 'estimated', reference: tx`Ordinary least squares on core plugs`, limits: tx`Fits the average of log k, so it gives too little for the average of k. Do not use it outside the porosities of the plugs. One line per rock type.`, status: 'approximation' })
export function porPerm(phi: Float64Array, k: Float64Array): Fit { return linfit(phi, Float64Array.from(k, (v) => (v > 0 ? Math.log10(v) : NaN))) }
export const permFromFit = (f: Fit, phi: number): number => 10 ** (f.intercept + f.slope * phi)

/** Small repeatable random generator (mulberry32), so a synthetic set is the same for everyone. */
export function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export function gauss(u: () => number): number { return Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) }

/** A made-up core cut from a porosity log: plugs every 0.3 m, noise added, depths recorded with a hidden error. */
export function syntheticCore(log: Dataset, phiId: string, top: number, base: number, seed = 7, depthError = 1.8): Dataset {
  const l = curve(log, phiId); if (!l) throw new Error(tx`A porosity curve is needed to build the practice core.`)
  const u = rng(seed), xs: number[] = [], ps: number[] = [], ks: number[] = []
  for (let d = top; d <= base; d += 0.3) {
    const v = nearest(log.index.data, l.data, Float64Array.of(d), 0.1)[0]; if (!(v > 0.01)) continue
    const p = Math.max(0.01, v + 0.008 * gauss(u)); xs.push(+(d - depthError).toFixed(2)); ps.push(+p.toFixed(4)); ks.push(+(10 ** (-1.5 + 17 * p + 0.25 * gauss(u))).toPrecision(3))
  }
  if (xs.length < 5) throw new Error(tx`Too few porosity samples between these depths to build a practice core.`)
  const c = (id: string, unit: string, desc: string, d: number[]): Curve => ({ id, unit, desc, cls: 'illustrative', data: Float64Array.from(d) })
  return { id: `synthetic-core-${log.id}`, name: tx`SYNTHETIC practice core for ${log.name}`, kind: 'core', indexKind: 'depth', index: c('DEPTH', 'm', tx`Core depth as written on the box (with a hidden error)`, xs), curves: [c('CPOR', 'v/v', tx`Synthetic plug porosity`, ps), c('CKH', 'mD', tx`Synthetic plug permeability`, ks)], source: tx`Generated by Kerogenix. No rock was measured.`, meta: {}, notes: [tx`Synthetic: made from the curve ${phiId} with random noise (seed ${seed}) and an invented permeability law. The recorded depths are deliberately wrong by a constant amount: find it.`] }
}
