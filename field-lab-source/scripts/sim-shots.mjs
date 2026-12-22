// G4.5d viewer evidence: screenshots of the reservoir model layer and the model-versus-measured charts, and the layer's cost (triangles, draw calls, bytes fetched).
// Usage: npm run build && node scripts/sim-shots.mjs ../docs/field-lab/g4.5d/conversion [--tier 0] [--shots-only]
// Draw calls and triangles are hardware-independent: they are read from the renderer (info.render) of the frame drawn with the layer on and, as a baseline, off.
// The official budget check is scripts/bench.mjs --sim (see the bench files in the same folder).
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { resolve } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const outDir = resolve(process.argv[2] || 'g4.5d'), shots = resolve(outDir, 'shots'); mkdirSync(shots, { recursive: true })
const ti = process.argv.indexOf('--tier'), TIER = ti > 0 ? process.argv[ti + 1] : '0'
const root = resolve(import.meta.dirname, '../..'), port = 8803
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const base = `http://127.0.0.1:${port}/field-lab/index.html`
const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const browser = await launch()
const DESK = { viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 }
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const SHOTS_ONLY = process.argv.includes('--shots-only')
const M = { date: new Date().toISOString(), renderer: 'SwiftShader (software GL)', tier: Number(TIER) }

async function open(opts, q, b = browser) {
  const ctx = await b.newContext(opts)
  await ctx.addInitScript(() => localStorage.setItem('pp-theme', 'light'))
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.error('page error', String(e)))
  await page.goto(base + q)
  await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 90000 })
  return { ctx, page }
}
const render = (page) => page.evaluate(() => { const r = window.__FL_GL__.info.render; return { draw_calls: r.calls, triangles: r.triangles, lines: r.lines, points: r.points } })
async function frame(page) { await page.waitForTimeout(1500); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); return render(page) }
const subsurface = async (page) => { await page.getByRole('button', { name: 'Subsurface', exact: true }).click(); await page.waitForTimeout(2500) }

