// Layer controls and legends for the G4.5b display layers (thickness map, fault traces). Layers load their data on first use
// through the data-access module, and are off by default (registry flag: defaultOn).
import { useEffect, useState } from 'react'
import { loadFaults, loadGrPath, loadThickness, type GrPathData, type LabelledFaults } from '../data/access'
import { fillText } from '../data/logs'
import { CLASS_TEXT, FAULT_LABEL, NEGATIVE_BAND_NOTE, REGISTRY, swatchFor, type PropertyId } from '../data/meta'
import type { SceneData, ThicknessGrid } from '../data/scene'
import type { Labelled } from '../data/meta'
import { NEGATIVE_COLOUR, scaleGradientCss } from '../scene/thickness'
import { BASE_FAULT_COLOUR, TOP_FAULT_COLOUR } from '../scene/Layers'
import { GR_RADIUS_M, GR_SCALE, GR_STEP_M, grGradientCss, grRuns } from '../scene/grpath'

export type LayerId = 'thickness' | 'faults' | 'gr'
export interface LayerDef { id: LayerId; reg: PropertyId; text: string; defaultOn: boolean }
/** The layer registry: what each layer is called in the controls, which registry entry gives its class, and whether it starts on. */
export const LAYERS: readonly LayerDef[] = [
  { id: 'thickness', reg: 'hugin_thickness_gross', text: 'Thickness map on Top Hugin (TVT)', defaultOn: false },
  { id: 'faults', reg: 'fault_traces_top_hugin', text: 'Fault traces (Top and Base Hugin)', defaultOn: false },
  { id: 'gr', reg: 'gr_well_path_f12', text: 'GR along the F-12 well path', defaultOn: false },
]

/** Initial layer state: each layer's registry default, plus ?layers=thickness,faults (also used by screenshots and tests). */
export function initialLayers(search: string): Record<LayerId, boolean> {
  const asked = new Set((new URLSearchParams(search).get('layers') ?? '').split(',').map((s) => s.trim()))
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

export function LayerControls({ on, set, status }: { on: Record<LayerId, boolean>; set: (id: LayerId, v: boolean) => void; status: Record<LayerId, Lazy<unknown>> }) {
  return (
    <fieldset className="fl-layers">
      <legend className="mono fl-h">Layers</legend>
      {LAYERS.map((l) => {
        const s = status[l.id]
        return (
          <div key={l.id}>
            <label className="fl-chk mono"><input type="checkbox" checked={on[l.id]} onChange={(ev) => set(l.id, ev.target.checked)} />
              <i className={swatchFor(REGISTRY[l.reg])} aria-hidden="true" />{l.text}</label>
            {on[l.id] && s.status === 'loading' && <p className="mono fl-note" role="status">Loading {l.id === 'faults' ? 'fault traces' : l.id === 'gr' ? 'gamma ray' : 'thickness'}…</p>}
            {on[l.id] && s.status === 'error' && <p className="mono fl-note fl-err" role="alert">This layer did not load ({s.message}).</p>}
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
