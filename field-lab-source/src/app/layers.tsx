// Layer controls and legends for the G4.5b display layers (thickness map, fault traces). Layers load their data on first use
// through the data-access module, and are off by default (registry flag: defaultOn).
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadFaults, loadGrPath, loadSimGeometry, loadSimMeta, loadSimSeries, loadSimValues, loadThickness, SIM_PROPS, SIM_REG, simScopeBytes, simScopeCells, type GrPathData, type LabelledFaults, type SimGeometry, type SimMeta, type SimProp, type SimSeriesDoc } from '../data/access'
import { fillsOf, fillText } from '../data/logs'
import { CLASS_TEXT, FAULT_LABEL, NEGATIVE_BAND_NOTE, REGISTRY, swatchFor, type PropertyId } from '../data/meta'
import type { SceneData, ThicknessGrid } from '../data/scene'
import type { Labelled } from '../data/meta'
import { NEGATIVE_COLOUR, scaleGradientCss } from '../scene/thickness'
import { BASE_FAULT_COLOUR, TOP_FAULT_COLOUR } from '../scene/Layers'
import { GR_RADIUS_M, GR_SCALE, GR_STEP_M, grGradientCss, grRuns } from '../scene/grpath'
import { SIM_RANGES, simGradientCss, simStats, sliceList, type SimAxis, type SimSlice } from '../scene/simcells'
import { PilotBanner } from './SimBanner'

export type LayerId = 'thickness' | 'faults' | 'gr' | 'sim'
export interface LayerDef { id: LayerId; reg: PropertyId; text: string; defaultOn: boolean }
/** The layer registry: what each layer is called in the controls, which registry entry gives its class, and whether it starts on. */
export const LAYERS: readonly LayerDef[] = [
  { id: 'thickness', reg: 'hugin_thickness_gross', text: 'Thickness map on Top Hugin (TVT)', defaultOn: false },
  { id: 'faults', reg: 'fault_traces_top_hugin', text: 'Fault traces (Top and Base Hugin)', defaultOn: false },
  { id: 'gr', reg: 'gr_well_path_f12', text: 'GR along the F-12 well path', defaultOn: false },
  { id: 'sim', reg: 'sim_grid', text: 'Reservoir model (simulated)', defaultOn: false },
]

/** Initial layer state: each layer's registry default, plus ?layers=thickness,faults (also used by screenshots and tests). ?sim=1 turns the reservoir model layer on (G4.5d). */
export function initialLayers(search: string): Record<LayerId, boolean> {
  const q = new URLSearchParams(search), asked = new Set((q.get('layers') ?? '').split(',').map((s) => s.trim()))
  if (q.get('sim') === '1') asked.add('sim')
  return Object.fromEntries(LAYERS.map((l) => [l.id, l.defaultOn || asked.has(l.id)])) as Record<LayerId, boolean>
}

export type Lazy<T> = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T }
/** Loads on first switch-on and keeps the result. Switched off while loading, it stops and starts again next time; after an error, switching off and on tries again. Switching off frees nothing here (the scene layer disposes its GPU resources). */
export function useLazy<T>(on: boolean, load: (o: { signal: AbortSignal }) => Promise<T>): Lazy<T> {
  const [st, setSt] = useState<Lazy<T>>({ status: 'idle' })
  useEffect(() => {
    if (!on || st.status === 'ready') return
    const ac = new AbortController(); setSt({ status: 'loading' })
    load({ signal: ac.signal }).then((data) => setSt({ status: 'ready', data }), (e) => { if (!ac.signal.aborted) setSt({ status: 'error', message: e instanceof Error ? e.message : String(e) }) })
    return () => { ac.abort(); setSt((s) => (s.status === 'loading' ? { status: 'idle' } : s)) }
  }, [on]) // eslint-disable-line react-hooks/exhaustive-deps
  return st
}
export const useThicknessData = (on: boolean) => useLazy<Labelled<ThicknessGrid>>(on, loadThickness)
export const useFaultData = (on: boolean) => useLazy<LabelledFaults>(on, loadFaults)
/** `scene`: the scene data the app already holds, so the F-12 well points are not fetched a second time (read when the layer is first switched on; without it the loader fetches the scene). */
export const useGrData = (on: boolean, scene?: SceneData | null) => useLazy<GrPathData>(on, (o) => loadGrPath({ ...o, scene: scene ?? undefined }))

