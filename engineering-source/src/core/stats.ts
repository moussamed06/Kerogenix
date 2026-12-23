// Descriptive statistics. NaN values are skipped and counted. Percentiles interpolate linearly between order statistics
// (the default of numpy.percentile), standard deviation divides by n - 1.
export interface Summary { n: number; missing: number; min: number; max: number; mean: number; sd: number; p10: number; p50: number; p90: number }
export const finite = (a: ArrayLike<number>): number[] => { const o: number[] = []; for (let i = 0; i < a.length; i++) if (Number.isFinite(a[i])) o.push(a[i]); return o }
export function quantile(sorted: ArrayLike<number>, q: number): number {
  const n = sorted.length; if (!n) return NaN
  const p = (n - 1) * q, i = Math.floor(p), f = p - i
  return i + 1 < n ? sorted[i] + f * (sorted[i + 1] - sorted[i]) : sorted[i]
}
export function summary(a: ArrayLike<number>): Summary {
  const v = Float64Array.from(finite(a)).sort(), n = v.length
  if (!n) return { n: 0, missing: a.length, min: NaN, max: NaN, mean: NaN, sd: NaN, p10: NaN, p50: NaN, p90: NaN }
  let mean = 0; for (const x of v) mean += x / n
  let s = 0; for (const x of v) s += (x - mean) ** 2
  return { n, missing: a.length - n, min: v[0], max: v[n - 1], mean, sd: n > 1 ? Math.sqrt(s / (n - 1)) : NaN, p10: quantile(v, 0.1), p50: quantile(v, 0.5), p90: quantile(v, 0.9) }
}
export interface Fit { n: number; slope: number; intercept: number; r: number; r2: number }
/** Least-squares line y = intercept + slope x over the pairs where both are finite. */
export function linfit(x: ArrayLike<number>, y: ArrayLike<number>): Fit {
  let n = 0, mx = 0, my = 0
  for (let i = 0; i < x.length; i++) if (Number.isFinite(x[i]) && Number.isFinite(y[i])) { n++; mx += (x[i] - mx) / n; my += (y[i] - my) / n }
  let sxx = 0, sxy = 0, syy = 0
  for (let i = 0; i < x.length; i++) if (Number.isFinite(x[i]) && Number.isFinite(y[i])) { const a = x[i] - mx, b = y[i] - my; sxx += a * a; sxy += a * b; syy += b * b }
  if (n < 2 || sxx === 0) return { n, slope: NaN, intercept: NaN, r: NaN, r2: NaN }
  const slope = sxy / sxx, r = syy === 0 ? NaN : sxy / Math.sqrt(sxx * syy)
  return { n, slope, intercept: my - slope * mx, r, r2: r * r }
}
export function histogram(a: ArrayLike<number>, bins = 30, log = false): { x0: number; x1: number; n: number }[] {
  const v = finite(a).filter((x) => !log || x > 0).map((x) => (log ? Math.log10(x) : x)); if (!v.length) return []
  let lo = Infinity, hi = -Infinity; for (const x of v) { if (x < lo) lo = x; if (x > hi) hi = x }
  if (lo === hi) { lo -= 0.5; hi += 0.5 }
  const w = (hi - lo) / bins, c = new Array<number>(bins).fill(0)
  for (const x of v) c[Math.min(bins - 1, Math.floor((x - lo) / w))]++
  const un = (x: number) => (log ? 10 ** x : x)
  return c.map((n, i) => ({ x0: un(lo + i * w), x1: un(lo + (i + 1) * w), n }))
}
