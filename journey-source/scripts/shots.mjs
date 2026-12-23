// Contact sheet of the route: node scripts/shots.mjs <outdir> [view] [desktop|phone] u u u ...   (gas:3.5 or water:1.2 for the other routes)
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
const { chromium } = createRequire(import.meta.url)('playwright')
const [out, view, dev, ...us] = process.argv.slice(2), port = 8850 + Math.floor(Math.random() * 100)
const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: 'dist', stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 600))
const lanes = us.map((u) => u); let info = []
try { await Promise.all([0].map(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const p = await (await b.newContext(dev === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1000, height: 620 } })).newPage(); p.on('pageerror', (e) => console.log('ERR', String(e))); p.on('console', (m) => m.type() === 'error' && console.log(m.text()))
  await p.goto(`http://127.0.0.1:${port}/journey.html?u=0&view=${view}&stats=1&${process.env.Q ?? ""}`); await p.waitForSelector('canvas[data-ready]')
  for (let u = lanes.shift(); u !== undefined; u = lanes.shift()) { if (u.startsWith('!')) { await p.evaluate(u.slice(1)); continue } const [at, route] = u.split(':').reverse(); await p.evaluate(([r, n]) => window.__go(r, n), [route ?? 'oil', Number(at)]); await p.waitForTimeout(1500); info.push(u + ':' + await p.evaluate(() => { const i = window.__r.info.render; return i.calls + '/' + i.triangles })); await p.screenshot({ path: `${out}/${view}-${dev}-${u.replace(':', '-')}.png` }) }
  await b.close() })) } finally { srv.kill() }
console.log(info.sort().join('  '))