/** Negative numbers are written with the true minus sign (U+2212), not a hyphen-minus. */
export const minus = (t: string) => t.replace(/^-/, '\u2212')
const n = (v: number) => minus(v.toLocaleString('en-US'))
const m1 = (v: number) => minus(v.toFixed(1))

export function LayerControls({ on, set, status, extra }: { on: Record<LayerId, boolean>; set: (id: LayerId, v: boolean) => void; status: Record<LayerId, Lazy<unknown>>; extra?: Partial<Record<LayerId, ReactNode>> }) {
  return (
    <fieldset className="fl-layers">
      <legend className="mono fl-h">Layers</legend>
      {LAYERS.map((l) => {
        const s = status[l.id]
        return (
          <div key={l.id}>
            <label className="fl-chk mono"><input type="checkbox" checked={on[l.id]} onChange={(ev) => set(l.id, ev.target.checked)} />
              <i className={swatchFor(REGISTRY[l.reg])} aria-hidden="true" />{l.text}</label>
            {on[l.id] && s.status === 'loading' && <p className="mono fl-note" role="status">Loading {l.id === 'faults' ? 'fault traces' : l.id === 'gr' ? 'gamma ray' : l.id === 'sim' ? 'model pressure' : 'thickness'}…</p>}
            {on[l.id] && s.status === 'error' && <p className="mono fl-note fl-err" role="alert">This layer did not load ({s.message}).</p>}
            {on[l.id] && extra?.[l.id]}
          </div>)
      })}
    </fieldset>
  )
}

/** Legend of the thickness layer: scale, negative colour with its count read from the data, label, class, processing note. */
export function ThicknessLegend({ grid }: { grid: Labelled<ThicknessGrid> }) {
  const g = grid.value, m = REGISTRY.hugin_thickness_gross
  return (
    <section className="fl-lg" aria-label="Thickness legend">
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <p className="fl-lg-t">{m.name}</p>
      <div className="fl-ramp" style={{ background: scaleGradientCss() }} aria-hidden="true" />
      <p className="fl-ramp-l mono"><span>0 m</span><span>{m1(g.max)} m</span></p>
      <p className="mono fl-note">Positive values, 0 to the largest value in the block ({m1(g.max)} m). Smallest value {m1(g.min)} m.</p>
      <p className="fl-lg-neg mono"><i className="fl-neg" style={{ background: NEGATIVE_COLOUR }} aria-hidden="true" />Negative (Base above Top): {n(g.negative)} of {n(g.nodes)} nodes</p>
      <p className="mono fl-note">Negative band: {NEGATIVE_BAND_NOTE}.</p>
      <p className="mono fl-note">{m.processing[0].step}.</p>
    </section>
  )
}

export function FaultLegend({ faults }: { faults: LabelledFaults }) {
  const m = REGISTRY.fault_traces_top_hugin
  return (
    <section className="fl-lg" aria-label="Fault trace legend">
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <p className="fl-lg-t">{FAULT_LABEL}</p>
      <p className="fl-lg-neg mono"><i className="fl-line" style={{ background: TOP_FAULT_COLOUR }} aria-hidden="true" />Top Hugin: {faults.top.value.length} faults in the block</p>
      <p className="fl-lg-neg mono"><i className="fl-line" style={{ background: BASE_FAULT_COLOUR }} aria-hidden="true" />Base Hugin: {faults.base.value.length} faults in the block</p>
    </section>
  )
}

