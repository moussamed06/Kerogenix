// Layer controls and legends for the G4.5b display layers (thickness map, fault traces). Layers load their data on first use
// through the data-access module, and are off by default (registry flag: defaultOn).
import { useEffect, useState, type ReactNode } from 'react'
import { loadFaults, loadGrPath, loadSimGeometry, loadSimPilotMeta, loadSimPressure, loadThickness, type GrPathData, type LabelledFaults, type SimGeometry, type SimPilotMeta } from '../data/access'
import { fillText } from '../data/logs'
import { CLASS_TEXT, FAULT_LABEL, NEGATIVE_BAND_NOTE, REGISTRY, swatchFor, type PropertyId } from '../data/meta'
import type { SceneData, ThicknessGrid } from '../data/scene'
import type { Labelled } from '../data/meta'
import { NEGATIVE_COLOUR, scaleGradientCss } from '../scene/thickness'
import { BASE_FAULT_COLOUR, TOP_FAULT_COLOUR } from '../scene/Layers'
import { GR_RADIUS_M, GR_SCALE, GR_STEP_M, grGradientCss, grRuns } from '../scene/grpath'
import { kLayers, simGradientCss, simRange } from '../scene/simpressure'
import { PilotBanner } from './SimBanner'

export type LayerId = 'thickness' | 'faults' | 'gr' | 'sim'
export interface LayerDef { id: LayerId; reg: PropertyId; text: string; defaultOn: boolean }
/** The layer registry: what each layer is called in the controls, which registry entry gives its class, and whether it starts on. */
export const LAYERS: readonly LayerDef[] = [
  { id: 'thickness', reg: 'hugin_thickness_gross', text: 'Thickness map on Top Hugin (TVT)', defaultOn: false },
  { id: 'faults', reg: 'fault_traces_top_hugin', text: 'Fault traces (Top and Base Hugin)', defaultOn: false },
  { id: 'gr', reg: 'gr_well_path_f12', text: 'GR along the F-12 well path', defaultOn: false },
  { id: 'sim', reg: 'sim_pressure_pilot', text: 'Model pressure (pilot)', defaultOn: false },
]

/** Initial layer state: each layer's registry default, plus ?layers=thickness,faults (also used by screenshots and tests). ?sim=1 turns the model pressure layer on (G4.5d). */
export function initialLayers(search: string): Record<LayerId, boolean> {
  const q = new URLSearchParams(search), asked = new Set((q.get('layers') ?? '').split(',').map((s) => s.trim()))
  if (q.get('sim') === '1') asked.add('sim')
  return Object.fromEntries(LAYERS.map((l) => [l.id, l.defaultOn || asked.has(l.id)])) as Record<LayerId, boolean>
}

