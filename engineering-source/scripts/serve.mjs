// A small static server for the repository root, so the built page finds ../assets and ../field-lab/data.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
const root = resolve(import.meta.dirname, '../..'), T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' }
export const serve = () => new Promise((ok) => { const s = createServer(async (q, r) => { const p = resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(root + sep)) { r.writeHead(403).end(); return } try { const b = await readFile(p); r.writeHead(200, { 'content-type': T[extname(p)] ?? 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end() } }); s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/engineering/index.html`, close: () => s.close() })) })
