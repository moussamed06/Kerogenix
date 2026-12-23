// CSV reader: finds the separator, the decimal mark, the header, a units row and the index column (depth or date).
import { plural, tx } from '../core/i18n'
import type { Curve, Dataset, DatasetKind } from '../core/dataset'
import { FAMILIES, family } from '../core/families'
import { MAX_BYTES, MAX_CURVES, ReadError } from './las'

/** RFC 4180 fields: quotes, doubled quotes, line breaks inside quotes. */
export function parse(text: string, sep: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], f = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c; continue }
    if (c === '"' && f.trim() === '') { q = true; f = '' }
    else if (c === sep) { row.push(f); f = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.length > 1 || row[0].trim()) rows.push(row); row = [] }
    else f += c
  }
  if (q) throw new ReadError(tx`A quotation mark is opened and never closed.`)
  row.push(f); if (row.length > 1 || row[0].trim()) rows.push(row)
  return rows
}
export function separator(text: string): string {
  const head = text.split(/\r\n|\n|\r/).filter((l) => l.trim() && !l.startsWith('#')).slice(0, 20)
  let best = ',', score = 0
  for (const s of [';', '\t', ',', '|']) {
    const n = head.map((l) => l.split(s).length - 1), m = Math.min(...n)
    const v = m * (new Set(n).size === 1 ? 2 : 1) + (s === ';' && m > 0 ? 0.5 : 0)
    if (v > score) { score = v; best = s }
  }
  if (!score) throw new ReadError(tx`No column separator was found. The reader knows comma, semicolon, tab and "|".`)
  return best
}
const MISSING = /^(|-|nan|na|n\/a|null|none|missing)$/i
type DateOrder = 'ymd' | 'dmy' | 'mdy'
const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
/** Day, month and year as written, and the time of day as a fraction. */
export function dateParts(s: string): [number, number, number, number] | undefined {
  const m = /^(\d{1,4})[-/.\s](\d{1,2}|[A-Za-z]{3,9})[-/.\s](\d{1,4})(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?\s*(?:Z|AM|PM)?)?$/i.exec(s.trim()); if (!m) return undefined
  const mon = /^[A-Za-z]/.test(m[2]) ? MON.indexOf(m[2].slice(0, 3).toLowerCase()) + 101 : Number(m[2])
  return mon === 100 ? undefined : [Number(m[1]), mon, Number(m[3]), m[4] ? (((Number(m[4]) % 12) + (/PM$/i.test(s.trim()) || (Number(m[4]) >= 12 && !/AM$/i.test(s.trim())) ? 12 : 0)) / 24 + Number(m[5]) / 1440 + Number(m[6] ?? 0) / 86400) : 0]
}
function dayNumber(p: [number, number, number, number], o: DateOrder): number {
  let [a, b, c] = p, y: number, m: number, d: number
  if (b > 100) { b -= 100; if (a > 31) [y, m, d] = [a, b, c]; else [d, m, y] = [a, b, c] }
  else if (o === 'ymd') [y, m, d] = [a, b, c]
  else if (o === 'dmy') [d, m, y] = [a, b, c]
  else [m, d, y] = [a, b, c]
  if (y < 100) y += y < 50 ? 2000 : 1900
  const t = Date.UTC(y, m - 1, d), q = new Date(t)
  return q.getUTCFullYear() === y && q.getUTCMonth() === m - 1 && q.getUTCDate() === d ? t / 864e5 + p[3] : NaN
}
/** "Porosity (%)", "GR [API]" → name and unit. */
export const nameUnit = (h: string): { name: string; unit: string } => { const m = /^(.*?)\s*[[(]([^\])]*)[\])]\s*$/.exec(h.trim()); return m && m[1] ? { name: m[1].trim(), unit: m[2].trim() } : { name: h.trim(), unit: '' } }