export type Lazy<T> = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; data: T }
/** Loads on first switch-on and keeps the result; switching off frees nothing here (the scene layer disposes its GPU resources). */
export function useLazy<T>(on: boolean, load: (o: { signal: AbortSignal }) => Promise<T>): Lazy<T> {
  const [st, setSt] = useState<Lazy<T>>({ status: 'idle' })
  useEffect(() => {
    if (!on || st.status !== 'idle') return
    const ac = new AbortController(); setSt({ status: 'loading' })
    load({ signal: ac.signal }).then((data) => setSt({ status: 'ready', data }), (e) => { if (!ac.signal.aborted) setSt({ status: 'error', message: e instanceof Error ? e.message : String(e) }) })
    return () => ac.abort()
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
      {c.fill_nulled && <p className="mono fl-note" data-fill={c.id}>{fillText(c.fill_nulled)} The sleeve ends there.</p>}
      <p className="mono fl-note">Source: Equinor wireline log (the {c.file} LAS file), {c.valid_count.toLocaleString('en-US')} of {c.n.toLocaleString('en-US')} samples non-null. GR is Measured; the path under it is computed by Kerogenix ({path.kind}), interpolated in the browser from the well points of the scene (linear in MD).</p>
      <p className="mono fl-note">Drawn about {GR_STEP_M} m apart ({drawn.toLocaleString('en-US')} samples shown, run ends always kept; the log is sampled every {c.step_header_m ?? 0.1524} m), as a sleeve {GR_RADIUS_M * 2} m wide around the 8 m well tube. Not to scale.</p>
    </section>
  )
}

// ---- model pressure (G4.5d) ---------------------------------------------------------------------------------------
export const SIM_DEFAULT_STEP = 333
/** ?simstep=177 (a report step of the meta), ?simk=10 (one layer; absent means all layers). */
export function initialSim(search: string, steps: readonly number[] = [0, 177, 333]): { step: number; k: number | null } {
  const q = new URLSearchParams(search), st = Number(q.get('simstep')), k = Number(q.get('simk'))
  return { step: steps.includes(st) && q.get('simstep') !== null ? st : SIM_DEFAULT_STEP, k: q.get('simk') !== null && Number.isInteger(k) && k >= 1 && k <= 255 ? k : null }
}
export const useSimMeta = (on: boolean) => useLazy<SimPilotMeta>(on, loadSimPilotMeta)

export interface SimData {
  geometry: Lazy<Labelled<SimGeometry>>
  /** The pressure on screen: the last report step that arrived (kept while the next one loads). */
  shown: { seq: number; values: Labelled<Float32Array> } | null
  /** Status of the requested step. */
  pressure: Lazy<unknown>
}
/** Loads the geometry once the meta is there and the layer is on, and the pressure of the requested report step on demand (cached by the loader). */
export function useSimData(on: boolean, meta: Lazy<SimPilotMeta>, seq: number): SimData {
  const m = meta.status === 'ready' ? meta.data : null
  const [geometry, setGeometry] = useState<Lazy<Labelled<SimGeometry>>>({ status: 'idle' })
  const [shown, setShown] = useState<SimData['shown']>(null)
  const [pressure, setPressure] = useState<Lazy<unknown>>({ status: 'idle' })
  useEffect(() => {
    if (!on || !m) return
    const ac = new AbortController(); setGeometry((g) => (g.status === 'ready' ? g : { status: 'loading' }))
    loadSimGeometry(m, { signal: ac.signal }).then((data) => setGeometry({ status: 'ready', data }), (e) => { if (!ac.signal.aborted) setGeometry({ status: 'error', message: e instanceof Error ? e.message : String(e) }) })
    return () => ac.abort()
  }, [on, m])
  useEffect(() => {
    if (!on || !m) return
    const ac = new AbortController(); setPressure({ status: 'loading' })
    loadSimPressure(m, seq, { signal: ac.signal }).then((values) => { setShown({ seq, values }); setPressure({ status: 'ready', data: null }) }, (e) => { if (!ac.signal.aborted) setPressure({ status: 'error', message: e instanceof Error ? e.message : String(e) }) })
    return () => ac.abort()
  }, [on, m, seq])
  return { geometry, shown, pressure }
}

/** Report step (three radio buttons) and layer (all layers, or one K) of the model pressure layer. On the phone preset the layer is always one K. */
export function SimControls({ meta, step, onStep, layers, k, onK, phone, loading }: {
  meta: SimPilotMeta; step: number; onStep: (s: number) => void; layers: { k: number; cells: number }[] | null; k: number | null; onK: (k: number | null) => void; phone: boolean; loading: boolean
}) {
  return (
    <div className="fl-simctl">
      <fieldset className="fl-simstep">
        <legend className="mono fl-note">Report step</legend>
        {meta.steps.map((s) => (
          <label key={s.seq} className="fl-chk mono"><input type="radio" name="sim-step" value={s.seq} checked={step === s.seq} onChange={() => onStep(s.seq)} />{s.date} (report {s.seq})</label>))}
      </fieldset>
      {layers && (
        <label className="mono fl-note fl-simk">Layer <select value={k === null ? 'all' : String(k)} onChange={(ev) => onK(ev.target.value === 'all' ? null : Number(ev.target.value))}>
          {!phone && <option value="all">All layers</option>}
          {layers.map((l) => <option key={l.k} value={l.k}>K {l.k} ({l.cells} cells)</option>)}
        </select></label>)}
      {phone && <p className="mono fl-note">Phone setting: one layer at a time, so the picture stays light.</p>}
      {loading && <p className="mono fl-note" role="status">Loading the report step…</p>}
    </div>
  )
}

/** Legend of the model pressure layer: class, property and unit, the fixed colour bar with its end values, the step shown, the fixed banner, and what is and is not drawn. */
export function SimLegend({ meta, seq, k, faces }: { meta: SimPilotMeta; seq: number; k: number | null; faces: number | null }) {
  const m = REGISTRY.sim_pressure_pilot, r = simRange(meta), f = meta.files[`pilot-pressure-${String(seq).padStart(3, '0')}`], st = meta.steps.find((x) => x.seq === seq)
  return (
    <section className="fl-lg" aria-label="Model pressure legend">
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <PilotBanner meta={meta} />
      <p className="fl-lg-t">{meta.property.label} ({meta.property.unit})</p>
      <div className="fl-ramp" style={{ background: simGradientCss() }} aria-hidden="true" />
      <p className="fl-ramp-l mono"><span>{n(r.min)} {meta.property.unit}</span><span>{n(r.max)} {meta.property.unit}</span></p>
      <p className="mono fl-note" data-sim-step={seq}>Report step {seq}, {st?.date}. Values at this step run {m1(f.min!)} to {m1(f.max!)} {meta.property.unit}. The same scale is used for all three steps, so they can be compared.</p>
      <p className="mono fl-note">{k === null ? `All layers: the outside faces of ${n(meta.files['pilot-geometry'].cells!)} cells${faces !== null ? ` (${n(faces)} faces)` : ''}; faces shared by two matching cells are not drawn, faces across a fault are.` : `Layer K ${k}: every face of that layer’s cells.`}</p>
      <p className="mono fl-note">Only the cells in the file are drawn; gaps between cells (pinch-outs) are left empty. Faces are shaded for shape (side faces up to 11% and bottom faces up to 22% darker than top faces), so read colour from top faces.</p>
      <p className="mono fl-note">The top of the operator’s model grid is not Top Hugin: in this block it differs from the official Top Hugin surface by a median of 15 m, and by up to 84 m shallower and 146 m deeper. The two are not drawn together, so the Top Hugin surface is hidden while this layer is on.</p>
      <p className="mono fl-note">Lines through the completion cell centres mark P-F-12, P-F-14 and I-F-4 (deck names; wellbores 15/9-F-12, 15/9-F-14 and 15/9-F-4).</p>
      <p className="mono fl-note">{m.processing[0].step}. Source: Equinor Volve Eclipse model {meta.source.case}; {m.attribution}</p>
    </section>
  )
}
