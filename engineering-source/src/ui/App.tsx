import { plural, tx } from '../core/i18n'
import { useEffect, useRef, useState } from 'react'
import type { Dataset } from '../core/dataset'
import { clean, FORMAT, parseStudy, VERSION } from '../core/scenario'
import { safeName } from '../core/export'
import type { System } from '../core/units'
import { DEFAULTS, type PetroParams } from '../petro/evaluate'
import { ECON, ECON_BOUNDS, type Econ } from '../econ/dcf'
import { BOUNDS, cleanWells, type Flow, FLOW, FLOW_ALLOWED, PATTERNS, planKey, type Spot } from '../res/plan'
import { DecideTab, type Kept, MAXP, newId } from './Decide'
import { FlowTab, type Ran } from './Flow'
import { StudySections } from './StudyReport'
import { DataTab } from './Data'
import { ReportTab } from './Report'
import { K_OPT, PHI_OPT, RockTab, SW_OPT, VSH_OPT } from './Rock'
import { guess, TABS } from './state'
import { download } from './kit'
const keys = (o: [string, string][]) => o.map((q) => q[0])
export const PETRO_ALLOWED = { vsh: keys(VSH_OPT), phi: keys(PHI_OPT), sw: keys(SW_OPT), k: keys(K_OPT) }
/** What identifies a well in a study file: the file holds no data, only these. */
const tag = (w: Dataset) => ({ name: w.name, source: w.source, from: +w.index.data[0].toFixed(2), to: +w.index.data[w.index.data.length - 1].toFixed(2) })
const tabOf = () => { const h = location.hash.slice(1); return TABS.some(([k]) => k === h) ? h : 'data' }

