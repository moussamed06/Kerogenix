// Prints guide.html to assets/pdf/the-code-behind-kerogenix.pdf. Stops if a page overflows, text runs into something, or an inner link has no target.
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url)), out = path.join(here, '../../assets/pdf/the-code-behind-kerogenix.pdf')
const { chromium } = createRequire(import.meta.url)('playwright')
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 480, height: 720 } })
try {
  await p.goto('file://' + path.join(here, 'guide.html')); await p.evaluate(() => document.fonts.ready)
  const bad = await p.evaluate(() => [
    ...[...document.querySelectorAll('.pg')].flatMap((s) => {
      const bd = s.querySelector('.bd'), r = bd.getBoundingClientRect(), o = []
      const low = Math.max(...[...bd.children].filter((e) => !e.matches('.wells')).map((e) => e.getBoundingClientRect().bottom)); if (low > r.bottom + 0.5) o.push(`${s.id}: ${Math.round(low - r.bottom)} px too tall`)
      for (const e of bd.querySelectorAll('.src span, .nm, td, a, h2')) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth || e.getBoundingClientRect().right > r.right + 1) o.push(`${s.id}: too wide: ${e.textContent.slice(0, 50)}`)
      return o
    }),
    ...[...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.getElementById(a.hash.slice(1))).map((a) => 'no target: ' + a.hash)])
  if (bad.length) { console.log(bad.join('\n')); process.exitCode = 1 }
  mkdirSync(path.dirname(out), { recursive: true })
  await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
} finally { await b.close() }
