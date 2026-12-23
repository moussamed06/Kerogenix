// The words of the page. Every text is written in English in the code, as tx`Oil price ${x}`; the dictionary of the page's
// language has the same text with {0}, {1}… for the values. A text without a translation stays English. A word that means
// two things carries a hint after ‖, which is never shown.
export const LANGS = ['fr', 'de', 'es', 'ar'] as const
type Dict = Record<string, string>
let dict: Dict = {}, rtl = false
export const keyOf = (s: readonly string[]): string => s.reduce((a, q, i) => `${a}{${i - 1}}${q}`)
export function setDict(d: Dict, rightToLeft = false): void { dict = d; rtl = rightToLeft }
export function tx(s: TemplateStringsArray, ...v: unknown[]): string {
  const k = keyOf(s.map((q, i) => s.raw[i] === undefined ? '' : q)), w = Object.hasOwn(dict, k) ? dict[k] : k.replace(/‖.*$/, '')
  // In Arabic each value is kept apart from the text around it. A value without letters, such as -53.1, is set left to right.
  return w.replace(/\{(\d+)\}/g, (_, i) => { const q = v[Number(i)]; const o = q === null || q === undefined || q === false ? '' : String(q); return rtl && o ? `${/\p{L}/u.test(o) ? '\u2068' : '\u2066'}${o}\u2069` : o })
}
/** The invisible direction marks of Arabic text: they never go into a file. */
export const plain = (s: string): string => s.replace(/[\u200e\u2066-\u2069]/g, '')
/** Keeps the minus sign in front of a number that stands alone in Arabic text. */
export const signed = (s: string): string => (rtl && s.startsWith('-') ? `\u200e${s}` : s)
/** One or several: both wordings are whole texts, because languages differ. */
export const plural = (n: number, one: string, more: string): string => (n === 1 ? one : more)
/** Loads the dictionary of a language; English needs none. */
export async function load(lang: string): Promise<void> {
  const files: Record<string, () => Promise<{ default: string }>> = { fr: () => import('../i18n/fr.json?url'), de: () => import('../i18n/de.json?url'), es: () => import('../i18n/es.json?url'), ar: () => import('../i18n/ar.json?url') }
  if (!Object.hasOwn(files, lang)) return
  try { const r = await fetch((await files[lang]()).default); if (r.ok) setDict((await r.json()) as Dict, lang === 'ar') } catch { /* the page stays in English */ }
}
