// G4.5c well-logs panel, extended to the seven wells at M2d: SVG tracks, MD increasing downward. Loads nothing until it is opened; then the meta, then only the default layer
// (GR and PHIF; GR and VSH for F-14, whose file holds no porosity). Other tracks fetch when their "Load" box is ticked. Null samples are gaps. Every curve shows its source mnemonic,
// unit and class; every track has a table as a text alternative.
import { memo, useEffect, useRef, useState } from 'react'
import { loadCurve, loadWellLogMeta, LOG_WELLS, type LogSeries, type LogWell, type WellLogMeta } from '../data/access'
import { curvePath, curveStats, defaultCurves, fillsOf, fillText, IN_PIPE, inPipe, logPicks, niceTicks, reservoirWindow, tracksFor, valueAt, wellExtent, type LogPick, type Scale } from '../data/logs'
import { CLASS_TEXT, SWATCH, type Labelled } from '../data/meta'
import { closedBy, type CompletionWell } from '../data/completion'
import type { FieldWell } from '../data/field'
import { interpolatePath, type Pick } from '../data/scene'
import { minus, type Lazy } from './layers'

export const DEPTH_AXIS_TEXT = 'MD RKB (m), Equinor datum 54.9 m above MSL'
export const WELL_TEXT: Record<LogWell, string> = Object.fromEntries(LOG_WELLS.map((w) => [w, `15/9-${w}`])) as Record<LogWell, string>
const num = (v: number, d = 1) => minus(v.toLocaleString('en-US', { maximumFractionDigits: d }))
/** A unit the file does not state is shown as that, not guessed. */
export const unitText = (u: string) => (u === 'UNKNOWN' ? 'unit not stated' : u.replace('_decimal', ''))
const WIDE_HOLE: Scale = { min: 6, max: 38 } // the whole well: bits of 36 to 8.5 inches
const statsOf = new WeakMap<LogSeries, ReturnType<typeof curveStats>>()
const stats = (s: LogSeries) => { let r = statsOf.get(s); if (!r) statsOf.set(s, r = curveStats(s.depth, s.values)); return r }
/** One curve. Drawn again only when its data, scale or window changes, not when the reading line moves. */
const Curve = memo(function Curve({ s, scale, from, to, id, style }: { s: LogSeries; scale: Scale; from: number; to: number; id: string; style: string }) {
  const { d, runs } = curvePath(s.depth, s.values, scale, (t) => t * TW, (md) => ((md - from) / (to - from)) * TH, [from, to])
  return <path className={`crv ${style}`} data-curve={id} data-runs={runs.length} d={d} />
})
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
const TW = 110, TH = 560, AW = 56, SHOT_W = 46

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

/** The perforated intervals beside the depth axis: filled while open, outlined when a later plug or straddle shut them off. */
function Shots({ c, win, uid }: { c: CompletionWell; win: [number, number]; uid: string }) {
  const y = (md: number) => ((md - win[0]) / (win[1] - win[0])) * TH, seen = c.shots.filter((s) => s.base > win[0] && s.top < win[1])
  return (
    <svg className="fl-log-svg" width={SHOT_W} height={TH} viewBox={`0 0 ${SHOT_W} ${TH}`} role="img" aria-labelledby={`ls-${uid}`} data-log-shots={c.id}>
      <title id={`ls-${uid}`}>{seen.length} perforated interval{seen.length === 1 ? '' : 's'} in view. The completion drawing of the well lists them.</title>
      <rect className="frame" x={0.5} y={0.5} width={SHOT_W - 1} height={TH - 1} />
      {seen.map((s, i) => <rect key={i} className={closedBy(s, c) ? 'shot off' : 'shot'} x={9} width={SHOT_W - 18} y={y(s.top)} height={Math.max(2, y(s.base) - y(s.top))} />)}
    </svg>)
}

/** Which pick labels fit: tops are written above their line, bases below, and a label that would touch the one before it is left to the list. */
function labelled(picks: LogPick[], y: (md: number) => number): Set<LogPick> {
  const out = new Set<LogPick>(); let last = -99
  for (const p of picks) { const at = y(p.md) + (p.key === 'hugin_top' ? -5 : 11); if (at - last >= 11 && at > 8 && at < TH - 2) { out.add(p); last = at } }
  return out
}

