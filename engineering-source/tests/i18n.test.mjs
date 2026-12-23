import { afterEach, expect, test } from 'vitest'
import { fmt } from '../src/core/units.ts'
import { readdirSync, readFileSync } from 'node:fs'
import { problems, texts } from '../scripts/i18n.mjs'
import { setDict, tx } from '../src/core/i18n'
import { datasetCsv } from '../src/core/export'
afterEach(() => setDict({}))
for (const l of ['fr', 'de', 'es', 'ar']) {
  const d = JSON.parse(readFileSync(new URL(`../src/i18n/${l}.json`, import.meta.url), 'utf8'))
  test(`${l}: every text is translated, with the same values`, () => { expect(problems(l)).toEqual([]) })
  test(`${l}: no number was changed, lost or added`, () => {
    // Numbers of the text itself: {0} is a value; the decimal point and the thousands comma stay as in English in every language.
    const nums = (s) => (s.replace(/\{\d+\}/g, ' ').match(/\d+(?:[.,]\d+)*/g) ?? []).sort()
    // Arabic writes a single one as the word "واحد" or "واحدة"; only a lone 1 may be written that way.
    const same = (k, v) => nums(k).join(' ') === nums(v).join(' ') || (l === 'ar' && nums(k).includes('1') && /واحدة?(?![\u0621-\u064a])/.test(v) && nums(k).join(' ') === nums(`${v} 1`).join(' '))
    const bad = [...texts().keys()].filter((k) => !same(k, d[k] ?? '')).map((k) => `${k} → ${d[k]}`); expect(bad).toEqual([])
  })
}
test('a text without a translation stays English, and nothing shows as null or false', () => {
  expect(tx`${3} gaps${null}${false}${undefined}`).toBe('3 gaps'); setDict({ '{0} of {1}': '{1}: {0}' }); expect(tx`${1} of ${2}`).toBe('2: 1'); expect(tx`toString`).toBe('toString')
})
test('Arabic keeps each value apart on the screen but not in an exported file', () => {
  setDict({ '{0} rows': 'عدد الصفوف: {0}' }, true); const s = tx`${-5} rows`; expect(s).toBe('عدد الصفوف: \u2066-5\u2069'); expect(tx`${'GR'} rows`).toContain('\u2068GR\u2069'); expect(fmt(-53.1)).toBe('\u200e-53.1'); expect(fmt(53.1)).toBe('53.1')
  const col = { id: 'DEPTH', unit: 'm', desc: '', cls: 'measured', data: Float64Array.of(1, 2) }, csv = datasetCsv({ id: 'a', name: 'a', source: s, kind: 'log', indexKind: 'depth', index: col, curves: [{ ...col, id: 'GR' }], notes: [s] })
  expect(csv).toContain('عدد الصفوف: -5'); expect(csv).not.toMatch(/[\u200e\u2066-\u2069]/)
})
test('there is one dictionary per language', () => { expect(readdirSync(new URL('../src/i18n', import.meta.url)).sort()).toEqual(['ar.json', 'de.json', 'es.json', 'fr.json', 'page.json']); expect(texts().size).toBeGreaterThan(1000) })
