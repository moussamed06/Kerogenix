// Permeability maps for the flow model. Any map other than "even" is invented and is marked synthetic wherever it is shown.
import { gauss, rng } from '../petro/core'
export type PermKind = 'even' | 'patchy' | 'channel' | 'barrier'
/** `sd` is the standard deviation of ln k; the geometric mean over the map equals k. */
export function permMap(kind: PermKind, nx: number, ny: number, k: number, sd: number, seed: number): Float64Array {
  const n = nx * ny, a = new Float64Array(n)
  if (kind === 'even') return a.fill(k)
  if (kind === 'barrier') { a.fill(k); const i = Math.floor(nx / 2); for (let j = 0; j < Math.round(ny * 0.7); j++) a[j * nx + i] = k / 10000; return a }
  const u = rng(seed)
  if (kind === 'channel') { const amp = 0.18 * ny, ph = u() * 6.28, y0 = ny * (0.4 + 0.2 * u()), w = Math.max(1, ny * 0.12); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) a[j * nx + i] = Math.abs(j + 0.5 - y0 - amp * Math.sin((i / nx) * 6.28 + ph)) < w ? 1 : -1 }
  else { let z = Float64Array.from({ length: n }, () => gauss(u)); const r = Math.max(1, Math.round(Math.min(nx, ny) / 10)); for (let q = 0; q < 2; q++) { const b = new Float64Array(n); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0, m = 0; for (let y = Math.max(0, j - r); y <= Math.min(ny - 1, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(nx - 1, i + r); x++) { s += z[y * nx + x]; m++ } b[j * nx + i] = s / Math.sqrt(m) } z = b } a.set(z) }
  let m = 0, v = 0; for (const q of a) m += q / n; for (const q of a) v += (q - m) ** 2 / n; const s = v > 0 ? sd / Math.sqrt(v) : 0
  for (let c = 0; c < n; c++) a[c] = Math.min(1e5, Math.max(1e-3, k * Math.exp(s * (a[c] - m)))); return a
}