try {
  // ---- screenshots ---------------------------------------------------------------------------------------------------
  const Q = `&tier=${TIER}&motion=reduce`
  const shot = async (lane, name, opts, q, zoom) => {
    const { ctx, page } = await open(opts, `?shot=1&sim=1${q}`, lane)
    await page.waitForSelector('[aria-label="Reservoir model legend"]', { timeout: 90000 }); await subsurface(page)
    await page.locator('.fl-canvas').focus(); for (let i = 0; i < zoom; i++) { await page.keyboard.press('+'); await page.waitForTimeout(100) } await page.waitForTimeout(1500)
    await page.locator('.fl-grid').screenshot({ path: `${shots}/${name}.png` }); await ctx.close()
  }
  const queue = [
    ['pressure-wells-2016', DESK, `&simstep=333${Q}`, 6],
    ['pressure-whole-2016', DESK, `&simscope=2&simstep=333${Q}`, 0],
    ['water-block-2008', DESK, `&simprop=SWAT&simscope=1&simstep=0${Q}`, 3],
    ['water-block-2016', DESK, `&simprop=SWAT&simscope=1&simstep=333${Q}`, 3],
    ['water-section-j-2016', DESK, `&simprop=SWAT&simscope=1&simstep=333&simj=48${Q}`, 4],
    ['gas-layer-k-2012', DESK, `&simprop=SGAS&simscope=1&simstep=177&simk=6${Q}`, 4],
    ['phone-pressure', PHONE, `&simstep=333&device=phone&tier=1&motion=reduce`, 0],
  ]
  await Promise.all([0, 1, 2].map(async () => { const lane = await launch(); try { for (let q = queue.shift(); q; q = queue.shift()) await shot(lane, ...q) } finally { await lane.close() } })) // three at a time, each lane in its own browser (see a11y.mjs); the cost runs below go one by one
  { const { ctx, page } = await open(DESK, `?shot=1&simchart=1&motion=reduce&tier=1`)
    await page.waitForSelector('#simchart-panel [data-chart="bhp"]', { timeout: 30000 })
    await page.addStyleTag({ content: '.fl-side{max-height:none!important;overflow:visible!important}' }); await page.waitForTimeout(500)
    await page.locator('#simchart-panel').screenshot({ path: `${shots}/sim-charts.png` }); await ctx.close() }

  // ---- cost of the layer ---------------------------------------------------------------------------------------------
  const cost = {}
  if (!SHOTS_ONLY) for (const [name, opts, q] of [['desktop_wells', DESK, `&tier=0`], ['desktop_block', DESK, `&tier=0&simscope=1`], ['desktop_whole', DESK, `&tier=0&simscope=2`], ['desktop_tier1_block', DESK, `&tier=1&simscope=1`], ['desktop_tier1_whole_slice', DESK, `&tier=1&simscope=2`], ['phone_wells_slice', PHONE, `&tier=1&device=phone`], ['phone_whole_slice', PHONE, `&tier=1&device=phone&simscope=2`]]) {
    const { ctx, page } = await open({ ...opts, deviceScaleFactor: 1 }, `?memtest=1&motion=reduce${q}`)
    await subsurface(page)
    const off = await frame(page), memOff = await page.evaluate(() => ({ ...window.__FL_GL__.info.memory }))
    await page.evaluate(() => performance.clearResourceTimings())
    const t0 = Date.now()
    await page.getByLabel('Reservoir model (simulated)').check()
    await page.waitForSelector('[aria-label="Reservoir model legend"]', { timeout: 90000 })
    const ready = Date.now() - t0, on = await frame(page), memOn = await page.evaluate(() => ({ ...window.__FL_GL__.info.memory }))
    const files = await page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/data/')).map((e) => ({ file: e.name.split('/').pop(), bytes: e.encodedBodySize || e.decodedBodySize })))
    // one date change: from asking for it to the legend of the new date (fetch, check, unpack, recolour)
    const t1 = Date.now(); await page.locator('.fl-simd input').focus(); await page.keyboard.press('ArrowLeft'); await page.waitForSelector('[data-sim-step="324"]', { timeout: 60000 })
    cost[name] = { layer_off: off, layer_on: on, added: { draw_calls: on.draw_calls - off.draw_calls, triangles: on.triangles - off.triangles }, geometries_added: memOn.geometries - memOff.geometries, ms_to_first_view: ready, ms_to_next_date: Date.now() - t1, fetched_when_turned_on: files, fetched_total_bytes: files.reduce((n, f) => n + f.bytes, 0) }
    await ctx.close()
  }
  M.cost = cost
  const meta = readdirSync(resolve(root, 'field-lab-source/data/sim')).find((n) => n.startsWith('sim-meta'))
  M.meta_json_bytes = { raw: statSync(resolve(root, 'field-lab-source/data/sim', meta)).size, gzip_as_served_by_a_host_that_compresses_text: gzipSync(readFileSync(resolve(root, 'field-lab-source/data/sim', meta))).length }
  const js = readdirSync(resolve(root, 'field-lab/assets')).find((n) => n.endsWith('.js'))
  M.lab_js = { file: js, raw_bytes: statSync(resolve(root, 'field-lab/assets', js)).size, gzip_bytes: gzipSync(readFileSync(resolve(root, 'field-lab/assets', js)), { level: 9 }).length, budget_gzip_bytes: 450 * 1024 }
} finally { await browser.close(); srv.kill() }
if (!SHOTS_ONLY) writeFileSync(resolve(outDir, 'viewer-measurements.json'), JSON.stringify(M, null, 1) + '\n')
console.log(JSON.stringify({ cost: Object.fromEntries(Object.entries(M.cost).map(([k, v]) => [k, { on: v.layer_on, added: v.added, ms: [v.ms_to_first_view, v.ms_to_next_date], bytes: v.fetched_total_bytes }])), lab_js: M.lab_js }))
