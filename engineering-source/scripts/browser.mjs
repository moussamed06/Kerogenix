// Browser checks of the built page, in Chromium by default (BROWSER=firefox or webkit for the others).
// Needs Playwright, and axe-core installed with: npm i --no-save axe-core@4.14.1
import { AsyncLocalStorage } from 'node:async_hooks'
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { serve } from './serve.mjs'
const require = createRequire(import.meta.url), pw = require('playwright'), axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const fx = (f) => resolve(import.meta.dirname, '../reference/fixtures', f), tmp = resolve(import.meta.dirname, '../shots'); mkdirSync(tmp, { recursive: true })
const s = await serve(), kind = process.env.BROWSER ?? 'chromium', b = await pw[kind].launch(); let fail = 0, n = 0
const buf = new AsyncLocalStorage(), say = (...a) => buf.getStore()?.push(a.join(' '))
const ok = (c, t) => { n++; if (!c) fail++; say(`${c ? 'ok  ' : 'FAIL'} ${t}`) }
const open = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, bypassCSP: !!o.axe, acceptDownloads: true, ...o.ctx }), p = await c.newPage(), errs = [], out = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('request', (r) => { if (r.method() !== 'GET') out.push(r.url()) }); if (o.dict) await p.route(/\/assets\/[a-z]{2}-[^/]*\.json$/, (r) => r.fulfill({ contentType: 'application/json', body: o.dict })); await p.goto(o.lang ? s.url.replace('/engineering/', `/${o.lang}/engineering/`) : s.url); return { c, p, errs, out } }
const tab = (p, t) => p.getByRole('tab', { name: t, exact: true }).click()
const load = async (p, v) => { await p.getByLabel('Ready-made example').selectOption(v); await p.getByRole('button', { name: 'Load the example' }).click(); await p.locator('.sets li.on').waitFor({ timeout: 30000 }) }
const save = async (p, name) => { const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name }).first().click()]); const f = resolve(tmp, d.suggestedFilename()); await d.saveAs(f); return f }
export const T = []
const t = (name, f) => T.push([name, f])

