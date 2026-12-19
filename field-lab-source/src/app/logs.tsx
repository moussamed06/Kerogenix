// G4.5c well-logs panel (F-12 and F-4): SVG tracks, MD increasing downward. Loads nothing until it is opened; then the meta, then only the default layer
// (GR and PHIF for F-12, KLOGH_NEW for F-4). Other tracks fetch when their "Load" box is ticked. Null samples are gaps. Every curve shows its source mnemonic,
// unit and class; every track has a table as a text alternative.
import { useEffect, useRef, useState } from 'react'
import { loadCurve, loadWellLogMeta, LOG_WELLS, type LogSeries, type LogWell, type WellLogMeta } from '../data/access'
import { curvePath, curveStats, defaultCurves, fillText, logPicks, niceTicks, reservoirWindow, tracksFor, wellExtent, type LogPick, type Scale } from '../data/logs'
import { CLASS_TEXT, SWATCH, type Labelled } from '../data/meta'
import type { Pick } from '../data/scene'
import { minus, type Lazy } from './layers'

export const DEPTH_AXIS_TEXT = 'MD RKB (m), Equinor datum 54.9 m above MSL'
export const WELL_TEXT: Record<LogWell, string> = { 'F-12': '15/9-F-12', 'F-4': '15/9-F-4' }
const num = (v: number, d = 1) => minus(v.toLocaleString('en-US', { maximumFractionDigits: d }))
/** A unit the file does not state is shown as that, not guessed. */
export const unitText = (u: string) => (u === 'UNKNOWN' ? 'unit not stated' : u)
export const classText = (c: 'measured' | 'interpreted') => (c === 'measured' ? CLASS_TEXT.measured : `${CLASS_TEXT.interpreted}, Equinor`)
const scaleText = (s: Scale) => `${num(s.min, 2)} to ${num(s.max, 2)}${s.log ? ' (log)' : ''}`

export type Series = Record<string, Lazy<Labelled<LogSeries>>>

/** Loads the meta of the opened well, then its default-layer curves; `load` fetches more curves on demand. Nothing runs before the panel is mounted. */
export function useWellLogs(well: LogWell): { meta: Lazy<WellLogMeta>; series: Series; load: (ids: string[]) => void } {
  const [meta, setMeta] = useState<Lazy<WellLogMeta>>({ status: 'loading' })
  const [series, setSeries] = useState<Series>({})
  const ctl = useRef<{ m: WellLogMeta | null; ac: AbortController; asked: Set<string> } | null>(null)
  const ask = (m: WellLogMeta, ac: AbortController, asked: Set<string>, ids: string[]) => {
    for (const id of ids) {
      if (asked.has(id)) continue
      asked.add(id); setSeries((s) => ({ ...s, [id]: { status: 'loading' } }))
      loadCurve(m, id, { signal: ac.signal }).then(
        (data) => setSeries((s) => ({ ...s, [id]: { status: 'ready', data } })),
        (e) => { if (!ac.signal.aborted) { asked.delete(id); setSeries((s) => ({ ...s, [id]: { status: 'error', message: e instanceof Error ? e.message : String(e) } })) } })
    }
  }
  useEffect(() => {
    const ac = new AbortController(), c = { m: null as WellLogMeta | null, ac, asked: new Set<string>() }
    ctl.current = c; setMeta({ status: 'loading' }); setSeries({})
    loadWellLogMeta(well, { signal: ac.signal }).then((m) => { c.m = m; setMeta({ status: 'ready', data: m }); ask(m, ac, c.asked, defaultCurves(m)) },
      (e) => { if (!ac.signal.aborted) setMeta({ status: 'error', message: e instanceof Error ? e.message : String(e) }) })
    return () => ac.abort()
  }, [well])
  return { meta, series, load: (ids) => { const c = ctl.current; if (c?.m) ask(c.m, c.ac, c.asked, ids) } }
}

// ---- tracks -------------------------------------------------------------------------------------------------------------
const TW = 110, TH = 560, AW = 56

