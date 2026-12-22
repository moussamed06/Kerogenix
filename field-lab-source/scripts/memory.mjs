// G4.5-0 / check VX-3: GPU geometry and texture counts return to their start value after vertical
// exaggeration is changed 10 times and set back (the old buffers were never freed before G4.5-0).
// G4.5d: the same for the reservoir model layer: toggled on and off 10 times (and its property, scope, report step and slice changed while on), geometries and textures return to the start value.
// Usage: npm run build && node scripts/memory.mjs <out.json>
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const out = resolve(process.argv[2] || 'memory.json')
const root = resolve(import.meta.dirname, '../..')
const port = 8782
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const results = {}
try {
  const slider10 = async (load) => {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 760 } }), p = await ctx.newPage()
    await p.goto(`http://127.0.0.1:${port}/field-lab/index.html?memtest=1&tier=2&motion=reduce${load}`, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 90000 })
    const mem = async () => { await p.waitForTimeout(700); return p.evaluate(() => ({ ...window.__FL_GL__.info.memory })) }
    const slider = p.getByRole('slider', { name: 'Vertical exaggeration' })
    const start = await mem()
    const seen = []
    for (let i = 0; i < 10; i++) { await slider.fill(String(2 + (i % 4))); seen.push(await mem()) }
    await slider.fill('1')
    const end = await mem()
    const peak = Math.max(...seen.map((m) => m.geometries))
    results[load ? 'm1' : 'g3'] = { start, end, peak_geometries: peak, pass: end.geometries === start.geometries && end.textures === start.textures }
    await ctx.close()
  }
  const model10 = async () => { // G4.5d reservoir model layer: on and off 10 times, with a report step and a layer change while it is on
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 760 } }), p = await ctx.newPage()
    await p.goto(`http://127.0.0.1:${port}/field-lab/index.html?memtest=1&tier=2&motion=reduce`, { waitUntil: 'domcontentloaded', timeout: 60000 })
    await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 90000 })
    const mem = async () => { await p.waitForTimeout(700); return p.evaluate(() => ({ ...window.__FL_GL__.info.memory })) }
    const box = p.getByLabel('Reservoir model (simulated)')
    const start = await mem(), on = []
    for (let i = 0; i < 10; i++) {
      await box.check(); await p.waitForSelector('[aria-label="Reservoir model legend"]', { timeout: 60000 })
      const prop = ['PRESSURE', 'SWAT', 'SGAS'][i % 3], step = i % 2 ? ['14', '177'] : ['28', '333'], scope = String(i % 2)
      await p.locator('label.fl-simk', { hasText: /^Property/ }).locator('select').selectOption(prop); await p.locator('label.fl-simk', { hasText: /^Cells/ }).locator('select').selectOption(scope); await p.locator('.fl-simd input').fill(step[0])
      await p.waitForSelector(`[data-sim-step="${step[1]}"][data-sim-prop="${prop}"][data-sim-scope="${scope}"]`, { timeout: 30000 })
      await p.locator('label.fl-simk', { hasText: /^Show/ }).locator('select').selectOption(['all', '0', '1', '2'][i % 4])
      on.push(await mem())
      await box.uncheck(); await p.waitForFunction(() => !document.querySelector('[aria-label="Reservoir model legend"]'))
    }
    const end = await mem()
    results.sim = { start, end, while_on: on, geometries_added_while_on: Math.max(...on.map((m) => m.geometries)) - start.geometries, pass: end.geometries === start.geometries && end.textures === start.textures && on.every((m) => m.geometries > start.geometries) }
    await ctx.close()
  }
  await Promise.all([slider10(''), slider10('&load=m1'), model10()]) // separate pages: each counts its own renderer
} finally { await browser.close(); srv.kill() }
results.pass = Object.values(results).every((r) => r.pass)
writeFileSync(out, JSON.stringify(results, null, 1) + '\n')
console.log(JSON.stringify(results))
process.exit(results.pass ? 0 : 1)
