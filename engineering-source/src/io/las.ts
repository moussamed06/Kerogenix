// LAS 1.2 and 2.0 reader (Canadian Well Logging Society). Untrusted input: plain text only, size limits, no evaluation.
// Depths in feet are converted to metres and the note says so. A declared NULL becomes NaN.
import { plural, tx } from '../core/i18n'
import type { Curve, Dataset } from '../core/dataset'
import { FAMILIES, family } from '../core/families'
export const MAX_BYTES = 80e6
export const MAX_CURVES = 400
export class ReadError extends Error {}
export interface HeaderLine { mnem: string; unit: string; value: string; desc: string }

/** "MNEM.UNIT  VALUE : DESCRIPTION". The unit touches the dot; the last colon ends the value. */
export function headerLine(line: string): HeaderLine | undefined {
  const dot = line.indexOf('.'); if (dot < 0) return undefined
  const mnem = line.slice(0, dot).trim(); if (!mnem) return undefined
  const rest = line.slice(dot + 1)
  const m = /^(\S*)([\s\S]*)$/.exec(rest)!
  let unit = m[1], tail = m[2]
  if (unit.includes(':') ) { const k = unit.indexOf(':'); tail = unit.slice(k) + tail; unit = unit.slice(0, k) }
  const colon = tail.lastIndexOf(':')
  return { mnem, unit, value: (colon < 0 ? tail : tail.slice(0, colon)).trim(), desc: colon < 0 ? '' : tail.slice(colon + 1).trim() }
}
const num = (s: string): number => { if (!/^[+-]?(\d+\.?\d*|\.\d+)([eEdD][+-]?\d+)?$/.test(s)) return NaN; return Number(s.replace(/[dD]/, 'e')) }