function DepthAxis({ win, uid }: { win: [number, number]; uid: string }) {
  const y = (md: number) => ((md - win[0]) / (win[1] - win[0])) * TH
  return (
    <svg className="fl-log-svg fl-log-axis" width={AW} height={TH} viewBox={`0 0 ${AW} ${TH}`} role="img" aria-labelledby={`la-${uid}`}>
      <title id={`la-${uid}`}>Depth axis, {DEPTH_AXIS_TEXT}, from {num(win[0], 0)} to {num(win[1], 0)} m, increasing downward</title>
      {niceTicks(win[0], win[1], 10).map((t) => <g key={t}><line className="tick" x1={AW - 5} x2={AW} y1={y(t)} y2={y(t)} /><text className="tick" x={AW - 8} y={y(t) + 3} textAnchor="end">{num(t, 0)}</text></g>)}
      <text className="axis" transform={`translate(10 ${TH / 2}) rotate(-90)`} textAnchor="middle">{DEPTH_AXIS_TEXT}</text>
    </svg>
  )
}

function Track({ def, curves, series, picks, win, uid }: {
  def: ReturnType<typeof tracksFor>[number]['def']; curves: ReturnType<typeof tracksFor>[number]['curves']; series: Series; picks: LogPick[]; win: [number, number]; uid: string
}) {
  const y = (md: number) => ((md - win[0]) / (win[1] - win[0])) * TH
  const x = (t: number) => t * TW
  const first = curves[0].scale
  const vlines: number[] = []
  if (first.log) { const a = Math.log10(first.min), b = Math.log10(first.max); for (let k = Math.ceil(a - 1e-9); k <= b + 1e-9; k++) vlines.push((k - a) / (b - a)) } else vlines.push(0, 0.25, 0.5, 0.75, 1)
  const loaded = curves.filter((c) => series[c.id]?.status === 'ready')
  return (
    <svg className="fl-log-svg fl-log-trk" width={TW} height={TH} viewBox={`0 0 ${TW} ${TH}`} role="img" aria-labelledby={`lt-${uid}-${def.id}`} data-track={def.id}>
      <title id={`lt-${uid}-${def.id}`}>{def.title} track, {curves.map((c) => c.meta.source_mnemonic).join(' and ')}, {loaded.length ? `${loaded.length} of ${curves.length} loaded` : 'not loaded'}. A table with the same information follows the tracks.</title>
      <defs><clipPath id={`lc-${uid}-${def.id}`}><rect x={0} y={0} width={TW} height={TH} /></clipPath></defs>
      {vlines.map((t, i) => <line key={i} className="grid" x1={x(t)} x2={x(t)} y1={0} y2={TH} />)}
      {niceTicks(win[0], win[1], 10).map((t) => <line key={t} className="grid" x1={0} x2={TW} y1={y(t)} y2={y(t)} />)}
      <rect className="frame" x={0.5} y={0.5} width={TW - 1} height={TH - 1} />
      <g clipPath={`url(#lc-${uid}-${def.id})`}>
        {curves.map((c) => {
          const s = series[c.id]
          if (s?.status !== 'ready') return null
          const { d, runs } = curvePath(s.data.value.depth, s.data.value.values, c.scale, x, y, win)
          return <path key={c.id} className={`crv ${c.style}`} data-curve={c.id} data-runs={runs.length} d={d} />
        })}
      </g>
      {loaded.length === 0 && <text className="msg" x={TW / 2} y={TH / 2} textAnchor="middle">{curves.some((c) => series[c.id]?.status === 'loading') ? 'Loading…' : 'Not loaded'}</text>}
      {picks.filter((p) => p.md >= win[0] && p.md <= win[1] && (p.key === 'hugin_top' || p.key === 'hugin_base')).map((p) => (
        <g key={p.key}><line className="pick" data-pick={p.key} x1={0} x2={TW} y1={y(p.md)} y2={y(p.md)} /><text className="pick-l" x={TW - 3} y={y(p.md) - 5} textAnchor="end">{p.label} {num(p.md, 1)}</text></g>))}
    </svg>
  )
}

