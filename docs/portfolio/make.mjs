// Prints the HTML to PDF and stops if any page overflows or any text leaves its page.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const here = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(path.join(here, '../../field-lab-source/x.js'))('playwright')
const b = await chromium.launch(), p = await b.newPage()
try {
  await p.goto('file://' + path.join(here, 'kerogenix-portfolio.html')); await p.evaluate(() => document.fonts.ready)
  const bad = await p.evaluate(() => [...document.querySelectorAll('.p:not(.cover)')].flatMap((s, i) => {
    const mm = s.offsetWidth / 210, r = s.getBoundingClientRect(), kids = [...s.children].filter((e) => !e.matches('.hd,.ft')), end = Math.max(...kids.map((e) => e.getBoundingClientRect().bottom)), room = (r.bottom - 22 * mm - end) / mm
    const wide = [...s.querySelectorAll('svg text')].filter((t) => { const a = t.getBoundingClientRect(), v = t.closest('svg').getBoundingClientRect(); return a.width && !t.closest('[clip-path]') && (a.right > v.right + 2 || a.left < v.left - 2) }).map((t) => t.textContent)
    const gap = kids.slice(1).map((e, k) => (e.getBoundingClientRect().top - kids[k].getBoundingClientRect().bottom) / mm)
    return [`page ${i + 2}: room ${room.toFixed(1)} mm, largest gap ${Math.max(0, ...gap).toFixed(1)} mm${wide.length ? ' WIDE ' + wide.join(' | ') : ''}${room < -0.2 ? ' OVERFLOW' : ''}`]
  }))
  console.log(bad.join('\n')); if (bad.some((x) => /OVERFLOW|WIDE/.test(x))) process.exitCode = 1
  await p.pdf({ path: path.join(here, 'kerogenix-portfolio.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
} finally { await b.close() }
