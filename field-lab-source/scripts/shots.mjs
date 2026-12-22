// G3 screenshots and benchmark. Serves the repo root (so ../assets resolves like on Vercel) and drives Chromium.
// Usage: node scripts/shots.mjs <outDir>   (run `npm run build` first)
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright') // preinstalled globally in the dev container; CI installs it
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve(process.argv[2] || 'shots'); mkdirSync(out, { recursive: true })
const root = resolve(import.meta.dirname, '../..')
const port = 8765
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const base = `http://127.0.0.1:${port}/field-lab/index.html`
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const results = { renderer: null, shots: [], bench: null, errors: [] }
try {
  for (const width of [1280, 1920]) for (const theme of ['light', 'dark']) for (const motion of ['normal', 'reduce']) {
    const ctx = await browser.newContext({ viewport: { width, height: width === 1280 ? 900 : 1080 }, deviceScaleFactor: 1, reducedMotion: motion === 'reduce' ? 'reduce' : 'no-preference' })
    await ctx.addInitScript((t) => localStorage.setItem('pp-theme', t), theme)
    const page = await ctx.newPage()
    page.on('pageerror', (e) => results.errors.push(String(e)))
    page.on('console', (m) => { if (m.type() === 'error') results.errors.push(m.text()) })
    await page.goto(`${base}?shot=1${motion === 'reduce' ? '&motion=reduce' : ''}`)
    await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
    if (!results.renderer) results.renderer = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2'); const d = gl.getExtension('WEBGL_debug_renderer_info')
      return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)
    })
    await page.waitForTimeout(2500)
    for (const view of ['Overview', 'Rig', 'Subsurface']) {
      await page.getByRole('button', { name: view, exact: true }).click()
      await page.waitForTimeout(motion === 'reduce' ? 800 : 3000)
      const f = `g3-${width}-${theme}-${motion}-${view.toLowerCase()}.png`
      await page.locator('#main').screenshot({ path: `${out}/${f}` }); results.shots.push(f)
    }
    await ctx.close()
  }
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await ctx.newPage()
  await page.goto(`${base}?bench=1`)
  await page.waitForFunction(() => window.__BENCH__, null, { timeout: 180000 })
  results.bench = await page.evaluate(() => window.__BENCH__)
  results.bench.transfer = await page.evaluate(() => performance.getEntriesByType('resource').concat(performance.getEntriesByType('navigation'))
    .reduce((s, r) => s + (r.transferSize || 0), 0))
  await ctx.close()
} finally { await browser.close(); srv.kill() }
writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 1))
console.log(JSON.stringify({ renderer: results.renderer, shots: results.shots.length, bench: results.bench, errors: results.errors.slice(0, 5) }))