function TrackHeader({ def, curves, series, shown, onToggle }: {
  def: ReturnType<typeof tracksFor>[number]['def']; curves: ReturnType<typeof tracksFor>[number]['curves']; series: Series; shown: boolean; onToggle: (on: boolean) => void
}) {
  const later = curves.filter((c) => !c.byDefault)
  const err = curves.find((c) => series[c.id]?.status === 'error')
  return (
    <div className="fl-log-h" style={{ width: TW }} data-track={def.id}>
      <p className="mono fl-log-t">{def.title}</p>
      {curves.map((c) => {
        const m = c.meta
        return (
          <div key={c.id} className={`fl-log-c ${c.style}`} data-curve={c.id}>
            <p className="mono fl-log-m"><i className={`crv-key ${c.style}`} aria-hidden="true" /><b>{m.source_mnemonic}</b> <span>{unitText(m.unit)}</span></p>
            <p className="mono fl-cls"><i className={SWATCH[m.class]} aria-hidden="true" />{classText(m.class)}</p>
            <p className="mono fl-log-s">{scaleText(c.scale)}</p>
          </div>)
      })}
      {later.length > 0 && (
        <label className="fl-chk mono fl-log-load"><input type="checkbox" checked={shown} onChange={(ev) => onToggle(ev.target.checked)} />Load {later.map((c) => c.id).join(', ')}</label>)}
      {err && <p className="mono fl-note fl-err" role="alert">{err.id} did not load ({(series[err.id] as { message: string }).message}).</p>}
    </div>
  )
}

/** The table that is the text alternative to a track: depth range, sample count, null count, min, median and max of every curve. */
function TrackTable({ def, curves, series }: { def: ReturnType<typeof tracksFor>[number]['def']; curves: ReturnType<typeof tracksFor>[number]['curves']; series: Series }) {
  const fills = curves.filter((c) => c.meta.fill_nulled)
  return (
    <>
    <table className="fl-geo-t mono fl-log-tab" data-track={def.id}>
      <caption>{def.title}: statistics over the whole curve (not only the view)</caption>
      <thead><tr><th scope="col">Curve</th><th scope="col">Depth range, MD (m)</th><th scope="col">Samples</th><th scope="col">Null</th><th scope="col">Min</th><th scope="col">Median</th><th scope="col">Max</th></tr></thead>
      <tbody>{curves.map((c) => {
        const s = series[c.id], m = c.meta
        const st = s?.status === 'ready' ? curveStats(s.data.value.depth, s.data.value.values) : null
        const f = (v: number | null) => (v === null ? 'none' : num(v, 4))
        return (
          <tr key={c.id} data-curve={c.id}>
            <th scope="row">{m.source_mnemonic} ({unitText(m.unit)})</th>
            <td>{st ? (st.depthFrom === null ? 'none' : `${num(st.depthFrom, 1)} to ${num(st.depthTo!, 1)}`) : `${num(m.depth_range_m[0], 1)} to ${num(m.depth_range_m[1], 1)}`}</td>
            <td>{(st ? st.n : m.n).toLocaleString('en-US')}</td><td>{(st ? st.nulls : m.null_count).toLocaleString('en-US')}</td>
            {st ? <><td>{f(st.min)}</td><td>{f(st.median)}</td><td>{f(st.max)}</td></> : <td colSpan={3}>not loaded</td>}
          </tr>)
      })}</tbody>
    </table>
    {fills.map((c) => <p key={c.id} className="mono fl-note" data-fill={c.id}>{c.meta.source_mnemonic}: {fillText(c.meta.fill_nulled!)}</p>)}
    </>
  )
}

