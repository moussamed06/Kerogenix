import { tx } from '../core/i18n'
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react'
import { fmt } from '../core/units'
import type { Spot } from '../res/plan'
/** One hue from light to dark: blue for water and rock, orange for pressure. */
const RAMP = { blue: ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'], orange: ['#fde3d3', '#fbc5a5', '#f8a576', '#f47230', '#d1560f', '#a4410a', '#742d06'] }
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export function names(w: readonly Spot[]): string[] { const c = { prod: 0, inj: 0 }; return w.map((s) => `${s.kind === 'prod' ? 'P' : 'I'}${++c[s.kind]}`) }
/** A map seen from above. `v` holds the cells row by row, the first row at the bottom. */
export function AreaMap({ title, nx, ny, lx, ly, v, lo, hi, log, ramp, unit, show, wells, sel, pick, children }: { title: string; nx: number; ny: number; lx: number; ly: number; v: ArrayLike<number>; lo: number; hi: number; log?: boolean; ramp: keyof typeof RAMP; unit: string; show: (v: number) => number; wells: readonly Spot[]; sel?: number; pick?: (x: number, y: number) => void; children?: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null), [at, setAt] = useState<[number, number] | null>(null), L = (q: number) => (log ? Math.log(q) : q)
  useEffect(() => {
    const g = ref.current?.getContext('2d'); if (!g) return; const im = g.createImageData(nx, ny), R = RAMP[ramp].map(rgb)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const t = Math.min(1, Math.max(0, hi > lo ? (L(v[j * nx + i]) - L(lo)) / (L(hi) - L(lo)) : 0.5)) * (R.length - 1), k = Math.min(R.length - 2, Math.floor(t)), o = 4 * ((ny - 1 - j) * nx + i); for (let c = 0; c < 3; c++) im.data[o + c] = R[k][c] + (t - k) * (R[k + 1][c] - R[k][c]); im.data[o + 3] = 255 }
    g.putImageData(im, 0, 0)
  }, [v, nx, ny, lo, hi, ramp, log]) // eslint-disable-line
  const pos = (e: PointerEvent<SVGSVGElement>): [number, number] => { const b = e.currentTarget.getBoundingClientRect(); return [Math.min(0.9999, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(0.9999, Math.max(0, 1 - (e.clientY - b.top) / b.height))] }
  const key = (e: KeyboardEvent) => { const d = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); const c = at ?? [0.5, 0.5], q = (a: number, n: number, k: number) => (Math.min(n - 1, Math.max(0, Math.floor(a * n) + k)) + 0.5) / n; setAt([q(c[0], nx, d[0]), q(c[1], ny, d[1])]) } else if (e.key === 'Enter' && at && pick) pick(at[0], at[1]) }
  const nm = names(wells), S = Math.max(lx, ly), c = at && [Math.floor(at[0] * nx), Math.floor(at[1] * ny)], mean = Array.from(v).reduce((a, b) => a + b, 0) / v.length
  return <figure className="chart map"><figcaption><b>{title}</b></figcaption>
    <div className="mapbox" style={{ aspectRatio: `${lx} / ${ly}`, maxWidth: `min(100%, ${(520 * lx) / S}px)` }}><canvas ref={ref} width={nx} height={ny} aria-hidden="true" />
      <svg viewBox={`0 0 ${(500 * lx) / S} ${(500 * ly) / S}`} role="img" tabIndex={0} aria-label={tx`${title}: ${nx} by ${ny} cells, mean ${fmt(show(mean))} ${unit}. Use the arrow keys to read each cell${pick ? tx` and Enter to put the chosen well there` : ''}.`} onPointerMove={(e) => setAt(pos(e))} onPointerLeave={() => setAt(null)} onClick={pick ? (e) => { const q = pos(e as unknown as PointerEvent<SVGSVGElement>); pick(q[0], q[1]) } : undefined} onKeyDown={key}>
        {c && <rect className="cell" x={(c[0] / nx) * (500 * lx) / S} y={(1 - (c[1] + 1) / ny) * (500 * ly) / S} width={(500 * lx) / S / nx} height={(500 * ly) / S / ny} />}
        {wells.map((w, i) => { const x = Math.min(0.97, Math.max(0.03, w.x)) * (500 * lx) / S, y = (1 - Math.min(0.97, Math.max(0.03, w.y))) * (500 * ly) / S; return <g key={i} className={`well${sel === i ? ' on' : ''}`}>{w.kind === 'prod' ? <circle cx={x} cy={y} r="8" /> : <path d={`M${x} ${y - 10}L${x + 10} ${y + 8}H${x - 10}Z`} />}<text x={x + (w.x > 0.85 ? -13 : 13)} y={y + (w.y > 0.9 ? 12 : 5)} textAnchor={w.x > 0.85 ? 'end' : 'start'}>{nm[i]}</text></g> })}
      </svg></div>
    <p className="read" aria-live="polite">{c ? `${fmt(show(v[c[1] * nx + c[0]]), 4)} ${unit}` : ' '}</p>
    <div className="ramp"><span>{fmt(show(lo))}</span><i style={{ background: `linear-gradient(90deg, ${RAMP[ramp].join(',')})` }} /><span>{fmt(show(hi))} {unit}{log && tx` (log scale)`}</span></div>
    {children}</figure>
}
