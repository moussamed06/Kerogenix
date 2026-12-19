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
  if (query.includes('layers=')) await page.waitForSelector('.fl-lg', { timeout: 30000 }) // the layers have loaded and their legend is drawn
  if (query.includes('sim=1')) await page.waitForSelector('[aria-label="Model pressure legend"]', { timeout: 60000 }) // G4.5d: the model pressure layer has loaded and its legend is drawn
  if (query.includes('simchart=1')) await page.waitForSelector('#simchart-panel [data-chart="bhp"]', { timeout: 30000 }) // G4.5d: the model-versus-measured charts are drawn
  if (query.includes('logs=1')) await page.waitForSelector('#logs-panel path[data-curve="PHIF"]', { timeout: 30000 }) // well logs panel: default layer (GR, PHIF) drawn
  if (query.includes('logsall=1')) { // every track loaded
    for (const l of ['Load RHOB, NPHI', 'Load RT, RD', 'Load SW, VSH', 'Load KLOGH, KLOGH_NEW']) await page.getByLabel(l).check()
    for (const c of ['NPHI', 'RD', 'VSH', 'KLOGH_NEW']) await page.waitForSelector(`#logs-panel path[data-curve="${c}"]`, { timeout: 30000 })
  }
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

/** Contrast of the burial chart's SVG text (ticks, axis titles, curve label), measured from pixels the same way: glyph fill hidden, what lies behind it kept. */
async function burialContrast(page) {
  await page.addStyleTag({ content: '.fl-side{max-height:none!important;overflow:visible!important}' }) // the whole panel in the page, so clips are real pixels
  const items = await page.evaluate(() => [...document.querySelectorAll('.fl-bur-svg text')].map((t) => {
    const r = t.getBoundingClientRect(), well = t.closest('[data-well]')?.getAttribute('data-well')
    return { well, cls: t.getAttribute('class'), txt: t.textContent, fill: getComputedStyle(t).fill, px: r.height, r: [r.x + scrollX, r.y + scrollY, r.width, r.height] }
  }))
  const style = await page.addStyleTag({ content: '.fl-bur-svg text{fill:transparent!important}' })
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
    res.push({ well: it.well, kind: it.cls, text: it.txt, rendered_px: +it.px.toFixed(1), worst_ratio: +worst.toFixed(2) })
  }
  await style.evaluate((s) => s.remove())
  return res
}

/** Contrast of the well-log tracks' SVG text (depth ticks, axis title, Hugin pick labels, 'Not loaded'), measured from pixels like the burial chart: glyph fill hidden, what lies behind it (halo, grid, curves) kept. */
async function logsContrast(page) {
  await page.addStyleTag({ content: '.fl-side{max-height:none!important;overflow:visible!important}' })
  const items = await page.evaluate(() => [...document.querySelectorAll('.fl-log-svg text')].map((t) => {
    const r = t.getBoundingClientRect(), track = t.closest('svg')?.getAttribute('data-track') ?? 'depth'
    return { track, cls: t.getAttribute('class'), txt: t.textContent, fill: getComputedStyle(t).fill, px: r.height, r: [r.x + scrollX, r.y + scrollY, r.width, r.height] }
  }))
  const style = await page.addStyleTag({ content: '.fl-log-svg text{fill:transparent!important}' })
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
    res.push({ track: it.track, kind: it.cls, text: it.txt, rendered_px: +it.px.toFixed(1), worst_ratio: +worst.toFixed(2) })
  }
  await style.evaluate((s) => s.remove())
  return res
}

