// Formation evaluation of one well: the chain gamma ray → shale → porosity → saturation → permeability → net pay.
import { type Curve, type Dataset, curve, step, tvdAt, withCurves } from '../core/dataset'
import { gammaIndex, type KModel, limit01, type Lith, lithology, permeability, phiDensity, type PhiModel, porosity, rhoMaa, shaleCorrect, swRaw, type SwModel, VSH, type VshModel } from './methods'
import { method } from '../core/registry'

export interface PetroParams {
  gr: string; rhob: string; nphi: string; rt: string
  top: number; base: number
  grClean: number; grShale: number; vsh: VshModel
  phi: PhiModel; rhoMa: number; rhoFl: number; volveA: number; volveB: number; correct: boolean; phiShD: number; phiShN: number
  sw: SwModel; rw: number; a: number; m: number; n: number; rsh: number
  k: KModel
  cutVsh: number; cutPhi: number; cutSw: number
}
/** Starting values for sandstone. Every one is an assumption the student should question. */
export const DEFAULTS: PetroParams = { gr: 'GR', rhob: 'RHOB', nphi: 'NPHI', rt: 'RT', top: 0, base: 0, grClean: 20, grShale: 120, vsh: 'linear', phi: 'dn_mean', rhoMa: 2.65, rhoFl: 1, volveA: 0.4, volveB: 0.01, correct: false, phiShD: 0.1, phiShN: 0.3, sw: 'archie', rw: 0.05, a: 1, m: 2, n: 2, rsh: 3, k: 'timur', cutVsh: 0.5, cutPhi: 0.1, cutSw: 0.5 }

export function validate(p: PetroParams): string[] {
  const e: string[] = [], need = (ok: boolean, t: string) => { if (!ok) e.push(t) }
  need(p.base > p.top, 'The base of the interval must be deeper than its top.')
  need(p.grShale > p.grClean, 'The shale line must read higher than the clean line.')
  need(p.rhoMa > p.rhoFl && p.rhoMa >= 2 && p.rhoMa <= 3.2 && p.rhoFl > 0 && p.rhoFl <= 1.4, 'Matrix density must be 2 to 3.2 g/cm³ and fluid density above 0 to 1.4 g/cm³.')
  need(p.rw > 0 && p.rw < 100, 'Water resistivity must be above 0.')
  need(p.a > 0 && p.m >= 1 && p.m <= 5 && p.n >= 1 && p.n <= 5, 'a must be above 0; m and n must be 1 to 5.')
  need(p.sw === 'archie' || p.rsh > 0, 'Shale resistivity must be above 0.')
  need([p.cutVsh, p.cutPhi, p.cutSw].every((v) => v >= 0 && v <= 1), 'Cutoffs are fractions between 0 and 1.')
  for (const [k, v] of Object.entries(p)) if (typeof v === 'number' && !Number.isFinite(v)) { e.push(`"${k}" is not a number.`) }
  return e
}
export interface Pay {
  gross: number; netRes: number; pay: number; ntg: number; ntgPay: number
  /** Averages over net pay, weighted by thickness; water saturation is weighted by porosity as well. */
  phi: number; sw: number; k: number; vsh: number
  hcpt: number; vertical: boolean; missing: number
}
export interface Evaluation { data: Dataset; lith: Lith[]; pay: Pay; swAbove1: number; swSamples: number; net: Uint8Array }

