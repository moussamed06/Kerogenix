// G4 accessibility audit. Serves the repo root and drives Chromium (SwiftShader for WebGL).
// Usage: npm run build && npm i --no-save axe-core@4.14.1 && node scripts/a11y.mjs <out.json>
// axe-core is MPL-2.0, so it is installed for the run only and never added to package.json.
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { availableParallelism } from 'node:os'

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
const launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const browser = await launch()
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
const DESK = { viewport: { width: 1280, height: 900 } }
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }

const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

async function open(opts, theme, query, b = browser) {
  const ctx = await b.newContext({ ...opts, deviceScaleFactor: 1, bypassCSP: true }) // the page CSP blocks axe's injected script
  await ctx.addInitScript((t) => localStorage.setItem('pp-theme', t), theme)
  const page = await ctx.newPage()
  await page.goto(base + query, { waitUntil: 'domcontentloaded', timeout: 60000 }) // the 'load' event can starve while software GL renders; every state then waits for its own content
  if (query.includes('drawing')) await page.waitForSelector('.fl-draw svg', { timeout: 30000 })
  else await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
  if (query.includes('location=1')) await page.waitForSelector('#loc-panel .fl-loc-src', { timeout: 30000 })
  if (query.includes('call=')) await page.waitForSelector('[data-call-equinor]', { timeout: 30000 })
  if (query.includes('casing=1')) { // M2b: no address parameter opens it, so the audit opens the well panel, its casing drawing and the steel table by their buttons (F-11 B has the longest notes)
    await page.getByRole('button', { name: 'The seven wells' }).evaluate((e) => e.click()); await page.waitForSelector('[data-well-casing]', { timeout: 30000 })
    await page.locator('.fl-simk select').first().selectOption('F-11 B'); await page.locator('[data-well-casing="F-11 B"] > summary').evaluate((e) => e.click())
    await page.waitForSelector('[data-casing="F-11 B"]', { timeout: 30000 }); await page.locator('[data-well-casing] details > summary').evaluate((e) => e.click())
  }
  if (query.includes('completion=1')) { // M2c: opened by its button in the same way (F-11 B has straddles, and the most intervals with notes)
    await page.getByRole('button', { name: 'The seven wells' }).evaluate((e) => e.click()); await page.waitForSelector('[data-well-completion]', { timeout: 30000 })
    await page.locator('.fl-simk select').first().selectOption('F-11 B'); await page.locator('[data-well-completion="F-11 B"] > summary').evaluate((e) => e.click())
    await page.waitForSelector('[data-shots="F-11 B"]', { timeout: 30000 })
  }
  if (query.includes('geology=1')) await page.waitForSelector('#geo-panel [data-section="left-out"]', { timeout: 30000 })
  if (query.includes('layers=')) await page.waitForSelector('.fl-lg', { timeout: 30000 }) // the layers have loaded and their legend is drawn
  if (query.includes('sim=1')) await page.waitForSelector('[aria-label="Reservoir model legend"]', { timeout: 60000 }) // G4.5d: the reservoir model layer has loaded and its legend is drawn
  if (query.includes('simchart=1')) await page.waitForSelector('#simchart-panel [data-chart="bhp"]', { timeout: 30000 }) // G4.5d: the model-versus-measured charts are drawn
  if (query.includes('logs=1')) await page.waitForSelector('#logs-panel path[data-curve="PHIF"]', { timeout: 30000 }) // well logs panel: default layer (GR, PHIF) drawn
  if (query.includes('logwell=1')) { // M2d: a well that crosses the Hugin several times, with its extra tracks
    await page.locator('.fl-logs-sel select').selectOption('F-11 B'); await page.waitForSelector('.fl-logs-w[data-well="F-11 B"] path[data-curve="PHIF"]', { timeout: 30000 })
    await page.getByLabel('Load CALI, BS').check(); await page.getByLabel('Load ROP').check(); await page.waitForSelector('#logs-panel path[data-curve="ROP"]', { timeout: 30000 })
  }
  if (query.includes('logsall=1')) { // every track loaded
    for (const l of ['Load RHOB, NPHI', 'Load RT, RD', 'Load SW, VSH', 'Load KLOGH, KLOGH_NEW']) await page.getByLabel(l).check()
    for (const c of ['NPHI', 'RD', 'VSH', 'KLOGH_NEW']) await page.waitForSelector(`#logs-panel path[data-curve="${c}"]`, { timeout: 30000 })
  }
  await page.evaluate(() => document.fonts.ready.then(() => null)); await page.waitForTimeout(1500)
  return { ctx, page }
}