/** Legend of the GR layer: scale, class of the values (Measured) and of the path (computed), source, gaps and the drawing choices. */
export function GrLegend({ data }: { data: GrPathData }) {
  const s = data.series, c = s.value.curve, m = s.meta, path = REGISTRY.gr_well_path_f12
  const drawn = grRuns(data.input).reduce((k, r) => k + r.length, 0)
  return (
    <section className="fl-lg" aria-label="Gamma ray legend">
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <p className="fl-lg-t">Gamma ray ({c.source_mnemonic}, {c.unit}) along 15/9-F-12</p>
      <div className="fl-ramp" style={{ background: grGradientCss() }} aria-hidden="true" />
      <p className="fl-ramp-l mono"><span>{GR_SCALE.min} API</span><span>{GR_SCALE.max} API</span></p>
      <p className="mono fl-note">Values above {GR_SCALE.max} API take the top colour. Gaps in the sleeve are null samples or depths outside the surveyed path; nothing is drawn across them.</p>
      {fillsOf(c).map((f) => <p key={f.from_md_m} className="mono fl-note" data-fill={c.id}>{fillText(f)} The sleeve ends there.</p>)}
      <p className="mono fl-note">Source: Equinor wireline log (the {c.file} LAS file), {c.valid_count.toLocaleString('en-US')} of {c.n.toLocaleString('en-US')} samples non-null. GR is Measured; the path under it is computed by Kerogenix ({path.kind}), interpolated in the browser from the well points of the scene (linear in MD).</p>
      <p className="mono fl-note">Drawn about {GR_STEP_M} m apart ({drawn.toLocaleString('en-US')} samples shown, run ends always kept; the log is sampled every {c.step_header_m ?? 0.1524} m), as a sleeve {GR_RADIUS_M * 2} m wide around the 8 m well tube. Not to scale.</p>
    </section>
  )
}

// ---- reservoir model (G4.5d) --------------------------------------------------------------------------------------
export const SIM_DEFAULT_STEP = 333
export interface SimView { prop: SimProp; scope: number; step: number; axis: SimAxis | null; index: number | null }
/** ?simprop=SWAT, ?simscope=0..2, ?simstep=177 (a report step), and one of ?simi= ?simj= ?simk= for a slice (absent: all cells). */
export function initialSim(search: string): SimView {
  const q = new URLSearchParams(search), int = (k: string, hi: number) => { const s = q.get(k), v = Number(s); return s !== null && s !== '' && Number.isInteger(v) && v >= 0 && v <= hi ? v : null }
  const axis = (['simi', 'simj', 'simk'] as const).findIndex((k) => (int(k, 255) ?? 0) > 0)
  return { prop: SIM_PROPS.find((p) => p === q.get('simprop')) ?? 'PRESSURE', scope: int('simscope', 2) ?? 0, step: int('simstep', 9999) ?? SIM_DEFAULT_STEP,
    axis: axis < 0 ? null : (axis as SimAxis), index: axis < 0 ? null : int(['simi', 'simj', 'simk'][axis], 255) }
}
/** The report step to load: the one asked for if the meta has it, else the last. */
export const simStepOf = (meta: Pick<SimMeta, 'steps'>, seq: number): number => (meta.steps.some((s) => s.seq === seq) ? seq : meta.steps[meta.steps.length - 1].seq)
export const useSimMeta = (on: boolean) => useLazy<SimMeta>(on, loadSimMeta)
export const useSimSeries = (on: boolean) => useLazy<SimSeriesDoc>(on, loadSimSeries)

