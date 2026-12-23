import { tx } from '../core/i18n'
import type { Dataset } from '../core/dataset'
import type { System } from '../core/units'
import { type PetroParams, DEFAULTS } from '../petro/evaluate'
import { curve } from '../core/dataset'
import { findFamily } from '../core/families'
import { finite, quantile } from '../core/stats'
export interface Study { sys: System; sets: Dataset[]; cur: string; petro: Record<string, PetroParams> }
export const TABS = [['data', tx`Data`], ['rock', tx`Rock`], ['flow', tx`Flow`], ['decide', tx`Decide`], ['report', tx`Report`]] as const
export type Tab = string
/** Parameters published for Volve (see the method cards), as a starting point for its wells. */
export const VOLVE_PRESET: Partial<PetroParams> = { vsh: 'linear', phi: 'volve', rhoMa: 2.65, rhoFl: 0.9, volveA: 0.4, volveB: 0.01, sw: 'archie', a: 1, m: 1.8, n: 2.45, rw: 0.022, k: 'volve' }
/** First guess for a well: curves by name, the interval from the tops or the density log, gamma-ray lines from the log itself. */
export function guess(d: Dataset): PetroParams {
  const id = (f: Parameters<typeof findFamily>[1], or = '') => findFamily(d.curves, f)?.id ?? or, p: PetroParams = { ...DEFAULTS, gr: id('GR'), rhob: id('RHOB'), nphi: id('NPHI'), rt: curve(d, 'RT') ? 'RT' : id('RT') }
  const x = d.index.data, key = curve(d, p.rhob) ?? curve(d, p.gr)
  let a = x[0], b = x[x.length - 1]
  if (key) { let i = 0, j = x.length - 1; while (i < j && !Number.isFinite(key.data[i])) i++; while (j > i && !Number.isFinite(key.data[j])) j--; a = x[i]; b = x[j] }
  const top = d.tops?.find((t) => /^Hugin Fm\. VOLVE Top/.test(t.name)), base = top && d.tops?.find((t) => /^Hugin Fm\. VOLVE Base/.test(t.name) && t.md > top.md)
  if (top && base) { a = top.md; b = base.md }
  else if (top) a = top.md
  p.top = +a.toFixed(2); p.base = +b.toFixed(2)
  const g = curve(d, p.gr)
  if (g) { const v = Float64Array.from(finite(g.data.filter((_, i) => x[i] >= a - 100 && x[i] <= b + 100))).sort(); if (v.length > 20) { p.grClean = Math.round(quantile(v, 0.05)); p.grShale = Math.max(p.grClean + 10, Math.round(quantile(v, 0.95))) } }
  return d.id.startsWith('volve-') ? { ...p, ...VOLVE_PRESET } : p
}
