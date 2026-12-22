// Writes the website page ../journey/: index.html (site page, words and sources) and stage.html (the 3D journey in its frame).
import { createHash } from 'node:crypto'
import { copyFileSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { build, createServer } from 'vite'
process.chdir(new URL('..', import.meta.url).pathname)
const out = '../journey/', read = (f) => readFileSync(f, 'utf8'), sha = (t) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const policy = (scripts, extra) => `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src ${["'self'", ...scripts].join(' ')}; ${extra}; connect-src 'self'; worker-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'">`
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`expected once: ${a}`); return s.replace(a, () => b) }

await build({ mode: 'site', logLevel: 'warn', build: { outDir: out, emptyOutDir: true } })
renameSync(out + 'index.html', out + 'stage.html')
let st = read(out + 'stage.html').replace(/<meta name="claude:search"[^>]*>\n?/, '')
st = once(st, '<head>', `<head>\n${policy([], "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:")}\n<meta name="robots" content="noindex">\n<link rel="canonical" href="https://kerogenix.vercel.app/journey/index.html">\n<link rel="icon" href="../favicon.svg" type="image/svg+xml">`)
writeFileSync(out + 'stage.html', st)

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error' })
const { ROUTES } = await vite.ssrLoadModule('/src/routes.ts'), { NOTES } = await vite.ssrLoadModule('/src/notes.ts')
await vite.close()
// a note belongs to the stop where its label first appears; notes shared by routes stay with the oil
const first = {}, home = {}
for (const r of Object.values(ROUTES)) for (const [k, u] of [...r.tags.filter((t) => t.note).map((t) => [t.note, t.from]), ...r.parts.map((q) => [q[0], q[3]])]) if ((home[k] ??= r.id) === r.id) first[k] = Math.min(first[k] ?? 99, u)
const missing = Object.keys(NOTES).filter((k) => !(k in first)); if (missing.length) throw new Error('notes without a place: ' + missing)
const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`
const note = (n) => `<dt>${esc(n.name)}</dt><dd>${esc(n.what)}</dd>` + (n.value ? `<dd>${esc(n.value[0])}: ${esc(n.value[1])}.</dd>` : '') + (n.source ? `<dd>Source: ${link(n.source[1], n.source[0])}</dd>` : '') + (n.lesson ? `<dd>Lesson: ${link('../' + n.lesson[1], n.lesson[0])}</dd>` : '')
const list = (r) => { const at = (u) => Math.min(r.n - 1, Math.floor(u)), id = r.id === 'oil' ? 'stop' : r.id; return r.stops.map((name, i) => {
  const ids = Object.keys(NOTES).filter((k) => home[k] === r.id && at(first[k]) === i).sort((a, b) => first[a] - first[b])
  return `<li id="${id}-${i + 1}"><div><h3><span class="n">${i + 1}</span>${esc(name)}</h3><a class="jr-go" data-route="${r.id}" data-stop="${i + 1}" href="stage.html?${r.id === 'oil' ? '' : `route=${r.id}&amp;`}u=${i}">Watch this stop<span class="vh">: ${esc(name)}</span></a></div><div><p class="tale">${r.captions.filter((c) => at(c.u) === i).map((c) => esc(c.text)).join(' ')}</p>` +
    (ids.length ? `<details><summary>Equipment notes (${ids.length})</summary><dl>${ids.map((k) => note(NOTES[k])).join('\n')}</dl></details>` : '') + '</div></li>'
}).join('\n') }
const seen = new Map(); for (const n of Object.values(NOTES)) if (n.source) seen.set(n.source[1], n.source[0])
// the menu is the site's own, taken from the template so that it never drifts
const nav = /<nav class="top"[\s\S]*?<\/nav>/.exec(read('../_template.html'))[0].replace(/ aria-current="page"/g, '').replace(/href="(?!https?:|#|\.\.\/)/g, 'href="../').replace('href="../journey/index.html"', 'href="index.html" aria-current="page"')
let p = read('page.html')
p = once(p, '<!--NAV-->', nav); for (const r of Object.values(ROUTES)) p = once(p, `<!--${r.id.toUpperCase()}-->`, list(r)); p = once(p, '<!--SOURCES-->', [...seen].map(([u, t]) => `<li><span>${link(u, t)}</span></li>`).join('\n'))
const inline = [...p.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => sha(m[1])), on = [...new Set([...read('../assets/js/petropath.js').matchAll(/ on[a-z]+="([^"]*)"/g)].map((m) => m[1].replace(/\\'/g, "'")))]
p = once(p, '<head>', `<head>\n${policy([...inline, ...(on.length ? ["'unsafe-hashes'", ...on.map(sha)] : [])], "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; frame-src 'self'")}`)
writeFileSync(out + 'index.html', p)
for (const f of ['page.css', 'page.js', 'share.jpg']) copyFileSync('site/' + f, out + f)
copyFileSync('node_modules/three/LICENSE', out + 'three-license.txt')
console.log(`journey page: ${Object.values(ROUTES).map((r) => `${r.n} ${r.id}`).join(' + ')} stops, ${Object.keys(NOTES).length} notes, ${seen.size} sources`)
