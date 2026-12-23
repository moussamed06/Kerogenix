export interface Scale { (v: number): number; inv: (p: number) => number; ticks: number[]; lo: number; hi: number }
/** Round tick values: 1, 2 or 5 times a power of ten. */
export function ticks(lo: number, hi: number, n: number): number[] {
  if (!(hi > lo)) return [lo]
  const raw = (hi - lo) / Math.max(1, n), p = 10 ** Math.floor(Math.log10(raw)), f = raw / p, s = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p, o: number[] = []
  for (let k = Math.ceil(lo / s - 1e-9); k * s <= hi + 1e-9 * s; k++) o.push(+(k * s).toPrecision(12))
  return o
}
export function logTicks(lo: number, hi: number): number[] {
  const o: number[] = [], a = Math.ceil(Math.log10(lo) - 1e-9), b = Math.floor(Math.log10(hi) + 1e-9), s = Math.max(1, Math.ceil((b - a + 1) / 7))
  for (let k = a; k <= b; k += s) o.push(+(10 ** k).toPrecision(3)); return o.length ? o : [lo, hi]
}
export function scale(lo: number, hi: number, a: number, b: number, log = false, n = 5): Scale {
  const f = log ? Math.log10 : (v: number) => v, L = f(lo), H = f(hi) === f(lo) ? f(lo) + 1 : f(hi)
  const s = ((v: number) => a + ((f(v) - L) / (H - L)) * (b - a)) as Scale
  s.inv = (p) => { const v = L + ((p - a) / (b - a)) * (H - L); return log ? 10 ** v : v }
  s.ticks = log ? logTicks(Math.min(lo, hi), Math.max(lo, hi)) : ticks(Math.min(lo, hi), Math.max(lo, hi), n); s.lo = lo; s.hi = hi
  return s
}
export const tickText = (v: number): string => { const a = Math.abs(v); if (a >= 1e6) return `${+(v / 1e6).toPrecision(4)}M`; if (a >= 1e4) return `${+(v / 1e3).toPrecision(4)}k`; if (a && a < 1e-3) return v.toExponential(0); return String(+v.toPrecision(4)) }
/** Smallest and largest value per pixel, so that no spike is lost when a long curve is drawn. Returns [position, value] pairs; NaN breaks the line. */
export function thin(x: ArrayLike<number>, y: ArrayLike<number>, px: (v: number) => number): [number, number][] {
  const n = x.length, out: [number, number][] = []
  let b = NaN, lo = 0, hi = 0, il = 0, ih = 0, open = false
  const flush = () => { if (!open) return; const A: [number, number] = [px(x[il]), lo], B: [number, number] = [px(x[ih]), hi]; if (il === ih) out.push(A); else if (il < ih) out.push(A, B); else out.push(B, A); open = false }
  for (let i = 0; i < n; i++) {
    const v = y[i], p = px(x[i])
    if (!Number.isFinite(v) || !Number.isFinite(p)) { flush(); if (out.length && Number.isFinite(out[out.length - 1][1])) out.push([NaN, NaN]); b = NaN; continue }
    const q = Math.floor(p)
    if (q !== b) { flush(); b = q; lo = hi = v; il = ih = i; open = true } else { if (v < lo) { lo = v; il = i } if (v > hi) { hi = v; ih = i } }
  }
  flush(); return out
}
export const path = (p: [number, number][], y: (v: number) => number, swap = false): string => {
  let d = '', pen = false
  for (const [a, v] of p) { if (!Number.isFinite(v)) { pen = false; continue } const q = y(v); if (!Number.isFinite(q)) { pen = false; continue } d += `${pen ? 'L' : 'M'}${(swap ? q : a).toFixed(1)} ${(swap ? a : q).toFixed(1)}`; pen = true }
  return d
}
export const clampScale = (s: Scale, a: number, b: number) => (v: number) => Math.min(Math.max(s(v), Math.min(a, b)), Math.max(a, b))