export interface LogsViewProps {
  meta: WellLogMeta; series: Series; picks: LogPick[]; full: boolean; shown: Record<string, boolean>; onToggle: (trackId: string, ids: string[], on: boolean) => void
}
/** The tracks of one wellbore, presentational: everything it shows comes in as props. */
export function LogsView({ meta, series, picks, full, shown, onToggle }: LogsViewProps) {
  const tracks = tracksFor(meta), extent = wellExtent(meta), rw = reservoirWindow(picks, extent)
  const win = full ? extent : rw.window, uid = meta.well
  /** A curve is drawn when it is in the default layer or its track's Load box is ticked and the data has arrived. */
  const visible = (track: string, curves: { id: string; byDefault: boolean }[]): Series => Object.fromEntries(curves.filter((c) => (c.byDefault || shown[track]) && series[c.id]).map((c) => [c.id, series[c.id]]))
  const inferred = meta.files.filter((x) => x.datum && x.datum.status !== 'header').map((x) => x.tag)
  return (
    <div className="fl-logs-w" data-well={meta.well}>
      <p className="mono fl-note">{WELL_TEXT[meta.well]}. View: {full ? 'the whole well' : rw.basis}, {num(win[0], 0)} to {num(win[1], 0)} m MD. Depth axis: {DEPTH_AXIS_TEXT}.{inferred.length ? ` The ${inferred.join(' and ')} LAS file${inferred.length > 1 ? 's state' : ' states'} no drill-floor elevation; the Equinor datum is assumed there and was checked against the formation picks.` : ''}</p>
      {meta.well === 'F-4' && <p className="mono fl-note">F-4 has only the KLOGH_NEW curve in this export.</p>}
      <div className="fl-logs-scroll" role="region" aria-label={`Log tracks for ${WELL_TEXT[meta.well]}, scroll sideways for more tracks`} tabIndex={0}>
        <div className="fl-logs-row">
          <div className="fl-log-col" style={{ width: AW }}><div className="fl-log-h" style={{ width: AW }}><p className="mono fl-log-t">Depth</p></div><DepthAxis win={win} uid={uid} /></div>
          {tracks.map(({ def, curves }) => (
            <div key={def.id} className="fl-log-col" style={{ width: TW }}>
              <TrackHeader def={def} curves={curves} series={series} shown={!!shown[def.id]} onToggle={(on) => onToggle(def.id, curves.filter((c) => !c.byDefault).map((c) => c.id), on)} />
              <Track def={def} curves={curves} series={visible(def.id, curves)} picks={picks} win={win} uid={uid} />
            </div>))}
        </div>
      </div>
      <p className="mono fl-note">Gaps are null samples: the line stops and starts again, and is never drawn to zero. A value outside a track’s scale is drawn at its edge. Hugin Top and Hugin Base are formation picks from Equinor (Interpreted).</p>
      {meta.curves.filter((c) => c.fill_nulled && series[c.id]?.status === 'ready').map((c) => <p key={c.id} className="mono fl-note" data-fill={c.id}>{c.source_mnemonic}: {fillText(c.fill_nulled!)} It is shown as a gap.</p>)}
      <ul className="fl-geo-l mono fl-log-picks">{picks.filter((p) => p.key.startsWith('hugin')).map((p) => <li key={p.key}>{p.label}: {num(p.md, 1)} m MD RKB</li>)}</ul>
      <details className="fl-log-text">
        <summary className="mono">Text version of the tracks (tables)</summary>
        {tracks.map(({ def, curves }) => <TrackTable key={def.id} def={def} curves={curves} series={visible(def.id, curves)} />)}
      </details>
      <p className="mono fl-note fl-src">Source: {meta.attribution}. {meta.licence}. Values as in the LAS file; nulls kept; no resampling.</p>
    </div>
  )
}

// ---- panel --------------------------------------------------------------------------------------------------------------
export function LogsPanel({ scenePicks }: { scenePicks: Pick[] | null }) {
  const [well, setWell] = useState<LogWell>('F-12')
  const [full, setFull] = useState(false)
  const { meta, series, load } = useWellLogs(well)
  const [shown, setShown] = useState<Record<string, boolean>>({})
  useEffect(() => setShown({}), [well])
  const m = meta.status === 'ready' ? meta.data : null
  return (
    <section className="fl-logs" id="logs-panel" aria-labelledby="logs-h">
      <h2 id="logs-h" className="mono fl-h">Well logs (F-12, F-4)</h2>
      <label className="mono fl-note fl-logs-sel">Well <select value={well} onChange={(ev) => setWell(ev.target.value as LogWell)}>{LOG_WELLS.map((w) => <option key={w} value={w}>{WELL_TEXT[w]}</option>)}</select></label>
      <label className="fl-chk mono"><input type="checkbox" checked={full} onChange={(ev) => setFull(ev.target.checked)} />Full well</label>
      {meta.status === 'loading' && <p className="mono fl-note" role="status">Loading well logs…</p>}
      {meta.status === 'error' && <p className="mono fl-note fl-err" role="alert">The well logs did not load ({meta.message}).</p>}
      {m && <LogsView meta={m} series={series} picks={logPicks(well, scenePicks, m)} full={full} shown={shown}
        onToggle={(track, ids, on) => { setShown((s) => ({ ...s, [track]: on })); if (on) load(ids) }} />}
    </section>
  )
}