/** Contrast of the model-versus-measured charts' SVG text (ticks, axis titles), measured from pixels like the log tracks: glyph fill hidden, what lies behind it (halo, grid, lines) kept. */
async function simChartContrast(page) {
  await page.addStyleTag({ content: '.fl-side{max-height:none!important;overflow:visible!important}' })
  const items = await page.evaluate(() => [...document.querySelectorAll('.fl-sc-svg text')].map((t) => {
    const r = t.getBoundingClientRect(), svg = t.closest('svg')
    return { track: `${svg?.getAttribute('data-well')}/${svg?.getAttribute('data-chart')}`, cls: t.getAttribute('class'), txt: t.textContent, fill: getComputedStyle(t).fill, px: r.height, r: [r.x + scrollX, r.y + scrollY, r.width, r.height] }
  }))
  const style = await page.addStyleTag({ content: '.fl-sc-svg text{fill:transparent!important}' })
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
    res.push({ chart: it.track, kind: it.cls, text: it.txt, rendered_px: +it.px.toFixed(1), worst_ratio: +worst.toFixed(2) })
  }
  await style.evaluate((s) => s.remove())
  return res
}

const results = { date: new Date().toISOString(), axe_core: axeVersion, tags: TAGS, states: {}, labels: {}, burial_labels: {}, log_labels: {}, sim_chart_labels: {}, sim_banner: {}, keyboard: null, keyboard_geology: null, keyboard_logs: null, keyboard_sim: null, keyboard_simchart: null, persistence: null }
try {
  const states = [
    ['desktop-light-3d', DESK, 'light', '?shot=1'], ['desktop-dark-3d', DESK, 'dark', '?shot=1'],
    ['desktop-dark-reduced', DESK, 'dark', '?shot=1&motion=reduce'],
    ['desktop-light-drawing', DESK, 'light', '?mode=drawing'], ['desktop-dark-drawing', DESK, 'dark', '?mode=drawing'],
    ['desktop-light-3d-thickness-faults', DESK, 'light', '?shot=1&layers=thickness,faults'],
    ['desktop-light-geology', DESK, 'light', '?shot=1&geology=1'], ['desktop-dark-geology', DESK, 'dark', '?shot=1&geology=1'],
    ['desktop-light-3d-gr', DESK, 'light', '?shot=1&layers=gr'], ['desktop-dark-3d-gr', DESK, 'dark', '?shot=1&layers=gr'],
    ['desktop-light-logs', DESK, 'light', '?shot=1&logs=1'], ['desktop-dark-logs', DESK, 'dark', '?shot=1&logs=1'],
    ['desktop-light-logs-all-tracks', DESK, 'light', '?shot=1&logs=1&logsall=1'], ['desktop-dark-logs-all-tracks', DESK, 'dark', '?shot=1&logs=1&logsall=1'],
    ['phone-light-logs', PHONE, 'light', '?shot=1&logs=1'], ['phone-dark-logs', PHONE, 'dark', '?shot=1&logs=1'], ['phone-light-3d-gr', PHONE, 'light', '?shot=1&layers=gr'],
    ['desktop-light-3d-sim', DESK, 'light', '?shot=1&sim=1&tier=1&motion=reduce'], ['desktop-dark-3d-sim', DESK, 'dark', '?shot=1&sim=1&tier=1&motion=reduce'],
    ['phone-light-3d-sim', PHONE, 'light', '?shot=1&sim=1&device=phone&tier=1&motion=reduce'],
    ['desktop-light-simchart', DESK, 'light', '?shot=1&simchart=1&motion=reduce'], ['desktop-dark-simchart', DESK, 'dark', '?shot=1&simchart=1&motion=reduce'],
    ['phone-light-simchart', PHONE, 'light', '?shot=1&simchart=1&motion=reduce'],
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
      // incomplete = axe could not decide (e.g. text over a canvas); counted per rule, split like the violations
      incomplete: r.incomplete.map((i) => ({ id: i.id, nodes: i.nodes.length, in_field_lab: i.nodes.filter((n) => inLab(n)).length, outside_field_lab: i.nodes.filter((n) => !inLab(n)).length })),
    }
    if (q.includes('drawing')) results.labels[name] = await labelContrast(page)
    if (q.includes('geology=1') && opts === DESK) results.burial_labels[name] = await burialContrast(page)
    if (q.includes('logs=1') && opts === DESK) results.log_labels[name] = await logsContrast(page)
    if (q.includes('simchart=1')) results.sim_chart_labels[name] = await simChartContrast(page)
    // VD-13: every state that draws a model value shows the fixed banner, visible on screen, with its exact text
    if (q.includes('sim=1') || q.includes('simchart=1')) results.sim_banner[name] = await page.evaluate(() => [...document.querySelectorAll('[data-sim-banner]')].map((el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return { text: el.querySelector('b')?.textContent ?? '', visible: r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0 } }))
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

  // Keyboard: the "Geology context" button is reached by Tab, shows a focus outline, and Enter opens the panel (aria-expanded false to true).
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce')
    const isBtn = () => page.evaluate(() => document.activeElement?.getAttribute('aria-controls') === 'geo-panel')
    let reached = false, tabs = 0
    for (; tabs < 200 && !reached; tabs++) { await page.keyboard.press('Tab'); reached = await isBtn() }
    const focus = await page.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return { name: e.textContent, outline_style: c.outlineStyle, outline_width: c.outlineWidth, outline_colour: c.outlineColor, focus_visible: e.matches(':focus-visible') } })
    const before = await page.evaluate(() => document.activeElement.getAttribute('aria-expanded'))
    const panelBefore = await page.locator('#geo-panel').count()
    await page.keyboard.press('Enter')
    await page.waitForSelector('#geo-panel [data-section="left-out"]', { timeout: 30000 }).catch(() => {})
    const after = await page.evaluate(() => document.querySelector('[aria-controls="geo-panel"]').getAttribute('aria-expanded'))
    const visible = await page.locator('#geo-panel').isVisible()
    results.keyboard_geology = {
      reached_by_tab: reached, tab_presses: tabs, button_text_when_focused: focus.name, focus_visible: focus.focus_visible,
      focus_outline: { style: focus.outline_style, width: focus.outline_width, colour: focus.outline_colour },
      aria_expanded_before: before, panel_in_dom_before: panelBefore > 0, aria_expanded_after_enter: after, panel_visible_after_enter: visible,
      enter_opens_panel: before === 'false' && after === 'true' && visible,
    }
    await ctx.close()
  }

  // Keyboard: the "Well logs" button is reached by Tab, shows a focus outline, and Enter opens the panel (aria-expanded false to true); the panel's Load box is
  // a real checkbox that Space ticks, which fetches and draws its curves.
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce')
    const isBtn = () => page.evaluate(() => document.activeElement?.getAttribute('aria-controls') === 'logs-panel')
    let reached = false, tabs = 0
    for (; tabs < 200 && !reached; tabs++) { await page.keyboard.press('Tab'); reached = await isBtn() }
    const focus = await page.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return { name: e.textContent, outline_style: c.outlineStyle, outline_width: c.outlineWidth, outline_colour: c.outlineColor, focus_visible: e.matches(':focus-visible') } })
    const before = await page.evaluate(() => document.activeElement.getAttribute('aria-expanded'))
    const panelBefore = await page.locator('#logs-panel').count()
    await page.keyboard.press('Enter')
    await page.waitForSelector('#logs-panel path[data-curve="PHIF"]', { timeout: 30000 }).catch(() => {})
    const after = await page.evaluate(() => document.querySelector('[aria-controls="logs-panel"]').getAttribute('aria-expanded'))
    const visible = await page.locator('#logs-panel').isVisible()
    const rhobBefore = await page.locator('#logs-panel path[data-curve="RHOB"]').count()
    let loadReached = false
    for (let i = 0; i < 40 && !loadReached; i++) { await page.keyboard.press('Tab'); loadReached = await page.evaluate(() => /^Load RHOB/.test(document.activeElement?.closest('label')?.textContent ?? '')) }
    if (loadReached) { await page.keyboard.press('Space'); await page.waitForSelector('#logs-panel path[data-curve="RHOB"]', { timeout: 30000 }).catch(() => {}) }
    const rhobAfter = await page.locator('#logs-panel path[data-curve="RHOB"]').count()
    results.keyboard_logs = {
      reached_by_tab: reached, tab_presses: tabs, button_text_when_focused: focus.name, focus_visible: focus.focus_visible,
      focus_outline: { style: focus.outline_style, width: focus.outline_width, colour: focus.outline_colour },
      aria_expanded_before: before, panel_in_dom_before: panelBefore > 0, aria_expanded_after_enter: after, panel_visible_after_enter: visible,
      enter_opens_panel: before === 'false' && after === 'true' && visible,
      load_box_reached_by_tab: loadReached, rhob_drawn_before_load: rhobBefore > 0, rhob_drawn_after_space: rhobAfter > 0,
    }
    await ctx.close()
  }

  // Keyboard (G4.5d): the model pressure checkbox is reached by Tab and ticked with Space; the report-step radio buttons are reached by Tab and changed with the arrow keys; the layer
  // select is reached by Tab. The "Model vs measured" button is reached by Tab and Enter opens its panel.
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce&tier=1')
    const focused = () => page.evaluate(() => { const e = document.activeElement; return { tag: e?.tagName, type: e?.getAttribute('type'), label: (e?.closest('label')?.textContent ?? '').trim(), controls: e?.getAttribute('aria-controls'), outline: e ? getComputedStyle(e).outlineStyle : null } })
    let boxReached = false, tabs = 0
    for (; tabs < 200 && !boxReached; tabs++) { await page.keyboard.press('Tab'); boxReached = (await focused()).label.startsWith('Model pressure (pilot)') }
    const legendBefore = await page.locator('[aria-label="Model pressure legend"]').count()
    await page.keyboard.press('Space')
    await page.waitForSelector('[aria-label="Model pressure legend"]', { timeout: 60000 }).catch(() => {})
    const legendAfter = await page.locator('[aria-label="Model pressure legend"]').count()
    await page.keyboard.press('Tab')
    const radio = await focused()
    const stepBefore = await page.evaluate(() => document.querySelector('input[name="sim-step"]:checked')?.value)
    await page.keyboard.press('ArrowDown')
    await page.waitForSelector('[data-sim-step]', { timeout: 30000 }).catch(() => {})
    await page.waitForTimeout(800)
    const stepAfter = await page.evaluate(() => document.querySelector('input[name="sim-step"]:checked')?.value)
    const shown = await page.evaluate(() => document.querySelector('[data-sim-step]')?.getAttribute('data-sim-step'))
    let selectReached = false
    for (let i = 0; i < 6 && !selectReached; i++) { await page.keyboard.press('Tab'); const f = await focused(); selectReached = f.tag === 'SELECT' && f.label.startsWith('Layer') }
    results.keyboard_sim = {
      checkbox_reached_by_tab: boxReached, tab_presses: tabs, layer_off_before_space: legendBefore === 0, layer_on_after_space: legendAfter > 0,
      step_radio_reached_by_tab: radio.type === 'radio', step_before: stepBefore, step_after_arrow: stepAfter, step_changed_by_arrow: stepBefore !== stepAfter && shown === stepAfter, layer_select_reached_by_tab: selectReached,
    }
    await ctx.close()
  }
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce')
    const isBtn = () => page.evaluate(() => document.activeElement?.getAttribute('aria-controls') === 'simchart-panel')
    let reached = false, tabs = 0
    for (; tabs < 200 && !reached; tabs++) { await page.keyboard.press('Tab'); reached = await isBtn() }
    const focus = await page.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return { name: e.textContent, outline_style: c.outlineStyle, outline_width: c.outlineWidth, focus_visible: e.matches(':focus-visible') } })
    const before = await page.evaluate(() => document.activeElement.getAttribute('aria-expanded'))
    await page.keyboard.press('Enter')
    await page.waitForSelector('#simchart-panel [data-chart="bhp"]', { timeout: 30000 }).catch(() => {})
    const after = await page.evaluate(() => document.querySelector('[aria-controls="simchart-panel"]').getAttribute('aria-expanded'))
    const charts = await page.locator('#simchart-panel svg[data-chart]').count()
    results.keyboard_simchart = { reached_by_tab: reached, tab_presses: tabs, button_text_when_focused: focus.name, focus_visible: focus.focus_visible, focus_outline: { style: focus.outline_style, width: focus.outline_width },
      aria_expanded_before: before, aria_expanded_after_enter: after, charts_drawn: charts, enter_opens_panel: before === 'false' && after === 'true' && charts === 6 }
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
const incomplete = Object.fromEntries(Object.entries(results.states).map(([s, v]) => [s, v.incomplete.map((i) => `${i.id}: ${i.in_field_lab} in lab, ${i.outside_field_lab} outside`)]))
const burialRatios = Object.fromEntries(Object.entries(results.burial_labels).map(([s, v]) => [s, Math.min(...v.map((l) => l.worst_ratio))]))
const logRatios = Object.fromEntries(Object.entries(results.log_labels).map(([s, v]) => [s, Math.min(...v.map((l) => l.worst_ratio))]))
for (const [s, v] of Object.entries(results.log_labels)) { const w = [...v].sort((a, b) => a.worst_ratio - b.worst_ratio)[0]; if (w && w.worst_ratio < 4.5) console.error(`log label below 4.5:1 in ${s}: ${w.track} "${w.text}" ${w.worst_ratio}`) }
const simRatios = Object.fromEntries(Object.entries(results.sim_chart_labels).map(([s, v]) => [s, Math.min(...v.map((l) => l.worst_ratio))]))
for (const [s, v] of Object.entries(results.sim_chart_labels)) { const w = [...v].sort((a, b) => a.worst_ratio - b.worst_ratio)[0]; if (w && w.worst_ratio < 4.5) console.error(`model-versus-measured label below 4.5:1 in ${s}: ${w.chart} "${w.text}" ${w.worst_ratio}`) }
const BANNER = 'Simulation model output — not measurement'
const bannerOk = Object.keys(results.sim_banner).length === 6 && Object.entries(results.sim_banner).every(([s, v]) => { const ok = v.some((b) => b.visible && b.text === BANNER); if (!ok) console.error(`simulation banner missing or hidden in ${s}`); return ok })
const ks = results.keyboard_sim, kc = results.keyboard_simchart
const simKeyboardOk = ks.checkbox_reached_by_tab && ks.layer_on_after_space && ks.step_radio_reached_by_tab && ks.step_changed_by_arrow && ks.layer_select_reached_by_tab && kc.reached_by_tab && kc.enter_opens_panel
const minLabel = Math.min(...Object.values(results.labels).flat().map((l) => l.worst_ratio))
console.log(JSON.stringify({ field_lab_violations: lab, incomplete, min_label_ratio: minLabel, min_burial_text_ratio: burialRatios, min_log_text_ratio: logRatios, min_sim_chart_text_ratio: simRatios, sim_banner_ok: bannerOk, keyboard_sim: results.keyboard_sim, keyboard_simchart: results.keyboard_simchart, keyboard: results.keyboard, keyboard_geology: results.keyboard_geology, keyboard_logs: results.keyboard_logs, persistence: results.persistence }))
if (lab.length || !bannerOk || minLabel < 4.5 || Math.min(...Object.values(burialRatios)) < 4.5 || Math.min(...Object.values(logRatios)) < 4.5 || Math.min(...Object.values(simRatios)) < 4.5 || !simKeyboardOk || !results.keyboard_logs.enter_opens_panel || !results.keyboard_logs.reached_by_tab || !results.keyboard_logs.rhob_drawn_after_space || !results.keyboard_geology.enter_opens_panel || !results.keyboard_geology.reached_by_tab || !results.keyboard.reached_by_tab || !results.keyboard.arrows_change_view || results.persistence.after_reload === results.persistence.initial) process.exitCode = 1
