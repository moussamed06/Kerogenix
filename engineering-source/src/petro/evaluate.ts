// Formation evaluation of one well: the chain gamma ray → shale → porosity → saturation → permeability → net pay.
import { tx } from '../core/i18n'
import { type Curve, type Dataset, curve, step, tvdAt, withCurves } from '../core/dataset'
import { gammaIndex, type KModel, limit01, type Lith, lithology, permeability, phiDensity, type PhiModel, porosity, rhoMaa, shaleCorrect, swRaw, type SwModel, VSH, type VshModel } from './methods'
import { method } from '../core/registry'
import { conversion } from '../core/families'
import { summary } from '../core/stats'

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
  need(p.base > p.top, tx`The base of the interval must be deeper than its top.`)
  need(p.grShale > p.grClean, tx`The shale line must read higher than the clean line.`)
  need(p.rhoMa > p.rhoFl && p.rhoMa >= 2 && p.rhoMa <= 3.2 && p.rhoFl > 0 && p.rhoFl <= 1.4, tx`Matrix density must be 2 to 3.2 g/cm³ and fluid density above 0 to 1.4 g/cm³.`)
  need(p.rw > 0 && p.rw < 100, tx`Water resistivity must be above 0.`)
  need(p.a > 0 && p.m >= 1 && p.m <= 5 && p.n >= 1 && p.n <= 5, tx`a must be above 0; m and n must be 1 to 5.`)
  need(p.sw === 'archie' || p.rsh > 0, tx`Shale resistivity must be above 0.`)
  need([p.cutVsh, p.cutPhi, p.cutSw].every((v) => v >= 0 && v <= 1), tx`Cutoffs are fractions between 0 and 1.`)
  for (const [k, v] of Object.entries(p)) if (typeof v === 'number' && !Number.isFinite(v)) { e.push(tx`"${k}" is not a number.`) }
  return e
}
export interface Pay {
  gross: number; netRes: number; pay: number; ntg: number; ntgPay: number
  /** Averages over net pay, weighted by thickness; water saturation is weighted by porosity as well. */
  phi: number; sw: number; k: number; vsh: number
  hcpt: number; vertical: boolean; missing: number
}
export interface Evaluation { data: Dataset; lith: Lith[]; pay: Pay; swAbove1: number; swSamples: number; /** input readings outside what rock can give, treated as missing */ refused: number; /** 0 no, 1 net sand but too wet, 2 net pay, 3 net sand with unknown water saturation */ net: Uint8Array }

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
  if (d.indexKind !== 'depth') throw new Error(tx`Formation evaluation needs a dataset with depths.`)
  const x = d.index.data, n = x.length, g = curve(d, p.gr), r = curve(d, p.rhob), nn = curve(d, p.nphi), t = curve(d, p.rt)
  if (!g) throw new Error(tx`Choose a gamma-ray curve.`)
  for (let i = 1; i < n; i++) if (!(x[i] > x[i - 1])) throw new Error(tx`The depths do not increase from row to row, so thickness cannot be worked out. Under Data, use "Sort by depth".`)
  for (const c of [r, nn]) { const k = c && conversion(c, summary(c.data).p50); if (k) throw new Error(tx`${c.id} needs a unit conversion first (${k.why}). Use the button in the checks under Data.`) }
  const w = weights(x, p.top, p.base); let refused = 0
  const ok = (v: number, lo: number, hi: number) => { if (v >= lo && v <= hi) return v; if (Number.isFinite(v)) refused++; return NaN }
  const N = () => new Float64Array(n).fill(NaN)
  const vsh = N(), phi = N(), sw = N(), k = N(), bvw = N(), maa = N(), net = new Uint8Array(n), lith: Lith[] = new Array<Lith>(n).fill('none')
  let above = 0, nsw = 0
  for (let i = 0; i < n; i++) {
    if (!(w[i] > 0)) continue
    const v = VSH[p.vsh](gammaIndex(ok(g.data[i], 0, 3000), p.grClean, p.grShale)); vsh[i] = v
    const rb = r ? ok(r.data[i], 1, 3.3) : NaN, dn = phiDensity(rb, p.rhoMa, p.rhoFl), ne = nn ? ok(nn.data[i], -0.15, 1) : NaN, res = t ? ok(t.data[i], 1e-3, 1e6) : NaN
    const cd = p.correct ? shaleCorrect(dn, v, p.phiShD) : dn, cn = p.correct ? shaleCorrect(ne, v, p.phiShN) : ne
    phi[i] = ok(porosity(p.phi, cd, cn, p.volveA, p.volveB), 0, 0.6)
    maa[i] = ne < 0.6 ? rhoMaa(rb, Math.max(0, ne), p.rhoFl) : NaN
    lith[i] = lithology(v, maa[i])
    const s = phi[i] === 0 && res > 0 ? 1 /* no pores, no oil */ : t ? swRaw(p.sw, { rt: res, phi: phi[i], rw: p.rw, a: p.a, m: p.m, n: p.n, vsh: v, rsh: p.rsh }) : NaN
    if (Number.isFinite(s)) { nsw++; if (s > 1) above++; sw[i] = limit01(s); bvw[i] = sw[i] * phi[i] }
    k[i] = permeability(p.k, phi[i], sw[i], v)
    net[i] = v <= p.cutVsh && phi[i] >= p.cutPhi ? (sw[i] <= p.cutSw ? 2 : Number.isNaN(sw[i]) ? 3 : 1) : 0
  }
  const c = (id: string, unit: string, desc: string, m: string, data: Float64Array): Curve => ({ id, unit, desc, cls: method(m).cls, method: method(m).name, data })
  const out = withCurves(d, [
    c('VSH_calc', 'v/v', tx`Shale volume`, `vsh.${p.vsh}`, vsh), c('PHI_calc', 'v/v', tx`Porosity`, `phi.${p.phi}`, phi), c('SW_calc', 'v/v', tx`Water saturation`, `sw.${p.sw}`, sw),
    c('K_calc', 'mD', tx`Permeability`, `k.${p.k}`, k), { ...c('BVW_calc', 'v/v', tx`Bulk volume of water, φ × Sw`, `sw.${p.sw}`, bvw) }, c('RHOMAA_calc', 'g/cm3', tx`Apparent grain density`, 'lith.cutoff', maa),
  ], tx`Curves ending in _calc were calculated in this workspace.`)
  return { data: out, lith, pay: netPay(d, p, { vsh, phi, sw, k, net }), swAbove1: above, swSamples: nsw, refused, net }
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
