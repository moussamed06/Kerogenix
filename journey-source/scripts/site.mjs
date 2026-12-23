// Writes the website page ../journey/: index.html (site page, words and sources), stage.html (the 3D journey in its frame) and the class sheet with its key; then the same pages in the other languages.
// `node scripts/site.mjs --words` only writes site/words.en.json: every text that needs a translation.
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { build, createServer } from 'vite'
process.chdir(new URL('..', import.meta.url).pathname)
const out = '../journey/', read = (f) => readFileSync(f, 'utf8'), sha = (t) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const policy = (scripts, extra) => `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src ${["'self'", ...scripts].join(' ')}; ${extra}; connect-src 'self'; worker-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'">`
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`expected once: ${a}`); return s.replace(a, () => b) }

const only = process.argv.includes('--words')
if (!only) {
await build({ mode: 'site', logLevel: 'warn', build: { outDir: out, emptyOutDir: true } })
renameSync(out + 'index.html', out + 'stage.html')
let st = read(out + 'stage.html').replace(/<meta name="claude:search"[^>]*>\n?/, '')
st = once(st, '<head>', `<head>\n${policy([], "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:")}\n<meta name="robots" content="noindex">\n<link rel="canonical" href="https://www.kerogenix.site/journey/index.html">\n<link rel="icon" href="../favicon.svg" type="image/svg+xml">`)
writeFileSync(out + 'stage.html', st)
}

