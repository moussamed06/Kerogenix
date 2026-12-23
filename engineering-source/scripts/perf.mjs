// Times of the closing report. Run alone, after a build: NODE_PATH=$(npm root -g) node scripts/perf.mjs
import { createRequire } from 'node:module'
import { serve } from '../scripts/serve.mjs'
const pw = createRequire(import.meta.url)('playwright'), s = await serve(), b = await pw.chromium.launch(); console.log(b.version())
for (const k of [1, 4]) { const p = await b.newPage(), c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: k }); let t = Date.now(); await p.goto(s.url); await p.getByRole('tab', { name: 'Data' }).waitFor(); const a = Date.now() - t; await p.getByLabel('Ready-made example').selectOption('log:F-12'); t = Date.now(); await p.getByRole('button', { name: 'Load the example' }).click(); await p.locator('.sets li.on').waitFor(); const l = Date.now() - t; t = Date.now(); await p.getByRole('tab', { name: 'Rock' }).click(); await p.locator('.stat').first().waitFor(); console.log(`CPU /${k}: page ready ${a} ms, F-12 loaded ${l} ms, Rock calculated and drawn ${Date.now() - t} ms`) }

const p = await b.newPage(); await p.goto(s.url + '#flow'); const done = () => p.getByText('The results below belong').waitFor({ timeout: 120000 }); await done()
for (const n of ['15', '25', '40']) for (const m of ['even', 'channel']) { await p.getByLabel('Cells along the longer side').selectOption(n); await p.getByLabel('Permeability map').selectOption(m); await p.getByRole('button', { name: 'Run the model' }).click(); await p.waitForTimeout(60); await done(); console.log(n, m, (await p.getByText(/Balance error/).textContent()).replace(/.*place\. /, '')) }
await b.close(); s.close()
