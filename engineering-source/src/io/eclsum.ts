// Eclipse / OPM summary reader: SMSPEC (what the vectors are) with UNSMRY (their values). Both are Fortran "unformatted"
// files: big-endian records wrapped in 4-byte lengths. Each keyword is a 16-byte header record (8-character name, number
// of values, 4-character type) followed by blocks of at most 1000 values (105 for text).
// The layout is the one read by the repository's pipeline/eclbin.py. Only the unified file (.UNSMRY) is read.
import { tx } from '../core/i18n'
import type { Curve, Dataset } from '../core/dataset'
import { ReadError } from './las'
export const MAX_SUMMARY = 300e6
const SIZE: Record<string, number> = { INTE: 4, REAL: 4, DOUB: 8, CHAR: 8, LOGI: 4, MESS: 0 }
export interface Keyword { name: string; type: string; n: number; at: [number, number][] }

/** The keywords of a file, with the place of each data block. No value is decoded here. */
export function keywords(buf: ArrayBuffer, what: string): Keyword[] {
  const v = new DataView(buf), out: Keyword[] = [], text = (o: number, n: number) => String.fromCharCode(...new Uint8Array(buf, o, n))
  let o = 0
  const bad = (why: string): never => { throw new ReadError(tx`${what}: ${why} (byte ${o.toLocaleString('en')}). Only binary, unified files are supported.`) }
  while (o < buf.byteLength) {
    if (o + 24 > buf.byteLength || v.getInt32(o) !== 16 || v.getInt32(o + 20) !== 16) bad(tx`not an Eclipse binary file, or cut short`)
    const name = text(o + 4, 8).trim(), n = v.getInt32(o + 12), type = text(o + 16, 4); o += 24
    const s = type.startsWith('C0') ? Number(type.slice(1)) : SIZE[type]
    if (s === undefined || !(s >= 0) || n < 0) bad(tx`unknown record type "${type.replace(/[^\x20-\x7e]/g, '?')}"`)
    const at: [number, number][] = []; let left = s ? n : 0
    while (left > 0) {
      if (o + 4 > buf.byteLength) bad(tx`cut short`)
      const len = v.getInt32(o)
      if (len <= 0 || len % s || o + 8 + len > buf.byteLength || v.getInt32(o + 4 + len) !== len) bad(tx`damaged block in ${name}`)
      at.push([o + 4, len / s]); left -= len / s; o += 8 + len
    }
    if (left < 0) bad(tx`too many values in ${name}`)
    out.push({ name, type, n, at })
  }
  return out
}
function chars(buf: ArrayBuffer, k: Keyword): string[] {
  const s = k.type.startsWith('C0') ? Number(k.type.slice(1)) : 8, out: string[] = [], d = new TextDecoder('latin1')
  for (const [o, n] of k.at) for (let i = 0; i < n; i++) out.push(d.decode(new Uint8Array(buf, o + i * s, s)).trim())
  return out
}
function numbers(buf: ArrayBuffer, k: Keyword): number[] {
  const v = new DataView(buf), out: number[] = []
  for (const [o, n] of k.at) for (let i = 0; i < n; i++) out.push(k.type === 'INTE' ? v.getInt32(o + 4 * i) : k.type === 'DOUB' ? v.getFloat64(o + 8 * i) : v.getFloat32(o + 4 * i))
  return out
}
const WHAT: Record<string, string> = { OPR: tx`oil production rate`, WPR: tx`water production rate`, GPR: tx`gas production rate`, LPR: tx`liquid production rate`, OPT: tx`oil produced, total`, WPT: tx`water produced, total`, GPT: tx`gas produced, total`, WIR: tx`water injection rate`, WIT: tx`water injected, total`, GIR: tx`gas injection rate`, BHP: tx`bottom-hole pressure`, THP: tx`tubing-head pressure`, WCT: tx`water cut`, GOR: tx`gas-oil ratio`, PR: tx`average pressure`, OIP: tx`oil in place`, OE: tx`oil recovery factor` }
export interface SummaryOptions { limit?: number }