/** Thickness each sample stands for: half the distance to each neighbour, never across a gap of more than 3 steps. */
export function weights(x: Float64Array, top: number, base: number): Float64Array {
  const s = step(x), n = x.length, w = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    const a = i && x[i] - x[i - 1] <= 3 * s ? (x[i] + x[i - 1]) / 2 : x[i] - s / 2, b = i < n - 1 && x[i + 1] - x[i] <= 3 * s ? (x[i] + x[i + 1]) / 2 : x[i] + s / 2
    w[i] = Math.max(0, Math.min(b, base) - Math.max(a, top))
  }
  return w
}
export function evaluate(d: Dataset, p: PetroParams): Evaluation {
  const bad = validate(p); if (bad.length) throw new Error(bad.join(' '))
  if (d.indexKind !== 'depth') throw new Error('Formation evaluation needs a dataset with depths.')
  const x = d.index.data, n = x.length, g = curve(d, p.gr), r = curve(d, p.rhob), nn = curve(d, p.nphi), t = curve(d, p.rt)
  if (!g) throw new Error('Choose a gamma-ray curve.')
  const N = () => new Float64Array(n).fill(NaN)
  const vsh = N(), phi = N(), sw = N(), k = N(), bvw = N(), maa = N(), net = new Uint8Array(n), lith: Lith[] = new Array<Lith>(n).fill('none')
  let above = 0, nsw = 0
  for (let i = 0; i < n; i++) {
    if (!(x[i] >= p.top && x[i] <= p.base)) continue
    const v = Number.isFinite(g.data[i]) ? VSH[p.vsh](gammaIndex(g.data[i], p.grClean, p.grShale)) : NaN; vsh[i] = v
    const dn = r ? phiDensity(r.data[i], p.rhoMa, p.rhoFl) : NaN, ne = nn ? nn.data[i] : NaN
    const cd = p.correct ? shaleCorrect(dn, v, p.phiShD) : dn, cn = p.correct ? shaleCorrect(ne, v, p.phiShN) : ne
    phi[i] = porosity(p.phi, cd, cn, p.volveA, p.volveB)
    if (r) maa[i] = rhoMaa(r.data[i], Math.max(0, (dn + ne) / 2), p.rhoFl)
    lith[i] = lithology(v, maa[i])
    const s = t ? swRaw(p.sw, { rt: t.data[i], phi: phi[i], rw: p.rw, a: p.a, m: p.m, n: p.n, vsh: v, rsh: p.rsh }) : NaN
    if (Number.isFinite(s)) { nsw++; if (s > 1) above++; sw[i] = limit01(s); bvw[i] = sw[i] * phi[i] }
    k[i] = permeability(p.k, phi[i], sw[i], v)
    net[i] = v <= p.cutVsh && phi[i] >= p.cutPhi ? (sw[i] <= p.cutSw ? 2 : 1) : 0
  }
  const c = (id: string, unit: string, desc: string, m: string, data: Float64Array): Curve => ({ id, unit, desc, cls: method(m).cls, method: method(m).name, data })
  const out = withCurves(d, [
    c('VSH_calc', 'v/v', 'Shale volume', `vsh.${p.vsh}`, vsh), c('PHI_calc', 'v/v', 'Porosity', `phi.${p.phi}`, phi), c('SW_calc', 'v/v', 'Water saturation', `sw.${p.sw}`, sw),
    c('K_calc', 'mD', 'Permeability', `k.${p.k}`, k), { ...c('BVW_calc', 'v/v', 'Bulk volume of water, φ × Sw', `sw.${p.sw}`, bvw) }, c('RHOMAA_calc', 'g/cm3', 'Apparent grain density', 'lith.cutoff', maa),
  ], 'Curves ending in _calc were calculated in this workspace.')
  return { data: out, lith, pay: netPay(d, p, { vsh, phi, sw, k, net }), swAbove1: above, swSamples: nsw, net }
}
function netPay(d: Dataset, p: PetroParams, q: { vsh: Float64Array; phi: Float64Array; sw: Float64Array; k: Float64Array; net: Uint8Array }): Pay {
  const x = d.index.data, w = weights(x, p.top, p.base), path = d.path
  const vertical = !!path && Number.isFinite(tvdAt(path, p.top)) && Number.isFinite(tvdAt(path, p.base))
  // true vertical thickness: each sample's length along the well times the local slope of the path
  if (vertical) for (let i = 0; i < x.length; i++) if (w[i] > 0) { const a = Math.max(p.top, x[i] - w[i] / 2), b = Math.min(p.base, x[i] + w[i] / 2); w[i] = Math.abs(tvdAt(path!, b) - tvdAt(path!, a)) }
  let gross = 0, res = 0, pay = 0, sp = 0, sws = 0, sk = 0, sv = 0, miss = 0
  for (let i = 0; i < x.length; i++) {
    const h = w[i]; if (!(h > 0)) continue
    gross += h
    if (!Number.isFinite(q.vsh[i]) || !Number.isFinite(q.phi[i]) || !Number.isFinite(q.sw[i])) miss += h
    if (q.net[i]) res += h
    if (q.net[i] === 2) { pay += h; sp += h * q.phi[i]; sws += h * q.phi[i] * q.sw[i]; sk += h * q.k[i]; sv += h * q.vsh[i] }
  }
  const o = (a: number, b: number) => (b > 0 ? a / b : NaN)
  return { gross, netRes: res, pay, ntg: o(res, gross), ntgPay: o(pay, gross), phi: o(sp, pay), sw: o(sws, sp), k: o(sk, pay), vsh: o(sv, pay), hcpt: sp - sws, vertical, missing: miss }
}
