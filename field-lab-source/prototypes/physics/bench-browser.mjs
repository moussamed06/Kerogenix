// Serves dist/ and runs the prototype in Chromium (Playwright from the container's global install).
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')
const srv = spawn('python3', ['-m', 'http.server', '8790', '--bind', '127.0.0.1', '--directory', 'dist'], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 800))
const b = await chromium.launch(); const p = await b.newPage()
await p.goto('http://127.0.0.1:8790/'); await p.waitForFunction(() => window.__RESULTS__, null, { timeout: 600000 })
const res = await p.evaluate(() => window.__RESULTS__)
res.transfer = await p.evaluate(() => performance.getEntriesByType('resource').map((r) => ({ name: r.name.split('/').pop(), bytes: r.transferSize })))
writeFileSync(process.argv[2] || 'browser.json', JSON.stringify(res, null, 1)); await b.close(); srv.kill()
