// Relative permeability (Corey) and one-dimensional displacement (Buckley-Leverett with Welge's construction).
import { tx } from '../core/i18n'
import { register } from '../core/registry'
export interface Kr { swc: number; sor: number; krw: number; kro: number; nw: number; no: number }
export const sn = (k: Kr, s: number): number => { const v = (s - k.swc) / (1 - k.swc - k.sor); return v < 0 ? 0 : v > 1 ? 1 : v }
export const krw = (k: Kr, s: number): number => k.krw * sn(k, s) ** k.nw
export const kro = (k: Kr, s: number): number => k.kro * (1 - sn(k, s)) ** k.no
export const fw = (k: Kr, muw: number, muo: number, s: number): number => { const w = krw(k, s) / muw, o = kro(k, s) / muo; return w / (w + o) }
/** Slope of the fractional-flow curve with respect to water saturation, exact. */
export function dfw(k: Kr, muw: number, muo: number, s: number): number {
  const m = 1 - k.swc - k.sor, x = sn(k, s), w = (k.krw * x ** k.nw) / muw, o = (k.kro * (1 - x) ** k.no) / muo
  const dw = (k.krw * k.nw * x ** (k.nw - 1)) / muw / m, dob = (-k.kro * k.no * (1 - x) ** (k.no - 1)) / muo / m
  return (dw * o - w * dob) / (w + o) ** 2
}
export interface BL { sf: number; ff: number; slope: number; tbt: number; savg: number; ed: number }
/** Shock front from an initial saturation swi (>= swc): the tangent from (swi, fw(swi)) to the curve, found as the steepest chord. */
export function front(k: Kr, muw: number, muo: number, swi = k.swc): BL {
  const a = Math.max(swi, k.swc), top = 1 - k.sor, f0 = fw(k, muw, muo, a), ch = (s: number) => (fw(k, muw, muo, s) - f0) / (s - a)
  let b = a, best = -1; const N = 2000; for (let i = 1; i <= N; i++) { const s = a + ((top - a) * i) / N, v = ch(s); if (v > best) { best = v; b = s } }
  let lo = Math.max(a + 1e-9, b - (top - a) / N), hi = Math.min(top, b + (top - a) / N); const g = (Math.sqrt(5) - 1) / 2
  for (let i = 0; i < 70; i++) { const c = hi - g * (hi - lo), d = lo + g * (hi - lo); if (ch(c) > ch(d)) hi = d; else lo = c }
  const sf = (lo + hi) / 2, ff = fw(k, muw, muo, sf), slope = ch(sf), savg = a + (1 - f0) / slope
  return { sf, ff, slope, tbt: 1 / slope, savg, ed: (savg - a) / (1 - a) }
}
/** Outlet water saturation after `pv` pore volumes injected. */
export function outlet(k: Kr, muw: number, muo: number, pv: number, swi = k.swc, F = front(k, muw, muo, swi)): number {
  if (pv < F.tbt) return Math.max(swi, k.swc)
  let lo = F.sf, hi = 1 - k.sor; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (dfw(k, muw, muo, m) > 1 / pv) lo = m; else hi = m } return (lo + hi) / 2
}
/** Oil recovered as a fraction of the pore volume, and as a fraction of the oil first in place. */
export function recovery(k: Kr, muw: number, muo: number, pv: number, swi = k.swc, F = front(k, muw, muo, swi)): { rpv: number; rf: number; fw: number } {
  const a = Math.max(swi, k.swc), f0 = fw(k, muw, muo, a)
  if (pv <= F.tbt) { const r = pv * (1 - f0); return { rpv: r, rf: r / (1 - a), fw: f0 } }
  const s = outlet(k, muw, muo, pv, swi, F), f = fw(k, muw, muo, s), r = s + pv * (1 - f) - a; return { rpv: r, rf: r / (1 - a), fw: f }
}
/** Saturation along the core at `pv` injected: x is the fraction of the length. */
export function profile(k: Kr, muw: number, muo: number, pv: number, n = 200, swi = k.swc): { x: number[]; s: number[] } {
  const F = front(k, muw, muo, swi), top = 1 - k.sor, x: number[] = [0], s: number[] = [top], xf = pv * F.slope // water behind the front cannot run ahead of it
  for (let i = 0; i <= n; i++) { const q = top + ((F.sf - top) * i) / n; x.push(Math.min(1, xf, pv * dfw(k, muw, muo, q))); s.push(q) }
  const a = Math.max(swi, k.swc); if (xf < 1) { x.push(xf, 1); s.push(a, a) } return { x, s }
}
/** End-point mobility ratio, water behind over oil ahead. */
export const mobility = (k: Kr, muw: number, muo: number): number => (k.krw / muw) / (k.kro / muo)
const KR = [{ sym: 'Swc', name: tx`connate water`, kind: 'fraction' as const, lo: 0, hi: 0.6 }, { sym: 'Sor', name: tx`residual oil`, kind: 'fraction' as const, lo: 0, hi: 0.6 }, { sym: 'nw, no', name: tx`Corey exponents`, kind: 'none' as const, lo: 1, hi: 6 }]
register({ id: 'bl.corey', name: tx`Relative permeability, Corey`, equation: tx`krw = krw′ Sn^nw, kro = kro′ (1 − Sn)^no, Sn = (Sw − Swc) / (1 − Swc − Sor)`, inputs: KR, output: tx`krw, kro`, cls: 'estimated', reference: tx`Corey (1954); power-law form of Brooks and Corey (1964)`, limits: tx`A smooth curve standing in for a laboratory test. The exponents and end points decide the result.`, status: 'approximation' })
register({ id: 'bl.welge', name: tx`Displacement along a line, Buckley-Leverett and Welge`, equation: tx`x/L = Wi fw′(Sw); front where fw′(Swf) = (fw(Swf) − fw(Swi)) / (Swf − Swi)`, inputs: KR, output: tx`water front, water cut and recovery`, cls: 'computed', reference: tx`Buckley and Leverett (1942), Trans. AIME 146, 107; Welge (1952), Trans. AIME 195, 91`, limits: tx`One dimension, no capillary pressure, no gravity, incompressible, even rock. A real field sweeps less: treat this as an upper limit.`, status: 'standard' })
