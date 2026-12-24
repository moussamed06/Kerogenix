// Prints guide.html to assets/pdf/the-code-behind-kerogenix.pdf and, on a dark page, to the-code-behind-kerogenix-dark.pdf. Stops if a page overflows, text runs into something, or an inner link has no target.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../../assets/pdf/the-code-behind-kerogenix')
const { chromium } = createRequire(import.meta.url)('playwright')
const b = await chromium.launch()
async function print(dark) {
  const p = await b.newPage({ viewport: { width: 480, height: 720 } })
  await p.goto('file://' + path.join(here, 'guide.html')); await p.evaluate(() => document.fonts.ready)
  await p.evaluate((dark) => { document.documentElement.classList.toggle('dark', dark); const a = document.querySelector('.other'); a.href = dark ? a.dataset.light : a.dataset.dark; a.textContent = dark ? 'a light version' : 'a dark version' }, dark)
  // the seismic pictures, drawn once each with the characters of the samples on the pages
  await p.evaluate(async () => {
    await document.fonts.load('500 12px Mono')
    const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), $$ = (s) => [...document.querySelectorAll(s)], text = [[], [], [], [], []]; let g = -1
    for (const e of $$('.pg')) { if (e.id.startsWith('layer-')) g++; if (e.id.startsWith('c-')) text[g].push([...e.querySelectorAll('.src li:not(.cut) span')].map((x) => x.textContent).join('').replace(/\s+/g, '')) }
    const o = { cell: 16, noise: 0, on: -1, pos: '#ff5600', neg: css('--blue'), ink: css('--ink'), text: text.map((x) => x.join('')) }
    const wait = [], set = (s, c) => { const u = c.toDataURL('image/png'); for (const e of $$(s)) { e.src = u; wait.push(e.decode()) } }
    for (const n of [0, 1, 2, 3, 4]) set(`[data-strip="${n}"]`, Seis.strip(60, 12, n, o))
    set('[data-strip=all]', Seis.strip(60, 12, null, o)); set('[data-cube=flat]', Seis.strip(90, 32, null, { ...o, fill: css('--bg') }))
    for (const [k, noise] of [['raw', 0.86], ['all', 0]]) {
      const c = document.createElement('canvas'); c.width = 1380; c.height = 1200; const x = c.getContext('2d'); x.scale(3, 3)
      Seis.cube(x, 460, 400, { yaw: 0.62, cut: 0, ink: o.ink, faces: Seis.faces({ ...o, cols: 58, cell: 18, noise, fill: css('--bg') }) }); set(`[data-cube=${k}]`, c)
    }
    await Promise.all(wait)
  })
  const bad = await p.evaluate(() => [
    ...[...document.querySelectorAll('.pg')].flatMap((s) => {
      const bd = s.querySelector('.bd'), r = bd.getBoundingClientRect(), o = []
      const low = Math.max(...[...bd.children].filter((e) => !e.matches('.whole')).map((e) => e.getBoundingClientRect().bottom)); if (low > r.bottom + 0.5) o.push(`${s.id}: ${Math.round(low - r.bottom)} px too tall`)
      for (const e of bd.querySelectorAll('.src span, td, a:not(.whole), h1, h2')) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.getBoundingClientRect().right > r.right + 1) o.push(`${s.id}: too wide: ${e.textContent.slice(0, 50)}`)
      return o
    }),
    ...[...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.getElementById(a.hash.slice(1))).map((a) => 'no target: ' + a.hash)])
  if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1 }
  mkdirSync(path.dirname(out), { recursive: true })
  await p.pdf({ path: out + (dark ? '-dark.pdf' : '.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
}
try { await Promise.all([print(false), print(true)]) } finally { await b.close() }
