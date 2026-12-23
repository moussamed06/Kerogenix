// A synthetic picture of a pore space. It is built so that three area fractions are right to one cell: pores = porosity,
// water in the pores = water saturation, clay in the solid = shale volume. Nothing else about it is real.
import { gauss, rng } from './core'
export const N_PORE = 160
/** 0 grain, 1 clay, 2 water, 3 oil. */
export function poreMap(phi: number, sw: number, vsh: number, seed = 3, n = N_PORE): Uint8Array {
  const u = rng(seed), m = n * n; let f = Float64Array.from({ length: m }, () => gauss(u))
  const blur = (a: Float64Array<ArrayBuffer>, r: number) => { for (let pass = 0; pass < 2; pass++) for (const [st, ln] of [[1, n], [n, 1]] as const) { const b = new Float64Array(m); for (let q = 0; q < n; q++) { let s = 0; const at = (k: number) => a[q * ln + (((k % n) + n) % n) * st]; for (let k = -r; k <= r; k++) s += at(k); for (let k = 0; k < n; k++) { b[q * ln + k * st] = s; s += at(k + r + 1) - at(k - r) } } a = b } return a }
  f = blur(f, 4)
  const c = blur(Float64Array.from({ length: m }, () => gauss(u)), 2), out = new Uint8Array(m)
  const order = Array.from(f.keys()).sort((a, b) => f[b] - f[a]), np = Math.round(phi * m), nw = Math.round(sw * np)
  // the field is highest in the middle of a pore, so the wetting water takes the rim next to the grains and oil the centre
  order.forEach((k, i) => { if (i < np) out[k] = i < np - nw ? 3 : 2 })
  const solid = order.slice(np).sort((a, b) => c[b] - c[a]), nc = Math.round(vsh * solid.length); for (let i = 0; i < nc; i++) out[solid[i]] = 1
  return out
}
