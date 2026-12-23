// Browser checks of the Flow and Decide pages. Run by browser.mjs.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
export default function ({ t, ok, open, load, tab, save, tmp, axe }) {
  const stat = (p, l) => p.locator('.stat', { hasText: l }).first().locator('b')
  const ran = (p) => p.getByText('The results below belong to these inputs').waitFor({ timeout: 60000 })
  t('flow', async () => {
    const { p, errs, out, c } = await open(); await tab(p, 'Flow'); await ran(p)
    ok(await p.getByText('EDUCATIONAL MODEL').first().isVisible(), 'the model is called educational'); const rf = Number(await stat(p, 'Recovery factor').textContent()); ok(rf > 30 && rf < 71, `recovery is below the movable share (${rf}%)`)
    const bal = await p.getByText(/Balance error/).textContent(); ok(/oil \d\.\de-1\d|oil \d\.\de-9/.test(bal), bal.slice(0, 60))
    await p.screenshot({ path: resolve(tmp, 'flow.png'), fullPage: true })
    const s = p.locator('#when'), a = await p.locator('.map').last().getAttribute('class'); await s.focus(); await s.press('Home'); ok(await p.getByText('Water saturation after 0.0 years').isVisible(), `the map follows the time (${a})`)
    await p.getByLabel('Porosity', { exact: false }).first().fill('0.3'); ok(await p.getByText('The inputs have changed').isVisible(), 'old results are marked as old'); ok(await p.getByRole('button', { name: 'Keep this plan' }).isDisabled(), 'an outdated result cannot be kept')
    await p.getByLabel(/^Reservoir pressure/).fill('100'); await p.waitForTimeout(150); ok(await p.getByRole('alert').getByText('bubble point').first().isVisible(), 'a reservoir below the bubble point is refused'); await p.getByLabel(/^Reservoir pressure/).fill('300')
    await p.getByRole('button', { name: 'Remove I1' }).click(); await p.getByLabel('Permeability map').selectOption('channel'); ok(await p.getByText('SYNTHETIC permeability').isVisible(), 'an invented rock map says so')
    const m = p.locator('.mapbox svg').first(); await m.click({ position: { x: 100, y: 100 } }); ok((await p.getByLabel('Well pattern').inputValue()) === 'own', 'a click moves the chosen well')
    await p.getByRole('button', { name: 'Run the model' }).click(); await ran(p); ok((await p.getByRole('alert').count()) === 0, 'the changed case runs')
    for (const v of ['Water front', 'One well', 'Fluid and tank']) { await p.getByRole('button', { name: v }).click(); await p.locator('.chart path.ln').first().waitFor(); await p.screenshot({ path: resolve(tmp, `flow-${v.replace(/ /g, '-')}.png`), fullPage: true }) } ok(true, 'the three simple models draw')
    ok(errs.length === 0, `no script or security-policy errors ${errs.slice(0, 2).join(' | ')}`); ok(out.length === 0, 'nothing is sent anywhere'); await c.close()
  })
  for (const theme of ['light', 'dark']) t(`accessibility with plans, ${theme}`, async () => {
    const { p, c } = await open({ axe: true, ctx: { colorScheme: theme } }); await p.evaluate((q) => document.documentElement.setAttribute('data-theme', q), theme); await p.addScriptTag({ content: axe }); await tab(p, 'Decide'); await p.getByRole('button', { name: 'Run four ready plans' }).click(); await p.locator('.torn').waitFor({ timeout: 90000 })
    for (const q of ['Decide', 'Report']) { await tab(p, q); await p.waitForTimeout(300); const r = await p.evaluate(() => axe.run('#app', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })); ok(r.violations.length === 0, `${q}, with plans: ${r.violations.map((v) => `${v.id} ${v.nodes[0].target} ${v.nodes[0].failureSummary?.slice(0, 160)}`).join('; ') || 'no WCAG A or AA violations'}`) }
    await tab(p, 'Flow'); for (const v of ['Water front', 'One well', 'Fluid and tank']) { await p.getByRole('button', { name: v }).click(); await p.waitForTimeout(200); const r = await p.evaluate(() => axe.run('#app', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })); ok(r.violations.length === 0, `${v}: ${r.violations.map((q) => `${q.id} ${q.nodes[0].target}`).join('; ') || 'no WCAG A or AA violations'}`) }
    await c.close()
  })
  t('phone, the main tasks', async () => {
    const { p, errs, c } = await open({ ctx: { viewport: { width: 390, height: 844 }, hasTouch: true } }), wide = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    await load(p, 'log:F-12'); await tab(p, 'Rock'); await p.getByRole('button', { name: 'Use these values in Flow' }).tap(); await ran(p); await p.locator('.mapbox svg').first().tap({ position: { x: 80, y: 80 } }); ok((await p.getByLabel('Well pattern').inputValue()) === 'own', 'a tap moves a well'); await p.getByRole('button', { name: 'Run the model' }).tap(); await p.waitForTimeout(100); await ran(p); await p.getByRole('button', { name: 'Keep this plan' }).tap(); ok((await wide()) <= 0, 'Flow fits the width')
    await tab(p, 'Decide'); await p.getByRole('button', { name: 'Run four ready plans' }).tap(); await p.locator('.torn').waitFor({ timeout: 90000 }); await p.waitForFunction(() => !/running|not run yet/.test(document.querySelector('.cmp').textContent), null, { timeout: 90000 }); ok((await wide()) <= 0, 'Decide with five plans fits the width'); await p.screenshot({ path: resolve(tmp, 'phone-decide.png'), fullPage: true }); await tab(p, 'Report'); await p.getByRole('heading', { name: 'Decision', exact: true }).waitFor(); ok((await wide()) <= 0, 'the full report fits the width'); ok(errs.length === 0, 'no script errors'); await c.close()
  })
  t('from the well to the decision', async () => {
    const { p, errs, c } = await open(); await load(p, 'log:F-12'); await tab(p, 'Rock'); await p.getByRole('button', { name: 'Use these values in Flow' }).click(); await ran(p)
    ok((await p.getByLabel('Net thickness').inputValue()) === '71.94', `net pay of F-12 arrives in Flow (${await p.getByLabel('Net thickness').inputValue()})`); ok(await p.getByText(/come from .*F-12/).isVisible(), 'Flow names the well the rock came from'); await p.getByLabel('Name of this plan').fill('F-12 rock'); await p.getByRole('button', { name: 'Keep this plan' }).click()
    await tab(p, 'Decide'); await p.getByRole('button', { name: 'Run four ready plans' }).click(); await p.locator('.cmp').waitFor(); await p.waitForFunction(() => !/running|not run yet/.test(document.querySelector('.cmp').textContent), null, { timeout: 90000 })
    ok((await p.locator('.cmp thead th').count()) === 6, 'five plans stand side by side'); const npv = async () => (await p.locator('.cmp tr.main td').allTextContents()).map((q) => Number(q.replace(/,/g, '').replace('−', '-'))); const a = await npv(); ok(a.every(Number.isFinite), `net present values: ${a.join(', ')}`)
    await p.getByRole('button', { name: 'Also vary the rock' }).click(); await p.locator('.torn').getByText('Permeability').waitFor({ timeout: 90000 }); ok(true, 'the sensitivity includes the rock'); await p.screenshot({ path: resolve(tmp, 'decide.png'), fullPage: true })
    await p.getByLabel(/^Oil price/).first().fill('35'); await p.waitForTimeout(200); const b = await npv(); ok(b.every((v, i) => v < a[i]), 'a lower price lowers every value')
    const f = await save(p, 'Save study'), o = JSON.parse(readFileSync(f, 'utf8')); ok(o.plans.length === 5 && o.econ.price === 35, 'the study file holds plans and prices'); await p.getByLabel(/^Oil price/).first().fill('70'); await p.locator('input[accept*=json]').setInputFiles(f); await p.getByText('Results are not in the file').waitFor(); ok((await p.getByLabel(/^Oil price/).first().inputValue()) === '35', 'opening it brings the inputs back'); await p.getByRole('button', { name: /waiting plans/ }).click(); await p.waitForFunction(() => !/running|not run yet/.test(document.querySelector('.cmp').textContent), null, { timeout: 90000 }); const d = await npv(); ok(d.every((v, i) => v === b[i]), 'and the plans run to the same values')
    await tab(p, 'Flow'); await p.getByLabel('Net thickness').fill('20'); ok((await p.getByText(/come from .*F-12/).count()) === 0, 'a typed value is no longer credited to the well'); await tab(p, 'Report'); await p.getByRole('heading', { name: 'Decision', exact: true }).waitFor(); ok(await p.getByText('results of an earlier run').isVisible(), 'the report says when the run is older than the inputs'); ok(await p.getByRole('heading', { name: 'Decision', exact: true }).isVisible(), 'the report has the decision'); await p.screenshot({ path: resolve(tmp, 'report2.png'), fullPage: true })
    ok(errs.length === 0, `no script errors ${errs.slice(0, 2).join(' | ')}`); await c.close()
  })
}