export function readLas(text: string, fileName = 'file.las'): Dataset {
  if (text.length > MAX_BYTES) throw new ReadError(tx`The file is larger than ${MAX_BYTES / 1e6} MB.`)
  if (text.includes('\u0000')) throw new ReadError(tx`This is a binary file, not LAS text. DLIS and LIS files have to be converted to LAS first.`)
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/)
  const notes: string[] = [], meta: Record<string, string> = {}
  const W = new Map<string, HeaderLine>(), V = new Map<string, HeaderLine>(), C: HeaderLine[] = []
  let sec = '', i = 0, data = -1
  for (; i < lines.length; i++) {
    const l = lines[i].trim(); if (!l || l[0] === '#') continue
    if (l[0] === '~') { sec = (l[1] ?? '').toUpperCase(); if (sec === 'A') { data = i + 1; break } continue }
    if (!sec) throw new ReadError(tx`Not a LAS file: text comes before the first "~" section.`)
    if (sec === 'O') continue
    const h = headerLine(l); if (!h) continue
    if (sec === 'V') V.set(h.mnem.toUpperCase(), h)
    else if (sec === 'W') W.set(h.mnem.toUpperCase(), h)
    else if (sec === 'C') C.push(h)
    else if (sec === 'P') meta[`P ${h.mnem}`] = [h.value, h.unit].filter(Boolean).join(' ') + (h.desc ? ` (${h.desc})` : '')
  }
  if (data < 0) throw new ReadError(sec ? tx`The file has no "~A" data section.` : tx`Not a LAS file: no "~" section was found.`)
  if (!C.length) throw new ReadError(tx`The file has no "~C" curve section, so its columns have no names.`)
  if (C.length > MAX_CURVES) throw new ReadError(tx`The file has ${C.length} curves; the limit is ${MAX_CURVES}.`)
  const vers = parseFloat(V.get('VERS')?.value ?? ''), wrap = /^Y/i.test(V.get('WRAP')?.value ?? '')
  if (!(vers > 0)) notes.push(tx`The file does not state a LAS version; it was read as version 2.0.`)
  if (vers >= 3) throw new ReadError(tx`This is LAS 3.0. The workspace reads versions 1.2 and 2.0; please export the file as LAS 2.0.`)
  const dlm = (V.get('DLM')?.value ?? '').toUpperCase()
  // well section: in version 1.2 the value of a text field stands after the colon
  const old = vers < 2
  for (const [k, h] of W) { const v = old && !['STRT', 'STOP', 'STEP', 'NULL'].includes(k) ? h.desc || h.value : h.value; if (v) meta[k] = v + (h.unit && /^(STRT|STOP|STEP)$/.test(k) ? ` ${h.unit}` : '') }
  const nullV = num(W.get('NULL')?.value ?? '')
  if (Number.isNaN(nullV)) notes.push(tx`The file declares no NULL value, so nothing was treated as missing.`)

  const nc = C.length, cols: number[][] = C.map(() => [])
  let badRows = 0, badVals = 0, wrapBuf: number[] = [], lastDepth = NaN, skipping = false, stepV = num(W.get('STEP')?.value ?? ''); if (stepV === 0) stepV = NaN
  const split = (l: string): string[] => {
    const t = l.trim()
    const p = dlm === 'COMMA' ? t.split(',').map((s) => s.trim()) : dlm === 'TAB' ? l.split('\t').map((s) => s.trim()) : t.split(/[\s,]+/)
    if (p.length < nc && !dlm && /\d-\d/.test(t)) return t.replace(/(\d)-(?=\d)/g, '$1 -').split(/[\s,]+/) // columns that ran together: "123.4-999.25"
    return p
  }
  const push = (r: number[]) => { for (let c = 0; c < nc; c++) { const v = r[c]; cols[c].push(v === nullV ? NaN : v) } }
  const val = (s: string) => { const v = num(s); if (Number.isNaN(v) && s !== '' && !/^nan$/i.test(s)) badVals++; return v }
  for (i = data; i < lines.length; i++) {
    const l = lines[i]; const t = l.trim(); if (!t || t[0] === '#') continue
    if (t[0] === '~') break
    const p = split(l)
    if (wrap) {
      // In a wrapped file the depth stands alone on its line. A lone number that is the next depth starts a new record,
      // so one missing value spoils one record and not all that follow.
      const from = wrapBuf.length ? wrapBuf[0] : lastDepth, r = p.length === 1 ? (num(p[0]) - from) / stepV : NaN
      const next = skipping ? r > 0.5 && Math.abs(r - Math.round(r)) < 0.02 : Math.abs(r - 1) < 0.02
      if (skipping && !next && Number.isFinite(stepV)) continue
      if (wrapBuf.length && next) { badRows++; lastDepth = wrapBuf[0]; wrapBuf = [] }
      skipping = false
      for (const s of p) wrapBuf.push(val(s))
      if (wrapBuf.length === nc) { if (cols[0].length && Number.isNaN(stepV)) stepV = wrapBuf[0] - cols[0][cols[0].length - 1]; push(wrapBuf); lastDepth = wrapBuf[0]; wrapBuf = [] }
      else if (wrapBuf.length > nc) { badRows++; lastDepth = wrapBuf[0]; wrapBuf = []; skipping = true }
      continue
    }
    if (p.length !== nc) { badRows++; continue }
    push(p.map(val))
  }
  if (wrapBuf.length) badRows++
  const n = cols[0].length
  if (!n) throw new ReadError(badRows ? tx`No row has the ${nc} columns the header announces.` : tx`The data section is empty.`)
  if (badRows) notes.push(plural(badRows, tx`1 row skipped: the number of columns does not match the header.`, tx`${badRows} rows skipped: the number of columns does not match the header.`))
  if (badVals) notes.push(plural(badVals, tx`1 entry is not a number and counts as missing.`, tx`${badVals} entries are not a number and count as missing.`))

  // names: a repeated mnemonic gets ":2", ":3"
  const count = new Map<string, number>()
  const names = C.map((h) => { const k = (count.get(h.mnem) ?? 0) + 1; count.set(h.mnem, k); return k > 1 ? `${h.mnem}:${k}` : h.mnem })
  const dep = Float64Array.from(cols[0])
  let du = (C[0].unit || W.get('STRT')?.unit || '').toUpperCase()
  const wu = (W.get('STRT')?.unit ?? '').toUpperCase(); if (wu && du && wu[0] !== du[0]) notes.push(tx`The header gives the start depth in "${wu}" and the depth column in "${du}". The depth column was followed: check the depths.`)
  const isTime = /^(TIME|ETIM|DATE)/i.test(C[0].mnem) || /^(S|SEC|MIN|HR|H)$/.test(du)
  if (isTime) throw new ReadError(tx`The first column is time, not depth. Time-based LAS files are not supported yet.`)
  if (/^(F|FT|FEET|FOOT)$/.test(du)) { for (let k = 0; k < n; k++) dep[k] *= 0.3048; notes.push(tx`Depths were in feet and are converted to metres (1 ft = 0.3048 m).`); du = 'M' }
  else if (/^(\.1IN|0\.1IN)$/.test(du)) { for (let k = 0; k < n; k++) dep[k] *= 0.00254; notes.push(tx`Depths were in tenths of an inch and are converted to metres.`); du = 'M' }
  else if (!/^(M|METER|METERS|METRE|METRES)$/.test(du)) { notes.push(du ? tx`The depth unit "${du}" is not known: the depths were read as metres.` : tx`The depth unit is not stated: the depths were read as metres.`) }
  if (n > 1 && dep[0] > dep[n - 1]) { dep.reverse(); for (const c of cols.slice(1)) c.reverse(); notes.push(tx`The file runs upwards; the rows were turned round so that depth increases.`) }
  const curves: Curve[] = cols.slice(1).map((c, k) => {
    const h = C[k + 1], id = names[k + 1], f = family({ id })
    return { id, unit: h.unit, desc: h.desc || (f ? FAMILIES[f].what : ''), cls: f ? FAMILIES[f].cls : 'unstated', data: Float64Array.from(c) }
  })
  return { id: '', name: meta.WELL?.trim() || fileName, kind: 'log', indexKind: 'depth', index: { id: names[0], unit: 'm', desc: tx`Measured depth`, cls: 'measured', data: dep }, curves, source: fileName, meta, notes }
}
