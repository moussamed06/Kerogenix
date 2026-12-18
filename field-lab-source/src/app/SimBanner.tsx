// Rule 3 of the governance schema (D-G3c): every view that renders a simulated value shows this fixed banner.
// It takes the value's metadata and has no prop that can hide it or change its text. First used at G4.5d.
import { SIMULATED_BANNER, type Meta } from '../data/meta'

export function SimBanner({ meta }: { meta: Extract<Meta, { class: 'simulated' }> }) {
  const who = meta.model === 'operator' ? 'Equinor’s reservoir model' : 'Kerogenix re-run of Equinor’s reservoir model'
  return <p className="fl-sim mono" role="note"><b>{SIMULATED_BANNER}</b> · {who} · {meta.reportStep}</p>
}
