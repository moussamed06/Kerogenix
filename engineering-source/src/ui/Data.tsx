import { tx } from '../core/i18n'
import { type DragEvent, useMemo, useState } from 'react'
import { CLASS_TEXT, curve, type Curve, type DataClass, type Dataset, type DatasetKind, sorted, withCurves } from '../core/dataset'
import { check } from '../core/check'
import { conversion, family } from '../core/families'
import { histogram, linfit, summary } from '../core/stats'
import { datasetCsv, safeName } from '../core/export'
import { fmt, type System, unitName } from '../core/units'
import { readExampleSummary, readFiles } from '../io/files'
import { Volve, VOLVE_WELLS, type VolveWell } from '../io/volve'
import { Bars, Chart } from './chart'
import { LogPlot, type Track } from './logplot'
import { Cls, download, Num, Panel, Pick } from './kit'
const volve = new Volve()
const KIND: Record<DatasetKind, string> = { log: tx`well log`, production: tx`production history`, core: tx`core`, summary: tx`simulator output`, table: tx`table` }
const VOLVE_PROD: VolveWell[] = ['F-12', 'F-14', 'F-11 B', 'F-15 D', 'F-1 C', 'F-4', 'F-5']
export const dateText = (start?: string) => (start ? (v: number) => new Date(Date.parse(start) + v * 864e5).toISOString().slice(0, 7) : undefined)