export function readCsv(text: string, fileName = 'file.csv', kind?: DatasetKind): Dataset {
  if (text.length > MAX_BYTES) throw new ReadError(tx`The file is larger than ${MAX_BYTES / 1e6} MB.`)
  if (text.includes('\u0000')) throw new ReadError(tx`This is a binary file, not CSV text. Save an Excel sheet as CSV first.`)
  const src = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).filter((l) => !/^"?#/.test(l)).join('\n')
  if (!src.trim()) throw new ReadError(tx`The file is empty.`)
  const sep = separator(src), rows = parse(src, sep), notes: string[] = []
  const nc = rows[0].length
  if (nc > MAX_CURVES) throw new ReadError(tx`The file has ${nc} columns; the limit is ${MAX_CURVES}.`)
  // decimal comma: only possible when the comma is not the separator
  const body = rows.slice(1).flat()
  const comma = body.some((s) => /^\s*[+-]?0,\d+\s*$/.test(s) || /^\s*[+-]?\d+,(\d{1,2}|\d{4,})\s*$/.test(s)) && !body.some((s) => /^\s*[+-]?\d+\.\d+\s*$/.test(s)) || sep !== ',' && body.filter((s) => /^\s*[+-]?\d+,\d+\s*$/.test(s)).length > body.filter((s) => /^\s*[+-]?\d+\.\d+\s*$/.test(s)).length
  if (comma) notes.push(tx`Numbers use a decimal comma and were read that way.`)
  let thousands = false
  const num = (s: string): number => {
    let t = s.trim(); if (MISSING.test(t)) return NaN
    if (comma) t = t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')
    else if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) { t = t.replace(/,/g, ''); thousands = true }
    return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t) ? Number(t) : NaN
  }
  const isNum = (s: string) => Number.isFinite(num(s))
  if (rows[0].some((s) => isNum(s))) throw new ReadError(tx`The first row holds numbers. The file needs a header row with the column names.`)
  const head = rows[0].map(nameUnit); let first = 1
  if (rows[1] && !rows[1].some((s) => isNum(s) || dateParts(s)) && rows[1].some((s) => s.trim())) { rows[1].forEach((u, i) => { if (head[i] && !head[i].unit) head[i].unit = u.trim().replace(/^[[(]|[\])]$/g, '') }); first = 2; notes.push(tx`The second row was read as units.`) }
  const good = rows.slice(first).filter((r) => r.length === nc), bad = rows.length - first - good.length
  if (!good.length) throw new ReadError(bad ? tx`No row has the ${nc} columns of the header.` : tx`The file has a header and no rows.`)
  if (bad) notes.push(plural(bad, tx`1 row skipped: the number of columns does not match the header.`, tx`${bad} rows skipped: the number of columns does not match the header.`))
  // index: a depth column, else a date column, else the row number
  const col = (i: number) => good.map((r) => r[i])
  const dateCol = head.findIndex((h, i) => (/date|time|day|month|datum|dato/i.test(h.name) || i === 0) && col(i).slice(0, 50).filter((s) => dateParts(s)).length > 0.8 * Math.min(50, good.length))
  const depthCol = head.findIndex((h) => /^(dept|depth|md|measured_?\s?depth|tiefe|profondeur)\b/i.test(h.name))
  const dayCol = head.findIndex((h) => /^(days?|time)$/i.test(h.name) && !dateParts(good[0][head.indexOf(h)]))
  let index: Curve, indexKind: Dataset['indexKind'], start: string | undefined, skip = -1
  const k = kind ?? (depthCol >= 0 ? 'log' : dateCol >= 0 || dayCol >= 0 ? 'production' : 'table')
  if (depthCol >= 0 && k !== 'production') {
    skip = depthCol; const x = Float64Array.from(col(depthCol), num), u = head[depthCol].unit
    if (/^(f|ft|feet)$/i.test(u)) { x.forEach((v, i) => { x[i] = v * 0.3048 }); notes.push(tx`Depths were in feet and are converted to metres (1 ft = 0.3048 m).`) }
    else if (!/^m(et(er|re)s?)?$/i.test(u)) notes.push(u ? tx`The depth unit is "${u}": the depths were read as metres.` : tx`The depth unit is not stated: the depths were read as metres.`)
    index = { id: head[depthCol].name, unit: 'm', desc: tx`Depth`, cls: 'unstated', data: x }; indexKind = 'depth'
  } else if (dateCol >= 0) {
    skip = dateCol; const p = col(dateCol).map(dateParts)
    let o: DateOrder = 'dmy'; const f = p.filter((q): q is [number, number, number, number] => !!q && q[1] <= 100)
    if (f.some((q) => q[0] > 31)) o = 'ymd'
    else if (f.some((q) => q[0] > 12)) o = 'dmy'
    else if (f.some((q) => q[1] > 12)) o = 'mdy'
    else if (f.length) notes.push(tx`Dates such as 03/04/2020 can be read two ways: they were read as day/month/year. Use 2020-04-03 to be sure.`)
    const d = p.map((q) => (q ? dayNumber(q, o) : NaN)), d0 = Math.floor(d.reduce((a, b) => (b < a ? b : a), Infinity))
    if (!Number.isFinite(d0)) throw new ReadError(tx`The dates in "${head[dateCol].name}" could not be read.`)
    start = new Date(d0 * 864e5).toISOString().slice(0, 10)
    index = { id: head[dateCol].name, unit: 'days', desc: tx`Days since ${start}`, cls: 'unstated', data: Float64Array.from(d, (v) => v - d0) }; indexKind = 'time'
  } else if (dayCol >= 0) {
    skip = dayCol; const u = head[dayCol].unit, by = /^h(ou)?rs?$|^h$/i.test(u) ? 24 : /^min(ute)?s?$/i.test(u) ? 1440 : /^s(ec(ond)?s?)?$/i.test(u) ? 86400 : 1
    if (by > 1) notes.push(tx`Time was in "${u}" and is converted to days.`); else if (!/^d(ays?)?$/i.test(u) && !/^days?$/i.test(head[dayCol].name)) notes.push(u ? tx`The time unit is "${u}": the times were read as days.` : tx`The time unit is not stated: the times were read as days.`)
    index = { id: head[dayCol].name, unit: 'days', desc: tx`Days`, cls: 'unstated', data: Float64Array.from(col(dayCol), (v) => num(v) / by) }; indexKind = 'time'
  } else { index = { id: 'ROW', unit: '', desc: tx`Row number`, cls: 'computed', data: Float64Array.from(good, (_, i) => i + 1) }; indexKind = 'row'; notes.push(tx`No depth or date column was found: rows are numbered.`) }
  const curves: Curve[] = []; let text0 = 0
  const count = new Map<string, number>()
  head.forEach((h, i) => {
    if (i === skip) return
    const s = col(i); const v = Float64Array.from(s, num); let odd = 0
    s.forEach((t, j) => { if (Number.isNaN(v[j]) && !MISSING.test(t.trim())) odd++ })
    const filled = s.filter((t) => !MISSING.test(t.trim())).length
    if (filled && odd === filled) { text0++; return } // a text column (well name, remark): not a curve
    if (odd) notes.push(`${h.name}: ${plural(odd, tx`1 entry is not a number and counts as missing.`, tx`${odd} entries are not a number and count as missing.`)}`)
    const nm = h.name || tx`Column ${i + 1}`, c = (count.get(nm) ?? 0) + 1; count.set(nm, c)
    const id = c > 1 ? `${nm}:${c}` : nm, f = family({ id })
    curves.push({ id, unit: h.unit, desc: f ? FAMILIES[f].what : '', cls: k === 'core' ? 'measured' : 'unstated', data: v })
  })
  if (thousands) notes.push(tx`Commas inside numbers, as in 1,200, were read as thousands separators.`)
  if (text0) notes.push(plural(text0, tx`1 text column left out.`, tx`${text0} text columns left out.`))
  if (!curves.length) throw new ReadError(tx`No column of numbers was found besides the index.`)
  // keep the index rising
  const x = index.data
  if (indexKind !== 'row' && x.some((v, i) => i > 0 && v < x[i - 1])) {
    const ord = Array.from(x.keys()).sort((a, b) => (Number.isNaN(x[a]) ? 1 : Number.isNaN(x[b]) ? -1 : x[a] - x[b])), re = (d: Float64Array) => Float64Array.from(ord, (i) => d[i])
    index = { ...index, data: re(x) }; for (const c of curves) c.data = re(c.data)
    notes.push(tx`The rows were not in order and were sorted by ${index.id}.`)
  }
  return { id: '', name: fileName.replace(/\.[^.]+$/, ''), kind: k, indexKind, index, ...(start ? { start } : {}), curves, source: fileName, meta: {}, notes }
}
