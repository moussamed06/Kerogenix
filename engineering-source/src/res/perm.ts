// Permeability maps for the flow model. Any map other than "even" is invented and is marked synthetic wherever it is shown.
import { gauss, rng } from '../petro/core'
/** Where the barrier stands, as a share of the length. */
export const BARRIER = 0.65
export type PermKind = 'even' | 'patchy' | 'channel' | 'barrier'
/** `sd` is the standard deviation of ln k; the geometric mean over the map equals k. */
export function permMap(kind: PermKind, nx: number, ny: number, k: number, sd: number, seed: number): Float64Array {
  const n = nx * ny, a = new Float64Array(n)
  if (kind === 'even') return a.fill(k)
  if (kind === 'barrier') { a.fill(k); const i = Math.floor(nx * BARRIER); for (let j = 0; j < Math.round(ny * 0.7); j++) a[j * nx + i] = k / 10000; return a }
  // The pattern is a formula in the distance from the corner, not one draw per cell, so a finer grid shows the same rock.
  const u = rng(seed), S = Math.max(nx, ny), each = (f: (x: number, y: number) => number) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = f((i + 0.5) / S, (j + 0.5) / S) }
  if (kind === 'channel') { const X = nx / S, Y = ny / S, amp = 0.18 * Y, ph = u() * 6.28, y0 = Y * (0.4 + 0.2 * u()), w = Math.max(1 / S, 0.12 * Y); each((x, y) => (Math.abs(y - y0 - amp * Math.sin((x / X) * 6.28 + ph)) < w ? 1 : -1)) }
  else { const M = Array.from({ length: 150 }, () => [gauss(u) / 0.09, gauss(u) / 0.09, 2 * Math.PI * u()]); each((x, y) => { let z = 0; for (const [p, q, f] of M) z += Math.cos(p * x + q * y + f); return z }) }
  let m = 0, v = 0; for (const q of a) m += q / n; for (const q of a) v += (q - m) ** 2 / n; const s = v > 0 ? sd / Math.sqrt(v) : 0
  for (let c = 0; c < n; c++) a[c] = Math.min(1e5, Math.max(1e-3, k * Math.exp(s * (a[c] - m)))); return a
}
