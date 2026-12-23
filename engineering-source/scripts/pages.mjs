// Writes the page in the other four languages from the built English page: ../fr/engineering/index.html and so on. The program
// and its files are shared; the menu is the one of the site in that language, so that it never drifts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
export const LANGS = ['fr', 'de', 'es', 'ar']
const root = new URL('../../', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`page: expected once: ${String(a).slice(0, 80)}`); return s.replace(a, () => b) }
/** @param {string} html the built English page @param {(html: string) => string} policy adds the content security policy */
export function writePages(html, policy) {
  const texts = JSON.parse(read('engineering-source/src/i18n/page.json'))
  for (const l of LANGS) {
    const dict = JSON.parse(read(`engineering-source/src/i18n/${l}.json`)), site = read(`${l}/calculators.html`)
    let h = html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '')
    h = once(h, '<html lang="en" data-root="../">', `<html lang="${l}"${l === 'ar' ? ' dir="rtl"' : ''} data-root="../../">`)
    h = h.replaceAll('"../assets/', '"../../assets/').replaceAll('"../favicon', '"../../favicon').replaceAll('"./assets/', '"../../engineering/assets/')
    const link = /<a href="https:\/\/www\.equinor[\s\S]*?<\/a>/.exec(h)[0]
    // Whole texts only: between two tags, or a whole attribute. The longest go first.
    for (const t of [...texts].sort((a, b) => b.length - a.length)) {
      const w = dict[t]; if (!w) continue
      const en = esc(t).replace('{0}', () => link), to = esc(w).replace('{0}', () => link), n = h.length
      h = h.replaceAll(`>${en}<`, () => `>${to}<`).replaceAll(`>${en} <`, () => `>${to} <`).replaceAll(`="${en}"`, () => `="${to}"`)
      if (h.length === n && !h.includes(to)) throw new Error(`page: text not found: ${t}`)
    }
    const frame = /<a class="skip"[\s\S]*?<\/nav>/.exec(site)[0].replace(/ aria-current="page"/g, '').replace(/href="(?!https?:|#)/g, 'href="../')
    h = h.replace(/<a class="skip"[\s\S]*?<\/nav>/, () => once(frame, 'href="../engineering/index.html"', 'href="index.html" aria-current="page"'))
    const here = `https://www.kerogenix.site/${l}/engineering/index.html`
    h = once(h, '<link rel="canonical" href="https://www.kerogenix.site/engineering/index.html">', `<link rel="canonical" href="${here}">`)
    h = once(h, '<meta property="og:url" content="https://www.kerogenix.site/engineering/index.html">', `<meta property="og:url" content="${here}">`)
    h = once(h, 'og-default-en.png', `og-default-${l}.png`)
    h = h.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, () => /<link href="https:\/\/fonts\.googleapis\.com[^>]*>/.exec(site)[0])
    h = h.replace(/(\s*)(<script src="\.\.\/\.\.\/assets\/js\/)data(\.js"[^>]*><\/script>)/, (m, s, a, b) => `${m}${s}${a}data-${l}${b}`)
    if (l === 'ar') h = once(h, '</head>', '<link rel="stylesheet" href="../../assets/css/rtl.css">\n</head>')
    mkdirSync(new URL(`${l}/engineering/`, root), { recursive: true })
    writeFileSync(new URL(`${l}/engineering/index.html`, root), policy(h))
  }
}
