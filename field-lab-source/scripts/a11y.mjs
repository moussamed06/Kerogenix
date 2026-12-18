// G4 accessibility audit. Serves the repo root and drives Chromium (SwiftShader for WebGL).
// Usage: npm run build && npm i --no-save axe-core@4.14.1 && node scripts/a11y.mjs <out.json>
// axe-core is MPL-2.0, so it is installed for the run only and never added to package.json.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const req = createRequire(import.meta.url)
const { chromium } = req('playwright') // preinstalled globally in the dev container; CI installs it
const axePath = req.resolve('axe-core/axe.min.js')
const axeSrc = readFileSync(axePath, 'utf8')
const axeVersion = JSON.parse(readFileSync(resolve(axePath, '../package.json'), 'utf8')).version
const out = resolve(process.argv[2] || 'a11y.json')
const root = resolve(import.meta.dirname, '../..')
const port = 8771
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const base = `http://127.0.0.1:${port}/field-lab/index.html`
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const DESK = { viewport: { width: 1280, height: 900 } }
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }

const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

async function open(opts, theme, query) {
  const ctx = await browser.newContext({ ...opts, deviceScaleFactor: 1, bypassCSP: true }) // the page CSP blocks axe's injected script
  await ctx.addInitScript((t) => localStorage.setItem('pp-theme', t), theme)
  const page = await ctx.newPage()
  await page.goto(base + query)
  if (query.includes('drawing')) await page.waitForSelector('.fl-draw svg', { timeout: 30000 })
  else await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
  if (query.includes('geology=1')) await page.waitForSelector('#geo-panel [data-section="left-out"]', { timeout: 30000 })
  await page.waitForTimeout(1500)
  return { ctx, page }
}

/** Contrast of drawing-mode SVG labels, measured from pixels: glyph fill hidden, halo kept. */
async function labelContrast(page) {
  const items = await page.evaluate(() => [...document.querySelectorAll('.fl-draw svg text')].map((t) => {
    const r = t.getBoundingClientRect(); return { txt: t.textContent, fill: getComputedStyle(t).fill, px: r.height, r: [r.x + scrollX, r.y + scrollY, r.width, r.height] }
  }))
  const style = await page.addStyleTag({ content: '.fl-draw svg text{fill:transparent!important}' })
  const res = []
  for (const it of items) {
    const [x, y, w, h] = it.r
    const png = await page.screenshot({ fullPage: true, clip: { x, y, width: Math.max(1, w), height: Math.max(1, h) } })
    const colours = await page.evaluate(async (b64) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode()
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height
      const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; const m = new Map()
      for (let k = 0; k < d.length; k += 4) { const key = `${d[k]},${d[k + 1]},${d[k + 2]}`; m.set(key, (m.get(key) || 0) + 1) }
      return [...m.entries()].map(([k, n]) => [k.split(',').map(Number), n / (d.length / 4)])
    }, png.toString('base64'))
    const fg = it.fill.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number)
    const worst = Math.min(...colours.filter((p) => p[1] > 0.05).map((p) => ratio(fg, p[0])))
    res.push({ text: it.txt, rendered_px: +it.px.toFixed(1), worst_ratio: +worst.toFixed(2) })
  }
  await style.evaluate((s) => s.remove())
  return res
}

const results = { date: new Date().toISOString(), axe_core: axeVersion, tags: TAGS, states: {}, labels: {}, keyboard: null, persistence: null }
try {
  const states = [
    ['desktop-light-3d', DESK, 'light', '?shot=1'], ['desktop-dark-3d', DESK, 'dark', '?shot=1'],
    ['desktop-dark-reduced', DESK, 'dark', '?shot=1&motion=reduce'],
    ['desktop-light-drawing', DESK, 'light', '?mode=drawing'], ['desktop-dark-drawing', DESK, 'dark', '?mode=drawing'],
    ['desktop-light-geology', DESK, 'light', '?shot=1&geology=1'], ['desktop-dark-geology', DESK, 'dark', '?shot=1&geology=1'],
    ['phone-light-3d', PHONE, 'light', '?shot=1'], ['phone-light-drawing-geology', PHONE, 'light', '?mode=drawing&geology=1'], ['phone-dark-drawing', PHONE, 'dark', '?mode=drawing'],
  ]
  for (const [name, opts, theme, q] of states) {
    const { ctx, page } = await open(opts, theme, q)
    await page.addScriptTag({ content: axeSrc })
    const r = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS)
    const inLab = (n) => n.target.join(' ').startsWith('#main') || !/\.sb-|\.sd|#sb|\.eb-/.test(n.target.join(' '))
    results.states[name] = {
      passes: r.passes.length,
      violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => ({ target: n.target.join(' '), in_field_lab: inLab(n) })) })),
      incomplete: r.incomplete.map((i) => ({ id: i.id, nodes: i.nodes.length })),
    }
    if (q.includes('drawing')) results.labels[name] = await labelContrast(page)
    await ctx.close()
  }

  // Keyboard: Tab reaches the 3D view; arrows change the picture; Home restores it. Reduced motion keeps the scene still.
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce')
    let reached = false
    for (let i = 0; i < 120 && !reached; i++) { await page.keyboard.press('Tab'); reached = await page.evaluate(() => document.activeElement?.classList.contains('fl-canvas') ?? false) }
    const snap = async () => { await page.waitForTimeout(600); return (await page.locator('.fl-canvas canvas').screenshot()).toString('base64') }
    const before = await snap()
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowUp')
    const moved = await snap()
    await page.keyboard.press('Home')
    const back = await snap()
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)
    results.keyboard = { reached_by_tab: reached, focus_outline: outline, arrows_change_view: moved !== before, home_restores_view: back === before }
    await ctx.close()
  }

  // Persistence: the Reduced motion choice survives a reload.
  {
    const ctx = await browser.newContext(DESK)
    const page = await ctx.newPage()
    await page.goto(base + '?shot=1'); await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
    const box = page.getByLabel('Reduced motion'); const first = await box.isChecked()
    await box.click(); await page.reload(); await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
    results.persistence = { initial: first, after_reload: await page.getByLabel('Reduced motion').isChecked() }
    await ctx.close()
  }
} finally { await browser.close(); srv.kill() }

writeFileSync(out, JSON.stringify(results, null, 1) + '\n')
const lab = Object.entries(results.states).flatMap(([s, v]) => v.violations.flatMap((x) => x.nodes.filter((n) => n.in_field_lab).map((n) => `${s}: ${x.id} ${n.target}`)))
const minLabel = Math.min(...Object.values(results.labels).flat().map((l) => l.worst_ratio))
console.log(JSON.stringify({ field_lab_violations: lab, min_label_ratio: minLabel, keyboard: results.keyboard, persistence: results.persistence }))
if (lab.length || minLabel < 4.5 || !results.keyboard.reached_by_tab || !results.keyboard.arrows_change_view || results.persistence.after_reload === results.persistence.initial) process.exitCode = 1
