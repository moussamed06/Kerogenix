// The page in French, German, Spanish and Arabic: same numbers, no English left, no overflow, accessible.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { texts } from './i18n.mjs'
const TABS = ['data', 'rock', 'flow', 'decide', 'report'], clean = (s) => s.replace(/[\u200e\u2066-\u2069]/g, '')
/** Goes through every tab with the example well and all plans run, and calls f in each state. */
async function tour(p, f) {
  const go = async (k) => { await p.locator(`#tab-${k}`).click(); await p.waitForTimeout(250); await p.evaluate(() => document.querySelectorAll('#app details').forEach((d) => { d.open = true })) }
  await f('start'); await p.locator('#ex').selectOption('log:F-12'); await p.locator('.side .btn.wide').first().click(); await p.locator('.sets li.on').waitFor({ timeout: 30000 }); await go('data'); await f('data')
  await go('rock'); const pay = clean(await p.locator('.stats .stat b').nth(1).textContent()); await p.locator('.body .btn.ghost').last().click(); await p.waitForTimeout(500); await go('rock'); await f('rock')
  await go('flow'); await p.locator('#when').waitFor({ timeout: 30000 }); for (const i of [0, 1, 2, 3]) { await p.locator('.seg button').nth(i).click(); await go('flow'); await f(`flow ${i + 1}`) }
  await go('decide'); await p.locator('.body .btn').first().click(); await p.locator('.verdict').waitFor({ timeout: 60000 }); await go('decide'); await f('decide'); const npv = (await p.locator('tr.main td').allTextContents()).map(clean).join(', ')
  await go('report'); await f('report'); return { pay, npv }
}
/** Tab names that stick out of their tab, and headers of the log tracks that run into each other. */
const crowded = (p) => p.evaluate(() => { const o = [...document.querySelectorAll('.tabs a')].filter((a) => a.scrollWidth > a.clientWidth + 1 || a.getBoundingClientRect().right > innerWidth + 1 || a.getBoundingClientRect().left < -1).map((a) => a.textContent), t = [...document.querySelectorAll('svg text.tn')].map((e) => [e.textContent, e.getBoundingClientRect()]); t.forEach(([a, q], i) => t.slice(i + 1).forEach(([b, r]) => { if (Math.min(q.right, r.right) - Math.max(q.left, r.left) > 1 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4) o.push(`${a} / ${b}`) })); return o })
/** Every text a reader or a screen reader gets, with the place it stands. */
const seen = (p) => p.evaluate(() => { const o = []; const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (w.currentNode.data.trim()) o.push([w.currentNode.data, `${e.tagName}.${e.className.baseVal ?? e.className}`]) } for (const e of document.querySelectorAll('#app [aria-label], #app [title], #app [placeholder]')) for (const a of ['aria-label', 'title', 'placeholder']) if (e.getAttribute(a)) o.push([e.getAttribute(a), a]); return o })
export default function ({ t, ok, open, tmp, axe }) {
  let en; const english = () => (en ??= (async () => { const { p, c } = await open(); const bad = [], r = await tour(p, async () => { bad.push(...await crowded(p)) }); await c.close(); return { ...r, bad } })())
  t('language: nothing is left untranslated', async () => {
    // A made-up language in which every text of the dictionary stands between ⟦ and ⟧: what stands outside was never translated.
    const dict = JSON.stringify(Object.fromEntries([...texts().keys()].map((k) => [k, k.replace(/^(\s*)([\s\S]*?)(\s*)$/, '$1⟦$2⟧$3')])))
    const { p, c } = await open({ lang: 'fr', dict }), left = new Map()
    await tour(p, async (at) => { for (const [s, w] of await seen(p)) { let q = s, z; do { z = q; q = q.replace(/⟦[^⟦⟧]*⟧/g, ' ') } while (q !== z); if (/[A-Za-z]{4,}/.test(q.replace(/\b(API|NPHI|RHOB|_calc|[A-Z][A-Z0-9_]{2,}(_calc)?|(Utsira|Draupne|Hugin) Fm\.( VOLVE)? (Top|Base)|Volve|Kerogenix|Hugin|VOLVE|USD|v_decimal|ohm)\b/g, ''))) left.set(s.slice(0, 90), `${at} ${w}`) } })
    ok(left.size === 0, `no text outside the dictionary ${[...left].slice(0, 60).map(([s, w]) => `\n       ${w}: ${s}`).join('')}`); await c.close()
  })
  for (const l of ['fr', 'de', 'es', 'ar']) t(`language: ${l}`, async () => {
    const { p, errs, out, c } = await open({ lang: l, axe: true }), D = JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url), 'utf8')), E = await english(); await p.addScriptTag({ content: axe })
    ok((await p.title()) === D['Engineering workspace: logs, reservoir and economics | Kerogenix'], 'the title is translated'); ok((await p.locator('h1').innerText()).includes(D['with every equation shown.']), 'the heading is translated')
    ok((await p.locator('#tab-rock').textContent()) === D.Rock, `the tabs are translated: ${(await p.getByRole('tab').allTextContents()).join(', ')}`)
    const wide = [], bad = []
    const r = await tour(p, async (at) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) wide.push(`${at} ${o}`); wide.push(...await crowded(p)); const v = (await p.evaluate(() => axe.run('#app', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }))).violations; if (v.length) bad.push(`${at}: ${v.map((q) => q.id)}`); await p.screenshot({ path: resolve(tmp, `${l}-${at.replace(' ', '')}.png`), fullPage: true }) })
    ok(!E.bad.length, `no crowded names in English ${E.bad}`); ok(r.pay === E.pay && r.npv === E.npv, `the same numbers as in English: ${r.pay} m; ${r.npv}`); ok(!wide.length, `no sideways scrolling, no crowded names ${wide}`); ok(!bad.length, `no WCAG A or AA violations ${bad}`)
    await p.locator('#tab-data').click(); await p.locator('#file').setInputFiles({ name: 'empty.las', mimeType: 'text/plain', buffer: Buffer.from('') }); await p.waitForTimeout(700); ok((await p.locator('.side').innerText()).includes(D['The file is empty.']), 'a message from the file reader is translated')
    await p.locator('.lang-btn').click(); ok((await p.locator('.lang-pop a[data-l=en]').getAttribute('href')).endsWith('/engineering/index.html'), 'the language switch leads to the same page in English')
    ok(!out.length, `nothing is sent anywhere ${out.slice(0, 3)}`) // before the link check below, which sends requests of its own
    const dead = await p.evaluate(async () => (await Promise.all([...document.querySelectorAll('nav.top a, footer a, link[href], script[src]')].map(async (a) => { const u = new URL(a.href || a.src); return u.origin === location.origin && !(await fetch(u, { method: 'HEAD' })).ok ? u.pathname : '' }))).filter(Boolean)); ok(!dead.length, `every link of the page leads somewhere ${dead}`)
    ok(!errs.length, `no script or security-policy errors ${errs.slice(0, 2).join(' | ')}`); await c.close()
  })
  t('language: a study moves between languages', async () => {
    const at = async (l) => { const o = await open(l ? { lang: l } : {}); await o.p.locator('.side .btn.wide').first().click(); await o.p.locator('.sets li.on').waitFor({ timeout: 30000 }); await o.p.locator('#tab-rock').click(); await o.p.waitForTimeout(500); return o }
    const pay = async (p) => { await p.locator('#tab-rock').click(); await p.waitForTimeout(500); return clean(await p.locator('.stats .stat b').nth(1).textContent()) }
    const npv = async (p, i) => { await p.locator('#tab-decide').click(); await p.waitForTimeout(400); await p.locator('.body .btn').nth(i).click(); await p.locator('.verdict').waitFor({ timeout: 60000 }); return (await p.locator('tr.main td').allTextContents()).map(clean).join(', ') }
    await Promise.all([['ar', ''], ['', 'de'], ['fr', 'ar']].map(async ([a, z]) => {
      const A = await at(a), standard = await pay(A.p); await A.p.locator('.side select').nth(4).selectOption({ index: 1 }); const v = [await pay(A.p), await npv(A.p, 0)], [d] = await Promise.all([A.p.waitForEvent('download'), A.p.locator('.mini').first().click()]), f = resolve(tmp, `study-${a || 'en'}.json`); await d.saveAs(f)
      const Z = await at(z); await Z.p.locator('input[accept*=json]').setInputFiles(f); await Z.p.waitForTimeout(700); const w = [await pay(Z.p), await npv(Z.p, 1)]
      ok(v[0] !== standard && v.join() === w.join() && !/[\u200e\u2066-\u2069]/.test(readFileSync(f, 'utf8')), `saved in ${a || 'en'}, opened in ${z || 'en'}: ${v.join(' | ')} and ${w.join(' | ')}`); ok(!A.errs.length && !Z.errs.length, `no script errors ${[...A.errs, ...Z.errs].slice(0, 2)}`); await A.c.close(); await Z.c.close()
    }))
  })
  t('language: phone', async () => {
    await Promise.all(['fr', 'de', 'es', 'ar'].map(async (l) => { const { p, c } = await open({ lang: l, ctx: { viewport: { width: 390, height: 844 } } }), wide = []; await p.locator('.side .btn.wide').first().click(); await p.locator('.sets li.on').waitFor({ timeout: 30000 }); for (const k of TABS) { await p.locator(`#tab-${k}`).click(); await p.waitForTimeout(400); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) wide.push(`${k} ${o}`); wide.push(...await crowded(p)); await p.screenshot({ path: resolve(tmp, `phone-${l}-${k}.png`) }) } ok(!wide.length, `${l}: no sideways scrolling on a phone ${wide}`); await c.close() }))
  })
}