export function readSummary(spec: ArrayBuffer, unsmry: ArrayBuffer, name: string, { limit = 3000 }: SummaryOptions = {}): Dataset {
  if (spec.byteLength + unsmry.byteLength > MAX_SUMMARY) throw new ReadError(tx`The files are larger than ${MAX_SUMMARY / 1e6} MB together.`)
  const S = keywords(spec, 'SMSPEC'), get = (n: string) => S.find((k) => k.name === n)
  const kw = get('KEYWORDS'), wg = get('WGNAMES') ?? get('NAMES'), nums = get('NUMS'), un = get('UNITS'), sd = get('STARTDAT')
  if (!kw || !un || !wg) throw new ReadError(tx`SMSPEC: the list of vectors is missing (KEYWORDS, WGNAMES or UNITS).`)
  const K = chars(spec, kw), G = chars(spec, wg), U = chars(spec, un), N = nums ? numbers(spec, nums) : K.map(() => 0)
  if (G.length !== K.length || U.length !== K.length) throw new ReadError(tx`SMSPEC: the lists of vectors do not have the same length.`)
  const P = keywords(unsmry, 'UNSMRY').filter((k) => k.name === 'PARAMS')
  if (!P.length) throw new ReadError(tx`UNSMRY: no time steps were found.`)
  if (P.some((p) => p.n !== K.length)) throw new ReadError(tx`UNSMRY and SMSPEC do not belong together: the number of vectors differs.`)
  const notes: string[] = [], tI = K.indexOf('TIME'); if (tI < 0) throw new ReadError(tx`SMSPEC: there is no TIME vector.`)
  // label of each vector: field "FOPR", well or group "WOPR:NAME", cell or region "BPR:1234"
  const lab = K.map((k, i) => (/^[WG]/.test(k) && G[i] && !/^:?\+*:?$/.test(G[i]) ? `${k}:${G[i]}` : /^[BCR]/.test(k) ? `${k}:${G[i] && !/^:?\+*:?$/.test(G[i]) ? G[i] + ':' : ''}${N[i]}` : k))
  let pick = K.map((_, i) => i).filter((i) => i !== tI && !['YEARS', 'DAY', 'MONTH', 'YEAR'].includes(K[i]) && !(/^[WG]/.test(K[i]) && lab[i] === K[i]))
  if (pick.length > limit) { const f = (i: number) => (K[i][0] === 'F' ? 0 : K[i][0] === 'W' ? 1 : K[i][0] === 'G' ? 2 : 3); notes.push(tx`${pick.length} vectors in the file; the first ${limit} (field, then wells, then groups) were read.`); pick = pick.sort((a, b) => f(a) - f(b) || a - b).slice(0, limit) }
  const m = P.length, v = new DataView(unsmry), t = new Float64Array(m), cols = pick.map(() => new Float64Array(m))
  const at = (p: Keyword, i: number) => { let j = i; for (const [o, n] of p.at) { if (j < n) return v.getFloat32(o + 4 * j); j -= n } return NaN }
  P.forEach((p, r) => { t[r] = at(p, tI); pick.forEach((i, c) => { cols[c][r] = at(p, i) }) })
  let start: string | undefined
  if (sd) { const q = numbers(spec, sd); if (q[2] > 1800) start = `${q[2]}-${String(q[1]).padStart(2, '0')}-${String(q[0]).padStart(2, '0')}` }
  if (/HOUR/i.test(U[tI])) { for (let i = 0; i < m; i++) t[i] /= 24; notes.push(tx`Time was in hours (lab units) and is converted to days.`) }
  const used = new Map<string, number>()
  const curves: Curve[] = pick.map((i, c) => { const k = (used.get(lab[i]) ?? 0) + 1; used.set(lab[i], k); return { id: k > 1 ? `${lab[i]}:${k}` : lab[i], unit: U[i], desc: (/^[FWG]/.test(K[i]) && WHAT[K[i].slice(1)]) || '', cls: 'simulated' as const, data: cols[c] } })
  return { id: '', name, kind: 'summary', indexKind: 'time', index: { id: 'TIME', unit: 'days', desc: start ? tx`Days since ${start}` : tx`Days`, cls: 'simulated', data: t }, ...(start ? { start } : {}), curves, source: `${name} (SMSPEC, UNSMRY)`, meta: {}, notes }
}
