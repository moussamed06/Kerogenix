// Words in the reader's language. The English text is the key; a language file holds the translation of each text.
export const LANGS = ['en', 'fr', 'de', 'es', 'ar'] as const
export type Lang = (typeof LANGS)[number]
const asked = typeof location === 'undefined' ? 'en' : new URLSearchParams(location.search).get('lang')
export const lang: Lang = LANGS.find((l) => l === asked) ?? 'en'
let words: Record<string, string> = {}
const FILES = import.meta.glob<{ default: Record<string, string> }>('./lang/*.json')
export async function load() { if (lang !== 'en') try { words = (await FILES[`./lang/${lang}.json`]?.())?.default ?? {} } catch { /* the page stays in English */ } }
/** A text in the reader's language, with {places} filled in. */
export function T(text: string, fill?: Record<string, string | number>): string { const t = words[text] ?? text; return fill ? t.replace(/\{(\w+)\}/g, (_, k: string) => String(fill[k])) : t }
/** Translates what is already written in the page. */
export function page() {
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  if (lang === 'en') return
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, k = n.textContent!.trim(); if (words[k]) n.textContent = n.textContent!.replace(k, words[k]) }
  for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', T(e.getAttribute('aria-label')!))
}
