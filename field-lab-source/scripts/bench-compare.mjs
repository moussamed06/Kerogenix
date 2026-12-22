// CI regression check (G4, 2026-12-17). GitHub runners differ a lot in speed: the same build measured 277 ms
// and 534 ms p50 in two jobs, and a third runner drew it at the 60 fps cap. So the job runs the approved build
// (the commit in docs/bench/ci-baseline.json), the new build, then the approved build again, on the same
// runner, and fails if the new figure is more than 15% above the baseline (median since G45-0-CI2).
// Metric: GPU time per frame when all three runs report it (not capped by vsync), else frame time.
// G4.5-0 (D-CI1) hardening, each of these FAILS the job (exit 1):
//   1. protocol mismatch: the protocol string of every run (see protocolOf) must be identical, else the runs are not comparable;
//   2. baseline drift: the baseline runs (interleaved with the new build) spread by more than 10% (max/min), the runner was unstable
//      ("inconclusive: baseline drift X%"), so neither a pass nor a regression can be trusted;
//   3. regression: the median of the new runs is more than 15% above the median of the baseline runs (with two runs, the median is the mean).
// A frame time under 18 ms (any run, baseline or new build) is at the 60 fps cap with no GPU timer: reported as
// inconclusive (warning, no failure), since a capped run hides regressions.
// G45-0-CI2 (approved 2026-12-18): CI runs three interleaved runs per build (base, new, base, new, base, new) and
// compares MEDIANS, so one slow run of either build no longer decides the result (on 17 Dec a single new-build run
// read +24% on a docs-only commit). Drift is still the spread (max/min) of the baseline runs.
// Usage: node scripts/bench-compare.mjs --base a.json,b.json[,c.json] --new n1.json[,n2.json,...] [--out result.json]
import { readFileSync, writeFileSync } from 'node:fs'
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? undefined : process.argv[i + 1] }
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'))
const LIMIT_PCT = 15, DRIFT_LIMIT_PCT = 10, CAP_MS = 18
/** Protocol string = bench.mjs "protocol" field + each build's own in-page protocol (src/app/bench.tsx) + the settings that change what is measured (load, tier, viewport, runs, renderer). */
export const protocolOf = (j) => [j.protocol, `page=${[...new Set((j.runs ?? []).map((r) => r.protocol))].join('+') || 'none'}`, `load=${j.load}`, `tier=${j.tier}`, `viewport=${j.viewport}`, `runs=${j.summary?.normal?.runs}`, `renderer=${j.renderer_mode}`].join('; ')

const median = (xs) => { const a = [...xs].sort((x, y) => x - y), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2 }
const baseFiles = arg('base').split(','), newFiles = arg('new').split(',')
const docs = [...baseFiles, ...newFiles].map(readJson)
const bases = docs.slice(0, baseFiles.length).map((d) => d.summary.normal), news = docs.slice(baseFiles.length).map((d) => d.summary.normal)
const protocols = docs.map(protocolOf), mismatch = protocols.some((p) => p !== protocols[0])
const gpu = [...bases, ...news].every((s) => typeof s.gpu_p50_ms_median === 'number')
const key = gpu ? 'gpu_p50_ms_median' : 'p50_ms_median'
const base = bases.map((s) => s[key]), mean = median(base), fresh = news.map((s) => s[key]), nowV = median(fresh)
const drift = +((Math.max(...base) / Math.min(...base) - 1) * 100).toFixed(1)
const cappedWho = gpu ? [] : [...bases.map((s, i) => s.p50_ms_median < CAP_MS && `baseline run ${i + 1}`), ...news.map((s, i) => s.p50_ms_median < CAP_MS && (news.length > 1 ? `new build run ${i + 1}` : 'new build'))].filter(Boolean)
const capped = cappedWho.length > 0
const unstable = base.length > 1 && drift > DRIFT_LIMIT_PCT
const change = +((nowV / mean - 1) * 100).toFixed(1)
const r = {
  metric: `${key}, same runner, same job`, protocol: protocols[0], protocol_match: !mismatch,
  baseline_runs_ms: base, baseline_median_ms: +mean.toFixed(1), baseline_drift_pct: drift, drift_limit_pct: DRIFT_LIMIT_PCT,
  new_runs_ms: fresh, new_ms: +nowV.toFixed(2), change_pct: change, limit_pct: LIMIT_PCT,
  frame_p50_ms: { baseline: bases.map((s) => s.p50_ms_median), new: news.map((s) => s.p50_ms_median) },
  inconclusive: capped ? `${cappedWho.join(' and ')} at the 60 fps cap on this runner; no GPU timer` : null,
  failure: null, ok: true,
}
if (mismatch) r.failure = `protocol mismatch: ${[...new Set(protocols)].map((p) => `[${p}]`).join(' vs ')}`
else if (unstable) r.failure = `inconclusive: baseline drift ${drift}% (limit ${DRIFT_LIMIT_PCT}%): the runner was unstable, re-run the job`
else if (!capped && nowV > mean * (1 + LIMIT_PCT / 100)) r.failure = `regression: new build ${change}% above the baseline median (limit ${LIMIT_PCT}%)`
r.ok = !r.failure
console.log(JSON.stringify({ regression: r }))
if (capped) console.log(`::warning::Bench regression inconclusive: ${cappedWho.join(' and ')} at the 60 fps cap and no GPU timer.`)
if (r.failure) console.log(`::error::Bench compare failed, ${r.failure}`)
if (arg('out')) writeFileSync(arg('out'), JSON.stringify(r, null, 1) + '\n')
if (!r.ok) process.exitCode = 1
