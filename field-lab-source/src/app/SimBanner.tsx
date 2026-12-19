// Rule 3 of the governance schema (D-G3c): every view that renders a simulated value shows this fixed banner.
// It takes the value's metadata and has no prop that can hide it or change its text. First used at G4.5d.
// G4.5b: scenario values (computed, kind scenario) carry their own fixed banner through the same component.
import { SCENARIO_BANNER, SIMULATED_BANNER, type Meta } from '../data/meta'

type SimMeta = Extract<Meta, { class: 'simulated' }>
type ScenarioMeta = Extract<Meta, { class: 'computed' }> // must be kind 'scenario'; checked below

export function SimBanner({ meta }: { meta: SimMeta | ScenarioMeta }) {
  if (meta.class === 'computed') {
    if (meta.kind !== 'scenario') throw new Error('SimBanner: only scenario values carry this banner')
    return <p className="fl-sim fl-scn mono" role="note"><b>{SCENARIO_BANNER}</b> · computed by Kerogenix</p>
  }
  const who = meta.model === 'operator' ? 'Equinor’s reservoir model' : 'Kerogenix re-run of Equinor’s reservoir model'
  return <p className="fl-sim mono" role="note"><b>{SIMULATED_BANNER}</b> · {who} · {meta.reportStep}</p>
}

/**
 * The banner of the simulation pilot (G4.5d, VD-13). It takes the pilot meta and renders meta.banner verbatim; it has no other prop, so nothing can hide it or change its text.
 * (Extra props passed from untyped code are ignored.) The loader refuses a meta whose banner is not the fixed text.
 */
export function PilotBanner({ meta }: { meta: { banner: string; model: 'operator' | 'kerogenix-rerun' } }) {
  const who = meta.model === 'operator' ? 'Equinor’s reservoir model, as delivered' : 'Kerogenix re-run of Equinor’s reservoir model'
  return <p className="fl-sim mono" role="note" data-sim-banner="true"><b>{meta.banner}</b> · {who}</p>
}
