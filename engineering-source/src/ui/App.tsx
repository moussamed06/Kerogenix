import { useEffect, useRef, useState } from 'react'
import type { Dataset } from '../core/dataset'
import { clean, FORMAT, parseStudy, VERSION } from '../core/scenario'
import { safeName } from '../core/export'
import type { System } from '../core/units'
import { DEFAULTS, type PetroParams } from '../petro/evaluate'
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

export function App() {
  const [tab, setTab] = useState(tabOf), [sys, setSys] = useState<System>('metric'), [sets, setSets] = useState<Dataset[]>([]), [cur, setCur] = useState(''), [petro, setPetro] = useState<Record<string, PetroParams>>({}), [msg, setMsg] = useState(''), file = useRef<HTMLInputElement>(null)
  useEffect(() => { const f = () => setTab(tabOf()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const add = (d: Dataset) => { setSets((s) => [...s.filter((q) => q.id !== d.id), d]); if (!d.id.startsWith('synthetic-core')) setCur(d.id); if (d.indexKind === 'depth' && d.kind === 'log') setPetro((p) => (p[d.id] ? p : { ...p, [d.id]: guess(d) })) }
  const d = sets.find((s) => s.id === cur), wells = sets.filter((s) => s.kind === 'log'), log = d?.kind === 'log' ? d : wells[wells.length - 1], p = log && petro[log.id]
  const save = () => download(`${safeName(log?.name ?? 'kerogenix')}-study.json`, JSON.stringify({ format: FORMAT, version: VERSION, saved: new Date().toISOString(), units: sys, wells: wells.filter((w) => petro[w.id]).map((w) => ({ ...tag(w), rock: petro[w.id] })) }, null, 1), 'application/json')
  const open = async (f: File | undefined) => {
    if (!f) return
    try {
      const o = parseStudy(await f.text()), dropped: string[] = [], w = (Array.isArray(o.wells) ? o.wells.slice(0, 200) : []).filter((q): q is Record<string, unknown> => typeof q === 'object' && q !== null), used = new Set<unknown>()
      let n = 0; const next = { ...petro }
      for (const s of wells) { const k = tag(s), h = w.find((q) => q.name === k.name && q.source === k.source && q.from === k.from && q.to === k.to); if (!h) continue; used.add(h); next[s.id] = clean(petro[s.id] ?? DEFAULTS, h.rock, PETRO_ALLOWED, dropped, `${s.name}: `); n++ }
      setPetro(next); if (o.units === 'metric' || o.units === 'field') setSys(o.units)
      const miss = w.filter((q) => !used.has(q)).slice(0, 5).map((q) => String(q.name))
      setMsg([`Study opened: rock parameters set for ${n} well${n === 1 ? '' : 's'}.`, miss.length ? `Load the data of ${miss.map((m) => m.slice(0, 60)).join(', ')} first, then open the study again to use its parameters.` : '', dropped.length ? `${dropped.length} entries were not valid and were left out.` : ''].filter(Boolean).join(' '))
    } catch (e) { setMsg((e as Error).message) }
  }
  return <>
    <div className="bar">
      <div role="tablist" aria-label="Parts of the workspace" className="tabs" onKeyDown={(e) => { const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return; const i = (TABS.findIndex(([q]) => q === tab) + k + TABS.length) % TABS.length; location.hash = TABS[i][0]; document.getElementById(`tab-${TABS[i][0]}`)?.focus() }}>
        {TABS.map(([k, t]) => <a key={k} id={`tab-${k}`} role="tab" href={`#${k}`} aria-selected={tab === k} aria-controls="panel" tabIndex={tab === k ? 0 : -1}>{t}</a>)}
      </div>
      <div className="tools"><label>Units <select value={sys} onChange={(e) => setSys(e.target.value as System)}><option value="metric">Metric</option><option value="field">Field</option></select></label><button type="button" className="mini" onClick={save}>Save study</button><button type="button" className="mini" onClick={() => file.current?.click()}>Open study</button><input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { void open(e.target.files?.[0]); e.target.value = '' }} /></div>
    </div>
    <p className="status msg" role="status">{msg}</p>
    <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
      {tab === 'data' && <DataTab sets={sets} cur={cur} add={add} select={setCur} sys={sys} replace={(q) => setSets((s) => s.map((o) => (o.id === q.id ? q : o)))} remove={(id) => { setSets((s) => s.filter((q) => q.id !== id)); if (cur === id) setCur(sets.find((q) => q.id !== id)?.id ?? '') }} />}
      {tab === 'rock' && <RockTab sets={sets} d={log} p={p} set={(q) => log && setPetro((o) => ({ ...o, [log.id]: q }))} sys={sys} add={add} />}
      {tab === 'report' && <ReportTab d={log} p={p} sys={sys} />}
    </div>
  </>
}
