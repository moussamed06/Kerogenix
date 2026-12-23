import { tx } from './i18n'
// A study file: the parameters and saved scenarios, as JSON. It holds no log or production data, only the names of the
// datasets used. A file from outside is untrusted: only known keys with the right type and an allowed value are kept.
export const FORMAT = 'kerogenix-engineering-study', VERSION = 1
export type Allowed<T> = { [K in keyof T]?: readonly unknown[] }
/** Copies known keys from `raw` over the defaults; lists every key it left out. */
export function clean<T extends object>(defaults: T, raw: unknown, allowed: Allowed<T> = {}, dropped: string[] = [], where = ''): T {
  const out = { ...defaults } as Record<string, unknown>
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) { if (raw !== undefined) dropped.push(where || 'settings'); return defaults }
  const r = raw as Record<string, unknown>
  for (const k of Object.keys(r)) if (!Object.hasOwn(defaults, k)) dropped.push(where + k)
  for (const [k, d] of Object.entries(defaults)) {
    if (!Object.hasOwn(r, k)) continue
    const v = r[k], list = (allowed as Record<string, readonly unknown[]>)[k]
    if (typeof v !== typeof d || (typeof v === 'number' && !Number.isFinite(v)) || (typeof v === 'string' && v.length > 200) || (list && !list.includes(v)) || (typeof d === 'object' && d !== null)) { dropped.push(where + k); continue }
    out[k] = v
  }
  return out as T
}
export function parseStudy(text: string): Record<string, unknown> {
  if (text.length > 5e6) throw new Error(tx`The study file is larger than 5 MB.`)
  let j: unknown; try { j = JSON.parse(text) } catch { throw new Error(tx`This is not a study file: it is not valid JSON.`) }
  const o = j as Record<string, unknown>
  if (typeof j !== 'object' || j === null || o.format !== FORMAT) throw new Error(tx`This is not a Kerogenix study file.`)
  if (typeof o.version !== 'number' || o.version > VERSION) throw new Error(tx`This study file was made by a newer version of the page.`)
  return o
}