t('logs, rock, report', async () => {
  const { p, errs, out, c } = await open(); await load(p, 'log:F-12')
  ok(await p.getByText('The checks only report').isVisible(), 'checks are shown')
  const csv = readFileSync(await save(p, 'Export as CSV'), 'utf8'); ok(csv.includes('Equinor') && csv.split('\r\n').length > 25899, 'CSV export carries the credit and every row')
  await tab(p, 'Rock'); const pay = p.locator('.stat', { hasText: 'Net pay' }).locator('b'); await pay.waitFor(); const v = await pay.textContent(); ok(v === '71.9', `F-12 net pay is 71.9 m (${v})`)
  await p.getByLabel('Water saturation, at most').fill('0.1'); await p.waitForTimeout(200); ok(Number(await pay.textContent()) < 71.9, 'a stricter cutoff gives less pay')
  await p.getByLabel(/^Clean sand line/).fill('500'); await p.waitForTimeout(200); ok(await p.getByRole('alert').isVisible(), 'impossible lines are refused with a reason'); await p.getByLabel(/^Clean sand line/).fill('30'); await p.getByLabel('Water saturation, at most').fill('0.5')
  await p.getByLabel('Units').selectOption('field'); await p.waitForTimeout(200); ok((await pay.textContent()) === '236', `field units: ${await pay.textContent()} ft`); await p.getByLabel('Units').selectOption('metric')
  await p.getByRole('button', { name: 'Make a synthetic practice core' }).click(); ok(await p.getByText('SYNTHETIC.').first().isVisible(), 'the practice core is marked synthetic')
  await p.getByLabel('m, cementation').fill('2.1'); const st = await save(p, 'Save study'); await p.getByLabel('m, cementation').fill('1.7'); await p.locator('input[accept*=json]').setInputFiles(st); await p.getByText('Study opened').waitFor(); ok((await p.getByLabel('m, cementation').inputValue()) === '2.1', 'a saved study gives the parameters back')
  writeFileSync(resolve(tmp, 'bad.json'), '{"format":"x"}'); await p.locator('input[accept*=json]').setInputFiles(resolve(tmp, 'bad.json')); await p.getByText('not a Kerogenix study').waitFor(); ok(true, 'a foreign JSON file is refused')
  await tab(p, 'Report'); await p.getByRole('heading', { name: 'Engineering study' }).waitFor(); ok(await p.getByText('Otoo and Hodgetts').first().isVisible(), 'the report lists the sources')
  ok(errs.length === 0, `no script or security-policy errors ${errs.slice(0, 2).join(' | ')}`); ok(out.length === 0, 'nothing is sent anywhere'); await c.close()
})
t('own files', async () => {
  const { p, errs, c } = await open(), file = p.locator('#file'), put = async (f) => { await file.setInputFiles(f); await p.waitForTimeout(700) }
  await put(fx('v2_wrap.las')); ok(await p.getByRole('heading', { name: 'Teaching well No. 1' }).isVisible(), 'a wrapped LAS file opens')
  await put([fx('OPM.SMSPEC'), fx('OPM.UNSMRY')]); ok(await p.getByRole('heading', { name: 'OPM', exact: true }).isVisible(), 'an Eclipse summary pair opens')
  await put(fx('OPM.SMSPEC')); ok(await p.getByText('.UNSMRY file of the same case').isVisible(), 'half a pair is refused with a reason')
  const w = (name, t) => { const f = resolve(tmp, name); writeFileSync(f, t); return f }
  await put(w('empty.las', '')); ok(await p.getByText('empty.las: The file is empty').isVisible(), 'an empty file is refused')
  await put(w('x.csv', 'Depth (m),<img src=x onerror=alert(1)>,GR (API)\n1,2,50\n2,3,60\n3,4,55\n')); ok((await p.locator('#app img').count()) === 0, 'HTML in a header stays text')
  await put(w('evil.csv', 'Depth (m),=HYPERLINK("x")\n1,2\n2,3\n')); const e = readFileSync(await save(p, 'Export as CSV'), 'utf8'); ok(!/(^|,|")=HYPER/m.test(e), 'an exported header cannot run as a formula')
  const N = 200000; let big = '~V\n VERS. 2.0 :\n WRAP. NO :\n~W\n NULL. -999.25 :\n WELL. Big :\n~C\n DEPT.M :\n GR.API :\n RHOB.G/C3 :\n NPHI.V/V :\n RT.OHMM :\n~A\n'; const rows = []; for (let i = 0; i < N; i++) rows.push(`${(i * 0.1).toFixed(1)} ${(60 + 30 * Math.sin(i / 50)).toFixed(3)} ${(2.3 + 0.1 * Math.cos(i / 70)).toFixed(4)} 0.2${i % 10} ${(10 + (i % 90)).toFixed(2)}`)
  const f = w('big.las', big + rows.join('\n')), t0 = Date.now(); await file.setInputFiles(f); await p.getByRole('heading', { name: 'Big' }).waitFor({ timeout: 60000 }); say(`     200,000 rows, ${(readFileSync(f).length / 1e6).toFixed(1)} MB, open in ${Date.now() - t0} ms`); ok(Date.now() - t0 < 15000, 'a large file opens')
  ok(errs.length === 0, `no script errors ${errs.slice(0, 2).join(' | ')}`); await c.close()
})
for (const theme of ['light', 'dark']) t(`pore picture, ${theme}`, async () => {
  const { p, c } = await open({ ctx: { colorScheme: theme } }); await p.evaluate((q) => document.documentElement.setAttribute('data-theme', q), theme); await load(p, 'log:F-12'); await tab(p, 'Rock'); await p.waitForTimeout(500)
  const r = await p.evaluate(() => { const e = document.querySelector('.pore canvas'), d = e.getContext('2d').getImageData(0, 0, e.width, e.height).data, m = {}; for (let i = 0; i < d.length; i += 4) { const k = `rgb(${d[i]}, ${d[i + 1]}, ${d[i + 2]})`; m[k] = (m[k] ?? 0) + 4 / d.length } return { key: [...document.querySelectorAll('.pore .key rect')].map((q) => m[getComputedStyle(q).fill] ?? 0), n: Object.keys(m).length, text: document.querySelector('.pore .cn').textContent } })
  const [phi, sw, vsh] = [...r.text.matchAll(/\(([\d.]+)%\)/g)].map((q) => q[1] / 100), [grain, clay, water, oil] = r.key
  ok(r.n === 4 && Math.abs(water + oil - phi) < 0.01 && Math.abs(water / (water + oil) - sw) < 0.02 && Math.abs(clay / (clay + grain) - vsh) < 0.02, `the picture has the colours of its key in the stated shares: pore ${(water + oil).toFixed(3)} of ${phi}, water ${(water / (water + oil)).toFixed(3)} of ${sw}, clay ${(clay / (clay + grain)).toFixed(3)} of ${vsh}`); await c.close()
})
t('phone', async () => {
  const { p, errs, c } = await open({ ctx: { viewport: { width: 390, height: 844 } } }); await load(p, 'log:F-12')
  for (const q of (await p.getByRole('tab').allTextContents())) { await tab(p, q); await p.waitForTimeout(400); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(o <= 0, `${q}: no sideways scrolling of the page (${o})`) }
  await p.screenshot({ path: resolve(tmp, 'phone.png'), fullPage: true }); ok(errs.length === 0, 'no script errors'); await c.close()
})
for (const theme of ['light', 'dark']) t(`accessibility, ${theme}`, async () => {
  const { p, c } = await open({ axe: true, ctx: { colorScheme: theme } }); await p.evaluate((q) => document.documentElement.setAttribute('data-theme', q), theme); await load(p, 'log:F-12'); await p.addScriptTag({ content: axe })
  for (const q of (await p.getByRole('tab').allTextContents())) { await tab(p, q); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('#app details').forEach((d) => { d.open = true })); const r = await p.evaluate(() => axe.run('#app', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })); ok(r.violations.length === 0, `${q}: ${r.violations.map((v) => `${v.id} ×${v.nodes.length} ${v.nodes[0].target} ${v.nodes[0].failureSummary?.slice(0, 160)}`).join('; ') || 'no WCAG A or AA violations'}`) }
  await c.close()
})
for (const f of ['browser-flow.mjs', 'browser-lang.mjs']) (await import(resolve(import.meta.dirname, f))).default({ t, ok, open, load, tab, save, tmp, axe })
// The groups do not depend on each other, so they run at the same time, each in its own browser context.
await Promise.all(T.filter(([q]) => !process.env.ONLY || q.includes(process.env.ONLY)).map(([name, f]) => buf.run([], async () => { try { await f() } catch (e) { fail++; say('FAIL', name, String(e.message).slice(0, 600)) } console.log([`# ${name}`, ...buf.getStore()].join('\n')) })))
await b.close(); s.close(); console.log(`${n - fail} of ${n} checks passed in ${kind}`); process.exit(fail ? 1 : 0)
