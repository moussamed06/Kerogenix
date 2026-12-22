// Benchmark protocol, plan section 7, scripted with Playwright (same script for every run).
// Usage (after npm run build):
//   node scripts/bench.mjs --out ../docs/bench/<name>.json [--runs 3] [--load g3|m1] [--tier 0|1|2]
//        [--viewport 1280x720] [--no-reduced] [--no-memory] [--baseline <file>] [--gpu]
//        [--layers thickness,faults] (G4.5b: layers on; changes the protocol string)
//        [--sim] [--sim-step 333] [--sim-k 21] [--sim-scope 0..2] (G4.5d: the reservoir model layer on, loaded before the run; changes the protocol string. With --device phone the layer is one K slice)
//        [--device phone|desktop] (forces the device preset; phones run at tier 1, so pair it with --tier 1 and a phone viewport such as 390x844)
//        [--root <checkout>] [--load-runs 3] [--load-only]   (plan section 7 asks for 3 load runs; default 1 keeps CI short)
// Without --gpu, Chromium uses SwiftShader (software GL): results are for relative regressions only,
// never for absolute budgets. Real-hardware runs use /field-lab/?bench=1 in the browser itself.
import { createRequire } from 'node:module'
import { execSync } from 'node:child_process'
import { createServer } from 'node:http'
import { gzipSync } from 'node:zlib'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve, sep } from 'node:path'
import os from 'node:os'

const { chromium } = createRequire(import.meta.url)('playwright') // preinstalled globally in the dev container; CI installs it
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] }
const flag = (k) => process.argv.includes('--' + k)
const out = resolve(arg('out', 'bench.json'))
const RUNS = Number(arg('runs', 3)), LOAD = arg('load', 'g3'), TIER = arg('tier', '0'), LAYERS = arg('layers', ''), SIM = flag('sim'), SIM_STEP = arg('sim-step', '333'), SIM_K = arg('sim-k', ''), SIM_SCOPE = arg('sim-scope', '0'), DEVICE = arg('device', ''), [VW, VH] = arg('viewport', '1280x720').split('x').map(Number)
const N2 = { offline: false, latency: 85, downloadThroughput: (9e6) / 8, uploadThroughput: (1.5e6) / 8 } // plan "N-2 Mobile 4G"

