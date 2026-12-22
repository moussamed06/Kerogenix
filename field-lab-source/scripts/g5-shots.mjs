// G5 pictures and costs: node scripts/g5-shots.mjs. Writes docs/field-lab/g5/shots/*.png and viewer-measurements.json.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
const { chromium } = createRequire(import.meta.url)('playwright')
const root = fileURLToPath(new URL('../../', import.meta.url)), out = root + 'docs/field-lab/g5/', port = 8841
mkdirSync(out + 'shots', { recursive: true })
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 700))
const DESK = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }, PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
const jobs = [
  ['tour-rock', DESK, '&step=1&tier=0', '.fl-grid'], ['tour-wells', DESK, '&step=4&tier=0', '.fl-grid'], ['tour-model', DESK, '&step=7&tier=0', '.fl-grid'], ['tour-ship', DESK, '&step=10&tier=0', '.fl-grid'],
  ['wells-2008', DESK, '&tier=0&month=2008-06', '.fl-grid'], ['wells-2014', DESK, '&tier=0', '.fl-grid'], ['tier1-2014', DESK, '&tier=1', '.fl-grid'],
  ['phone-tour', PHONE, '&step=5&tier=1&device=phone', '.fl-canvas'], ['phone-2014', PHONE, '&tier=1&device=phone', '.fl-canvas'],
  ['production', DESK, '&production=1&mode=drawing', '#prod-panel'], ['plan', DESK, '&mode=drawing', '.fl-plan'], ['production-dark', { ...DESK, colorScheme: 'dark' }, '&production=1&mode=drawing', '#prod-panel'],
]
const cost = {}, hosts = new Set(), queue = [...jobs]
await Promise.all([0, 1, 2].map(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  for (let j = queue.shift(); j; j = queue.shift()) {
    const [name, opts, q, sel] = j, ctx = await b.newContext(opts), p = await ctx.newPage(), errors = []; let bytes = 0
    p.on('pageerror', (e) => errors.push(String(e))); p.on('request', (r) => hosts.add(new URL(r.url()).host))
    p.on('response', async (r) => { if (r.url().startsWith('http')) { const buf = await r.body().catch(() => null); if (buf) bytes += /\.gz$|\.(png|woff2|jpe?g|webp)$/.test(new URL(r.url()).pathname) ? buf.length : gzipSync(buf).length } })
    await p.goto(`http://127.0.0.1:${port}/field-lab/index.html?shot=1&memtest=1&motion=reduce${q}`)
    if (!q.includes('drawing')) await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 }); else await p.waitForSelector(sel + ' svg', { timeout: 30000 })
    await p.waitForTimeout(q.includes('step=7') ? 6000 : 2500); if (q.includes('drawing')) await p.addStyleTag({ content: '.fl-side{max-height:none!important;overflow:visible!important}.fl-draw{max-height:none!important}' })
    cost[name] = { ...(q.includes('drawing') ? {} : await p.evaluate(() => { const r = window.__FL_GL__.info.render; return { draw_calls: r.calls, triangles: r.triangles } })), transfer_gzip_bytes: bytes, errors }
    await p.locator(sel).first().screenshot({ path: `${out}shots/${name}.png` }); await ctx.close()
  }
  await b.close()
}))
srv.kill()
const js = readdirSync(root + 'field-lab/assets').filter((f) => f.endsWith('.js')).reduce((s, f) => s + gzipSync(readFileSync(root + 'field-lab/assets/' + f), { level: 9 }).length, 0)
writeFileSync(out + 'viewer-measurements.json', JSON.stringify({ date: new Date().toISOString(), renderer: 'SwiftShader (software GL)', hosts: [...hosts], js_gzip_bytes: js, js_budget_gzip_bytes: 460800, cost }, null, 1) + '\n')
console.log(JSON.stringify({ hosts: [...hosts], js, cost }, null, 1))