function Track({ def, curves, series, picks, win, uid, read }: {
  def: ReturnType<typeof tracksFor>[number]['def']; curves: ReturnType<typeof tracksFor>[number]['curves']; series: Series; picks: LogPick[]; win: [number, number]; uid: string; read: number
}) {
  const y = (md: number) => ((md - win[0]) / (win[1] - win[0])) * TH
  const lines = picks.filter((p) => p.md >= win[0] && p.md <= win[1] && (p.key === 'hugin_top' || p.key === 'hugin_base')), named = labelled(lines, y)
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
          return <Curve key={c.id} s={s.data.value} scale={c.scale} from={win[0]} to={win[1]} id={c.id} style={c.style} />
        })}
      </g>
      {loaded.length === 0 && <text className="msg" x={TW / 2} y={TH / 2} textAnchor="middle">{curves.some((c) => series[c.id]?.status === 'loading') ? 'Loading…' : 'Not loaded'}</text>}
      {read >= win[0] && read <= win[1] && <line className="read" x1={0} x2={TW} y1={y(read)} y2={y(read)} />}
      {lines.map((p, i) => (
        <g key={i}><line className="pick" data-pick={p.key} x1={0} x2={TW} y1={y(p.md)} y2={y(p.md)} />{named.has(p) && <text className="pick-l" x={TW - 3} y={y(p.md) + (p.key === 'hugin_top' ? -5 : 11)} textAnchor="end">{p.label} {num(p.md, 1)}{p.faulted ? '*' : ''}</text>}</g>))}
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
  const fills = curves.flatMap((c) => fillsOf(c.meta).map((f) => ({ c, f })))
  return (
    <>
    <table className="fl-geo-t mono fl-log-tab" data-track={def.id}>
      <caption>{def.title}: statistics over the whole curve (not only the view)</caption>
      <thead><tr><th scope="col">Curve</th><th scope="col">Depth range, MD (m)</th><th scope="col">Samples</th><th scope="col">Null</th><th scope="col">Min</th><th scope="col">Median</th><th scope="col">Max</th></tr></thead>
      <tbody>{curves.map((c) => {
        const s = series[c.id], m = c.meta
        const st = s?.status === 'ready' ? stats(s.data.value) : null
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
    {fills.map(({ c, f }) => <p key={c.id + f.from_md_m} className="mono fl-note" data-fill={c.id}>{c.meta.source_mnemonic}: {fillText(f)}</p>)}
    </>
  )
}

/** A tour step in this panel: where to put the reading line and which tracks to load. */
export interface LogStage { well: LogWell; md: number; tracks: string[]; /** Leave out the holes that were shot: they are the answer to "You make the call", which the tour gives only in its last step. */ hideShots?: true }

export interface LogsViewProps {
  /** Set by a tour: moves the reading line there. */
  at?: LogStage
  meta: WellLogMeta; series: Series; picks: LogPick[]; full: boolean; shown: Record<string, boolean>; onToggle: (trackId: string, ids: string[], on: boolean) => void
  /** The field data of the well (its path gives the true depth of the reading) and its completion (perforated intervals); both optional. */
  well?: FieldWell | null; completion?: CompletionWell | null
}
/** The tracks of one wellbore, presentational: everything it shows comes in as props. */
export function LogsView({ meta, series, picks, full, shown, onToggle, well = null, completion = null, at: asked }: LogsViewProps) {
  const tracks = tracksFor(meta).map((t) => (full && t.def.id === 'hole' ? { ...t, curves: t.curves.map((c) => ({ ...c, scale: WIDE_HOLE })) } : t)), extent = wellExtent(meta, well?.points), rw = reservoirWindow(picks, extent)
  const base = full ? extent : rw.window, uid = meta.well.replace(' ', '')
  const [moved, setAt] = useState<number | null>(null), at = moved ?? (picks.find((p) => p.key === 'hugin_top')?.md ?? rw.window[0]) + 10, [close, setClose] = useState(false)
  useEffect(() => { if (asked) { setAt(asked.md); setClose(false) } }, [asked])
  const read = Math.min(base[1], Math.max(base[0], at)), mid = Math.min(extent[1] - 50, Math.max(extent[0] + 50, read)), win: [number, number] = close ? [mid - 50, mid + 50] : base
  const tv = well ? interpolatePath(well.points, [read]).tvdss[0] : NaN
  /** A curve is drawn when it is in the default layer or its track's Load box is ticked and the data has arrived. */
  const visible = (track: string, curves: { id: string; byDefault: boolean }[]): Series => Object.fromEntries(curves.filter((c) => (c.byDefault || shown[track]) && series[c.id]).map((c) => [c.id, series[c.id]]))
  const inferred = meta.files.filter((x) => x.datum?.status === 'inferred').map((x) => x.tag)
  return (
    <div className="fl-logs-w" data-well={meta.well}>
      <p className="mono fl-note">{WELL_TEXT[meta.well]}. View: {close ? '100 m around the reading depth' : full ? 'the whole well' : rw.basis}, {num(win[0], 0)} to {num(win[1], 0)} m MD. Depth axis: {DEPTH_AXIS_TEXT}.{inferred.length ? ` The ${inferred.join(' and ')} LAS file${inferred.length > 1 ? 's state' : ' states'} no drill-floor elevation; the Equinor datum is assumed there and was checked against the formation picks.` : ''}{meta.files.some((f) => f.datum?.status === 'matched') ? ' The two DLIS files do not state it either: their depths were checked against the klogh file of this well.' : ''}</p>
      <div className="fl-logs-scroll" role="region" aria-label={`Log tracks for ${WELL_TEXT[meta.well]}, scroll sideways for more tracks`} tabIndex={0}>
        <div className="fl-logs-row">
          <div className="fl-log-col fl-log-depth" style={{ width: AW }}><div className="fl-log-h" style={{ width: AW }}><p className="mono fl-log-t">Depth</p></div><DepthAxis win={win} uid={uid} /></div>
          {completion && <div className="fl-log-col" style={{ width: SHOT_W }}><div className="fl-log-h" style={{ width: SHOT_W }}><p className="mono fl-log-t">Holes shot</p></div><Shots c={completion} win={win} uid={uid} /></div>}
          {tracks.map(({ def, curves }) => (
            <div key={def.id} className="fl-log-col" style={{ width: TW }}>
              <TrackHeader def={def} curves={curves} series={series} shown={!!shown[def.id]} onToggle={(on) => onToggle(def.id, curves.filter((c) => !c.byDefault).map((c) => c.id), on)} />
              <Track def={def} curves={curves} series={visible(def.id, curves)} picks={picks} win={win} uid={uid} read={read} />
            </div>))}
        </div>
      </div>
      <div className="fl-log-read" data-read>
        <label className="mono fl-note">Read at {num(read, 1)} m along the well{Number.isFinite(tv) ? `, ${num(tv, 1)} m below sea level` : ''}
          <input type="range" min={Math.ceil(base[0])} max={Math.floor(base[1])} step={0.5} value={read} onChange={(ev) => setAt(Number(ev.target.value))} aria-valuetext={`${num(read, 1)} metres`} /></label>
        <label className="fl-chk mono"><input type="checkbox" checked={close} onChange={(ev) => setClose(ev.target.checked)} />Close-up: 100 m around this depth</label>
        <dl className="mono">{tracks.flatMap(({ def, curves }) => curves.filter((c) => visible(def.id, curves)[c.id]?.status === 'ready').map((c) => {
          const s = series[c.id] as { data: Labelled<LogSeries> }, v = valueAt(s.data.value, read)
          return <div key={c.id}><dt>{c.meta.source_mnemonic}</dt><dd>{v === null ? 'no value' : `${num(v, Math.abs(v) < 10 ? 3 : 1)}${c.meta.unit === 'UNKNOWN' ? '' : ` ${c.meta.unit.replace('_decimal', '')}`}${c.scale.log && v > c.scale.max ? ', off the scale' : ''}${inPipe(meta.well, c.id, read) ? ', inside pipe' : ''}`}</dd></div>
        }))}</dl>
      </div>
      <p className="mono fl-note">Gaps are null samples: the line stops and starts again, and is never drawn to zero. A value outside a track’s scale is drawn at its edge. Hugin Top and Hugin Base are formation picks from Equinor (Interpreted).{picks.some((p) => p.faulted) ? ' A star marks what the file calls a faulted pick: read that depth with care.' : ''}{completion ? ' Holes shot: filled bars are open, outlined ones were shut off later by a plug or a straddle.' : ''} The blue line is the reading depth.{meta.curves.some((c) => c.id === 'BS') ? ' BS is the nominal size of the bit used, not a measurement. RT often repeats one value, 62,290.77 ohm.m, in flat stretches: do not read it as a value of the rock.' : ''}{meta.files.some((f) => f.datum?.status === 'matched') ? ' In this well’s file RT never exceeds 5,000 and RD never exceeds 200: those are limits of the file, not values of the rock.' : ''}{meta.well === 'F-5' ? ' RT also repeats 4,790.6 inside the pipe: not a value of the rock either.' : ''}{meta.well === 'F-14' ? ' The F-14 file has no porosity and no water saturation. KLOGH_NEW covers only its first pass through the Hugin sand.' : ''}{meta.curves.some((c) => c.id === 'NPHI' && c.file === 'input') && IN_PIPE[meta.well] && meta.well !== 'F-5' ? ' The few NPHI values below zero look like faults in the file.' : ''}{meta.curves.some((c) => c.id === 'KLOGH') && meta.curves.some((c) => c.id === 'KLOGH_NEW') ? ' KLOGH and KLOGH_NEW are two versions of Equinor’s permeability. They can differ by ten times or more at one depth; KLOGH_NEW is usually the higher one.' : ''}</p>
      {IN_PIPE[meta.well] && <p className="mono fl-note" data-pipe>Read inside steel pipe, so not the rock: {IN_PIPE[meta.well]!.map((r) => `${r.curves.join(', ')} from ${num(r.from, 0)} m to the casing shoe at ${num(r.shoe, 1)} m`).join('; ')}.</p>}
      {meta.curves.filter((c) => series[c.id]?.status === 'ready').flatMap((c) => fillsOf(c).map((f) => <p key={c.id + f.from_md_m} className="mono fl-note" data-fill={c.id}>{c.source_mnemonic}: {fillText(f)} It is shown as a gap.</p>))}
      <ul className="fl-geo-l mono fl-log-picks">{picks.filter((p) => p.key.startsWith('hugin')).map((p, i) => <li key={i}>{p.label}: {num(p.md, 1)} m MD RKB{p.faulted ? '*' : ''}</li>)}</ul>
      <details className="fl-log-text">
        <summary className="mono">Text version of the tracks (tables)</summary>
        {tracks.map(({ def, curves }) => <TrackTable key={def.id} def={def} curves={curves} series={visible(def.id, curves)} />)}
      </details>
      <p className="mono fl-note fl-src">Source: {meta.attribution}. {meta.licence}. Values as in the log files; nulls kept; no resampling.</p>
    </div>
  )
}

// ---- panel --------------------------------------------------------------------------------------------------------------
export function LogsPanel({ scenePicks, wells = null, completion = null, start = 'F-12', shotsFailed = false, stage }: { stage?: LogStage; scenePicks: Pick[] | null; wells?: FieldWell[] | null; completion?: CompletionWell[] | null; start?: LogWell; shotsFailed?: boolean }) {
  const [well, setWell] = useState<LogWell>(start)
  useEffect(() => { if (stage) setWell(stage.well) }, [stage]) // a tour step talks about one well, whatever was chosen before
  const fw = wells?.find((w) => w.id === well) ?? null
  const [full, setFull] = useState(false)
  const { meta, series, load } = useWellLogs(well)
  const [shown, setShown] = useState<Record<string, boolean>>({})
  useEffect(() => setShown({}), [well])
  const m = meta.status === 'ready' ? meta.data : null, hidden = !!stage?.hideShots && well === stage.well
  useEffect(() => { // a tour step: its tracks and no others, and the reservoir part of the well
    if (!stage || !m) return
    setFull(false); setShown(Object.fromEntries(stage.tracks.map((t) => [t, true])))
    load(tracksFor(m).filter((t) => stage.tracks.includes(t.def.id)).flatMap((t) => t.curves.map((c) => c.id)))
  }, [stage, m]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="fl-logs" id="logs-panel" aria-labelledby="logs-h">
      <h2 id="logs-h" className="mono fl-h">Well logs (seven wells)</h2>
      <label className="mono fl-note fl-logs-sel">Well <select value={well} onChange={(ev) => setWell(ev.target.value as LogWell)}>{LOG_WELLS.map((w) => <option key={w} value={w}>{WELL_TEXT[w]}</option>)}</select></label>
      <label className="fl-chk mono"><input type="checkbox" checked={full} onChange={(ev) => setFull(ev.target.checked)} />Full well</label>
      {meta.status === 'loading' && <p className="mono fl-note" role="status">Loading well logs…</p>}
      {meta.status === 'error' && <p className="mono fl-note fl-err" role="alert">The well logs did not load ({meta.message}).</p>}
      {hidden && !shotsFailed && <p className="mono fl-note" data-shots-hidden>The holes that were shot are left out here and in the 3D view. The last step of the tour shows them.</p>}
      {shotsFailed && <p className="mono fl-note fl-err" role="alert">The perforated intervals did not load, so they are not shown beside the logs.</p>}
      {m && m.well === well && <LogsView key={well} meta={m} series={series} picks={logPicks(well, scenePicks, m, fw?.tops ?? null)} well={fw} completion={hidden ? null : completion?.find((c) => c.id === well) ?? null} full={full} shown={shown} at={stage}
        onToggle={(track, ids, on) => { setShown((s) => ({ ...s, [track]: on })); if (on) load(ids) }} />}
    </section>
  )
}
