// G4 failure-handling checks (plan section 6): each path must reach drawing mode with its reason,
// and reduced motion alone must never trigger drawing mode.
// Usage: npm run build && node scripts/paths.mjs <out.json>
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright') // preinstalled globally in the dev container; CI installs it
const out = resolve(process.argv[2] || 'paths.json')
const root = resolve(import.meta.dirname, '../..')
const port = 8781
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const base = `http://127.0.0.1:${port}/field-lab/index.html`
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts })
  return { ctx, p: await ctx.newPage() }
}
const state = (p) => p.evaluate(() => ({
  drawing: !!document.querySelector('.fl-draw'),
  reason: document.querySelector('.fl-reason')?.textContent ?? null,
  retry_button: !!document.querySelector('.fl-draw .btn'),
  canvas: !!document.querySelector('.fl-canvas canvas'),
}))

const results = {}
try {
  { // 1. No WebGL 2
    const { ctx, p } = await page()
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a) } })
    await p.goto(base); await p.waitForSelector('.fl-draw', { timeout: 30000 })
    const s = await state(p); results.no_webgl2 = { ...s, pass: s.drawing && /WebGL 2 is not available/.test(s.reason) && !s.retry_button }
    await ctx.close()
  }
  { // 2. Context lost twice: the first loss remounts the 3D view, the second goes to drawing mode
    const { ctx, p } = await page()
    await p.goto(base + '?motion=reduce'); await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
    const lose = () => p.evaluate(() => document.querySelector('.fl-canvas canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
    await lose(); await p.waitForTimeout(4500)
    const after1 = await state(p)
    await p.waitForSelector('.fl-canvas canvas', { timeout: 30000 }); await p.waitForTimeout(1000)
    await lose(); await p.waitForTimeout(4500)
    const s = await state(p)
    results.context_lost_twice = { after_first_loss: after1, ...s, pass: !after1.drawing && after1.canvas && s.drawing && /lost its graphics context/.test(s.reason) && s.retry_button }
    await ctx.close()
  }
  { // 3. The start-up probe fails on a slow device (CPU slowed 20x) and falls back with its reason
    const { ctx, p } = await page()
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 })
    await p.goto(base + '?load=m1'); await p.waitForSelector('.fl-draw', { timeout: 120000 }).catch(() => {})
    const s = await state(p); results.probe_fails_on_slow_device = { cpu_throttle: 20, ...s, pass: s.drawing && /too slowly/.test(s.reason) }
    await ctx.close()
  }
  { // 4. The user's choice, from the URL and from the button; "Try 3D again" returns to 3D
    const { ctx, p } = await page()
    await p.goto(base + '?mode=drawing'); await p.waitForSelector('.fl-draw')
    const url = await state(p)
    await p.getByRole('button', { name: 'Try 3D again' }).click(); await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
    const back = await state(p)
    await p.getByRole('button', { name: 'Show as a drawing' }).click(); await p.waitForSelector('.fl-draw')
    const btn = await state(p)
    results.user_choice = { from_url: url, after_try_3d: back, from_button: btn, pass: url.drawing && /You chose/.test(url.reason) && !back.drawing && back.canvas && btn.drawing }
    await ctx.close()
  }
  { // 5. Reduced motion alone never triggers drawing mode (OS setting and the lab's own switch), at both loads
    const runs = []
    for (const q of ['?motion=reduce', '?load=m1&motion=reduce']) {
      const { ctx, p } = await page({ reducedMotion: 'reduce' })
      await p.goto(base + q); await p.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
      await p.waitForTimeout(12000) // past the 9 s probe window
      runs.push({ query: q, ...(await state(p)), tier: await p.evaluate(() => document.querySelector('.fl-canvas')?.dataset.tier ?? null) })
      await ctx.close()
    }
    results.reduced_motion_never_draws = { runs, pass: runs.every((r) => !r.drawing && r.canvas) }
  }
} finally { await browser.close(); srv.kill() }

writeFileSync(out, JSON.stringify({ date: new Date().toISOString(), renderer: 'SwiftShader', ...results }, null, 1) + '\n')
console.log(JSON.stringify(Object.fromEntries(Object.entries(results).map(([k, v]) => [k, v.pass]))))
if (Object.values(results).some((v) => !v.pass)) process.exitCode = 1
