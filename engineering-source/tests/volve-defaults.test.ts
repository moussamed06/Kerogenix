// What a student gets with the page's own starting values, against Equinor's published curves. These are the figures of the closing report.
import { expect, it } from 'vitest'
import { volve } from './helpers'
import { guess } from '../src/ui/state'
import { evaluate } from '../src/petro/evaluate'
import { curve } from '../src/core/dataset'
import { summary } from '../src/core/stats'
it('starting values against the published porosity and water saturation: middle absolute difference', async () => {
  const phi: Record<string, number> = {}, sw: Record<string, number> = {}
  for (const w of ['F-12', 'F-11 B', 'F-15 D', 'F-1 C', 'F-4', 'F-5']) {
    const d = await volve().logs(w as never), p = guess(d), e = evaluate(d, p), x = d.index.data, mid = (a: string, b: string) => { const A = curve(e.data, a)!, B = curve(d, b)!; return summary(Float64Array.from(A.data, (v, i) => (x[i] >= p.top && x[i] <= p.base ? Math.abs(v - B.data[i]) : NaN))).p50 }
    phi[w] = mid('PHI_calc', 'PHIF'); sw[w] = mid('SW_calc', 'SW'); console.log(w, `porosity ${phi[w].toFixed(4)}, water saturation ${sw[w].toFixed(4)}`)
  }
  for (const [w, v] of Object.entries(phi)) expect(v, w).toBeLessThan(w === 'F-4' ? 0.03 : 0.006)
  for (const [w, v] of Object.entries(sw)) expect(v, w).toBeLessThan(w === 'F-1 C' ? 0.04 : w === 'F-15 D' ? 0.012 : 0.006)
}, 60000)