const root = resolve(arg('root', resolve(import.meta.dirname, '../..'))) // --root: serve another checkout (the CI baseline build)
const port = 8790 + Math.floor(Math.random() * 100)
// Static server that gzips text files, as the production host does, so transfer sizes are realistic.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' }
const srv = createServer((req, res) => {
  const path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname))
  if (!path.startsWith(root + sep) || !existsSync(path) || statSync(path).isDirectory()) { res.writeHead(404); res.end(); return }
  const type = TYPES[extname(path)] ?? 'application/octet-stream', body = readFileSync(path)
  const gz = /gzip/.test(req.headers['accept-encoding'] ?? '') && /text|json|svg/.test(type)
  res.writeHead(200, { 'content-type': type, ...(gz ? { 'content-encoding': 'gzip' } : {}) })
  res.end(gz ? gzipSync(body) : body)
}).listen(port, '127.0.0.1')
await new Promise((r) => srv.on('listening', r))
const base = `http://127.0.0.1:${port}/field-lab/index.html`
const query = (extra) => `?seed=1&tier=${TIER}${LOAD === 'm1' ? '&load=m1' : ''}${LAYERS ? '&layers=' + LAYERS : ''}${SIM ? `&sim=1&simscope=${SIM_SCOPE}&simstep=${SIM_STEP}${SIM_K ? '&simk=' + SIM_K : ''}` : ''}${DEVICE ? '&device=' + DEVICE : ''}${extra}`
const browser = await chromium.launch({ args: flag('gpu') ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const median = (xs) => { const v = xs.filter((x) => typeof x === 'number').sort((a, b) => a - b); if (!v.length) return null; const m = v.length >> 1; return v.length % 2 ? v[m] : +((v[m - 1] + v[m]) / 2).toFixed(1) } // even count: mean of the middle two

/** Load metrics on a cold cache over N-2: time until the scene is ready, transfer by type. */
async function loadRun() {
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', N2)
  await page.addInitScript(() => {
    new MutationObserver((_, mo) => {
      const el = document.querySelector('.fl-canvas[data-ready="true"]')
      if (el) { window.__READY__ = performance.now(); mo.disconnect() }
    }).observe(document, { subtree: true, attributes: true, childList: true })
  })
  await page.goto(base + query(''), { timeout: 180000 })
  await page.waitForFunction(() => window.__READY__, null, { timeout: 180000 })
  const r = await page.evaluate(() => {
    const res = performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation'))
    const lab = res.filter((x) => x.name.includes('/field-lab/'))
    const js = lab.filter((x) => /\.js(\?|$)/.test(x.name)).reduce((n, x) => n + x.transferSize, 0)
    const by = {}; for (const x of res) { const k = x.name.split('?')[0].match(/\.(js|css|json|html|svg|png|jpe?g|webp|woff2?)$/)?.[1] ?? (x.initiatorType || 'other'); by[k] = (by[k] || 0) + x.transferSize }
    return { time_to_interactive_ms: Math.round(window.__READY__), lab_js_transfer_bytes: js, lab_transfer_bytes: lab.reduce((n, x) => n + x.transferSize, 0), page_transfer_bytes: res.reduce((n, x) => n + x.transferSize, 0), transfer_by_type: by }
  })
  await ctx.close()
  return { network: 'N-2 (9 Mbps down, 1.5 Mbps up, 85 ms RTT), cold cache', ...r }
}

/** One protocol pass: warm-up and the fixed camera path, cold context. */
async function frameRun(reduced) {
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' })
  const page = await ctx.newPage()
  await page.goto(base + query(`&bench=1${reduced ? '&motion=reduce' : '&motion=full'}`), { waitUntil: 'domcontentloaded', timeout: 120000 }) // the 'load' event can starve while software GL renders
  await page.waitForFunction(() => window.__BENCH__, null, { timeout: 3600000, polling: 1000 })
  const r = await page.evaluate(() => window.__BENCH__)
  await ctx.close()
  return r
}

/** Heap snapshot totals: all of it, and without V8 compiled code (which grows as the engine optimises). */
async function heapTotals(cdp) {
  let txt = ''; const onChunk = (e) => { txt += e.chunk }
  cdp.on('HeapProfiler.addHeapSnapshotChunk', onChunk)
  await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false })
  cdp.off('HeapProfiler.addHeapSnapshotChunk', onChunk)
  const j = JSON.parse(txt), f = j.snapshot.meta.node_fields, nf = f.length, ti = f.indexOf('type'), si = f.indexOf('self_size'), types = j.snapshot.meta.node_types[0]
  let all = 0, code = 0
  for (let i = 0; i < j.nodes.length; i += nf) { all += j.nodes[i + si]; if (types[j.nodes[i + ti]] === 'code') code += j.nodes[i + si] }
  return { all, code, objects: all - code }
}

/** Memory: 20 view switches, then a forced garbage collection; heap growth against the start. */
async function memoryRun() {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 }) // the JS heap does not depend on the picture size; a full-size software picture starves the clicks on slow runners
  const page = await ctx.newPage(); page.setDefaultTimeout(120000); const cdp = await ctx.newCDPSession(page)
  await page.goto(base + query('&motion=reduce'), { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 120000 })
  await page.waitForTimeout(3000); await cdp.send('HeapProfiler.enable')
  const before = await heapTotals(cdp)
  for (let i = 0; i < 20; i++) { await page.getByRole('button', { name: i % 2 ? 'Rig' : 'Subsurface', exact: true }).click(); await page.waitForTimeout(400) }
  await page.waitForTimeout(1000)
  const after = await heapTotals(cdp)
  await ctx.close()
  const pctOf = (k) => +((after[k] / before[k] - 1) * 100).toFixed(1)
  return {
    switches: 20, heap_before_mb: +(before.all / 1048576).toFixed(2), heap_after_mb: +(after.all / 1048576).toFixed(2),
    growth_pct: pctOf('all'), growth_excluding_compiled_code_pct: pctOf('objects'), compiled_code_growth_kb: Math.round((after.code - before.code) / 1024), budget_pct: 10,
  }
}

