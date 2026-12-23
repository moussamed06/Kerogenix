import { tx } from '../core/i18n'
import { useMemo, useState } from 'react'
import { curve, type Dataset, nearest } from '../core/dataset'
import { family } from '../core/families'
import { fmt, type System } from '../core/units'
import { porPerm, scanShift, shifted, syntheticCore } from '../petro/core'
import type { Evaluation, PetroParams } from '../petro/evaluate'
import { Chart } from './chart'
import { MethodCard, Num, Panel, Pick } from './kit'
const frac = (d: Dataset): { d: Dataset; note?: string } => { const c = d.curves.find((q) => family(q) === 'PHI'); return c && /%|pu/i.test(c.unit) ? { d, note: tx`The core porosity is in per cent. Convert it under Data first.` } : { d } }
export function CorePanel({ sets, e, sys, p, add }: { sets: Dataset[]; e: Evaluation; sys: System; p: PetroParams; add: (d: Dataset) => void }) {
  const cores = sets.filter((s) => s.indexKind === 'depth' && (s.id.startsWith('synthetic-core') ? s.id === `synthetic-core-${e.data.id}` : s.kind === 'core')), [id, setId] = useState(''), [s, setS] = useState(0)
  const core = cores.find((c) => c.id === id) ?? cores[cores.length - 1], por = core?.curves.find((c) => family(c) === 'PHI'), per = core?.curves.find((c) => family(c) === 'K'), L = e.data, src = curve(L, 'PHIF') ? 'PHIF' : 'PHI_calc'
  const scan = useMemo(() => { if (!core || !por) return null; try { return { r: scanShift(core, por.id, L, 'PHI_calc') } } catch (x) { return { bad: (x as Error).message } } }, [core, por, L])
  const make = () => { try { const c = syntheticCore(L, src, p.top, p.base); add(c); setId(c.id); setS(0) } catch { /* the button is disabled when there is no porosity */ } }
  const moved = core ? shifted(core, s) : undefined, logPhi = curve(L, 'PHI_calc')!, fit = por && per ? porPerm(por.data, per.data) : undefined, warn = core && frac(core).note
  const at = moved && nearest(L.index.data, logPhi.data, moved.index.data, 0.2), x = L.index.data, keep: number[] = []; for (let i = 0; i < x.length; i++) if (x[i] >= p.top && x[i] <= p.base) keep.push(i)
  return <Panel title={tx`Core against logs`}>
    {!core && <p>{tx`Load core measurements as a CSV file under`}{' '}<a href="#data">{tx`Data`}</a>{' '}{tx`(“Read a CSV as: core measurements”) with columns for depth, porosity and permeability. No Volve core data are published here, so for practice you can use a synthetic core.`}</p>}
    <div className="row"><button type="button" className="btn ghost" onClick={make}>{tx`Make a synthetic practice core`}</button>{cores.length > 0 && <Pick label={tx`Core`} value={core!.id} set={(v) => { setId(v); setS(0) }} options={cores.map((c) => [c.id, c.name] as const)} />}</div>
    {core && !por && <p className="alert">{tx`The core file has no porosity column that this page recognises (for example PHI, POR or CPOR).`}</p>}
    {warn && <p className="alert">{warn}</p>}
    {core && por && moved && <>
      {core.id.startsWith('synthetic') && <p className="synth"><b>{tx`SYNTHETIC.`}</b>{' '}{tx`This core was made up from the log. Its depths are wrong on purpose. Find the shift.`}</p>}
      <div className="row"><Num label={tx`Shift the core by`} value={s} set={setS} kind="length" sys={sys} lo={-30} hi={30} note={tx`positive is deeper`} />{scan && 'r' in scan && <button type="button" className="btn ghost" onClick={() => setS(scan.r!.best)}>{tx`Use the best fit (${scan.r!.best > 0 ? '+' : ''}${scan.r!.best.toFixed(1)} m)`}</button>}</div>
      {scan && 'bad' in scan && <p className="alert">{scan.bad}</p>}
      <Chart title={tx`Porosity from core and from logs`} x={{ label: tx`Depth`, unit: 'm' }} y={{ label: tx`Porosity`, unit: 'v/v' }} zero series={[{ name: tx`log, yours`, x: Float64Array.from(keep, (i) => x[i]), y: Float64Array.from(keep, (i) => logPhi.data[i]) }, { name: core.id.startsWith('synthetic') ? tx`core, synthetic` : tx`core`, x: moved.index.data, y: por.data, kind: 'dots' }]} />
      {scan && 'r' in scan && <Chart title={tx`Misfit for every shift`} x={{ label: tx`Shift`, unit: 'm' }} y={{ label: tx`Root-mean-square difference`, unit: 'v/v' }} height={220} series={[{ name: tx`misfit`, x: scan.r!.shifts, y: scan.r!.rms }]} marks={[{ x: scan.r!.best, label: tx`best ${scan.r!.best.toFixed(1)} m` }]} zero />}
      {at && <Chart title={tx`Log porosity against core porosity, after the shift`} x={{ label: tx`Core porosity`, unit: 'v/v', lo: 0, hi: 0.4 }} y={{ label: tx`Log porosity`, unit: 'v/v', lo: 0, hi: 0.4 }} series={[{ name: tx`plugs`, x: por.data, y: at, kind: 'dots' }, { name: tx`equal`, x: [0, 0.4], y: [0, 0.4], dash: true }]} />}
      {per && fit && Number.isFinite(fit.slope) && <Chart title={tx`Core permeability against core porosity`} x={{ label: tx`Core porosity`, unit: 'v/v' }} y={{ label: tx`Core permeability`, unit: 'mD', log: true }} series={[{ name: tx`plugs`, x: por.data, y: per.data, kind: 'dots' }, { name: tx`fitted line`, x: [0.02, 0.35], y: [0.02, 0.35].map((f) => 10 ** (fit.intercept + fit.slope * f)) }]} note={tx`log10 k = ${fmt(fit.intercept)} + ${fmt(fit.slope)} φ, r² = ${fit.r2.toFixed(2)}, from ${fit.n} plugs.`} />}
      <MethodCard id="core.shift" /><MethodCard id="core.porperm" />
    </>}
  </Panel>
}