export function DataTab({ sets, cur, add, select, replace, remove, sys }: { sets: Dataset[]; cur: string; add: (d: Dataset) => void; select: (id: string) => void; replace: (d: Dataset) => void; remove: (id: string) => void; sys: System }) {
  const [busy, setBusy] = useState(''), [err, setErr] = useState<string[]>([]), [over, setOver] = useState(false), [ex, setEx] = useState('log:F-12'), [as, setAs] = useState<'auto' | 'core' | 'production' | 'log'>('auto')
  const d = sets.find((s) => s.id === cur)
  const work = async (what: string, f: () => Promise<Dataset[]>) => { setBusy(what); setErr([]); try { for (const q of await f()) add(q) } catch (e) { setErr([e instanceof Error ? e.message : String(e)]) } finally { setBusy('') } }
  const files = (l: FileList | null) => { if (!l?.length) return; const a = [...l]; void work(tx`Reading the file`, async () => { const r = await readFiles(a, as === 'auto' ? undefined : as); setErr(r.filter((q) => q.error).map((q) => `${q.name}: ${q.error}`)); return r.flatMap((q) => (q.d ? [q.d] : [])) }) }
  const load = () => work(tx`Loading the example`, async () => { const [k, w] = ex.split(':'); return [k === 'log' ? await volve.logs(w as VolveWell) : k === 'prod' ? await volve.production(w as VolveWell) : await readExampleSummary()] })
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); files(e.dataTransfer.files) }
  return <div className="two">
    <aside className="side" aria-label={tx`Load data`}>
      <h3>{tx`Load data`}</h3>
      <div className="f"><label htmlFor="ex">{tx`Ready-made example`}</label><select id="ex" value={ex} onChange={(e) => setEx(e.target.value)}>
        <optgroup label={tx`Volve field, well logs`}>{VOLVE_WELLS.map((w) => <option key={w.id} value={`log:${w.id}`}>{tx`${w.id}, logs`}</option>)}</optgroup>
        <optgroup label={tx`Volve field, monthly production`}>{VOLVE_PROD.map((w) => <option key={w} value={`prod:${w}`}>{tx`${w}, production`}</option>)}</optgroup>
        <optgroup label={tx`Simulated`}><option value="sim:opm">{tx`Waterflood run with OPM Flow`}</option></optgroup></select></div>
      <button type="button" className="btn wide" disabled={!!busy} onClick={load}>{tx`Load the example`}</button>
      <div className={`drop${over ? ' on' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <label htmlFor="file">{tx`Your own file`}</label><input id="file" type="file" multiple accept=".las,.csv,.txt,.tsv,.smspec,.unsmry,.LAS,.CSV,.SMSPEC,.UNSMRY" disabled={!!busy} onChange={(e) => { files(e.target.files); e.target.value = '' }} />
        <small>{tx`LAS 1.2 or 2.0, CSV with a header row, or an Eclipse/OPM case (.SMSPEC and .UNSMRY together). The file stays in this browser: nothing is uploaded.`}</small>
      </div>
      <Pick label={tx`Read a CSV as`} value={as} set={setAs} options={[['auto', tx`Find out from the columns`], ['log', tx`Well log`], ['core', tx`Core measurements`], ['production', tx`Production history`]]} />
      <p className="status" role="status">{busy && `${busy}…`}</p>
      {err.length > 0 && <div className="alert" role="alert"><b>{tx`Not loaded.`}</b><ul>{err.map((e, i) => <li key={i}>{e}</li>)}</ul></div>}
      {sets.length > 0 && <><h3>{tx`In this study`}</h3><ul className="sets">{sets.map((s) => <li key={s.id} className={s.id === cur ? 'on' : ''}><button type="button" aria-pressed={s.id === cur} onClick={() => select(s.id)}>{s.name}<small>{tx`${KIND[s.kind]}, ${s.index.data.length.toLocaleString('en')} rows, ${s.curves.length} curves`}</small></button><button type="button" className="mini" aria-label={tx`Remove ${s.name} from the study`} onClick={() => remove(s.id)}>{tx`Remove`}</button></li>)}</ul></>}
    </aside>
    <div className="body">{d ? <View key={d.id} d={d} sys={sys} replace={replace} /> : <div className="start"><h3>{tx`Start here`}</h3><ol><li>{tx`Load the example, well F-12 of the Volve field, or a file of your own.`}</li><li>{tx`Read what the checks found.`}</li><li>{tx`Look at the curves, then open`}{' '}<b>{tx`Rock`}</b>{' '}{tx`to work out shale, porosity, water and net pay.`}</li></ol></div>}</div>
  </div>
}
const LIMITS: Record<string, [number, number, boolean?]> = { GR: [0, 150], RHOB: [1.95, 2.95], NPHI: [0.45, -0.15], RT: [0.2, 2000, true], DT: [140, 40], CALI: [6, 16], PHI: [0.4, 0], SW: [1, 0], VSH: [0, 1], K: [0.01, 10000, true], PEF: [0, 10] }
export function limits(c: Curve): [number, number, boolean?] { const f = family(c); if (f && LIMITS[f]) return LIMITS[f]; const s = summary(c.data), r = (v: number) => +v.toPrecision(2); return s.n && s.max > s.min ? [r(s.min), r(s.max)] : [0, 1] }

function View({ d, sys, replace }: { d: Dataset; sys: System; replace: (d: Dataset) => void }) {
  const issues = useMemo(() => check(d), [d]), usable = d.curves.filter((c) => summary(c.data).n), stats = useMemo(() => d.curves.map((c) => summary(c.data)), [d])
  const [all, setAll] = useState(false), fixes = d.curves.flatMap((c, i) => { const k = conversion(c, stats[i].p50); return k ? [{ c, k }] : [] })
  const convert = (c: Curve, k: { k: number; to: string; why: string }) => replace({ ...withCurves(d, [{ ...c, unit: k.to, data: c.data.map((v) => v * k.k) }], tx`${c.id} was converted from ${k.why} at your request.`) })
  const list = all ? issues : issues.filter((i) => i.level !== 'info')
  return <>
    <Panel title={d.name}>
      <p className="src">{d.source}. {d.credit}</p>
      {d.notes.length > 0 && <ul className="notes">{d.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
      <div className="row"><button type="button" className="btn" onClick={() => download(`${safeName(d.name)}.csv`, datasetCsv(d))}>{tx`Export as CSV`}</button></div>
    </Panel>
    <Panel title={tx`Checks`}>
      <p>{tx`${issues.length === 0 ? tx`No problems found by the automatic checks.` : tx`${issues.filter((i) => i.level === 'error').length} errors, ${issues.filter((i) => i.level === 'warn').length} warnings, ${issues.filter((i) => i.level === 'info').length} remarks.`} The checks only report: no value was changed.`}</p>
      {list.length > 0 && <div className="tw" tabIndex={0} role="region" aria-label={tx`Check results`}><table><thead><tr><th scope="col">{tx`Level`}</th><th scope="col">{tx`Curve`}</th><th scope="col">{tx`Finding`}</th></tr></thead><tbody>{list.map((i, k) => <tr key={k}><td><span className={`lv ${i.level}`}>{{ error: tx`✕ Error`, warn: tx`! Warning`, info: tx`i Remark` }[i.level]}</span></td><td>{i.curve}</td><td>{i.text}</td></tr>)}</tbody></table></div>}
      <div className="row">{issues.some((i) => i.level === 'info') && <button type="button" className="btn ghost" onClick={() => setAll(!all)}>{all ? tx`Hide remarks` : tx`Show remarks`}</button>}{issues.some((i) => i.code.startsWith('index-') && i.code !== 'index-gap') && <button type="button" className="btn ghost" onClick={() => replace(sorted(d))}>{d.indexKind === 'time' ? tx`Sort by date, keep the first of repeated rows` : tx`Sort by depth, keep the first of repeated rows`}</button>}{fixes.map(({ c, k }) => <button type="button" className="btn ghost" key={c.id} onClick={() => convert(c, k)}>{tx`Convert ${c.id}, ${k.why}`}</button>)}</div>
    </Panel>
    <Panel title={tx`Curves`}><div className="tw" tabIndex={0} role="region" aria-label={tx`Statistics of every curve`}><table><thead><tr>{[tx`Curve`, tx`Unit`, tx`What it is`, tx`Kind of value`, tx`Values`, tx`Missing`, 'P10', tx`Median`, 'P90', tx`Mean`, tx`Std. dev.`, tx`Min`, tx`Max`].map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{d.curves.slice(0, 200).map((c, i) => { const s = stats[i]; return <tr key={c.id}><th scope="row">{c.id}</th><td>{c.unit || tx`not stated`}</td><td>{c.desc}{c.method && <small> {c.method}</small>}</td><td>{d.id.startsWith('file-') && d.kind !== 'summary' && !c.id.endsWith('_calc') ? <SetClass c={c} set={(cls) => replace({ ...d, curves: d.curves.map((q) => (q === c ? { ...c, cls } : q)) })} /> : <Cls c={c.cls} />}</td><td>{s.n.toLocaleString('en')}</td><td>{s.missing.toLocaleString('en')}</td>{[s.p10, s.p50, s.p90, s.mean, s.sd, s.min, s.max].map((v, k) => <td key={k}>{s.n ? fmt(v) : ''}</td>)}</tr> })}</tbody></table></div>{d.curves.length > 200 && <p className="cn">{tx`The first 200 of ${d.curves.length} curves are listed.`}</p>}</Panel>
    {d.indexKind === 'depth' && d.kind !== 'core' && <Logs d={d} usable={usable} sys={sys} />}
    {d.indexKind === 'time' && <Time d={d} usable={usable} />}
    {usable.length > 0 && <Cross d={d} usable={usable} />}
  </>
}
const SetClass = ({ c, set }: { c: Curve; set: (v: DataClass) => void }) => <select aria-label={tx`Kind of value of ${c.id}`} value={c.cls} onChange={(e) => set(e.target.value as DataClass)}>{Object.entries(CLASS_TEXT).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>

function Logs({ d, usable, sys }: { d: Dataset; usable: Curve[]; sys: System }) {
  const x = d.index.data, [a, setA] = useState(x[0]), [b, setB] = useState(x[x.length - 1])
  const want = (['GR', 'RT', 'RHOB', 'NPHI', 'DT', 'PHI', 'SW', 'VSH', 'K'] as const).flatMap((f) => usable.find((c) => family(c) === f) ?? []).map((c) => c.id)
  const [sel, setSel] = useState<string[]>(() => (want.length ? want : usable.map((c) => c.id)).slice(0, 7))
  const tracks: Track[] = []
  for (const id of sel) { const c = curve(d, id); if (!c) continue; const [lo, hi, log] = limits(c), f = family(c), dn = f === 'NPHI' ? tracks.find((t) => t.curves.length === 1 && family(t.curves[0].curve) === 'RHOB') : undefined; const tc = { curve: c, lo, hi, ...(log ? { log } : {}), color: dn ? 2 : 1, ...(dn ? { dash: true } : {}) }; if (dn) dn.curves.push(tc); else tracks.push({ title: c.id, curves: [tc] }) }
  const zones = (d.tops ?? []).flatMap((t) => (/Hugin Fm\. VOLVE Top/.test(t.name) ? [t.md] : []))
  return <Panel title={tx`Well logs`}>
    <div className="row"><Num label={tx`From`} value={a} set={setA} kind="length" sys={sys} lo={0} hi={b - 1} /><Num label={tx`To`} value={b} set={setB} kind="length" sys={sys} lo={a + 1} hi={20000} /><button type="button" className="btn ghost" onClick={() => { setA(x[0]); setB(x[x.length - 1]) }}>{tx`Whole well`}</button>{zones.length > 0 && <button type="button" className="btn ghost" onClick={() => { setA(zones[0] - 40); setB(zones[0] + 260) }}>{tx`Hugin reservoir`}</button>}</div>
    <fieldset className="chips"><legend>{tx`Curves shown`}</legend>{usable.slice(0, 40).map((c) => <label key={c.id}><input type="checkbox" checked={sel.includes(c.id)} onChange={(e) => setSel(e.target.checked ? [...sel, c.id] : sel.filter((q) => q !== c.id))} />{c.id}</label>)}</fieldset>
    {tracks.length ? <LogPlot depth={x} tracks={tracks} from={a} to={b} sys={sys} {...(d.tops ? { tops: d.tops } : {})} /> : <p className="empty">{tx`Choose at least one curve.`}</p>}
    <p className="cn">{tx`Values beyond a track’s scale are drawn at its edge. Depths are along the well, in ${unitName('length', sys)}.`}</p>
  </Panel>
}
function Time({ d, usable }: { d: Dataset; usable: Curve[] }) {
  const [sel, setSel] = useState<string[]>(() => { const p = usable.filter((c) => ['OIL', 'WATER', 'GAS', 'INJ', 'PRESS'].includes(family(c) ?? '')).map((c) => c.id); return (p.length ? p : usable.map((c) => c.id)).slice(0, 6) }), [q, setQ] = useState('')
  const units = new Map<string, Curve[]>(); for (const id of sel) { const c = curve(d, id); if (c) { const k = `${c.unit}|${/^(.G[PIOL]|GAS)/i.test(c.id) ? 'gas' : /[PI]T(:|$)/.test(c.id) ? 'total' : ''}`; units.set(k, [...(units.get(k) ?? []), c]) } }
  const t = dateText(d.start), list = usable.filter((c) => !q || c.id.toLowerCase().includes(q.toLowerCase()) || sel.includes(c.id))
  return <Panel title={tx`Histories`}>
    {usable.length > 40 && <div className="f"><label htmlFor="vq">{tx`Find a vector`}</label><input id="vq" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx`for example WOPR`} /></div>}
    <fieldset className="chips"><legend>{tx`Curves shown`}</legend>{list.slice(0, 60).map((c) => <label key={c.id}><input type="checkbox" checked={sel.includes(c.id)} onChange={(e) => setSel(e.target.checked ? [...sel, c.id] : sel.filter((k) => k !== c.id))} />{c.id}</label>)}</fieldset>
    {[...units].map(([k, cs]) => [k, k.split('|')[0], cs] as const).map(([k, u, cs]) => <Chart key={k} title={cs.map((c) => c.id).join(', ')} x={{ label: t ? tx`Date` : tx`Time`, ...(t ? { text: t } : { unit: tx`days` }) }} y={{ label: cs.length === 1 && cs[0].desc ? cs[0].desc.replace(/[,،].*$/, '') : tx`Value`, unit: u || tx`unit not stated` }} series={cs.map((c) => ({ name: c.id, x: d.index.data, y: c.data }))} zero height={240} />)}
    <p className="cn">{tx`Curves with different units get their own chart, and so do gas and running totals. A gap in a line is a missing value.`}</p>
  </Panel>
}
function Cross({ d, usable }: { d: Dataset; usable: Curve[] }) {
  const has = (f: string) => usable.find((c) => family(c) === f)?.id, [xi, setX] = useState(has('NPHI') ?? usable[0].id), [yi, setY] = useState(has('RHOB') ?? (usable[1] ?? usable[0]).id), [lx, setLx] = useState(false), [ly, setLy] = useState(false), [hi, setHi] = useState(usable[0].id), [hl, setHl] = useState(false)
  const X = curve(d, xi) ?? usable[0], Y = curve(d, yi) ?? usable[0], Z = curve(d, hi) ?? usable[0], o = usable.map((c) => [c.id, c.id] as const)
  const f = useMemo(() => { const t = (c: Curve, l: boolean) => (l ? c.data.map((v) => (v > 0 ? Math.log10(v) : NaN)) : c.data); return linfit(t(X, lx), t(Y, ly)) }, [X, Y, lx, ly])
  const bins = useMemo(() => histogram(Z.data, 30, hl), [Z, hl])
  return <Panel title={tx`Compare and count`}>
    <div className="row"><Pick label={tx`Across`} value={xi} set={setX} options={o} /><Pick label={tx`Up`} value={yi} set={setY} options={o} /><Check2 label={tx`Log scale across`} v={lx} set={setLx} /><Check2 label={tx`Log scale up`} v={ly} set={setLy} /></div>
    <Chart title={tx`${Y.id} against ${X.id}`} x={{ label: X.id, unit: X.unit, log: lx }} y={{ label: Y.id, unit: Y.unit, log: ly, reverse: family(Y) === 'RHOB' }} series={[{ name: tx`samples`, x: X.data, y: Y.data, kind: 'dots' }]} height={360} note={f.n > 1 && Number.isFinite(f.r) ? tx`Straight line through the ${f.n.toLocaleString('en')} pairs${lx || ly ? tx` (on the logarithms where chosen)` : ''}: slope ${fmt(f.slope)}, correlation r = ${f.r.toFixed(3)}. A correlation does not prove a cause.` : tx`Too few pairs for a line.`} />
    <div className="row"><Pick label={tx`Histogram of`} value={hi} set={setHi} options={o} /><Check2 label={tx`Log scale`} v={hl} set={setHl} /></div>
    <Bars title={tx`How often each value of ${Z.id} occurs`} bins={bins} label={Z.id} unit={Z.unit} log={hl} />
  </Panel>
}
const Check2 = ({ label, v, set }: { label: string; v: boolean; set: (b: boolean) => void }) => <label className="chk"><input type="checkbox" checked={v} onChange={(e) => set(e.target.checked)} />{label}</label>