/** Numbers outside their limits fall back to the value before. */
const within = <T extends object>(o: T, base: T, b: Partial<Record<keyof T, [number, number]>>, dropped: string[], where: string): T => { const q = { ...o }; for (const k of Object.keys(b) as (keyof T)[]) { const v = q[k] as number, r = b[k]!; if (!(v >= r[0] && v <= r[1])) { dropped.push(where + String(k)); q[k] = base[k] } } return q }
const readFlow = (raw: unknown, dropped: string[]): Flow => within(clean(FLOW, raw, FLOW_ALLOWED, dropped, 'flow: '), FLOW, BOUNDS, dropped, 'flow: ')
export function App() {
  const [flow, setFlow] = useState<Flow>(FLOW), [spots, setSpots] = useState<Spot[]>(PATTERNS.five.wells), [ran, setRan] = useState<Ran | null>(null), [plans, setPlans] = useState<Kept[]>([]), [econ, setEcon] = useState<Econ>(ECON), [from, setFrom] = useState('')
  const [tab, setTab] = useState(tabOf), [sys, setSys] = useState<System>('metric'), [sets, setSets] = useState<Dataset[]>([]), [cur, setCur] = useState(''), [petro, setPetro] = useState<Record<string, PetroParams>>({}), [msg, setMsg] = useState(''), file = useRef<HTMLInputElement>(null)
  useEffect(() => { const f = () => setTab(tabOf()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const add = (d: Dataset) => { setSets((s) => [...s.filter((q) => q.id !== d.id), d]); if (!d.id.startsWith('synthetic-core')) setCur(d.id); if (d.indexKind === 'depth' && d.kind === 'log') setPetro((p) => (p[d.id] ? p : { ...p, [d.id]: guess(d) })) }
  const d = sets.find((s) => s.id === cur), wells = sets.filter((s) => s.kind === 'log'), log = d?.kind === 'log' ? d : wells[wells.length - 1], p = log && petro[log.id]
  const save = () => download(`${safeName(log?.name ?? 'kerogenix')}-study.json`, JSON.stringify({ format: FORMAT, version: VERSION, saved: new Date().toISOString(), units: sys, wells: wells.filter((w) => petro[w.id]).map((w) => ({ ...tag(w), rock: petro[w.id] })), flow, spots, econ, plans: plans.map(({ name, flow: f, wells: s }) => ({ name, flow: f, wells: s })) }, null, 1), 'application/json')
  const open = async (f: File | undefined) => {
    if (!f) return
    try {
      const o = parseStudy(await f.text()), dropped: string[] = [], w = (Array.isArray(o.wells) ? o.wells.slice(0, 200) : []).filter((q): q is Record<string, unknown> => typeof q === 'object' && q !== null), used = new Set<unknown>()
      let n = 0; const next = { ...petro }
      for (const s of wells) { const k = tag(s), h = w.find((q) => q.name === k.name && q.from === k.from && q.to === k.to); if (!h) continue; used.add(h); next[s.id] = clean(petro[s.id] ?? DEFAULTS, h.rock, PETRO_ALLOWED, dropped, `${s.name}: `); n++ }
      setPetro(next); if (o.units === 'metric' || o.units === 'field') setSys(o.units)
      let extra = ''
      if (o.flow) { setFlow(readFlow(o.flow, dropped)); const s = cleanWells(o.spots, dropped); if (s.length) setSpots(s); setFrom(''); extra = tx`Flow and money inputs were read. Results are not in the file: run the model again.` }
      if (o.econ) setEcon(within(clean(ECON, o.econ, {}, dropped, 'money: '), ECON, ECON_BOUNDS, dropped, 'money: '))
      if (Array.isArray(o.plans)) setPlans(o.plans.slice(0, MAXP).flatMap((q: unknown, id) => { const r = (typeof q === 'object' && q !== null ? q : {}) as Record<string, unknown>, s = cleanWells(r.wells, dropped); return s.length ? [{ id: newId(), name: typeof r.name === 'string' ? r.name.slice(0, 60) : tx`Plan ${id + 1}`, flow: readFlow(r.flow, dropped), wells: s }] : [] }))
      const miss = w.filter((q) => !used.has(q)).slice(0, 5).map((q) => String(q.name))
      setMsg([plural(n, tx`Study opened: rock parameters set for 1 well.`, tx`Study opened: rock parameters set for ${n} wells.`), extra, miss.length ? tx`Load the data of ${miss.map((m) => m.slice(0, 60)).join(', ')} first, then open the study again to use its parameters.` : '', dropped.length ? tx`${dropped.length} entries were not valid and were left out.` : ''].filter(Boolean).join(' '))
    } catch (e) { setMsg((e as Error).message) }
  }
  return <>
    <div className="bar">
      <div role="tablist" aria-label={tx`Parts of the workspace`} className="tabs" onKeyDown={(e) => { const k = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (document.documentElement.dir === 'rtl' ? -1 : 1); if (!k) return; const i = (TABS.findIndex(([q]) => q === tab) + k + TABS.length) % TABS.length; location.hash = TABS[i][0]; document.getElementById(`tab-${TABS[i][0]}`)?.focus() }}>
        {TABS.map(([k, t]) => <a key={k} id={`tab-${k}`} role="tab" href={`#${k}`} aria-selected={tab === k} aria-controls="panel" tabIndex={tab === k ? 0 : -1}>{t}</a>)}
      </div>
      <div className="tools"><label>{tx`Units`}{' '}<select value={sys} onChange={(e) => setSys(e.target.value as System)}><option value="metric">{tx`Metric`}</option><option value="field">{tx`Field`}</option></select></label><button type="button" className="mini" onClick={save}>{tx`Save study`}</button><button type="button" className="mini" onClick={() => file.current?.click()}>{tx`Open study`}</button><input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} /></div>
    </div>
    <p className="status msg" role="status">{msg}</p>
    <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
      {/* Remove this line, its style and its texts once docs/engineering/engineer-check.md is closed. */}
      {(tab === 'flow' || tab === 'decide') && <p className="unchecked" role="note">{tx`Not yet checked by a petroleum engineer. Software tests and an AI reviewer have checked this part. Use it to learn, and check important results with your teacher.`}</p>}
      {tab === 'data' && <DataTab sets={sets} cur={cur} add={add} select={setCur} sys={sys} replace={(q) => setSets((s) => s.map((o) => (o.id === q.id ? q : o)))} remove={(id) => { setSets((s) => s.filter((q) => q.id !== id)); if (cur === id) setCur(sets.find((q) => q.id !== id)?.id ?? '') }} />}
      {tab === 'rock' && <RockTab sets={sets} d={log} p={p} set={(q) => log && setPetro((o) => ({ ...o, [log.id]: q }))} sys={sys} add={add} toFlow={(e) => { const P = e.pay, lim = (k: 'h' | 'phi' | 'sw' | 'k', v: number, d: number) => { const b = BOUNDS[k]!; return Number.isFinite(v) ? +Math.min(b[1], Math.max(b[0], v)).toPrecision(d) : flow[k] }; setFlow({ ...flow, h: lim('h', P.pay, 4), phi: lim('phi', P.phi, 3), sw: lim('sw', P.sw, 3), k: lim('k', P.k, 3) }); setFrom(log!.name); location.hash = 'flow' }} />}
      {tab === 'flow' && <FlowTab f={flow} set={(q) => { if (from && (['h', 'phi', 'sw', 'k'] as const).some((k) => q[k] !== flow[k])) setFrom(''); setFlow(q) }} wells={spots} setWells={setSpots} ran={ran} setRan={setRan} kept={plans.length} from={from} sys={sys} keep={(name) => setPlans((o) => (o.length >= MAXP || !ran || ran.key !== planKey({ flow, wells: spots }) ? o : [...o, { id: newId(), name, flow, wells: spots, out: ran.out }]))} />}
      {tab === 'decide' && <DecideTab f={flow} plans={plans} set={setPlans} e={econ} setE={setEcon} sys={sys} />}
      {tab === 'report' && <ReportTab d={log} p={p} sys={sys}>{ran || plans.some((q) => q.out) ? <StudySections old={!!ran && ran.key !== planKey({ flow, wells: spots })} ran={ran} plans={plans} e={econ} sys={sys} /> : null}</ReportTab>}
    </div>
  </>
}