/** What is on screen: geometry and values always belong together (same scope), and stay until the next set has arrived whole. */
export interface SimShown { prop: SimProp; scope: number; seq: number; geometry: Labelled<SimGeometry>; values: Labelled<Float32Array> }
export function useSimData(on: boolean, meta: SimMeta | null, v: SimView): { shown: SimShown | null; status: Lazy<unknown>; retry: () => void } {
  const [shown, setShown] = useState<SimShown | null>(null)
  const [status, setStatus] = useState<Lazy<unknown>>({ status: 'idle' })
  const [attempt, setAttempt] = useState(0)
  const { prop, scope } = v, seq = meta ? simStepOf(meta, v.step) : 0
  useEffect(() => {
    if (!on || !meta) return
    let live = true; setStatus({ status: 'loading' })
    Promise.all([loadSimGeometry(meta, scope), loadSimValues(meta, prop, seq, scope)]).then(
      ([geometry, values]) => { if (live) { setShown({ prop, scope, seq, geometry, values }); setStatus({ status: 'ready', data: null }) } },
      (e) => { if (live) setStatus({ status: 'error', message: e instanceof Error ? e.message : String(e) }) })
    return () => { live = false }
  }, [on, meta, prop, scope, seq, attempt])
  return { shown, status, retry: () => setAttempt((a) => a + 1) }
}

const AXES = [{ axis: 2, all: 'One layer (constant K)', one: 'Layer K' }, { axis: 1, all: 'One section (constant J)', one: 'Section J' }, { axis: 0, all: 'One section (constant I)', one: 'Section I' }] as const
const axisName = (a: SimAxis) => AXES.find((x) => x.axis === a)!.one
const mb = (b: number) => `${(b / 1e6).toFixed(1)} MB`
const PLAY_MS = 900

/** Property, cells, date and slice of the reservoir model layer. `sliceOnly` (phone, or the whole model at a lower picture quality) leaves out the view of all cells at once. */
export function SimControls({ meta, view, set, shown, slice, sliceOnly, loading, failed, retry }: {
  meta: SimMeta; view: SimView; set: (v: Partial<SimView>) => void; shown: SimShown | null; slice: SimSlice | null; sliceOnly: boolean; loading: boolean; failed: boolean; retry: () => void
}) {
  const [playing, setPlaying] = useState(false)
  const seq = simStepOf(meta, view.step), at = meta.steps.findIndex((s) => s.seq === seq), last = meta.steps.length - 1
  useEffect(() => { // the next date is asked for only after this one is on screen
    if (!playing || loading) return
    if (failed || at >= last) { setPlaying(false); return }
    const t = setTimeout(() => set({ step: meta.steps[at + 1].seq }), PLAY_MS)
    return () => clearTimeout(t)
  }, [playing, loading, failed, at]) // eslint-disable-line react-hooks/exhaustive-deps
  const list = slice && shown ? sliceList(shown.geometry.value, slice.axis) : null
  return (
    <div className="fl-simctl">
      <label className="mono fl-note fl-simk">Property <select value={view.prop} onChange={(ev) => set({ prop: ev.target.value as SimProp })}>
        {SIM_PROPS.map((p) => <option key={p} value={p}>{meta.properties[p].label}</option>)}</select></label>
      <label className="mono fl-note fl-simk">Cells <select value={view.scope} onChange={(ev) => set({ scope: Number(ev.target.value) })}>
        {meta.parts.map((p, i) => <option key={p.id} value={i}>{p.scope} ({n(simScopeCells(meta, i))} cells, {mb(simScopeBytes(meta, i))})</option>)}</select></label>
      <label className="mono fl-note fl-simd">Model date <b>{meta.steps[at].date}</b> (report {seq})
        <input type="range" min={0} max={last} step={1} value={at} aria-valuetext={`${meta.steps[at].date}, report ${seq}`} onChange={(ev) => { setPlaying(false); set({ step: meta.steps[Number(ev.target.value)].seq }) }} /></label>
      <button type="button" className="btn fl-simplay" onClick={() => { if (failed) retry(); if (!playing && at >= last) set({ step: meta.steps[0].seq }); setPlaying((p) => !p) }}>{playing ? 'Pause' : 'Play dates'}</button>
      <label className="mono fl-note fl-simk">Show <select value={slice ? slice.axis : 'all'} onChange={(ev) => set(ev.target.value === 'all' ? { axis: null, index: null } : { axis: Number(ev.target.value) as SimAxis, index: null })}>
        {!sliceOnly && <option value="all">All cells (outside faces)</option>}
        {AXES.map((a) => <option key={a.axis} value={a.axis}>{a.all}</option>)}</select></label>
      {slice && list && <label className="mono fl-note fl-simk">{axisName(slice.axis)} <select value={slice.index} onChange={(ev) => set({ axis: slice.axis, index: Number(ev.target.value) })}>
        {list.map((l) => <option key={l.index} value={l.index}>{l.index} ({n(l.cells)} cells)</option>)}</select></label>}
      {sliceOnly && <p className="mono fl-note">One slice at a time at this picture quality, so the view stays smooth. Every value is unchanged.</p>}
      {loading && <p className="mono fl-note" role="status">Loading the model data…</p>}
      {failed && <button type="button" className="btn fl-simplay" onClick={retry}>Try again</button>}
    </div>
  )
}

