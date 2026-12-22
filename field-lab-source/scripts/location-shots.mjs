// G4.5e screenshots of the location panel: node scripts/location-shots.mjs <outdir>. Also records what is fetched, and only after the panel is opened.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
const out = resolve(process.argv[2] ?? '.'), root = resolve(import.meta.dirname, '../..')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }
const srv = createServer((q, r) => {
  const p = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname))
  if (!p.startsWith(root + sep) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); r.end(); return }
  r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }); r.end(readFileSync(p))
}).listen(0, '127.0.0.1')
await new Promise((r) => srv.on('listening', r))
const base = `http://127.0.0.1:${srv.address().port}/field-lab/index.html?mode=drawing`
const b = await chromium.launch(), hosts = new Set(), late = []
for (const [name, opts, scheme] of [['desktop-light', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }, 'light'], ['desktop-dark', { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }, 'dark'], ['phone-light', devices['iPhone 13'], 'light']]) {
  const ctx = await b.newContext({ ...opts, colorScheme: scheme }), page = await ctx.newPage()
  let opened = false
  page.on('request', (r) => { const u = new URL(r.url()); if (opened && u.protocol.startsWith('http')) hosts.add(u.hostname); if (/\/location\./.test(u.pathname)) late.push(opened) })
  await page.goto(base); const btn = page.getByRole('button', { name: 'Location map' }); await btn.waitFor()
  await page.waitForLoadState('networkidle'); opened = true; await btn.click(); await page.waitForSelector('#loc-panel .fl-loc-src')
  await page.addStyleTag({ content: '.fl-side{max-height:none!important;overflow:visible!important}' })
  await page.locator('#loc-panel').screenshot({ path: `${out}/${name}.png` }); await ctx.close()
}
await b.close(); srv.close()
const rec = { hosts_contacted_after_opening: [...hosts], location_file_requested_only_after_opening: late.length === 3 && late.every(Boolean) }
writeFileSync(`${out}/requests.json`, JSON.stringify(rec, null, 1) + '\n'); console.log(rec)
