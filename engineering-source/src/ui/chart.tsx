// One chart for the whole workspace: lines, dots or steps on one pair of axes. Never two y axes: other units get their
// own chart. Every chart can be read with a pointer, with the arrow keys, and as a table.
import { tx } from '../core/i18n'
import { type KeyboardEvent, type PointerEvent, useEffect, useId, useRef, useState } from 'react'
import { fmt, withUnit } from '../core/units'
import { path, scale, thin, tickText } from './scale'
export interface Series { name: string; x: ArrayLike<number>; y: ArrayLike<number>; kind?: 'line' | 'dots'; color?: number; dash?: boolean }
export interface Axis { label: string; unit?: string; log?: boolean; lo?: number; hi?: number; reverse?: boolean; text?: (v: number) => string }
export interface Mark { x?: number; y?: number; label: string }
const MAX_DOTS = 3000
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null), [w, set] = useState(640)
  useEffect(() => { const e = ref.current; if (!e) return; const o = new ResizeObserver(([q]) => set(Math.max(260, Math.round(q.contentRect.width)))); o.observe(e); return () => o.disconnect() }, [])
  return [ref, w]
}
function extent(a: ArrayLike<number>[], log?: boolean): [number, number] {
  let lo = Infinity, hi = -Infinity
  for (const s of a) for (let i = 0; i < s.length; i++) { const v = s[i]; if (Number.isFinite(v) && (!log || v > 0)) { if (v < lo) lo = v; if (v > hi) hi = v } }
  return [lo, hi]
}
/** Keeps a value until one of its inputs changes; the number of inputs may change too, which useMemo does not allow. */
function useKeep<T>(f: () => T, deps: unknown[]): T { const r = useRef<{ d: unknown[]; v: T } | null>(null); if (!r.current || r.current.d.length !== deps.length || deps.some((q, i) => !Object.is(q, r.current!.d[i]))) r.current = { d: deps, v: f() }; return r.current.v }
export function Chart({ title, x, y, series, height = 300, marks = [], note, zero }: { title: string; x: Axis; y: Axis; series: Series[]; height?: number; marks?: Mark[]; note?: string; zero?: boolean }) {
  const [ref, W] = useWidth<HTMLDivElement>(), id = useId(), [hov, setHov] = useState<{ s: number; i: number } | null>(null), [table, setTable] = useState(false)
  const H = height, L = 58, R = 14, T = 10, B = 44
  const live = series.filter((s) => s.x.length)
  const g = useKeep(() => {
    let [x0, x1] = extent(live.map((s) => s.x), x.log), [y0, y1] = extent(live.map((s) => s.y), y.log)
    if (!Number.isFinite(x0) || !Number.isFinite(y0)) return null
    if (zero && !y.log) { y0 = Math.min(0, y0); y1 = Math.max(0, y1) }
    if (y1 === y0) { const d = Math.abs(y0) * 0.1 || 1; y0 -= d; y1 += d } else if (!y.log) { const d = (y1 - y0) * 0.05; if (!(zero && y0 === 0)) y0 -= d; y1 += d } else { y0 = 10 ** Math.floor(Math.log10(y0) + 1e-9); y1 = 10 ** Math.ceil(Math.log10(y1) - 1e-9); if (y0 === y1) y1 *= 10 }
    if (x.log) { x0 = 10 ** Math.floor(Math.log10(x0) + 1e-9); x1 = 10 ** Math.ceil(Math.log10(x1) - 1e-9) }
    if (x1 === x0) { x0 -= 0.5; x1 += 0.5 }
    x0 = x.lo ?? x0; x1 = x.hi ?? x1; y0 = y.lo ?? y0; y1 = y.hi ?? y1
    const sx = x.reverse ? scale(x1, x0, L, W - R, x.log, W / 110) : scale(x0, x1, L, W - R, x.log, W / 110), sy = y.reverse ? scale(y1, y0, H - B, T, y.log, 5) : scale(y0, y1, H - B, T, y.log, 5)
    const shapes = live.map((s) => {
      if (s.kind === 'dots') { const st = Math.max(1, Math.ceil(s.x.length / MAX_DOTS)); const p: [number, number, number][] = []; let ok = 0; for (let i = 0; i < s.x.length; i++) if (Number.isFinite(s.x[i]) && Number.isFinite(s.y[i])) { if (ok++ % st === 0) { const a = sx(s.x[i]), b = sy(s.y[i]); if (Number.isFinite(a) && Number.isFinite(b) && a >= L - 1 && a <= W - R + 1 && b >= T - 1 && b <= H - B + 1) p.push([a, b, i]) } } return { dots: p, thinned: st > 1 ? tx`${p.length.toLocaleString('en')} of ${ok.toLocaleString('en')} points drawn` : '' } }
      return { d: path(thin(s.x, s.y, (v) => sx(v)), sy), thinned: '' }
    })
    return { sx, sy, shapes }
  }, [...live.flatMap((s) => [s.x, s.y, s.kind]), W, H, x.log, y.log, x.lo, x.hi, y.lo, y.hi, x.reverse, y.reverse, x.text, zero])
  const uy = y.unit ? ` ${y.unit}` : '', ux = x.unit ? ` ${x.unit}` : '', xt = x.text ?? ((v: number) => fmt(v, 4))
  const col = (s: Series, i: number) => `var(--s${((s.color ?? i) % 8) + 1})`
  const near = (e: PointerEvent<SVGSVGElement>) => {
    if (!g) return; const b = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - b.left) * W) / b.width, py = ((e.clientY - b.top) * H) / b.height; let best = Infinity, hit: typeof hov = null
    live.forEach((s, k) => { const d = g.shapes[k].dots; if (d) { for (const [a, c, i] of d) { const q = (a - px) ** 2 + (c - py) ** 2; if (q < best && q < 900) { best = q; hit = { s: k, i } } } return }
      const n = s.x.length, st = Math.max(1, Math.floor(n / 4000)); for (let i = 0; i < n; i += st) { const a = g.sx(s.x[i]), c = g.sy(s.y[i]); if (!Number.isFinite(a) || !Number.isFinite(c)) continue; const q = (a - px) ** 2 + ((c - py) / 6) ** 2; if (q < best) { best = q; hit = { s: k, i } } } })
    setHov(hit)
  }
  const key = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (dir) { e.preventDefault(); const c = hov ?? { s: 0, i: -1 }, n = live[c.s].x.length, big = e.shiftKey ? Math.max(1, Math.round(n / 20)) : 1; let i = Math.min(n - 1, Math.max(0, c.i + dir * big)); while (i > 0 && i < n - 1 && !Number.isFinite(live[c.s].y[i])) i += dir; setHov({ s: c.s, i }) }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const k = ((hov?.s ?? 0) + (e.key === 'ArrowDown' ? 1 : live.length - 1)) % live.length; setHov({ s: k, i: Math.min(live[k].x.length - 1, Math.max(0, hov?.i ?? 0)) }) }
    else if (e.key === 'Escape') setHov(null)
  }
  const h = hov && live[hov.s] && hov.i < live[hov.s].x.length ? hov : null
  const read = h ? `${live.length > 1 ? `${live[h.s].name}: ` : ''}${x.label} ${xt(live[h.s].x[h.i])}${ux}, ${y.label} ${fmt(live[h.s].y[h.i], 4)}${Number.isFinite(live[h.s].y[h.i]) ? uy : ''}` : ''
  const thinned = g?.shapes.map((s) => s.thinned).filter(Boolean).join('; ')
  return (
    <figure className="chart" ref={ref}>
      <figcaption><b>{title}</b><button type="button" className="mini" aria-pressed={table} onClick={() => setTable(!table)}>{table ? tx`Chart` : tx`Table`}</button></figcaption>
      {live.length > 1 && <ul className="key">{live.map((s, i) => <li key={i}><svg width="22" height="10" aria-hidden="true">{s.kind === 'dots' ? <circle cx="11" cy="5" r="4" fill={col(s, i)} /> : <path d="M0 5H22" stroke={col(s, i)} strokeWidth="2.5" strokeDasharray={s.dash ? '5 3' : undefined} />}</svg>{s.name}</li>)}</ul>}
      {!g ? <p className="empty">{tx`No values to draw.`}</p> : table ? <DataTable x={x} y={y} series={live} /> : <>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" tabIndex={0} aria-label={tx`${title}. ${y.label}${y.unit ? `, ${y.unit}` : ''} against ${x.label}${x.unit ? `, ${x.unit}` : ''}. Use the arrow keys to read values, or the Table button.`} aria-describedby={`${id}r`} onPointerMove={near} onPointerDown={near} onPointerLeave={() => setHov(null)} onKeyDown={key}>
          <defs><clipPath id={`${id}c`}><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath></defs>
          {g.sy.ticks.map((t) => <g key={t}><path className="grid" d={`M${L} ${g.sy(t)}H${W - R}`} /><text className="tk" x={L - 7} y={g.sy(t) + 4} textAnchor="end">{tickText(t)}</text></g>)}
          {g.sx.ticks.map((t) => <g key={t}><path className="grid v" d={`M${g.sx(t)} ${T}V${H - B}`} /><text className="tk" x={g.sx(t)} y={H - B + 16} textAnchor={x.text && g.sx(t) > W - 34 ? 'end' : 'middle'}>{x.text ? x.text(t) : tickText(t)}</text></g>)}
          <path className="ax" d={`M${L} ${T}V${H - B}H${W - R}`} />
          <text className="al" x={(L + W - R) / 2} y={H - 8} textAnchor="middle">{withUnit(x.label, x.unit)}</text>
          <text className="al" transform={`translate(12 ${(T + H - B) / 2}) rotate(-90)`} textAnchor="middle">{withUnit(y.label, y.unit)}</text>
          <g clipPath={`url(#${id}c)`}>
            {g.shapes.map((s, i) => s.dots ? <g key={i} fill={col(live[i], i)} className="dots">{s.dots.map(([a, b, k]) => <circle key={k} cx={a.toFixed(1)} cy={b.toFixed(1)} r={s.dots!.length > 400 ? 2 : 4} />)}</g> : <path key={i} className="ln" d={s.d} stroke={col(live[i], i)} strokeDasharray={live[i].dash ? '7 4' : undefined} />)}
            {marks.map((m, i) => m.x !== undefined ? <path key={i} className="mk" d={`M${g.sx(m.x)} ${T}V${H - B}`} /> : m.y !== undefined ? <path key={i} className="mk" d={`M${L} ${g.sy(m.y)}H${W - R}`} /> : null)}
            {h && <g><path className="cr" d={`M${g.sx(live[h.s].x[h.i])} ${T}V${H - B}`} /><circle className="hp" cx={g.sx(live[h.s].x[h.i])} cy={g.sy(live[h.s].y[h.i])} r="5" fill={col(live[h.s], h.s)} /></g>}
          </g>
          {marks.map((m, i) => m.x !== undefined ? <text key={i} className="ml" x={Math.min(W - R - 4, g.sx(m.x) + 4)} y={T + 12 + 14 * (i % 3)} textAnchor={g.sx(m.x) > W * 0.7 ? 'end' : 'start'}>{m.label}</text> : m.y !== undefined ? <text key={i} className="ml" x={W - R - 4} y={g.sy(m.y) - 5} textAnchor="end">{m.label}</text> : null)}
        </svg>
        <p className="read" id={`${id}r`} aria-live="polite">{read || ' '}</p></>}
      {(note || thinned) && <p className="cn">{[note, thinned].filter(Boolean).join(' ')}</p>}
    </figure>
  )
}
function DataTable({ x, y, series }: { x: Axis; y: Axis; series: Series[] }) {
  const same = series.every((s) => s.x === series[0].x), rows = 100, xt = x.text ?? ((v: number) => fmt(v, 5))
  const parts = same ? [series] : series.map((s) => [s])
  return <div className="tw" tabIndex={0} role="region" aria-label={tx`Values`}>{parts.map((p, k) => { const n = p[0].x.length, st = Math.max(1, Math.ceil(n / rows)); const idx: number[] = []; for (let i = 0; i < n; i += st) idx.push(i); return <table key={k}><caption>{st > 1 ? tx`Every ${st}th row of ${n.toLocaleString('en')}` : tx`${n} rows`}</caption><thead><tr><th scope="col">{withUnit(x.label, x.unit)}</th>{p.map((s) => <th scope="col" key={s.name}>{withUnit(s.name, y.unit)}</th>)}</tr></thead><tbody>{idx.map((i) => <tr key={i}><td>{xt(p[0].x[i])}</td>{p.map((s) => <td key={s.name}>{fmt(s.y[i], 4)}</td>)}</tr>)}</tbody></table> })}</div>
}
/** Bars for a histogram: one series, so no legend. */
export function Bars({ title, bins, label, unit, log }: { title: string; bins: { x0: number; x1: number; n: number }[]; label: string; unit?: string; log?: boolean }) {
  const [ref, W] = useWidth<HTMLDivElement>(), [h, setH] = useState<number | null>(null), H = 220, L = 58, R = 14, T = 10, B = 44
  if (!bins.length) return <figure className="chart" ref={ref}><figcaption><b>{title}</b></figcaption><p className="empty">{tx`No values to draw.`}</p></figure>
  const sx = scale(bins[0].x0, bins[bins.length - 1].x1, L, W - R, log, W / 110), top = Math.max(...bins.map((b) => b.n)), sy = scale(0, top * 1.05, H - B, T, false, 4)
  return <figure className="chart" ref={ref}><figcaption><b>{title}</b></figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" tabIndex={0} aria-label={tx`${title}: ${bins.length} classes from ${fmt(bins[0].x0)} to ${fmt(bins[bins.length - 1].x1)} ${unit ?? ''}; the fullest holds ${top} samples. Use the arrow keys to read each class.`} onPointerLeave={() => setH(null)} onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setH(Math.min(bins.length - 1, Math.max(0, (h ?? -1) + (e.key === 'ArrowRight' ? 1 : -1)))) } }}>
      {sy.ticks.map((t) => <g key={t}><path className="grid" d={`M${L} ${sy(t)}H${W - R}`} /><text className="tk" x={L - 7} y={sy(t) + 4} textAnchor="end">{tickText(t)}</text></g>)}
      {bins.map((b, i) => <g key={i} onPointerEnter={() => setH(i)}><rect x={sx(b.x0)} y={T} width={sx(b.x1) - sx(b.x0)} height={H - T - B} fill="transparent" /><rect x={sx(b.x0) + 1} y={sy(b.n)} width={Math.max(1, sx(b.x1) - sx(b.x0) - 2)} height={H - B - sy(b.n)} fill="var(--s1)" opacity={h === null || h === i ? 1 : 0.5} /></g>)}
      {sx.ticks.map((t) => <text key={t} className="tk" x={sx(t)} y={H - B + 16} textAnchor="middle">{tickText(t)}</text>)}
      <path className="ax" d={`M${L} ${T}V${H - B}H${W - R}`} /><text className="al" x={(L + W - R) / 2} y={H - 8} textAnchor="middle">{withUnit(label, unit)}</text><text className="al" transform={`translate(12 ${(T + H - B) / 2}) rotate(-90)`} textAnchor="middle">{tx`Samples`}</text>
    </svg><p className="read" aria-live="polite">{h === null ? ' ' : tx`${fmt(bins[h].x0, 4)} to ${fmt(bins[h].x1, 4)}${unit ? ` ${unit}` : ''}: ${bins[h].n.toLocaleString('en')} samples`}</p></figure>
}