/** Legend of the reservoir model layer: class, property and unit, the fixed colour bar, the model date (apart from the scene date), the fixed banner, what lies outside the scale, and what is and is not drawn. */
export function SimLegend({ meta, shown, slice, sceneDate }: { meta: SimMeta; shown: SimShown; slice: SimSlice | null; sceneDate: string }) {
  const m = REGISTRY[SIM_REG[shown.prop]], p = meta.properties[shown.prop], r = SIM_RANGES[shown.prop], st = meta.steps.find((x) => x.seq === shown.seq)
  const s = useMemo(() => simStats(shown.values.value, r), [shown.values, r]), v = (x: number) => minus(x.toFixed(shown.prop === 'PRESSURE' ? 1 : 3)), cells = shown.geometry.value.cells
  return (
    <section className="fl-lg" aria-label="Reservoir model legend">
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <PilotBanner meta={meta} />
      <p className="fl-lg-t">{p.label} ({p.unit})</p>
      <div className="fl-ramp" style={{ background: simGradientCss() }} aria-hidden="true" />
      <p className="fl-ramp-l mono"><span>{r.min}</span><span>{r.max}{shown.prop === 'PRESSURE' ? ' bar' : ''}</span></p>
      <p className="mono fl-note" data-sim-step={shown.seq} data-sim-prop={shown.prop} data-sim-scope={shown.scope}><b>Model date {st?.date}</b> (report step {shown.seq}). The rig, vessel and wells are shown at the scene date, {sceneDate}. The colour scale is the same at every model date.</p>
      <p className="mono fl-note">Values in the {n(cells)} loaded cells run {v(s.min)} to {v(s.max)}. {s.below + s.above === 0 ? 'All are inside the colour scale.' : `${n(s.below)} below and ${n(s.above)} above the colour scale${r.tol ? ` (by more than ${r.tol})` : ''} take its end colours.`}{shown.prop === 'SWAT' && s.below + s.above > 0 ? ' Saturations below 0 or above 1 are in the delivered model output; they are shown as delivered, not corrected.' : ''}</p>
      <p className="mono fl-note">{slice === null ? 'All cells: the outside faces; faces shared by two matching cells are not drawn, faces across a fault are.' : `${axisName(slice.axis)} ${slice.index}: every face of that slice’s cells.`}</p>
      <p className="mono fl-note">Only active cells are drawn; gaps between cells (pinch-outs) are left empty. Faces are shaded for shape (side faces up to 11% and bottom faces up to 22% darker than top faces), so read colour from top faces.</p>
      <p className="mono fl-note">The top of the operator’s model grid is not Top Hugin: in the scene block it differs from the official Top Hugin surface by a median of 15 m, and by up to 84 m shallower and 146 m deeper. The two are not drawn together, so the Top Hugin surface, its orange line on the block’s sides and its label are hidden while this layer is on.</p>
      <p className="mono fl-note">Dots mark the cells where the model’s wells are open to the reservoir at some time (deck names, wellbore in brackets). They are not the well path.</p>
      <p className="mono fl-note">{m.processing[0].step}. Source: Equinor Volve Eclipse model {meta.source.case}; {m.attribution}</p>
    </section>
  )
}
