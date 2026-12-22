// Node run of the prototype: each engine × body count, twice (repeatability), plus a stability check.
import { ADAPTERS } from './adapters.mjs'
import { run } from './scenario.mjs'
const out = { runtime: `node ${process.version} ${process.platform}-${process.arch}`, results: [] }
for (const a of ADAPTERS) for (const n of [20, 100, 400]) {
  const r1 = await run(a, n), r2 = await run(a, n)
  out.results.push({ ...r1, repeat_hash: r2.hash, repeatable: r1.hash === r2.hash })
  console.error(a.name, n, r1.step_p50_ms, r1.step_p95_ms, r1.hash, r1.hash === r2.hash, 'minY', r1.min_y_end, 'v', r1.max_speed_end)
}
console.log(JSON.stringify(out, null, 1))
