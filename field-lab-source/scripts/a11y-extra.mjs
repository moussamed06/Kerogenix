// G4 accessibility items left open in section 4: pan and zoom keys, focus order, reduced-motion stillness
// (sea, flame, camera cuts and take-apart). Screen-reader testing by hand is not automated here.
// Usage: npm run build && node scripts/a11y-extra.mjs <out.json>
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const { chromium } = createRequire(import.meta.url)('playwright')
const out = resolve(process.argv[2] || 'a11y-extra.json')
const root = resolve(import.meta.dirname, '../..'), port = 8772
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const base = `http://127.0.0.1:${port}/field-lab/index.html`
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const R = {}

async function open(q, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, ...opts })
  const page = await ctx.newPage(); await page.goto(base + q)
  await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 }); await page.waitForTimeout(2500)
  return { ctx, page }
}
/** Fraction of pixels that changed since the last snapshot (WebGL canvas only; labels are DOM and excluded). */
const snap = (page) => page.evaluate(() => {
  const c = document.querySelector('.fl-canvas canvas'), w = 320, h = Math.round(320 * c.height / c.width)
  const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(c, 0, 0, w, h)
  const d = x.getImageData(0, 0, w, h).data, prev = window.__snap; window.__snap = d
  if (!prev) return null
  let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - prev[i]) + Math.abs(d[i + 1] - prev[i + 1]) + Math.abs(d[i + 2] - prev[i + 2]) > 24) n++
  return +(n / (w * h)).toFixed(4)
})
const keys = async (page, k, n) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await page.waitForTimeout(60) } await page.waitForTimeout(500) }

try {
  { // 1. Pan (Shift+arrows) and zoom (+ / -) move the view; Home restores it. Reduced motion so the sea is still.
    const { ctx, page } = await open('?shot=1&motion=reduce')
    await page.locator('.fl-canvas').focus(); await snap(page)
    await keys(page, 'Shift+ArrowRight', 4); const pan = await snap(page)
    await keys(page, 'Home', 1); await snap(page)
    await keys(page, '+', 4); const zoomIn = await snap(page)
    await keys(page, '-', 4); const zoomOut = await snap(page)
    await keys(page, 'Home', 1); await snap(page)
    await keys(page, 'Shift+ArrowUp', 3); await keys(page, 'Home', 1); const home = await snap(page)
    R.pan_zoom_keys = { pan_changed: pan, zoom_in_changed: zoomIn, zoom_out_changed: zoomOut, after_pan_and_home: home,
      pass: pan > 0.02 && zoomIn > 0.02 && zoomOut > 0.02 && home < 0.01 }
    await ctx.close()
  }
  { // 2. Focus order through the lab: 3D view first, then view buttons, controls, objects, inspector; no trap.
    const { ctx, page } = await open('?motion=reduce')
    await page.locator('.fl-canvas').focus()
    const seq = []
    for (let i = 0; i < 40; i++) {
      const f = await page.evaluate(() => { const e = document.activeElement; return { inLab: !!e?.closest('.fl-grid'), tag: e?.tagName, name: (e?.getAttribute('aria-label') || e?.textContent || e?.getAttribute('type') || '').trim().slice(0, 40) } })
      if (!f.inLab) { seq.push({ left_lab_after: i }); break }
      seq.push(f.name || f.tag); await page.keyboard.press('Tab')
    }
    const left = seq.at(-1)?.left_lab_after
    const names = seq.filter((s) => typeof s === 'string')
    const idx = (s) => names.findIndex((n) => n.startsWith(s))
    const order = ['3D view', 'Overview', 'Rig', 'Subsurface', 'Show as a drawing'].map(idx)
    R.focus_order = { sequence: names, leaves_lab_after_tabs: left ?? null,
      pass: left !== undefined && order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])) }
    await ctx.close()
  }
  { // 3. Reduced motion: nothing moves on its own (sea, flame), and take-apart is instant.
    const { ctx, page } = await open('?shot=1&motion=reduce&tier=0')
    await snap(page); await page.waitForTimeout(2000); const still = await snap(page)
    await page.getByRole('button', { name: 'Subsurface', exact: true }).click(); await page.waitForTimeout(150); await snap(page)
    await page.waitForTimeout(1500); const cutSettled = await snap(page)
    await page.getByRole('button', { name: 'Overview', exact: true }).click(); await page.waitForTimeout(300)
    await page.getByRole('button', { name: 'Take apart' }).click(); await page.waitForTimeout(150); await snap(page)
    await page.waitForTimeout(1500); const apartSettled = await snap(page)
    await ctx.close()
    const m = await open('?shot=1&motion=full&tier=0')
    await snap(m.page); await m.page.waitForTimeout(2000); const moving = await snap(m.page)
    await m.ctx.close()
    R.reduced_motion = { change_over_2s_reduced: still, change_over_2s_full_motion: moving, take_apart_change_after_150ms: apartSettled, camera_cut_change_after_150ms: cutSettled,
      pass: still < 0.002 && moving > still && apartSettled < 0.002 && cutSettled < 0.002 }
  }
} finally { await browser.close(); srv.kill() }

writeFileSync(out, JSON.stringify({ date: new Date().toISOString(), renderer: 'SwiftShader', not_tested: 'screen reader by hand (VoiceOver / NVDA)', ...R }, null, 1) + '\n')
console.log(JSON.stringify(Object.fromEntries(Object.entries(R).map(([k, v]) => [k, v.pass]))))
