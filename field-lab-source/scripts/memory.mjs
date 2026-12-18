// G4.5-0 / check VX-3: GPU geometry and texture counts return to their start value after vertical
// exaggeration is changed 10 times and set back (the old buffers were never freed before G4.5-0).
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
  for (const load of ['', '&load=m1']) {
    const ctx = await browser.newContext({ viewport: { width: 1100, height: 760 } }), p = await ctx.newPage()
    await p.goto(`http://127.0.0.1:${port}/field-lab/index.html?memtest=1&tier=2&motion=reduce${load}`)
    await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 90000 })
    const mem = async () => { await p.waitForTimeout(700); return p.evaluate(() => ({ ...window.__FL_GL__.info.memory })) }
    const slider = p.locator('.fl-ve-ctl input')
    const start = await mem()
    const seen = []
    for (let i = 0; i < 10; i++) { await slider.fill(String(2 + (i % 4))); seen.push(await mem()) }
    await slider.fill('1')
    const end = await mem()
    const peak = Math.max(...seen.map((m) => m.geometries))
    results[load ? 'm1' : 'g3'] = { start, end, peak_geometries: peak, pass: end.geometries === start.geometries && end.textures === start.textures }
    await ctx.close()
  }
} finally { await browser.close(); srv.kill() }
results.pass = Object.values(results).every((r) => r.pass)
writeFileSync(out, JSON.stringify(results, null, 1) + '\n')
console.log(JSON.stringify(results))
process.exit(results.pass ? 0 : 1)
