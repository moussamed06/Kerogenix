// CSV and JSON out. Text that a spreadsheet would run as a formula gets a leading apostrophe.
import { CLASS_TEXT, type Dataset } from './dataset'
export function cell(v: unknown): string {
  if (typeof v === 'number') return Number.isFinite(v) ? String(+v.toPrecision(10)) : ''
  let s = v === null || v === undefined ? '' : String(v)
  if (/^[\s]*[=+\-@\t\r]/.test(s) && !/^[+-]?\d*\.?\d+(e[+-]?\d+)?$/i.test(s)) s = `'${s}`
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
export const csv = (rows: unknown[][]): string => rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n'
export function datasetCsv(d: Dataset): string {
  const cols = [d.index, ...d.curves], out: string[] = []
  const about = [['# ' + d.name], ['# source: ' + d.source], ...(d.credit ? [['# ' + d.credit]] : []), ...(d.start ? [['# time counts from ' + d.start]] : []), ['# class: ' + cols.map((c) => `${c.id} = ${CLASS_TEXT[c.cls].label.toLowerCase()}`).join('; ')], ...d.notes.map((n) => ['# ' + n])]
  out.push(csv(about), cols.map((c) => cell(c.unit ? `${c.id} (${c.unit})` : c.id)).join(',') + '\r\n')
  const n = d.index.data.length
  for (let i = 0; i < n; i++) out.push(cols.map((c) => cell(c.data[i])).join(',') + '\r\n')
  return out.join('')
}
export const safeName = (s: string): string => s.replace(/[^\w.-]+/g, '-').replace(/^[-.]+|-+$/g, '').slice(0, 80) || 'kerogenix'
