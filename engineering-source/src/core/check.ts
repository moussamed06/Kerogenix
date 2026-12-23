// Dataset checks. They only report: nothing here changes a value.
import { plural, tx } from './i18n'
import { type Dataset, step } from './dataset'
import { conversion, FAMILIES, family, unitState } from './families'
import { finite, summary } from './stats'
export interface Issue { level: 'error' | 'warn' | 'info'; curve: string; code: string; text: string; rows?: number }
const pct = (a: number, b: number) => `${((100 * a) / b).toFixed(a / b < 0.01 ? 2 : 1)}%`

export function check(d: Dataset): Issue[] {
  const out: Issue[] = [], x = d.index.data, n = x.length
  const add = (level: Issue['level'], curve: string, code: string, text: string, rows?: number) => out.push({ level, curve, code, text, ...(rows ? { rows } : {}) })
  if (!n) { add('error', d.index.id, 'empty', tx`The dataset has no rows.`); return out }
  // index
  const bad = n - finite(x).length
  if (bad) add('error', d.index.id, 'index-missing', d.indexKind === 'time' ? tx`${bad} rows have no date.` : tx`${bad} rows have no depth.`, bad)
  if (d.indexKind !== 'row' && n > 1) {
    let up = 0, down = 0, same = 0
    for (let i = 1; i < n; i++) { if (x[i] > x[i - 1]) up++; else if (x[i] < x[i - 1]) down++; else if (x[i] === x[i - 1]) same++ }
    if (same) add('warn', d.index.id, 'index-duplicate', d.indexKind === 'time' ? tx`${same} rows repeat the date of the row before.` : tx`${same} rows repeat the depth of the row before.`, same)
    if (up && down) add('error', d.index.id, 'index-order', d.indexKind === 'time' ? tx`The dates go up ${up} times and down ${down} times. Thickness and depth plots need one direction.` : tx`The depths go up ${up} times and down ${down} times. Thickness and depth plots need one direction.`, Math.min(up, down))
    const s = step(x); let gaps = 0, big = 0
    for (let i = 1; i < n; i++) { const g = Math.abs(x[i] - x[i - 1]); if (g > 3 * s) { gaps++; big = Math.max(big, g) } }
    if (gaps && d.indexKind === 'depth') add('warn', d.index.id, 'index-gap', tx`${gaps} gaps longer than three normal steps (${s.toPrecision(3)} m); the longest is ${big.toFixed(2)} m.`, gaps)
  }
  // curves
  const seen = new Map<string, number>()
  for (const c of d.curves) {
    const s = summary(c.data), f = family(c)
    seen.set(c.id, (seen.get(c.id) ?? 0) + 1)
    if (!s.n) { add('warn', c.id, 'all-missing', tx`Every value is missing.`, n); continue }
    if (s.missing) add('info', c.id, 'missing', tx`${s.missing.toLocaleString('en')} of ${n.toLocaleString('en')} values are missing (${pct(s.missing, n)}).`, s.missing)
    // null codes the file does not declare
    for (const v of [-999.25, -999, -9999, -9999.25, 999.25, 9999]) {
      let k = 0; for (const y of c.data) if (y === v) k++
      if (k > 1 || (k === 1 && v < 0)) add('error', c.id, 'null-code', tx`${k} values are exactly ${v}, a usual code for "no value" that the file does not declare. They would spoil every average.`, k)
    }
    const conv = conversion(c, s.p50), us = unitState(c)
    if (us === 'missing') add('warn', c.id, 'unit-missing', f ? tx`No unit in the file. ${FAMILIES[f].what} is normally in ${FAMILIES[f].unit}.` : tx`No unit in the file.`)
    else if (us === 'other') add('warn', c.id, 'unit-other', tx`The unit is "${c.unit}"; the calculations here expect ${f ? FAMILIES[f].unit : '?'}.`)
    if (conv) add('warn', c.id, 'unit-scale', tx`The values look like they need a conversion (${conv.why}): the middle value is ${s.p50.toPrecision(4)}.`)
    else if (f && f !== 'PRESS') {
      const { lo, hi } = FAMILIES[f]; let k = 0; for (const y of c.data) if (y < lo || y > hi) k++
      if (k) add(k / s.n > 0.05 ? 'warn' : 'info', c.id, 'range', tx`${k.toLocaleString('en')} values (${pct(k, s.n)}) lie outside the usual range ${lo} to ${hi} ${FAMILIES[f].unit}. Smallest ${s.min.toPrecision(4)}, largest ${s.max.toPrecision(4)}.`, k)
    }
    // long flat runs: padding, a stuck tool, or a clipped scale
    if (d.kind === 'log' && f && !['CALI', 'SW', 'VSH', 'K', 'PHI'].includes(f)) {
      let run = 1, rows = 0, runs = 0
      for (let i = 1; i <= n; i++) { if (i < n && c.data[i] === c.data[i - 1]) run++; else { if (run >= 50) { rows += run; runs++ } run = 1 } }
      if (runs) add('warn', c.id, 'flat', plural(runs, tx`${rows} values sit in 1 flat stretch of 50 or more equal readings: padding, a stuck tool or a clipped scale.`, tx`${rows} values sit in ${runs} flat stretches of 50 or more equal readings: padding, a stuck tool or a clipped scale.`), rows)
    }
    // isolated spikes: far from both neighbours, which agree with each other (median absolute step as the yardstick)
    if (d.kind === 'log' && (f === 'RHOB' || f === 'NPHI' || f === 'DT' || f === 'GR')) {
      const st: number[] = []; for (let i = 1; i < n; i++) { const g = Math.abs(c.data[i] - c.data[i - 1]); if (Number.isFinite(g)) st.push(g) }
      st.sort((a, b) => a - b); const typ = st[Math.floor(st.length * 0.95)]; let k = 0
      if (typ > 0) for (let i = 1; i < n - 1; i++) { const a = c.data[i - 1], b = c.data[i], e = c.data[i + 1]; if (Math.min(Math.abs(b - a), Math.abs(b - e)) > 5 * typ && Math.abs(a - e) < 2 * typ) k++ }
      if (k) add('info', c.id, 'spike', plural(k, tx`1 single-sample spike: one reading far from both neighbours.`, tx`${k} single-sample spikes: one reading far from both neighbours.`), k)
    }
  }
  for (const [id, k] of seen) if (k > 1) add('warn', id, 'duplicate-name', tx`${k} curves share this name.`)
  // time gaps and resistivity below zero are covered above; production: water, oil and gas all missing in a row
  const rank = { error: 0, warn: 1, info: 2 }
  return out.sort((a, b) => rank[a.level] - rank[b.level])
}