const vite = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error' }), ssr = (f) => vite.ssrLoadModule('/src/' + f)
const { ROUTES } = await ssr('routes.ts'), { NOTES } = await ssr('notes.ts'), { KICK_TAGS, KICK_U } = await ssr('kick.ts'), { strings } = await ssr('strings.ts'), F = await ssr('facts.ts')
await vite.close()
// a note belongs to the stop where its label first appears; notes shared by routes stay with the oil
const first = {}, home = {}
for (const r of Object.values(ROUTES)) for (const [k, u] of [...r.tags.filter((t) => t.note).map((t) => [t.note, t.from]), ...r.parts.map((q) => [q[0], q[3]]), ...(r.id === 'oil' ? KICK_TAGS.map((t) => [t.note, KICK_U]) : [])]) if ((home[k] ??= r.id) === r.id) first[k] = Math.min(first[k] ?? 99, u)
const missing = Object.keys(NOTES).filter((k) => !(k in first)); if (missing.length) throw new Error('notes without a place: ' + missing)
const LANGS = ['en', 'fr', 'de', 'es', 'ar'], SITE = 'https://www.kerogenix.site/', app = strings(read('index.html')), used = new Set(app), lost = []
const on = [...new Set([...read('../assets/js/petropath.js').matchAll(/ on[a-z]+="([^"]*)"/g)].map((m) => m[1].replace(/\\'/g, "'")))]
const seen = new Map(); for (const n of Object.values(NOTES)) if (n.source) seen.set(n.source[1], n.source[0]); for (const r of Object.values(F.STRIP)) for (const k of [...r.p, ...r.t]) if (k.source) seen.set(k.source[1], k.source[0]); for (const e of [...Object.values(F.EMISSIONS).flat(), ...Object.values(F.BEFORE), { source: F.BARREL.source }, ...Object.values(F.BEFORE).map((b) => ({ source: b.partSource }))]) if (e.source) seen.set(e.source[1], e.source[0])

function write(lang) {
  const dict = lang === 'en' ? {} : { ...JSON.parse(read(`src/lang/${lang}.json`)), ...JSON.parse(read(`site/words.${lang}.json`)) }, up = lang === 'en' ? '../' : '../../', mine = '../', stage = lang === 'en' ? '' : '../../journey/'
  const W = (t, fill = {}) => { used.add(t); if (lang !== 'en' && !(t in dict)) lost.push(`${lang}: ${t}`); return (dict[t] ?? t).replace(/\{(\w+)\}/g, (m, k) => fill[k] ?? m) }
  const E = (t, fill) => esc(W(t, fill)), nf = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang), num = (v) => nf.format(v)
  const link = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`, foreign = (href, text) => `<a href="${esc(href)}"${lang === 'en' ? '' : ' lang="en" dir="ltr"'}>${esc(text)}</a>`
  const note = (n) => `<dt>${E(n.name)}</dt><dd>${E(n.what)}</dd>` + (n.value ? `<dd>${E(n.value[0])}: ${E(n.value[1])}</dd>` : '') + (n.source ? `<dd>${E('Source:')} ${foreign(n.source[1], n.source[0])}</dd>` : '') + (n.lesson ? `<dd>${link((/^book/.test(n.lesson[1]) && !['en', 'fr', 'ar'].includes(lang) ? up : mine) + n.lesson[1], W('Lesson: {name}', { name: W(n.lesson[0]) }))}</dd>` : '')
  const list = (r) => { const at = (u) => Math.min(r.n - 1, Math.floor(u)), told = (u) => at(u + 0.1), id = r.id === 'oil' ? 'stop' : r.id; return r.stops.map((name, i) => {
    const ids = Object.keys(NOTES).filter((k) => home[k] === r.id && at(first[k]) === i).sort((a, b) => first[a] - first[b]), e = F.EMISSIONS[r.id][i], query = [lang === 'en' ? '' : `lang=${lang}`, r.id === 'oil' ? '' : `route=${r.id}`, `u=${i}`].filter(Boolean).join('&amp;')
    return `<li id="${id}-${i + 1}"><div><h3><span class="n">${i + 1}</span>${E(name)}</h3><a class="jr-go" data-route="${r.id}" data-stop="${i + 1}" href="${stage}stage.html?${query}">${E('Watch this stop')}<span class="vh">: ${E(name)}</span></a></div><div><p class="tale">${r.captions.filter((c) => told(c.u) === i).map((c) => E(c.text)).join(' ')}</p>` + (r.id === 'oil' && i === 1 ? `<p class="tale">${E('In the 3D model you can be the driller here: gas enters the well, and you decide.')}</p>` : '') +
      `<p class="emit"><b>${E('Emissions')}:</b> ${E(e.text)}${e.source ? ` ${foreign(e.source[1], W('Source'))}` : ''}</p>` + (ids.length ? `<details><summary>${E('Equipment notes ({n})', { n: ids.length })}</summary><dl>${ids.map((k) => note(NOTES[k])).join('\n')}</dl></details>` : '') + '</div></li>'
  }).join('\n') }
  // ---- the figures as tables
  const NAMES = { oil: 'Oil', gas: 'Gas', water: 'Water', jet: 'Jet fuel', diesel: 'Diesel' }, table = (caption, cols, rows) => `<div class="tw" role="region" tabindex="0" aria-label="${E(caption)}"><table><caption>${E(caption)}</caption><thead><tr>${cols.map((c) => `<th scope="col">${E(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  const amount = (k, unit) => (k.one ? `${num(k.hi)} ${lang === 'ar' ? '\u200e' : ''}${unit}` : k.lo === undefined ? W('up to {b} {unit}', { b: num(k.hi), unit }) : W('{a} to {b} {unit}', { a: num(k.lo), b: num(k.hi), unit }))
  const ranges = (key, unit) => Object.values(ROUTES).flatMap((r) => F.STRIP[r.id][key].filter((k) => !k.air).map((k) => [`${E(NAMES[r.id])}: ${E(r.stops[Math.min(r.n - 1, Math.floor(k.from))])}`, E(k.where), esc(amount(k, unit)), foreign(k.source[1], k.source[0])]))
  const figures = [table('Pressure, above the pressure of the air', ['Stop', 'Where', 'Pressure', 'Source'], ranges('p', 'bar')), table('Temperature', ['Stop', 'Where', 'Temperature', 'Source'], ranges('t', '°C')),
    table('What one barrel becomes', ['Product', 'Gallons', 'Share'], F.BARREL.parts.map(([n, v]) => [E(n), num(v), `${num(Math.round((v / F.BARREL.total) * 100))} %`])), `<p class="cap">${E('Shares of the volume of all products, refineries in the United States, 2023. They got {total} gallons of products from {crude} gallons of crude oil: lighter products take more room. Other refineries make other shares.', { total: num(F.BARREL.total), crude: num(F.BARREL.crude) })} ${foreign(F.BARREL.source[1], W('Source'))}</p>`,
    ...['oil', 'gas'].map((k) => { const b = F.BEFORE[k]; return table(b.title, ['Part', 'Amount'], b.parts.map((p) => [E(p[1]), E(p[3])])) + `<p class="cap">${E(k === 'oil' ? 'About {a} % of all emissions of oil arise before it is used, and {b} % when it is burnt.' : 'About {a} % of all emissions of natural gas arise before it is used, and {b} % when it is burnt.', { a: b.share, b: 100 - b.share })} ${foreign(b.source[1], b.source[0])}. ${foreign(b.partSource[1], b.partSource[0])}.</p>` })].join('\n')

  const nav = /<nav class="top"[\s\S]*?<\/nav>/.exec(read(lang === 'en' ? '../_template.html' : `../${lang}/what-is.html`))[0].replace(/ aria-current="page"/g, '').replace(/href="(?!https?:|#)/g, 'href="../').replace(/href="\.\.\/journey\/index\.html"/, 'href="index.html" aria-current="page"')
  /** A site page: words translated, paths set for the folder, language links and the security policy added. */
  const page = (file, name, fill) => {
    let p = read(file); const cut = p.indexOf('<body>')
    let h = p.slice(0, cut).replace(/<title>([^<]+)<\/title>/, (_, t) => `<title>${E(t)}</title>`).replace(/(<meta (?:name="description"|property="og:(?:title|description|image:alt)") content=")([^"]+)"/g, (_, a, t) => `${a}${E(t)}"`), b = p.slice(cut).replace(/>([^<>]*\p{L}[^<>]*)</gu, (_, t) => { const k = t.trim(); return '>' + t.replace(k, () => E(k)) + '<' }).replace(/ (aria-label|title)="([^"]+)"/g, (_, a, t) => ` ${a}="${E(t)}"`)
    if (lang === 'ar') h = h.replace(/(<link rel="stylesheet" href="\.\.\/assets\/css\/)petropath\.css">/, '$&\n$1rtl.css">')
    if (lang !== 'en') { h = h.replace('<html lang="en" data-root="../">', `<html lang="${lang}"${lang === 'ar' ? ' dir="rtl"' : ''} data-root="../../">`).replace(/href="\.\.\/(assets|lessons|favicon)/g, `href="${up}$1`).replace(/src="\.\.\/(assets|lessons)/g, `src="${up}$1`).replace(/(href|src)="(page\.css|page\.js)"/g, `$1="${stage}$2"`).replace(`<script src="${up}assets/js/petropath.js"`, `<script src="${up}assets/js/data-${lang}.js" defer></script>\n<script src="${up}assets/js/petropath.js"`).replaceAll(SITE + 'journey/' + name, `${SITE}${lang}/journey/${name}`); if (lang === 'ar') h = h.replace('&display=swap', '&family=IBM+Plex+Sans+Arabic:wght@300;400;500&family=Noto+Naskh+Arabic:wght@400;500&display=swap')
      b = b.replace(/(href|src)="(stage\.html|three-license\.txt)/g, `$1="${stage}$2`).replace(/stage\.html\?embed=1/g, `stage.html?embed=1&amp;lang=${lang}`).replace(/href="([^"]*)stage\.html"/g, `href="$1stage.html?lang=${lang}"`) }
    p = h + b; p = once(p, '<!--NAV-->', nav); for (const [k, v] of Object.entries(fill)) p = once(p, `<!--${k}-->`, v)
    p = once(p, '<link rel="preconnect" href="https://fonts.googleapis.com">', [...LANGS.map((l) => [l, l]), ['x-default', 'en']].map(([code, l]) => `<link rel="alternate" hreflang="${code}" href="${SITE}${l === 'en' ? '' : l + '/'}journey/${name}">`).join('\n') + '\n<link rel="preconnect" href="https://fonts.googleapis.com">')
    const inline = [...p.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => sha(m[1]))
    p = once(p, '<head>', `<head>\n${policy([...inline, ...(on.length ? ["'unsafe-hashes'", ...on.map(sha)] : [])], "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; frame-src 'self'")}`)
    if (only) return; const dir = lang === 'en' ? out : `../${lang}/journey/`; mkdirSync(dir, { recursive: true }); writeFileSync(dir + name, p)
  }
  page('page.html', 'index.html', { ...Object.fromEntries(Object.values(ROUTES).map((r) => [r.id.toUpperCase(), list(r)])), FIGURES: figures, FILM: lang === 'en' ? read('site/film.en.html') : '', SOURCES: [...seen].map(([u, t]) => `<li><span>${foreign(u, t)}</span></li>`).join('\n') })
  // ---- the sheet for a class and its key: the questions of teacher mode, with lines to write on
  const TITLES = { oil: 'From the drill to the car', gas: 'From the drill to the flame', water: 'The water goes back down', jet: 'From the drill to the sky', diesel: 'From the drill to the ship' }
  const sheet = (key) => { let n = 0; return Object.values(ROUTES).map((r) => `<h2>${E(TITLES[r.id])}</h2>\n` + F.QUESTIONS[r.id].map(([a, b], i) => `<div class="q"><p><b class="no">${++n}</b> ${E(a)} <span class="cap">(${E('Stop {n}: {name}', { n: i + 1, name: W(r.stops[i]) })})</span></p>${key ? `<p class="ans">${E(b)}</p>` : '<i class="line"></i><i class="line"></i>'}</div>`).join('\n')).join('\n') }
  page('site/sheet.html', 'sheet.html', { QUESTIONS: sheet(false) }); page('site/sheet-key.html', 'sheet-key.html', { QUESTIONS: sheet(true) })
}
if (only) { write('en'); writeFileSync('site/words.en.json', JSON.stringify({ journey: app, page: [...used].slice(app.length) }, null, 1) + '\n'); console.log(`${used.size} texts to translate`) } else {
  for (const l of LANGS) if (l === 'en' || existsSync(`site/words.${l}.json`)) write(l); else console.log(`no words for ${l} yet`)
  if (lost.length) throw new Error(`${lost.length} texts without a translation:\n` + lost.slice(0, 20).join('\n'))
  for (const f of ['page.css', 'page.js', 'share.jpg']) copyFileSync('site/' + f, out + f)
  copyFileSync('node_modules/three/LICENSE', out + 'three-license.txt')
  console.log(`journey page: ${Object.values(ROUTES).map((r) => `${r.n} ${r.id}`).join(' + ')} stops, ${Object.keys(NOTES).length} notes, ${seen.size} sources`)
}