/**
 * Contrast of SVG text, measured from pixels. Full-page screenshots, one with the glyphs and two with their fill hidden (halo, grid and
 * lines kept); every label is cropped from the same set. A reading counts only if no label moved while the pair was taken each crop
 * really holds its label (shown and hidden differ) and the two hidden crops are the same (the page had finished repainting), so a reading from the wrong place fails the run instead of passing by luck.
 */
async function textContrast(page, sel, describe) {
  const measure = () => page.evaluate(([s, d]) => [...document.querySelectorAll(s)].map((t) => {
    const r = t.getBoundingClientRect()
    return { who: new Function('t', `return ${d}`)(t), txt: t.textContent, fill: getComputedStyle(t).fill, px: r.height, r: [r.x + scrollX, r.y + scrollY, r.width, r.height] }
  }), [sel, describe])
  const shoot = async () => (await page.screenshot({ fullPage: true, timeout: 60000 })).toString('base64')
  // For its first 9 s the 3D view draws without pause to test the device's speed. In software rendering that starves the screenshot (up to 21 s on one core, against 0.5 s after), so wait until it ends.
  await page.waitForFunction(() => { const c = document.querySelector('.fl-canvas'); return !c || c.dataset.probing === 'false' }, null, { timeout: 90000 })
  for (let attempt = 1; ; attempt++) {
    const items = await measure(), shown = await shoot()
    const style = await page.addStyleTag({ content: `${sel}{fill:transparent!important}` })
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    const hidden = await shoot(), again = await shoot()
    await style.evaluate((s) => s.remove())
    const still = JSON.stringify(items) === JSON.stringify(await measure())
    const crops = still && await page.evaluate(async ([a, b, b2, rects]) => {
      const ctx = await Promise.all([a, b, b2].map(async (b64) => {
        const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode()
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g
      }))
      return rects.map(([x, y, w, h]) => {
        const x0 = Math.floor(x), y0 = Math.floor(y), W = Math.max(1, Math.ceil(x + w) - x0), H = Math.max(1, Math.ceil(y + h) - y0)
        const [s, d, d2] = ctx.map((g) => g.getImageData(x0, y0, W, H).data), m = new Map(); let changed = 0, settled = true
        for (let k = 0; k < d.length; k += 4) {
          const key = `${d[k]},${d[k + 1]},${d[k + 2]}`; m.set(key, (m.get(key) || 0) + 1)
          if (d[k] !== s[k] || d[k + 1] !== s[k + 1] || d[k + 2] !== s[k + 2]) changed++
          if (d[k] !== d2[k] || d[k + 1] !== d2[k + 1] || d[k + 2] !== d2[k + 2]) settled = false
        }
        return { changed: settled && changed, colours: [...m.entries()].map(([k, n]) => [k.split(',').map(Number), n / (d.length / 4)]) }
      })
    }, [shown, hidden, again, items.map((it) => it.r)])
    const missed = still ? items.filter((it, i) => it.txt.trim() && !crops[i].changed).map((it) => it.txt) : ['the page moved']
    if (missed.length && attempt < 4) { await page.waitForTimeout(700); continue }
    if (missed.length) throw new Error(`${sel}: labels not found where they were measured, or not settled: ${missed.slice(0, 5).join(' | ')}`)
    return items.map((it, i) => {
      const fg = it.fill.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number)
      const worst = Math.min(...crops[i].colours.filter((c) => c[1] > 0.05).map((c) => ratio(fg, c[0])))
      return { ...it.who, text: it.txt, rendered_px: +it.px.toFixed(1), worst_ratio: +worst.toFixed(2) }
    })
  }
}
const wholePanel = (page) => page.addStyleTag({ content: '.fl-side,.fl-draw{max-height:none!important;overflow:visible!important}' }) // the whole panel in the page, so crops are real pixels
/** Drawing-mode labels. */
const labelContrast = async (page) => { await wholePanel(page); return textContrast(page, '.fl-draw svg text', '({})') }
/** The burial chart's text: ticks, axis titles, curve label. */
const burialContrast = async (page) => { await wholePanel(page); return textContrast(page, '.fl-bur-svg text', "({ well: t.closest('[data-well]')?.getAttribute('data-well'), kind: t.getAttribute('class') })") }
/** The two location maps' text. */
const locationContrast = async (page) => { await wholePanel(page); return textContrast(page, '.fl-loc-svg text', "({ map: t.closest('svg')?.getAttribute('aria-labelledby') })") }
/** The well-log tracks' text: depth ticks, axis title, Hugin pick labels, 'Not loaded'. */
const logsContrast = async (page) => { await wholePanel(page); await page.addStyleTag({ content: '.fl-logs-row{flex-wrap:wrap;width:auto!important}' }); // tracks that need a sideways scroll go on a second line, so that every label is in the picture
  return textContrast(page, '.fl-log-svg text', "({ track: t.closest('svg')?.getAttribute('data-track') ?? 'depth', kind: t.getAttribute('class') })") }
