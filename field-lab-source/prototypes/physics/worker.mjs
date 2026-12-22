import { ADAPTERS } from './adapters.mjs'
import { run } from './scenario.mjs'
import { validateAll } from './validate.mjs'
const out = { runtime: navigator.userAgent, results: [], first_load_ms: {} }
for (const a of ADAPTERS) {
  const t0 = performance.now(); await run(a, 1, 1); out.first_load_ms[a.name] = +(performance.now() - t0).toFixed(1) // download + compile + init
  for (const n of [20, 100, 400]) { const r1 = await run(a, n), r2 = await run(a, n); out.results.push({ ...r1, repeatable: r1.hash === r2.hash }) }
}
out.validation = await validateAll()
postMessage(out)
