import { useEffect, useRef } from 'react'
import { N_PORE, poreMap } from '../petro/pore'
import { fmt } from '../core/units'
import { Panel } from './kit'
const NAMES = ['grain', 'clay', 'water', 'oil']
export function Pore({ phi, sw, vsh }: { phi: number; sw: number; vsh: number }) {
  const ref = useRef<HTMLCanvasElement>(null), ok = [phi, sw, vsh].every((v) => v >= 0 && v <= 1)
  useEffect(() => {
    const draw = () => { const c = ref.current, g = c?.getContext('2d', { willReadFrequently: true }); if (!c || !g || !ok) return; const css = getComputedStyle(c), col = NAMES.map((k) => { g.fillStyle = css.getPropertyValue(`--p-${k}`).trim(); g.clearRect(0, 0, 1, 1); g.fillRect(0, 0, 1, 1); return g.getImageData(0, 0, 1, 1).data }), m = poreMap(phi, sw, vsh), im = g.createImageData(N_PORE, N_PORE); m.forEach((v, i) => im.data.set(col[v], 4 * i)); g.putImageData(im, 0, 0) }
    draw(); const q = matchMedia('(prefers-color-scheme: dark)'), o = new MutationObserver(draw); q.addEventListener('change', draw); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); return () => { q.removeEventListener('change', draw); o.disconnect() }
  }, [phi, sw, vsh, ok])
  if (!ok) return null
  return <Panel title="Synthetic pore picture"><p className="synth"><b>SYNTHETIC.</b> A made-up pattern, not an image of this rock.</p><div className="pore"><canvas ref={ref} width={N_PORE} height={N_PORE} role="img" aria-label={`Synthetic pore picture: ${fmt(phi * 100)}% of the area is pore, ${fmt(sw * 100)}% of the pore is water, ${fmt(vsh * 100)}% of the solid is clay.`} /><div><ul className="key col">{NAMES.map((k) => <li key={k}><svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" className="sw" fill={`var(--p-${k})`} /></svg>{k}</li>)}</ul><p className="cn">Only three things are right: the share of pore ({fmt(phi * 100)}%), of water in the pores ({fmt(sw * 100)}%) and of clay in the solid ({fmt(vsh * 100)}%), taken from the averages of your net pay. Grain size, shape and layering are invented.</p></div></div></Panel>
}
