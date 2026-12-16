// Drawing mode (plan section 6): a static, true-scale section through well F-12, used only when
// WebGL2 is missing, the context is lost twice, the start-up frame-rate probe fails, or the user asks.
import { useMemo } from 'react'
import type { Grid, SceneData } from '../data/scene'

export type DrawReason = 'nowebgl' | 'context' | 'probe' | 'user'
export const REASON_TEXT: Record<DrawReason, string> = {
  nowebgl: 'This browser cannot draw 3D graphics (WebGL 2 is not available), so the field is shown as a drawing.',
  context: 'The 3D view stopped working twice (the browser lost its graphics context), so the field is shown as a drawing.',
  probe: 'This device drew the 3D view too slowly to move smoothly, even at low quality, so the field is shown as a drawing.',
  user: 'You chose drawing mode.',
}

const S0 = -400, S1 = 900, STEP = 20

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

export function Drawing({ data, reason, onRetry }: { data: SceneData | null; reason: DrawReason; onRetry: (() => void) | null }) {
  const sec = useMemo(() => {
    if (!data) return null
    const pts = data.well.points, end = pts[pts.length - 1], len = Math.hypot(end[0], end[2])
    const ux = end[0] / len, uz = end[2] / len
    const az = ((Math.atan2(end[0], -end[2]) * 180) / Math.PI + 360) % 360
    return {
      az, ux, uz,
      well: pts.map((p) => `${(p[0] * ux + p[2] * uz).toFixed(1)},${(-p[1]).toFixed(1)}`).join(' '),
      picks: data.picks.picks.filter((p) => p.surface !== 'Seabed').map((p) => ({ s: p.x * ux + p.z * uz, d: -p.y, name: p.surface })),
      top: path(profile(data.surface, ux, uz, 30)),
      sea: path(profile(data.seabed, ux, uz, 120)),
    }
  }, [data])

  return (
    <div className="fl-draw">
      <p className="serif fl-reason" role="status">{REASON_TEXT[reason]}</p>
      {onRetry && <button type="button" className="btn p" onClick={onRetry}>Try 3D again</button>}
      {sec ? (
        <figure>
          <svg viewBox={`${S0 - 20} -120 ${S1 - S0 + 300} 3320`} role="img" aria-labelledby="fl-sec-t fl-sec-d" className="fl-sec">
            <title id="fl-sec-t">Section through well 15/9-F-12</title>
            <desc id="fl-sec-d">True-scale vertical section from the wellhead toward the bottom of well F-12, showing sea level, the seabed at about 91 m, the well path, three formation tops and the top of the Hugin Formation near 2,800 m.</desc>
            <line x1={S0} x2={S1} y1={0} y2={0} className="sea-l" />
            <path d={sec.sea} className="seabed-l" />
            <path d={sec.top} className="top-l" />
            <path d="M-30 -54.9 L30 -54.9 M0 -54.9 L0 -110 M-18 -54.9 L0 -110 L18 -54.9" className="rig-l" />
            <polyline points={sec.well} className="well-l" />
            {sec.picks.map((p) => (
              <g key={p.name}><rect x={p.s - 12} y={p.d - 12} width={24} height={24} className="pick-m" />
                <text x={p.s + 40} y={p.d + 10}>{p.name} · {Math.round(p.d).toLocaleString('en')} m</text></g>
            ))}
            {[0, 1000, 2000, 3000].map((d) => <text key={d} x={S1 + 20} y={d + 10} className="axis">{d.toLocaleString('en')} m</text>)}
            <path d={`M${S0} 3150 h500`} className="bar" /><text x={S0} y={3130} className="axis">500 m</text>
          </svg>
          <figcaption className="mono">
            True scale, no vertical exaggeration. Section line from the F-12 wellhead toward its bottom hole, {Math.round(sec.az)}° from grid north.
            Seabed: EMODnet, measured. Top Hugin and formation tops: Equinor, interpreted (outlined squares). Well path: reconstructed from the survey.
          </figcaption>
        </figure>
      ) : <p className="serif">The scene data did not load, so the drawing cannot be shown.</p>}
    </div>
  )
}