const result = { protocol: 'plan section 7, v1' + (LAYERS ? `; layers=${LAYERS}` : '') + (SIM ? `; sim=1 scope ${SIM_SCOPE} step ${SIM_STEP}${SIM_K ? ' k ' + SIM_K : ''}` : '') + (DEVICE ? `; device=${DEVICE}` : ''), layers: LAYERS || null, sim: SIM ? { scope: Number(SIM_SCOPE), step: Number(SIM_STEP), k: SIM_K ? Number(SIM_K) : null } : null, device: DEVICE || null, date: new Date().toISOString(), commit: null, load: LOAD, tier: Number(TIER), viewport: `${VW}x${VH}`, renderer_mode: flag('gpu') ? 'GPU' : 'SwiftShader (software GL): relative regressions only', machine: { cpu: os.cpus()[0]?.model, cores: os.cpus().length, os: `${os.platform()} ${os.release()}`, memory_gb: +(os.totalmem() / 2 ** 30).toFixed(1) }, browser: `Chromium ${browser.version()}` }
try { result.commit = execSync('git rev-parse HEAD', { cwd: root }).toString().trim() } catch { /* not a git checkout */ }
try {
  const loads = []
  for (let i = 0; i < Number(arg('load-runs', 1)); i++) { loads.push(await loadRun()); console.error(`load run ${i + 1} done`) }
  const ttis = loads.map((l) => l.time_to_interactive_ms)
  result.load_metrics = { ...loads[0], time_to_interactive_ms: median(ttis), time_to_interactive_runs_ms: ttis, runs: loads.length }
  result.runs = []
  for (let i = 0; i < (flag('load-only') ? 0 : RUNS); i++) {
    result.runs.push({ motion: 'normal', ...(await frameRun(false)) })
    if (!flag('no-reduced')) result.runs.push({ motion: 'reduced', ...(await frameRun(true)) })
    console.error(`run ${i + 1}/${RUNS} done`)
  }
  if (!flag('no-memory')) result.memory = await memoryRun()
} finally { await browser.close(); srv.close() }

if (flag('load-only')) {
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(result, null, 1) + '\n')
  console.log(JSON.stringify({ load: result.load_metrics })); process.exit(0)
}
const pick = (motion, k) => median(result.runs.filter((r) => r.motion === motion).map((r) => r[k]))
result.summary = Object.fromEntries(['normal', 'reduced'].filter((m) => result.runs.some((r) => r.motion === m)).map((m) => [m, {
  runs: result.runs.filter((r) => r.motion === m).length, p50_ms_median: pick(m, 'p50_ms'), p95_ms_median: pick(m, 'p95_ms'), gpu_p50_ms_median: pick(m, 'gpu_p50_ms'),
  draw_calls_max: Math.max(...result.runs.filter((r) => r.motion === m).map((r) => r.draw_calls)), triangles_max: Math.max(...result.runs.filter((r) => r.motion === m).map((r) => r.triangles)),
}]))
const budget = Number(TIER) === 0 ? { draw_calls: 150, triangles: 600000 } : { draw_calls: 100, triangles: 300000 }
result.budget_checks = {
  note: 'Draw calls, triangles, transfer and memory are hardware-independent and checked here. Frame-time and time-to-interactive budgets apply only on reference hardware.',
  draw_calls: { value: result.summary.normal.draw_calls_max, budget: budget.draw_calls, ok: result.summary.normal.draw_calls_max <= budget.draw_calls },
  triangles: { value: result.summary.normal.triangles_max, budget: budget.triangles, ok: result.summary.normal.triangles_max <= budget.triangles },
  lab_js_gzip_kb: { value: Math.round(result.load_metrics.lab_js_transfer_bytes / 1024), budget: 450, ok: result.load_metrics.lab_js_transfer_bytes <= 450 * 1024 },
  page_transfer_mb: { value: +(result.load_metrics.page_transfer_bytes / 1048576).toFixed(2), budget: 3, ok: result.load_metrics.page_transfer_bytes <= 3 * 1048576 },
  ...(result.memory ? { heap_growth_excluding_compiled_code_pct: { value: result.memory.growth_excluding_compiled_code_pct, budget: 10, ok: result.memory.growth_excluding_compiled_code_pct < 10, raw_growth_pct: result.memory.growth_pct } } : {}),
}
const bl = arg('baseline')
if (bl && existsSync(bl)) {
  const b = JSON.parse(readFileSync(bl, 'utf8'))
  const key = 'p50_ms_median'
  const was = b.summary?.normal?.[key], now = result.summary.normal[key]
  result.regression = { baseline: bl, baseline_commit: b.commit, metric: key, baseline_ms: was, ms: now, limit_pct: 15, ok: !(was && now > was * 1.15) }
}
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, JSON.stringify(result, null, 1) + '\n')
console.log(JSON.stringify({ summary: result.summary, machine: result.machine, load: result.load_metrics.time_to_interactive_ms, budget_checks: result.budget_checks, memory: result.memory, regression: result.regression }))
if (Object.values(result.budget_checks).some((c) => c.ok === false) || result.regression?.ok === false) process.exitCode = 1
