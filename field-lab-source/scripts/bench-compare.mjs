// CI regression check (G4, 2026-12-17). GitHub runners differ in speed: the same build measured 277 ms and
// 534 ms p50 in two jobs, so comparing with a committed number fails on slow machines. Instead the job runs
// the approved build (the commit in docs/bench/ci-baseline.json), the new build, then the approved build
// again, on the same runner, and fails if the new p50 is more than 15% above the mean of the two baseline runs.
// The two baseline runs also show how much the runner drifted during the job.
// Usage: node scripts/bench-compare.mjs --base a.json,b.json --new new.json [--out result.json]
import { readFileSync, writeFileSync } from 'node:fs'
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? undefined : process.argv[i + 1] }
const p50 = (f) => JSON.parse(readFileSync(f, 'utf8')).summary.normal.p50_ms_median
const base = arg('base').split(',').map(p50), now = p50(arg('new'))
const mean = base.reduce((a, b) => a + b, 0) / base.length
const r = {
  metric: 'p50 frame time, same runner, same job', baseline_runs_ms: base, baseline_mean_ms: +mean.toFixed(1),
  baseline_drift_pct: +((Math.max(...base) / Math.min(...base) - 1) * 100).toFixed(1),
  new_ms: now, change_pct: +((now / mean - 1) * 100).toFixed(1), limit_pct: 15, ok: now <= mean * 1.15,
}
console.log(JSON.stringify({ regression: r }))
if (arg('out')) writeFileSync(arg('out'), JSON.stringify(r, null, 1) + '\n')
if (!r.ok) process.exitCode = 1
