// Drawing mode (plan section 6): a static, true-scale section through well F-12, used only when
// WebGL2 is missing, the context is lost twice, the start-up frame-rate probe fails, or the user asks.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Grid } from '../data/scene'
import type { LabelledScene } from '../data/access'

export type DrawReason = 'nowebgl' | 'context' | 'probe' | 'user'
export const REASON_TEXT: Record<DrawReason, string> = {
  nowebgl: 'This browser cannot draw 3D graphics (WebGL 2 is not available), so the field is shown as a drawing.',
  context: 'The 3D view stopped working twice (the browser lost its graphics context), so the field is shown as a drawing.',
  probe: 'This device drew the 3D view too slowly to move smoothly, even at low quality, so the field is shown as a drawing.',
  user: 'You chose drawing mode.',
}

const S0 = -400, S1 = 900, STEP = 20, TOP = -120, H = 3320, LABEL_PX = 13

/** Profile of a grid along the section line: nearest node within maxD metres of each sample, else a gap. */
function profile(g: Grid, ux: number, uz: number, maxD: number): (number | null)[] {
  const nodes = g.nodes.flat().filter((n): n is [number, number, number] => !!n)
  const out: (number | null)[] = []
  for (let s = S0; s <= S1; s += STEP) {
    const x = s * ux, z = s * uz; let best = Infinity, y: number | null = null
    for (const n of nodes) { const d = (n[0] - x) ** 2 + (n[2] - z) ** 2; if (d < best) { best = d; y = n[1] } }
    out.push(best <= maxD * maxD ? y : null)
  }
  return out
}

function path(ys: (number | null)[]): string {
  let d = '', pen = false
  ys.forEach((y, i) => { if (y === null) { pen = false; return } d += `${pen ? 'L' : 'M'}${S0 + i * STEP} ${-y} `; pen = true })
  return d
}

type Pick = { s: number; d: number; name: string }
/** Formation tops at the same depth (within 0.5 m) share one marker and one list entry. */
function groupPicks(ps: Pick[]): { s: number; d: number; names: string[] }[] {
  const out: { s: number; d: number; names: string[] }[] = []
  for (const p of [...ps].sort((a, b) => a.d - b.d)) {
    const last = out[out.length - 1]
    if (last && Math.abs(last.d - p.d) < 0.5) last.names.push(p.name)
    else out.push({ s: p.s, d: p.d, names: [p.name] })
  }
  return out
}

/** Label positions with at least `gap` between them, kept above `max`; labels move, markers stay. */
export function spread(ds: number[], gap: number, max: number): number[] {
  const y = [...ds]
  for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + gap)
  if (y.length && y[y.length - 1] > max) {
    y[y.length - 1] = max
    for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - gap)
  }
  return y
}

export function Drawing({ scene, reason, onRetry, plan }: { scene: LabelledScene | null; reason: DrawReason; onRetry: (() => void) | null; plan?: ReactNode }) {
  const sec = useMemo(() => {
    if (!scene) return null
    const pts = scene.well.value.points, end = pts[pts.length - 1], len = Math.hypot(end[0], end[2])
    const ux = end[0] / len, uz = end[2] / len
    const az = ((Math.atan2(end[0], -end[2]) * 180) / Math.PI + 360) % 360
    return {
      az, ux, uz,
      well: pts.map((p) => `${(p[0] * ux + p[2] * uz).toFixed(1)},${(-p[1]).toFixed(1)}`).join(' '),
      picks: groupPicks(scene.picks.value.filter((p) => p.surface !== 'Seabed').map((p) => ({ s: p.x * ux + p.z * uz, d: -p.y, name: p.surface }))),
      top: path(profile(scene.surface.value, ux, uz, 30)),
      sea: path(profile(scene.seabed.value, ux, uz, 120)),
    }
  }, [scene])

  // SVG units per screen pixel, so labels stay LABEL_PX tall at any window size.
  const ref = useRef<SVGSVGElement>(null)
  const [u, setU] = useState(6)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const ro = new ResizeObserver(() => { const h = el.getBoundingClientRect().height; if (h > 0) setU(H / h) })
    ro.observe(el); return () => ro.disconnect()
  }, [sec])
  const fs = LABEL_PX * u, right = Math.max(420, 5 * fs)
  const ly = sec ? spread(sec.picks.map((p) => p.d), fs * 1.3, 3060) : []
  const lx = sec ? Math.max(...sec.picks.map((p) => p.s)) + 3 * fs : 0

  return (
    <div className="fl-draw">
      <p className="serif fl-reason" role="status">{REASON_TEXT[reason]}</p>
      {onRetry && <button type="button" className="btn p" onClick={onRetry}>Try 3D again</button>}
      {sec ? (
        <figure className="fl-fig">
          <svg ref={ref} viewBox={`${S0 - 20} ${TOP} ${S1 - S0 + 20 + right} ${H}`} role="img" aria-labelledby="fl-sec-t fl-sec-d" className="fl-sec" style={{ fontSize: fs }}>
            <title id="fl-sec-t">Section through well 15/9-F-12</title>
            <desc id="fl-sec-d">True-scale vertical section from the wellhead toward the bottom of well F-12, showing sea level, the seabed at about 91 m, the well path, the top of the Hugin Formation near 2,800 m, and numbered formation tops that are listed beside the drawing.</desc>
            <line x1={S0} x2={S1} y1={0} y2={0} className="sea-l" />
            <path d={sec.sea} className="seabed-l" />
            <path d={sec.top} className="top-l" />
            <path d="M-30 -54.9 L30 -54.9 M0 -54.9 L0 -110 M-18 -54.9 L0 -110 L18 -54.9" className="rig-l" />
            <polyline points={sec.well} className="well-l" />
            {sec.picks.map((p, i) => (
              <g key={p.names[0]} aria-hidden="true"><rect x={p.s - 12} y={p.d - 12} width={24} height={24} className="pick-m" />
                <path d={`M${p.s + 16} ${p.d} L${lx - fs * 0.4} ${ly[i]}`} className="lead" />
                <text x={lx} y={ly[i] + fs * 0.35}>{i + 1}</text></g>
            ))}
            {[0, 1000, 2000, 3000].map((d) => <text key={d} x={S1 + 20} y={d + fs * 0.35} className="axis" aria-hidden="true">{d.toLocaleString('en')} m</text>)}
            <path d={`M${S0} 3150 h500`} className="bar" /><text x={S0} y={3150 - fs * 0.6} className="axis" aria-hidden="true">500 m</text>
          </svg>
          <ol className="fl-picks mono" aria-label="Formation tops on the section">
            {sec.picks.map((p) => <li key={p.names[0]}>{p.names.join(' / ')}: {Math.round(p.d).toLocaleString('en')} m</li>)}
          </ol>
          <figcaption className="mono">
            True scale, no vertical exaggeration. Section line from the F-12 wellhead toward its bottom hole, {Math.round(sec.az)}° from grid north.
            Seabed: EMODnet depths, computed by Kerogenix (datum-transformed). Top Hugin and formation tops: Equinor, interpreted (outlined squares). Well path: computed by Kerogenix from the survey.
          </figcaption>
        </figure>
      ) : <p className="serif">The scene data did not load, so the drawing cannot be shown.</p>}
      {plan}
    </div>
  )
}
