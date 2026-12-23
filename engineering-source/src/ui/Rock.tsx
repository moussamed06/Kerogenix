import { tx } from '../core/i18n'
import { useMemo, useState } from 'react'
import { curve, type Dataset } from '../core/dataset'
import { family } from '../core/families'
import { linfit, summary } from '../core/stats'
import { datasetCsv, safeName } from '../core/export'
import { slice } from '../core/dataset'
import { fmt, type System } from '../core/units'
import { type Evaluation, evaluate, type PetroParams, validate } from '../petro/evaluate'
import type { KModel, PhiModel, SwModel, VshModel } from '../petro/methods'
import { rwAt } from '../petro/methods'
import { Chart } from './chart'
import { type Flag, LogPlot, type Track } from './logplot'
import { Alert, Check, download, MethodCard, Num, Panel, Pick, Stat } from './kit'
import { limits } from './Data'
import { VOLVE_PRESET } from './state'
import { CorePanel } from './Core'
import { Pore } from './Pore'

export const VSH_OPT: [VshModel, string][] = [['linear', tx`Linear`], ['larionov_tertiary', tx`Larionov, Tertiary`], ['larionov_older', tx`Larionov, older rocks`], ['clavier', tx`Clavier`], ['steiber', tx`Steiber`]]
export const PHI_OPT: [PhiModel, string][] = [['density', tx`Density`], ['neutron', tx`Neutron`], ['dn_mean', tx`Density-neutron average`], ['dn_rms', tx`Density-neutron, gas zones`], ['volve', tx`Volve field equation`]]
export const SW_OPT: [SwModel, string][] = [['archie', tx`Archie (clean sand)`], ['simandoux', tx`Simandoux (shaly sand)`], ['indonesia', tx`Indonesia (shaly sand)`]]
export const K_OPT: [KModel, string][] = [['timur', tx`Timur`], ['tixier', tx`Tixier`], ['coates', tx`Coates`], ['volve', tx`Volve field equation`]]
const LNAME: Record<string, string> = { sand: tx`sand`, 'shaly sand': tx`shaly sand`, shale: tx`shale`, 'carbonate-like': tx`carbonate-like`, 'light mineral or gas': tx`light mineral or gas` }
const LITH: Record<string, string> = { sand: 'var(--l-sand)', 'shaly sand': 'var(--l-shaly)', shale: 'var(--l-shale)', 'carbonate-like': 'var(--l-carb)', 'light mineral or gas': 'var(--l-light)' }
export interface Diff { name: string; a: string; b: string; n: number; p10: number; p50: number; p90: number; r: number; log: boolean }
/** Calculated minus published, over the interval, for every pair both of which exist. */
export function compare(e: Evaluation, p: PetroParams): Diff[] {
  const out: Diff[] = [], x = e.data.index.data
  for (const [name, a, b, log] of [[tx`Shale volume`, 'VSH_calc', 'VSH', false], [tx`Porosity`, 'PHI_calc', 'PHIF', false], [tx`Water saturation`, 'SW_calc', 'SW', false], [tx`Permeability`, 'K_calc', 'KLOGH', true]] as const) {
    const A = curve(e.data, a), B = curve(e.data, b); if (!A || !B) continue
    const f = (v: number) => (log ? (v > 0 ? Math.log10(v) : NaN) : v), ok = (i: number) => x[i] >= p.top && x[i] <= p.base
    const u = A.data.map((v, i) => (ok(i) ? f(v) : NaN)), w = B.data.map((v, i) => (ok(i) ? f(v) : NaN)), s = summary(u.map((v, i) => v - w[i]))
    if (s.n) out.push({ name, a, b, n: s.n, p10: s.p10, p50: s.p50, p90: s.p90, r: linfit(u, w).r, log })
  }
  return out
}
/** What the student has to know next to the net-pay numbers, on the page and in the report. */
export function payNotes(e: Evaluation): string[] {
  const P = e.pay, o: string[] = [], unknown = e.net.some((v) => v === 3)
  if (!P.vertical) o.push(tx`No well path is known, so thicknesses are measured along the well. In an inclined well they are larger than the true ones.`)
  if (P.missing > 0.005 * P.gross) o.push(tx`${fmt((100 * P.missing) / P.gross)}% of the interval has a missing input. It counts in the gross thickness and never as pay.`)
  if (e.refused) o.push(tx`${e.refused.toLocaleString('en')} readings or results were impossible for rock (for example a porosity above 0.6) and were treated as missing. Look at the checks under Data.`)
  if (e.swAbove1 > 0) o.push(tx`${e.swAbove1.toLocaleString('en')} of ${e.swSamples.toLocaleString('en')} water saturations came out above 1 and were set to 1. Many of them point to a wrong Rw, m or porosity.`)
  if (unknown) o.push(tx`In part of the net sand the water saturation is unknown. That part is not counted as pay.`)
  if (P.pay === 0) o.push(tx`No sample passes all three cutoffs.`)
  return o
}
export function RockTab({ sets, d, p, set, sys, add, toFlow }: { sets: Dataset[]; d: Dataset | undefined; p: PetroParams | undefined; set: (p: PetroParams) => void; sys: System; add: (d: Dataset) => void; toFlow?: (e: Evaluation) => void }) {
  const res = useMemo(() => { if (!d || !p) return null; const bad = validate(p); if (bad.length) return { bad: bad.join(' ') }; try { return { e: evaluate(d, p) } } catch (x) { return { bad: (x as Error).message } } }, [d, p])
  const [t0, setT0] = useState(20), [rw0, setRw0] = useState(0.07), [tr, setTr] = useState(111)
  if (!d || !p) return <div className="body"><div className="start"><h3>{tx`No well log yet`}</h3><p>{tx`Rock evaluation needs a well log with depths. Load one under`}{' '}<a href="#data">{tx`Data`}</a>{tx`: well F-12 is ready to use.`}</p></div></div>
  const up = (q: Partial<PetroParams>) => set({ ...p, ...q }), cs = (f: string): [string, string][] => { const u = d.curves.filter((c) => !c.id.endsWith('_calc')); const first = u.filter((c) => family(c) === f); return [['', tx`none`], ...[...first, ...u.filter((c) => !first.includes(c))].map((c) => [c.id, `${c.id}${c.unit ? ` (${c.unit})` : ''}`] as [string, string])] }
  const e = res && 'e' in res ? res.e : undefined, volve = d.id.startsWith('volve-')
  return <div className="two">
    <aside className="side" aria-label={tx`Rock parameters`}>
      <h3>{d.name}</h3>
      <details open><summary>{tx`Curves and interval`}</summary><Pick label={tx`Gamma ray`} value={p.gr} set={(v) => up({ gr: v })} options={cs('GR')} /><Pick label={tx`Density`} value={p.rhob} set={(v) => up({ rhob: v })} options={cs('RHOB')} /><Pick label={tx`Neutron`} value={p.nphi} set={(v) => up({ nphi: v })} options={cs('NPHI')} /><Pick label={tx`Deep resistivity`} value={p.rt} set={(v) => up({ rt: v })} options={cs('RT')} /><Num label={tx`Top`} value={p.top} set={(v) => up({ top: v })} kind="length" sys={sys} lo={0} hi={20000} /><Num label={tx`Base`} value={p.base} set={(v) => up({ base: v })} kind="length" sys={sys} lo={0} hi={20000} /><p className="cn">{d.tops?.some((t) => t.md === p.top) && d.tops.some((t) => t.md === p.base) ? tx`From the published formation tops.` : tx`Check the interval: not both ends are a known formation top.`}</p></details>
      <details open><summary>{tx`Shale volume`}</summary><Num label={tx`Clean sand line`} value={p.grClean} set={(v) => up({ grClean: v })} kind="gr" sys={sys} lo={-50} hi={1000} /><Num label={tx`Shale line`} value={p.grShale} set={(v) => up({ grShale: v })} kind="gr" sys={sys} lo={0} hi={2000} /><Pick label={tx`Equation`} value={p.vsh} set={(v) => up({ vsh: v })} options={VSH_OPT} /></details>
      <details open><summary>{tx`Porosity`}</summary><Pick label={tx`Equation`} value={p.phi} set={(v) => up({ phi: v })} options={PHI_OPT} /><Num label={tx`Matrix (grain) density`} value={p.rhoMa} set={(v) => up({ rhoMa: v })} kind="density" sys={sys} lo={2} hi={3.2} /><Num label={tx`Fluid density`} value={p.rhoFl} set={(v) => up({ rhoFl: v })} kind="density" sys={sys} lo={0.05} hi={1.4} />{p.phi === 'volve' && <><Num label="A" value={p.volveA} set={(v) => up({ volveA: v })} sys={sys} lo={-1} hi={2} /><Num label="B" value={p.volveB} set={(v) => up({ volveB: v })} sys={sys} lo={-0.2} hi={0.2} /></>}<Check label={tx`Take the shale part out`} value={p.correct} set={(v) => up({ correct: v })} />{p.correct && <><Num label={tx`Density porosity of pure shale`} value={p.phiShD} set={(v) => up({ phiShD: v })} kind="fraction" sys={sys} lo={-0.2} hi={0.6} /><Num label={tx`Neutron porosity of pure shale`} value={p.phiShN} set={(v) => up({ phiShN: v })} kind="fraction" sys={sys} lo={0} hi={0.7} /></>}</details>
      <details open><summary>{tx`Water saturation`}</summary><Pick label={tx`Equation`} value={p.sw} set={(v) => up({ sw: v })} options={SW_OPT} /><Num label={tx`Water resistivity Rw`} value={p.rw} set={(v) => up({ rw: v })} kind="res" sys={sys} lo={0.001} hi={100} note={tx`at reservoir temperature`} /><Num label="a" value={p.a} set={(v) => up({ a: v })} sys={sys} lo={0.3} hi={3} /><Num label={tx`m, cementation`} value={p.m} set={(v) => up({ m: v })} sys={sys} lo={1} hi={5} /><Num label={tx`n, saturation`} value={p.n} set={(v) => up({ n: v })} sys={sys} lo={1} hi={5} />{p.sw !== 'archie' && <Num label={tx`Shale resistivity`} value={p.rsh} set={(v) => up({ rsh: v })} kind="res" sys={sys} lo={0.05} hi={500} />}
        <details className="sub"><summary>{tx`Rw from a surface sample`}</summary><Num label={tx`Rw measured`} value={rw0} set={setRw0} kind="res" sys={sys} lo={0.001} hi={100} /><Num label={tx`Measured at`} value={t0} set={setT0} kind="temp" sys={sys} lo={0} hi={200} /><Num label={tx`Reservoir at`} value={tr} set={setTr} kind="temp" sys={sys} lo={0} hi={250} /><p className="cn">{tx`Gives ${fmt(rwAt(rw0, t0, tr))} ohm·m.`}</p><button type="button" className="btn ghost wide" onClick={() => up({ rw: +rwAt(rw0, t0, tr).toPrecision(3) })}>{tx`Use it`}</button><MethodCard id="rw.arps" /></details></details>
      <details><summary>{tx`Permeability`}</summary><Pick label={tx`Equation`} value={p.k} set={(v) => up({ k: v })} options={K_OPT} /></details>
      <details open><summary>{tx`Net pay cutoffs`}</summary><Num label={tx`Shale volume, at most`} value={p.cutVsh} set={(v) => up({ cutVsh: v })} kind="fraction" sys={sys} lo={0} hi={1} /><Num label={tx`Porosity, at least`} value={p.cutPhi} set={(v) => up({ cutPhi: v })} kind="fraction" sys={sys} lo={0} hi={1} /><Num label={tx`Water saturation, at most`} value={p.cutSw} set={(v) => up({ cutSw: v })} kind="fraction" sys={sys} lo={0} hi={1} /></details>
      {volve && <button type="button" className="btn ghost wide" onClick={() => up(VOLVE_PRESET)}>{tx`Use the published Volve values`}</button>}
    </aside>
    <div className="body">{!e ? <Alert>{res && 'bad' in res ? res.bad : ''}</Alert> : <Results e={e} d={d} p={p} sys={sys} volve={volve} {...(toFlow ? { toFlow } : {})} />}
      {e && <CorePanel sets={sets} e={e} sys={sys} p={p} add={add} />}
      {e && <Pore phi={e.pay.phi} sw={e.pay.sw} vsh={e.pay.vsh} />}
    </div>
  </div>
}
function Results({ e, d, p, sys, volve, toFlow }: { e: Evaluation; d: Dataset; p: PetroParams; sys: System; volve: boolean; toFlow?: (e: Evaluation) => void }) {
  const other = volve ? tx`published` : tx`in file`, D = e.data, P = e.pay, get = (i: string) => curve(D, i), tracks: Track[] = [], tk = (title: string, ...l: (string | [string, string, number, boolean?])[]) => { const cv = l.flatMap((q, k) => { const [id, name, color, dash] = typeof q === 'string' ? [q, q, k + 1, k > 0] : q, c = get(id); if (!c) return []; const [lo, hi, log] = limits(id.endsWith('_calc') ? { ...c, id: id.replace('_calc', '') } : c); return [{ curve: c, name, lo, hi, ...(log ? { log } : {}), color, ...(dash ? { dash } : {}) }] }); if (cv.length) tracks.push({ title, curves: cv }) }
  const ref = !!get('PHIF') || !!get('SW') || !!get('VSH')
  if (p.gr) tk('GR', p.gr); if (p.rt) tk('RT', p.rt); if (p.rhob || p.nphi) tk('DN', ...(p.rhob ? [[p.rhob, p.rhob, 1] as [string, string, number]] : []), ...(p.nphi ? [[p.nphi, p.nphi, 2, true] as [string, string, number, boolean]] : []))
  tk('VSH', ['VSH_calc', tx`Vsh, yours`, 1], ['VSH', tx`Vsh, ${other}`, 2, true]); tk('PHI', ['PHI_calc', tx`φ, yours`, 1], ['PHIF', `φ, ${other}`, 2, true]); tk('SW', ['SW_calc', tx`Sw, yours`, 1], ['SW', `Sw, ${other}`, 2, true]); tk('K', ['K_calc', tx`k, yours`, 1], ['KLOGH', `k, ${other}`, 2, true])
  const flags: Flag[] = [{ title: tx`Rock`, at: (i) => (e.lith[i] === 'none' ? undefined : { name: LNAME[e.lith[i]], fill: LITH[e.lith[i]] }), key: Object.entries(LITH).map(([name, fill]) => ({ name: LNAME[name], fill })) }, { title: tx`Net`, at: (i) => (e.net[i] === 2 ? { name: tx`net pay`, fill: 'var(--s8)' } : e.net[i] === 1 ? { name: tx`net sand, too wet`, fill: 'var(--s3)' } : e.net[i] === 3 ? { name: tx`net sand, water unknown`, fill: 'var(--s4)' } : undefined), key: [{ name: tx`net pay`, fill: 'var(--s8)' }, { name: tx`net sand, too wet`, fill: 'var(--s3)' }, { name: tx`net sand, water unknown`, fill: 'var(--s4)' }] }]
  const inside = useMemo(() => slice(D, p.top, p.base), [D, p.top, p.base]), S = (i: string) => curve(inside, i)?.data ?? new Float64Array(0), diffs = compare(e, p)
  const wet = [1, 0.5, 0.25], ph = [0.02, 0.6]
  return <>
    <Panel title={tx`Net pay`}>
      {p.phi === 'volve' && !volve && <p className="alert">{tx`The Volve field equation was fitted to cores of the Volve field. Choose another porosity equation for this well.`}</p>}
      <dl className="stats"><Stat label={tx`Gross thickness`} value={P.gross} kind="length" sys={sys} note={P.vertical ? tx`true vertical` : tx`along the well`} /><Stat label={tx`Net pay`} value={P.pay} kind="length" sys={sys} note={P.vertical ? tx`true vertical` : tx`along the well`} /><Stat label={tx`Net to gross`} value={P.ntg} sys={sys} note={tx`net sand / gross`} /><Stat label={tx`Porosity of pay`} value={P.phi} kind="fraction" sys={sys} /><Stat label={tx`Water saturation of pay`} value={P.sw} kind="fraction" sys={sys} note={tx`weighted by porosity`} /><Stat label={tx`Permeability of pay`} value={P.k} kind="perm" sys={sys} cls="estimated" note={tx`arithmetic mean`} /><Stat label={tx`Oil column, h φ (1 − Sw)`} value={P.hcpt} kind="length" sys={sys} /></dl>
      <ul className="notes">{payNotes(e).map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="row"><button type="button" className="btn" onClick={() => download(`${safeName(d.name)}-evaluation.csv`, datasetCsv(inside))}>{tx`Export the interval as CSV`}</button>{toFlow && P.pay > 0 && <button type="button" className="btn ghost" onClick={() => toFlow(e)}>{tx`Use these values in Flow`}</button>}</div>
    </Panel>
    <Panel title={tx`Logs and results`}><LogPlot depth={D.index.data} tracks={tracks} flags={flags} from={p.top} to={p.base} sys={sys} {...(D.tops ? { tops: D.tops } : {})} /></Panel>
    {ref && diffs.length > 0 && <Panel title={volve ? tx`Your answer against the published one` : tx`Your answer against the curves in the file`}><p>{volve ? tx`The published curves are Equinor’s interpretation of this well: another opinion, made with more information, not a measured truth.` : tx`The file already holds interpreted curves. They are someone’s opinion, not a measured truth.`}</p><div className="tw" tabIndex={0} role="region" aria-label={tx`Differences`}><table><thead><tr>{[tx`Yours minus the other`, tx`Samples`, tx`Middle difference`, tx`80% lie between`, tx`Correlation r`].map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{diffs.map((q) => <tr key={q.name}><th scope="row">{q.name}{q.log && tx` (as a ratio)`}</th><td>{q.n.toLocaleString('en')}</td><td>{q.log ? `× ${fmt(10 ** q.p50)}` : q.p50.toFixed(3)}</td><td>{q.log ? tx`× ${fmt(10 ** q.p10)} and × ${fmt(10 ** q.p90)}` : tx`${q.p10.toFixed(3)} and ${q.p90.toFixed(3)}`}</td><td>{Number.isFinite(q.r) ? q.r.toFixed(3) : ''}</td></tr>)}</tbody></table></div></Panel>}
    <Panel title={tx`Crossplots`}>
      {p.rhob && p.nphi && <Chart title={tx`Density against neutron`} x={{ label: tx`Neutron porosity`, unit: 'v/v', lo: -0.05, hi: 0.6 }} y={{ label: tx`Bulk density`, unit: 'g/cm³', reverse: true, lo: 1.9, hi: 3 }} height={380} series={[{ name: tx`samples`, x: S(p.nphi), y: S(p.rhob), kind: 'dots', color: 0 }, { name: tx`clean rock, grain ${p.rhoMa} g/cm³`, x: [0, 0.45], y: [p.rhoMa, p.rhoMa - 0.45 * (p.rhoMa - p.rhoFl)], color: 1 }, { name: tx`grain 2.87 (dolomite)`, x: [0, 0.45], y: [2.87, 2.87 - 0.45 * (2.87 - p.rhoFl)], color: 2, dash: true }]} note={tx`The lines join points where both logs give the same porosity. Shale pulls points to the right, gas to the upper left. The neutron scale of the file (sandstone or limestone) is not known here and can shift all points sideways by about 0.04.`} />}
      {p.rt && <Chart title={tx`Pickett plot`} x={{ label: tx`Resistivity`, unit: 'ohm·m', log: true }} y={{ label: tx`Porosity`, unit: 'v/v', log: true, lo: 0.01, hi: 1 }} height={380} series={[{ name: tx`samples`, x: S(p.rt), y: S('PHI_calc').map((v) => (v > 0 ? v : NaN)), kind: 'dots', color: 0 }, ...wet.map((s, i) => ({ name: `Sw = ${s}`, x: ph.map((f) => (p.a * p.rw) / (f ** p.m * s ** p.n)), y: ph, color: [1, 2, 6][i], dash: i > 0 }))]} note={tx`Archie lines for your a, m, n and Rw. In a water zone the lowest points should fall on Sw = 1: move Rw until they do.`} />}
    </Panel>
    <Panel title={tx`Methods used`}><MethodCard id={`vsh.${p.vsh}`} /><MethodCard id={`phi.${p.phi}`} /><MethodCard id={`sw.${p.sw}`} /><MethodCard id={`k.${p.k}`} /><MethodCard id="lith.cutoff" /></Panel>
  </>
}