/** The model-versus-measured charts' text: ticks, axis titles. */
const simChartContrast = async (page) => { await wholePanel(page); return textContrast(page, '.fl-sc-svg text', "({ chart: `${t.closest('svg')?.getAttribute('data-well')}/${t.closest('svg')?.getAttribute('data-chart')}`, kind: t.getAttribute('class') })") }

/** The production charts' text and the plan of the wells. */
const productionContrast = async (page) => { await wholePanel(page); return textContrast(page, '#prod-panel svg text, .fl-plan svg text', "({ chart: t.closest('svg')?.getAttribute('aria-label')?.slice(0, 40) })") }

const results = { date: new Date().toISOString(), axe_core: axeVersion, tags: TAGS, states: {}, labels: {}, burial_labels: {}, log_labels: {}, sim_chart_labels: {}, production_labels: {}, location_labels: {}, sim_banner: {}, keyboard: null, keyboard_geology: null, keyboard_logs: null, keyboard_sim: null, keyboard_simchart: null, persistence: null }
try {
  const states = [
    ['desktop-light-3d', DESK, 'light', '?shot=1'], ['desktop-dark-3d', DESK, 'dark', '?shot=1'],
    ['desktop-dark-reduced', DESK, 'dark', '?shot=1&motion=reduce'],
    ['desktop-light-drawing', DESK, 'light', '?mode=drawing'], ['desktop-dark-drawing', DESK, 'dark', '?mode=drawing'],
    ['desktop-light-3d-thickness-faults', DESK, 'light', '?shot=1&layers=thickness,faults'],
    ['desktop-light-location', DESK, 'light', '?shot=1&location=1&motion=reduce'], ['desktop-dark-location', DESK, 'dark', '?shot=1&location=1&motion=reduce'], ['phone-light-location', PHONE, 'light', '?mode=drawing&location=1'],
    ['desktop-light-geology', DESK, 'light', '?shot=1&geology=1'], ['desktop-dark-geology', DESK, 'dark', '?shot=1&geology=1'],
    ['desktop-light-3d-gr', DESK, 'light', '?shot=1&layers=gr'], ['desktop-dark-3d-gr', DESK, 'dark', '?shot=1&layers=gr'],
    ['desktop-light-logs', DESK, 'light', '?shot=1&logs=1'], ['desktop-dark-logs', DESK, 'dark', '?shot=1&logs=1'],
    ['desktop-light-logs-all-tracks', DESK, 'light', '?shot=1&logs=1&logsall=1'], ['desktop-dark-logs-all-tracks', DESK, 'dark', '?shot=1&logs=1&logsall=1'],
    ['desktop-light-logs-f11b', DESK, 'light', '?shot=1&logs=1&logwell=1'], ['desktop-dark-logs-f11b', DESK, 'dark', '?shot=1&logs=1&logwell=1'], ['phone-light-logs-f11b', PHONE, 'light', '?shot=1&logs=1&logwell=1'],
    ['phone-light-logs', PHONE, 'light', '?shot=1&logs=1'], ['phone-dark-logs', PHONE, 'dark', '?shot=1&logs=1'], ['phone-light-3d-gr', PHONE, 'light', '?shot=1&layers=gr'],
    ['desktop-light-3d-sim', DESK, 'light', '?shot=1&sim=1&tier=1&motion=reduce'], ['desktop-dark-3d-sim', DESK, 'dark', '?shot=1&sim=1&tier=1&motion=reduce'],
    ['phone-light-3d-sim', PHONE, 'light', '?shot=1&sim=1&device=phone&tier=1&motion=reduce'],
    ['desktop-light-simchart', DESK, 'light', '?shot=1&simchart=1&motion=reduce'], ['desktop-dark-simchart', DESK, 'dark', '?shot=1&simchart=1&motion=reduce'],
    ['phone-light-simchart', PHONE, 'light', '?shot=1&simchart=1&motion=reduce'],
    ['phone-light-3d', PHONE, 'light', '?shot=1'], ['phone-light-drawing-geology', PHONE, 'light', '?mode=drawing&geology=1'], ['phone-dark-drawing', PHONE, 'dark', '?mode=drawing'],
    // G5: tour, production history, cards, questions, sources
    ['desktop-light-tour', DESK, 'light', '?shot=1&step=6&motion=reduce'], ['desktop-dark-tour', DESK, 'dark', '?shot=1&step=6&motion=reduce'], ['phone-light-tour', PHONE, 'light', '?mode=drawing&step=9'],
    ['phone-light-tour-try', PHONE, 'light', '?mode=drawing&tour=logs&step=6'], ['desktop-light-tour-build', DESK, 'light', '?mode=drawing&tour=build&step=3'], ['phone-dark-tour-build', PHONE, 'dark', '?mode=drawing&tour=build&step=8'], ['desktop-dark-tour-logs', DESK, 'dark', '?mode=drawing&tour=logs&step=5'], ['phone-light-tour-logs', PHONE, 'light', '?mode=drawing&tour=logs&step=7'],
    ['desktop-light-production', DESK, 'light', '?mode=drawing&production=1'], ['desktop-dark-production', DESK, 'dark', '?mode=drawing&production=1'], ['phone-dark-production', PHONE, 'dark', '?mode=drawing&production=1'],
    ['desktop-light-learn', DESK, 'light', '?mode=drawing&cards=1&check=1&sources=1'], ['desktop-dark-learn', DESK, 'dark', '?mode=drawing&cards=1&check=1&sources=1'], ['phone-light-learn', PHONE, 'light', '?mode=drawing&cards=1&check=1&sources=1'],
    // "You make the call": before and after the choice is shown
    ['desktop-light-call', DESK, 'light', '?mode=drawing&call=1&picks=1,12-18'], ['desktop-dark-call-shown', DESK, 'dark', '?mode=drawing&call=2&picks=1,12-18'], ['phone-light-call-shown', PHONE, 'light', '?mode=drawing&call=2&picks=20-31'], ['phone-dark-call', PHONE, 'dark', '?mode=drawing&call=1&picks=1'],
    ['desktop-light-casing', DESK, 'light', '?shot=1&casing=1&motion=reduce'], ['desktop-dark-casing', DESK, 'dark', '?shot=1&casing=1&motion=reduce'], ['phone-light-casing', PHONE, 'light', '?shot=1&casing=1&motion=reduce'],
    ['desktop-light-completion', DESK, 'light', '?shot=1&completion=1&motion=reduce'], ['desktop-dark-completion', DESK, 'dark', '?shot=1&completion=1&motion=reduce'], ['phone-light-completion', PHONE, 'light', '?shot=1&completion=1&motion=reduce'],
  ]
  // Up to three states at a time (one on a two-core CI machine, which three software-rendered pages overload), each lane in its own browser process: pages that share one browser disturb each other's full-page screenshots.
  const queue = [...states]
  await Promise.all(Array.from({ length: Math.max(1, Math.min(3, availableParallelism() - 1)) }, async () => { const lane = await launch(); try { for (let next = queue.shift(); next; next = queue.shift()) {
    const [name, opts, theme, q] = next
    const began = performance.now(), { ctx, page } = await open(opts, theme, q, lane)
    await page.addScriptTag({ content: axeSrc })
    const r = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS)
    const inLab = (n) => n.target.join(' ').startsWith('#main') || !/\.sb-|\.sd|#sb|\.eb-/.test(n.target.join(' '))
    results.states[name] = {
      passes: r.passes.length,
      violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => ({ target: n.target.join(' '), in_field_lab: inLab(n) })) })),
      // incomplete = axe could not decide (e.g. text over a canvas); counted per rule, split like the violations
      incomplete: r.incomplete.map((i) => ({ id: i.id, nodes: i.nodes.length, in_field_lab: i.nodes.filter((n) => inLab(n)).length, outside_field_lab: i.nodes.filter((n) => !inLab(n)).length })),
    }
    // Chart and map text is measured with the 3D view replaced by the drawing: the same panel, without a software-rendered canvas
    // that made full-page screenshots hang on GitHub's machine. axe, the banner and the keyboard checks stay on the 3D page.
    const flat = async (measure) => { if (!q.includes('shot=1')) return measure(page); const o = await open(opts, theme, q.replace('shot=1', 'mode=drawing'), lane); try { return await measure(o.page) } finally { await o.ctx.close() } }
    if (q.includes('drawing')) results.labels[name] = await labelContrast(page)
    if (q.includes('location=1')) results.location_labels[name] = await flat(locationContrast)
    if (q.includes('geology=1') && opts === DESK) results.burial_labels[name] = await flat(burialContrast)
    if (q.includes('logs=1') && opts === DESK) results.log_labels[name] = await flat(logsContrast)
    if (q.includes('production=1')) results.production_labels[name] = await flat(productionContrast)
    if (q.includes('simchart=1')) results.sim_chart_labels[name] = await flat(simChartContrast)
    // VD-13: every state that draws a model value shows the fixed banner, visible on screen, with its exact text
    if (q.includes('sim=1') || q.includes('simchart=1')) results.sim_banner[name] = await page.evaluate(() => [...document.querySelectorAll('[data-sim-banner]')].map((el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return { text: el.querySelector('b')?.textContent ?? '', visible: r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0 } }))
    await ctx.close(); console.log(`${name}: ${((performance.now() - began) / 1000).toFixed(1)} s`)
  } } finally { await lane.close() } }))
  console.log(`${states.length} states audited in ${Math.round(performance.now() / 1000)} s`)
  for (const k of ['states', 'labels', 'burial_labels', 'log_labels', 'sim_chart_labels', 'sim_banner']) results[k] = Object.fromEntries(states.filter(([n]) => n in results[k]).map(([n]) => [n, results[k][n]])) // file order, not finish order

  // Keyboard: Tab reaches the 3D view; arrows change the picture; Home restores it. Reduced motion keeps the scene still.
  // The quality is fixed (tier=1): otherwise a software-rendered machine can fail the start-up speed test and swap the 3D view for the drawing half-way.
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce&tier=1')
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

  // Keyboard (G4.5d): the reservoir model checkbox is reached by Tab and ticked with Space; the property select, the date slider (changed with the arrow keys), the Play button and the slice
  // select are reached by Tab. The "Model vs measured" button is reached by Tab and Enter opens its panel.
  {
    const { ctx, page } = await open(DESK, 'light', '?shot=1&motion=reduce&tier=1')
    const focused = () => page.evaluate(() => { const e = document.activeElement; return { tag: e?.tagName, type: e?.getAttribute('type'), label: (e?.closest('label')?.textContent ?? '').trim(), controls: e?.getAttribute('aria-controls'), outline: e ? getComputedStyle(e).outlineStyle : null } })
    let boxReached = false, tabs = 0
    for (; tabs < 200 && !boxReached; tabs++) { await page.keyboard.press('Tab'); boxReached = (await focused()).label.startsWith('Reservoir model (simulated)') }
    const legendBefore = await page.locator('[aria-label="Reservoir model legend"]').count()
    await page.keyboard.press('Space')
    await page.waitForSelector('[aria-label="Reservoir model legend"]', { timeout: 60000 }).catch(() => {})
    const legendAfter = await page.locator('[aria-label="Reservoir model legend"]').count()
    await page.keyboard.press('Tab')
    const prop = await focused() // the first control after the checkbox: Property
    let slider = null
    for (let i = 0; i < 4 && !slider; i++) { await page.keyboard.press('Tab'); const f = await focused(); if (f.type === 'range') slider = f }
    const valueText = () => page.evaluate(() => document.activeElement?.getAttribute('aria-valuetext'))
    const stepBefore = await valueText()
    await page.keyboard.press('ArrowLeft')
    await page.waitForSelector('[data-sim-step="324"]', { timeout: 30000 }).catch(() => {})
    const stepAfter = await valueText(), shown = await page.evaluate(() => document.querySelector('[data-sim-step]')?.getAttribute('data-sim-step'))
    await page.keyboard.press('Tab'); const play = await page.evaluate(() => document.activeElement?.textContent)
    await page.keyboard.press('Tab'); const show = await focused()
    // operate the rest with keys only: typing the first letters moves a select, Space presses the button
    const legend = (k) => page.evaluate((a) => document.querySelector('[data-sim-step]')?.getAttribute(a), k)
    const waitLegend = (k, v) => page.waitForFunction(([a, w]) => document.querySelector('[data-sim-step]')?.getAttribute(a) === w, [k, v], { timeout: 60000 }).then(() => true, () => false)
    const back = async (n) => { for (let i = 0; i < n; i++) await page.keyboard.press('Shift+Tab') }
    await page.keyboard.type('One layer'); await page.waitForTimeout(600); await page.keyboard.press('Tab')
    const sliceSel = await focused(), sliceValue = () => page.evaluate(() => document.activeElement?.value), s0 = await sliceValue()
    await page.keyboard.press('ArrowDown'); await page.waitForTimeout(300); const s1 = await sliceValue()
    await back(4); const cellsSel = await focused(); await page.keyboard.press('ArrowDown'); const cellsChanged = await waitLegend('data-sim-scope', '1')
    await back(1); await page.keyboard.type('Water'); const propChanged = await waitLegend('data-sim-prop', 'SWAT')
    for (let i = 0; i < 3; i++) await page.keyboard.press('Tab')
    const step0 = await legend('data-sim-step'); await page.keyboard.press('Space'); const playing = await page.evaluate(() => document.activeElement?.textContent)
    const advanced = await page.waitForFunction((v) => document.querySelector('[data-sim-step]')?.getAttribute('data-sim-step') !== v, step0, { timeout: 60000 }).then(() => true, () => false)
    results.keyboard_sim_operated = { slice_view_by_typing: sliceSel.label.startsWith('Layer K'), slice_index_changed_by_arrow: s0 !== s1, cells_select: cellsSel.label.startsWith('Cells'), cells_changed_by_arrow: cellsChanged, property_changed_by_typing: propChanged, play_pressed_by_space: playing === 'Pause', dates_advance: advanced }
    results.keyboard_sim = {
      checkbox_reached_by_tab: boxReached, tab_presses: tabs, layer_off_before_space: legendBefore === 0, layer_on_after_space: legendAfter > 0,
      property_select_reached_by_tab: prop.tag === 'SELECT' && prop.label.startsWith('Property'), date_slider_reached_by_tab: !!slider, step_before: stepBefore, step_after_arrow: stepAfter,
      step_changed_by_arrow: stepBefore !== stepAfter && shown === '324', play_button_reached_by_tab: play === 'Play dates', slice_select_reached_by_tab: show.tag === 'SELECT' && show.label.startsWith('Show'),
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
      aria_expanded_before: before, aria_expanded_after_enter: after, charts_drawn: charts, enter_opens_panel: before === 'false' && after === 'true' && charts === 15 }
    await ctx.close()
  }

  { // a panel closed while its file is still loading must load again when it is reopened
    const { ctx, page } = await open(DESK, 'light', '?mode=drawing')
    await page.route('**/location.*.json', async (r) => { await new Promise((f) => setTimeout(f, 1500)); await r.continue().catch(() => {}) })
    const b = page.locator('[aria-controls="loc-panel"]')
    await b.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await page.keyboard.press('Enter')
    results.reopen_while_loading = { maps_drawn: await page.waitForSelector('#loc-panel svg', { timeout: 20000 }).then(() => true, () => false) }
    await ctx.close()
  }

  { // "You make the call" by keyboard: open, tick, try to go past the limit, show, go back, close. The answer must stay hidden until it is asked for.
    const { ctx, page } = await open(DESK, 'light', '?mode=drawing'), focus = () => page.evaluate(() => document.activeElement?.id || document.activeElement?.textContent), r = {}
    const count = () => page.locator('[data-call-count]').textContent(), equinor = () => page.locator('[data-call-equinor]').getAttribute('data-call-equinor')
    await page.locator('#call-start').focus(); await page.keyboard.press('Enter'); await page.waitForSelector('[data-call-equinor]'); r.opens_on_heading = await focus() === 'call-h'
    const to = async (name) => { for (let k = 0; k < 60; k++) { await page.keyboard.press('Tab'); if (await focus() === name) return true } return false }
    await to('Shoot, and show me'); await page.keyboard.press('Enter'); r.asks_for_a_block = /Choose at least one block/.test(await count()) && await equinor() === 'hidden'
    await page.locator('.fl-call-pick input').first().focus()
    for (let k = 0; k < 18; k++) { await page.keyboard.press('Space'); if (k < 17) await page.keyboard.press('Tab') }
    r.stops_at_the_limit = /^18 of 18/.test(await count()) && await page.locator('.fl-call-pick input:not(:checked):not(:disabled)').count() === 0
    r.hidden_until_asked = await equinor() === 'hidden' && !/3,130\.7|five intervals|perforation file;/.test(await page.locator('#call-panel').textContent())
    r.reaches_shoot = await to('Shoot, and show me'); await page.keyboard.press('Enter'); await page.waitForTimeout(200); r.shows_and_moves_focus = await equinor() === 'shown' && await focus() === 'What happened'
    await to('Change my choice'); await page.keyboard.press('Enter'); await page.waitForTimeout(200); r.goes_back = await equinor() === 'hidden' && await focus() === 'Your turn' && /^18 of 18/.test(await count())
    await page.locator('.fl-call-top .btn').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200); r.close_returns_focus = await focus() === 'call-start' && await page.locator('#call-panel').count() === 0
    results.keyboard_call = r; await ctx.close()
  }

  results.keyboard_tours = {} // M2e: the two well tours by keyboard, in the same way
  for (const id of ['build', 'logs']) {
    const { ctx, page } = await open(DESK, 'light', '?mode=drawing')
    if (id === 'logs') { await page.locator('#tour-start-build').click(); await page.waitForTimeout(300); await page.keyboard.press('Escape'); await page.waitForTimeout(300) } // the other tour leaves F-14 chosen; this one must still show F-12
    await page.locator(`#tour-start-${id}`).focus(); await page.keyboard.press('Enter')
    const heads = []; let f12 = true, tried = false, early = 0
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(200)
      if (id === 'logs') f12 = f12 && await page.locator('.fl-tour select').first().inputValue() === 'F-12'
      if (id === 'logs' && i < 6) early += await page.locator('[data-log-shots]').count()
      heads.push(await page.evaluate(() => (document.activeElement?.id === 'tour-h' ? document.activeElement.textContent : null)))
      if (id === 'logs' && await page.locator('#tour-call').count()) { // the offer to try the exercise before the step that gives its answer: it opens on its heading and closing it comes back to the tour
        await page.locator('#tour-call').focus(); await page.keyboard.press('Enter'); await page.waitForSelector('[data-call-equinor]'); tried = await page.evaluate(() => document.activeElement?.id === 'call-h')
        await page.locator('.fl-call-top .btn').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200); tried = tried && await page.evaluate(() => document.activeElement?.id === 'tour-h')
      }
      let next = null
      for (let k = 0; k < 6 && !next; k++) { await page.keyboard.press('Tab'); const n = await page.evaluate(() => document.activeElement?.textContent); if (n === 'Next' || n === 'Finish') next = n }
      await page.keyboard.press('Enter'); if (next !== 'Next') break
    }
    await page.waitForTimeout(200)
    results.keyboard_tours[id] = { steps: heads.filter(Boolean).length, different: new Set(heads).size, finish_returns_focus: await page.evaluate((x) => document.activeElement?.id === `tour-start-${x}`, id), ...(id === 'logs' ? { always_f12: f12, exercise_offered: tried, answer_hidden_until_last_step: early === 0 } : {}) }
    await ctx.close()
  }

  { // G5: the whole tour by keyboard. Focus must move to each new heading; Finish returns it to the start button.
    const { ctx, page } = await open(DESK, 'light', '?mode=drawing')
    const start = page.locator('#tour-start'); await start.focus(); await page.keyboard.press('Enter')
    const heads = []
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(150)
      heads.push(await page.evaluate(() => (document.activeElement?.id === 'tour-h' ? document.activeElement.textContent : null)))
      let done = false
      for (let k = 0; k < 6; k++) { await page.keyboard.press('Tab'); const n = await page.evaluate(() => document.activeElement?.textContent); if (n === 'Next' || n === 'Finish') { done = n === 'Finish'; break } }
      await page.keyboard.press('Enter'); if (done) break
    }
    await page.waitForTimeout(150)
    const back = await page.evaluate(() => document.activeElement?.id)
    await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.press('Escape'); await page.waitForTimeout(150)
    const esc = await page.evaluate(() => document.activeElement?.id === 'tour-start' && !document.getElementById('tour'))
    // the month slider, a well choice, a card and a question, by keys
    await page.locator('[aria-controls="prod-panel"]').focus(); await page.keyboard.press('Enter'); await page.waitForSelector('#prod-panel svg')
    const slider = page.locator('.fl-time input[type=range]').first(), v0 = await slider.inputValue(); await slider.focus(); await page.keyboard.press('ArrowRight'); const v1 = await slider.inputValue()
    await page.locator('#prod-panel select').first().focus(); await page.keyboard.type('F-14'); await page.waitForTimeout(150); const who = await page.locator('#prod-panel select').first().inputValue()
    await page.locator('[aria-controls="cards-panel"]').focus(); await page.keyboard.press('Enter'); await page.locator('#cards-panel select').focus(); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150); const card = await page.locator('.fl-card').getAttribute('data-card')
    await page.locator('[aria-controls="check-panel"]').focus(); await page.keyboard.press('Enter'); await page.locator('#check-panel input').first().focus(); await page.keyboard.press('Space'); const answer = await page.locator('#check-panel [role=status]').first().textContent()
    results.keyboard_g5 = { tour_steps_with_focus_on_heading: heads.filter(Boolean).length, tour_different_headings: new Set(heads).size, tour_finish_returns_focus: back === 'tour-start', tour_escape_closes: esc, month_changed_by_arrow: v0 !== v1, well_chosen_by_typing: who === 'F-14', card_changed_by_arrow: card === 'fault', question_answered_by_space: /^Yes\./.test(answer ?? '') }
    await ctx.close()
  }

  // Persistence: the Reduced motion choice survives a reload.
  {
    const ctx = await browser.newContext(DESK)
    const page = await ctx.newPage()
    await page.goto(base + '?shot=1', { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.waitForSelector('.fl-canvas[data-ready="true"]', { timeout: 60000 })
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
const g5 = results.keyboard_g5 ?? {}, prodRatios = Object.fromEntries(Object.entries(results.production_labels).map(([s, v]) => [s, Math.min(...v.map((l) => l.worst_ratio))]))
const toursOk = results.keyboard_tours.build.steps === 8 && results.keyboard_tours.logs.steps === 7 && Object.values(results.keyboard_tours).every((t) => t.steps === t.different && t.finish_returns_focus && t.always_f12 !== false && t.exercise_offered !== false && t.answer_hidden_until_last_step !== false)
const g5Ok = toursOk && Object.values(results.keyboard_call).every(Boolean) && g5.tour_steps_with_focus_on_heading >= 8 && g5.tour_steps_with_focus_on_heading === g5.tour_different_headings && Object.values(g5).every(Boolean) && Math.min(...Object.values(prodRatios)) >= 4.5
const operated = g5Ok && Object.values(results.keyboard_sim_operated ?? { missing: false }).every(Boolean) && results.reopen_while_loading?.maps_drawn === true
const ks = results.keyboard_sim, kc = results.keyboard_simchart
const simKeyboardOk = ks.checkbox_reached_by_tab && ks.layer_on_after_space && ks.property_select_reached_by_tab && ks.date_slider_reached_by_tab && ks.step_changed_by_arrow && ks.play_button_reached_by_tab && ks.slice_select_reached_by_tab && kc.reached_by_tab && kc.enter_opens_panel
const locRatios = Object.fromEntries(Object.entries(results.location_labels).map(([s, v]) => [s, Math.min(...v.map((l) => l.worst_ratio))]))
const minLabel = Math.min(...Object.values(results.labels).flat().map((l) => l.worst_ratio))
console.log(JSON.stringify({ field_lab_violations: lab, incomplete, min_label_ratio: minLabel, min_burial_text_ratio: burialRatios, min_log_text_ratio: logRatios, min_sim_chart_text_ratio: simRatios, min_location_text_ratio: locRatios, min_production_text_ratio: prodRatios, keyboard_g5: g5, sim_banner_ok: bannerOk, keyboard_sim: results.keyboard_sim, keyboard_simchart: results.keyboard_simchart, keyboard: results.keyboard, keyboard_geology: results.keyboard_geology, keyboard_logs: results.keyboard_logs, persistence: results.persistence, keyboard_sim_operated: results.keyboard_sim_operated, reopen_while_loading: results.reopen_while_loading }))
if (!operated || lab.length || !bannerOk || minLabel < 4.5 || Math.min(...Object.values(burialRatios)) < 4.5 || Math.min(...Object.values(logRatios)) < 4.5 || Math.min(...Object.values(simRatios)) < 4.5 || Math.min(...Object.values(locRatios)) < 4.5 || !simKeyboardOk || !results.keyboard_logs.enter_opens_panel || !results.keyboard_logs.reached_by_tab || !results.keyboard_logs.rhob_drawn_after_space || !results.keyboard_geology.enter_opens_panel || !results.keyboard_geology.reached_by_tab || !results.keyboard.reached_by_tab || !results.keyboard.arrows_change_view || results.persistence.after_reload === results.persistence.initial) process.exitCode = 1
