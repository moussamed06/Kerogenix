// Well logs in tracks: depth downwards, one or two curves per track, each with its own printed scale (the usual layout of
// a log print). Thinned to the smallest and largest value per pixel, so no spike disappears.
import { tx } from '../core/i18n'
import { type PointerEvent, useState } from 'react'
import { type Curve, step, type Top } from '../core/dataset'
import { fmt, type System, toDisplay, unitName } from '../core/units'
import { useWidth } from './chart'
import { clampScale, path, scale, thin } from './scale'
export interface TrackCurve { curve: Curve; lo: number; hi: number; log?: boolean; color: number; dash?: boolean; name?: string }
export interface Track { title: string; curves: TrackCurve[] }
export interface Flag { title: string; at: (i: number) => { name: string; fill: string } | undefined; key: { name: string; fill: string }[] }
export function LogPlot({ depth, tracks, from, to, tops = [], flags = [], sys, height = 620 }: { depth: Float64Array; tracks: Track[]; from: number; to: number; tops?: Top[]; flags?: Flag[]; sys: System; height?: number }) {
  const [ref, w0] = useWidth<HTMLDivElement>(), [y, setY] = useState<number | null>(null)
  const DW = 58, FW = 26, W = Math.max(w0, DW + tracks.length * 102 + flags.length * FW), tw = (W - DW - flags.length * FW - 4) / tracks.length, HH = 14 + 32 * Math.max(...tracks.map((t) => t.curves.length)), H = height + HH + 6
  const sd = scale(from, to, HH, H - 6, false, 10), dd = scale(toDisplay('length', from, sys), toDisplay('length', to, sys), HH, H - 6, false, 12)
  let a = 0, b = depth.length; while (a < b && !(depth[a] >= from)) a++; while (b > a && !(depth[b - 1] <= to)) b--
  const x = depth.subarray(a, b); let at = -1
  if (y !== null && x.length) { const d = sd.inv(y); let lo = 0, hi = x.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (x[m] <= d) lo = m; else hi = m } at = Math.abs(x[lo] - d) < Math.abs(x[hi] - d) ? lo : hi }
  const move = (e: PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(), p = ((e.clientY - r.top) * H) / r.height; setY(p > HH ? p : null) }
  const read = at >= 0 ? [tx`Depth ${fmt(toDisplay('length', x[at], sys), 5)} ${unitName('length', sys)}`, ...tracks.flatMap((t) => t.curves.map((c) => `${c.name ?? c.curve.id} ${fmt(c.curve.data[a + at])}`)), ...flags.map((f) => f.at(a + at)?.name).filter(Boolean)].join(' · ') : ''
  const st = step(x), shown = tops.filter((t) => t.md >= from && t.md <= to); let last = -99
  return <figure className="chart logs" ref={ref}>
    <div className="lw" tabIndex={0} role="region" aria-label={tx`Well logs. Scrolls sideways on a narrow screen.`}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" tabIndex={0} aria-label={tx`Well logs from ${fmt(toDisplay('length', from, sys), 5)} to ${fmt(toDisplay('length', to, sys), 5)} ${unitName('length', sys)}: ${tracks.map((t) => t.curves.map((c) => c.name ?? c.curve.id).join(', ')).join('; ')}. Up and down arrows read the values.`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setY(null)} onKeyDown={(e) => { const k = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (k) { e.preventDefault(); setY(Math.min(H - 6, Math.max(HH, (y ?? HH) + k * (e.shiftKey ? 25 : 2)))) } }}>
        {dd.ticks.map((t) => <g key={t}><path className="grid" d={`M${DW} ${dd(t)}H${W}`} /><text className="tk" x={DW - 6} y={dd(t) + 4} textAnchor="end">{t.toLocaleString('en')}</text></g>)}
        <text className="al" x={4} y={HH - 8}>{sys === 'field' ? 'MD, ft' : 'MD, m'}</text>
        {tracks.map((t, k) => { const X0 = DW + k * tw, X1 = X0 + tw - 6; return <g key={k}>
          <rect className="tr" x={X0} y={HH} width={tw - 6} height={H - 6 - HH} />
          {t.curves.map((c, j) => { const s = scale(c.lo, c.hi, X0, X1, c.log), cs = clampScale(s, X0, X1), yy = 14 + 32 * j; return <g key={j}>
            <text className="tn" x={(X0 + X1) / 2} y={yy} textAnchor="middle">{c.name ?? c.curve.id}</text><path d={`M${X0} ${yy + 5}H${X1}`} stroke={`var(--s${c.color})`} strokeWidth="2.5" strokeDasharray={c.dash ? '5 3' : undefined} />
            <text className="ts" x={X0} y={yy + 17}>{c.lo}</text><text className="ts" x={(X0 + X1) / 2} y={yy + 17} textAnchor="middle">{c.curve.unit.replace(/_decimal$/, '').slice(0, 7)}</text><text className="ts" x={X1} y={yy + 17} textAnchor="end">{c.hi}</text>
            <path className="lg" d={path(thin(x, c.curve.data.subarray(a, b), (v) => sd(v)), cs, true)} stroke={`var(--s${c.color})`} strokeDasharray={c.dash ? '5 3' : undefined} /></g> })}
        </g> })}
        {flags.map((f, k) => { const X0 = W - 4 - (flags.length - k) * FW, r: { y0: number; y1: number; fill: string }[] = []; for (let i = 0; i < x.length; i++) { const v = f.at(a + i); if (!v) continue; const p = sd(x[i]), q = i + 1 < x.length && x[i + 1] - x[i] <= 3 * st ? sd(x[i + 1]) : sd(x[i] + st), l = r[r.length - 1]; if (l && l.fill === v.fill && p - l.y1 < 1) l.y1 = q; else r.push({ y0: p, y1: q, fill: v.fill }) } return <g key={k}><text className="ts" transform={`translate(${X0 + FW / 2 + 3} ${HH - 5}) rotate(-90)`}>{f.title}</text><rect className="tr" x={X0} y={HH} width={FW - 4} height={H - 6 - HH} />{r.map((q, i) => <rect key={i} x={X0} y={q.y0} width={FW - 4} height={Math.max(0.6, q.y1 - q.y0)} fill={q.fill} />)}</g> })}
        {shown.map((t, i) => { const p = sd(t.md), lab = p - last > 13; if (lab) last = p; return <g key={i}><path className="mk" d={`M${DW} ${p}H${W}`} />{lab && <text className="ml" x={DW + 4} y={p - 3}>{t.name}</text>}</g> })}
        {at >= 0 && <path className="cr" d={`M${DW} ${sd(x[at])}H${W}`} />}
      </svg>
    </div>
    {flags.map((f, i) => <ul className="key" key={i}><li><b>{f.title}</b></li>{f.key.map((q) => <li key={q.name}><svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" fill={q.fill} className="sw" /></svg>{q.name}</li>)}</ul>)}
    <p className="read" aria-live="polite">{read || tx`Point at the logs, or use the arrow keys, to read values.`}</p>
  </figure>
}
