// The texts of the page. `node scripts/i18n.mjs` lists every text with its place in the code; with a language (fr, de, es, ar)
// it lists what that dictionary misses, no longer needs, or has with other {0} values.
import { readdirSync, readFileSync } from 'node:fs'
import { parseAst } from 'rolldown/parseAst'
const src = new URL('../src/', import.meta.url)
/** @returns {Map<string, string>} text → first place in the code */
export function texts() {
  const out = new Map()
  for (const f of readdirSync(src, { recursive: true }).map(String).filter((q) => /\.tsx?$/.test(q) && !q.endsWith('i18n.ts')).sort()) {
    const code = readFileSync(new URL(f, src), 'utf8')
    const walk = (n) => {
      if (!n || typeof n !== 'object') return
      if (n.type === 'TaggedTemplateExpression' && n.tag.name === 'tx') { const k = n.quasi.quasis.reduce((a, q, i) => a + (i ? `{${i - 1}}` : '') + q.value.cooked, ''); if (!out.has(k)) out.set(k, `${f}:${code.slice(0, n.start).split('\n').length}`) }
      for (const k in n) if (typeof n[k] === 'object') walk(n[k])
    }
    walk(parseAst(code, { lang: f.endsWith('x') ? 'tsx' : 'ts' }))
  }
  for (const t of JSON.parse(readFileSync(new URL('i18n/page.json', src), 'utf8'))) if (!out.has(t)) out.set(t, 'index.html')
  return out
}
const holes = (s) => (s.match(/\{\d+\}/g) ?? []).sort().join()
export function problems(lang) {
  const T = texts(), d = JSON.parse(readFileSync(new URL(`i18n/${lang}.json`, src), 'utf8')), o = []
  for (const k of T.keys()) if (typeof d[k] !== 'string' || !d[k].trim()) o.push(`missing: ${k}`); else if (holes(k) !== holes(d[k])) o.push(`values differ: ${k}`); else if (/^\s/.test(k) !== /^\s/.test(d[k]) || /\s$/.test(k) !== /\s$/.test(d[k])) o.push(`space at an end differs: ${k}`)
  for (const k of Object.keys(d)) if (!T.has(k)) o.push(`not used: ${k}`)
  return o
}
if (process.argv[1]?.endsWith('i18n.mjs')) { const l = process.argv[2]; if (l) { const p = problems(l); console.log(p.join('\n')); console.log(`${l}: ${p.length} problems`); process.exitCode = p.length ? 1 : 0 } else for (const [k, w] of texts()) console.log(`${w}\t${JSON.stringify(k)}`) }
