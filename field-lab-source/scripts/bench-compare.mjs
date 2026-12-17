// CI regression check (G4, 2026-12-17). GitHub runners differ a lot in speed: the same build measured 277 ms
// and 534 ms p50 in two jobs, and a third runner drew it at the 60 fps cap. So the job runs the approved build
// (the commit in docs/bench/ci-baseline.json), the new build, then the approved build again, on the same
// runner, and fails if the new figure is more than 15% above the mean of the two baseline runs.
// Metric: GPU time per frame when all three runs report it (not capped by vsync), else frame time.
// A baseline frame time under 18 ms is at the 60 fps cap: the result is reported as inconclusive (warning, no failure).
// Usage: node scripts/bench-compare.mjs --base a.json,b.json --new new.json [--out result.json]
import { readFileSync, writeFileSync } from 'node:fs'
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? undefined : process.argv[i + 1] }
const read = (f) => JSON.parse(readFileSync(f, 'utf8')).summary.normal
const bases = arg('base').split(',').map(read), now = read(arg('new'))
const gpu = [...bases, now].every((s) => typeof s.gpu_p50_ms_median === 'number')
const key = gpu ? 'gpu_p50_ms_median' : 'p50_ms_median'
const base = bases.map((s) => s[key]), mean = base.reduce((a, b) => a + b, 0) / base.length
const capped = !gpu && bases.some((s) => s.p50_ms_median < 18)
const r = {
  metric: `${key}, same runner, same job`, baseline_runs_ms: base, baseline_mean_ms: +mean.toFixed(1),
  baseline_drift_pct: +((Math.max(...base) / Math.min(...base) - 1) * 100).toFixed(1),
  new_ms: now[key], change_pct: +((now[key] / mean - 1) * 100).toFixed(1), limit_pct: 15,
  frame_p50_ms: { baseline: bases.map((s) => s.p50_ms_median), new: now.p50_ms_median },
  inconclusive: capped ? 'baseline at the 60 fps cap on this runner; no GPU timer' : null,
  ok: capped || now[key] <= mean * 1.15,
}
console.log(JSON.stringify({ regression: r }))
if (capped) console.log('::warning::Bench regression inconclusive: this runner draws the baseline at the 60 fps cap and has no GPU timer.')
if (arg('out')) writeFileSync(arg('out'), JSON.stringify(r, null, 1) + '\n')
if (!r.ok) process.exitCode = 1
