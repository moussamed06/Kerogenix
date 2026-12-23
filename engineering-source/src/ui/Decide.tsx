import { useMemo, useRef, useState } from 'react'
import { fmt, type Kind, type System, toDisplay, unitName } from '../core/units'
import { csv } from '../core/export'
import { breakEven, dcf, type Econ, ECON, ECON_BOUNDS, type Result, type Swing, tornado, type Vol, widest, yearly } from '../econ/dcf'
import type { GridOut } from '../res/grid'
import { type Flow, gridOf, PATTERNS, type Plan, planProblems, totals, YEAR } from '../res/plan'
import { type Batch, simulateAll } from '../res/sim'
import { Chart } from './chart'
import { Alert, Check, download, MethodCard, Num, Panel, Pick, Stat } from './kit'
import { EDU } from './Flow'
export interface Kept extends Plan { id: number; out?: GridOut; bad?: string }
export const MAXP = 8
/** Numbers are never used twice, so a late result cannot land on another plan. */
let last = 0
export const newId = () => ++last
export interface Worth { v: Vol; r: Result; even: number; t: ReturnType<typeof totals> }
export const starts = (p: Plan) => p.wells.map((w) => w.from)
export function worth(p: Kept, e: Econ): Worth | undefined { if (!p.out) return undefined; const v = yearly(p.out.steps); return { v, r: dcf(e, v, starts(p)), even: breakEven(e, v, starts(p)), t: totals(p.out) } }
export const describe = (p: Plan): string => { const a = p.wells.filter((w) => w.kind === 'prod').length, b = p.wells.length - a, late = p.wells.filter((w) => w.from > 0).length; return `${a} producer${a === 1 ? '' : 's'}, ${b} injector${b === 1 ? '' : 's'}${late ? `, ${late} of them later` : ''}` }
/** Ready plans for the reservoir set under Flow. */
export function ready(f: Flow): Plan[] {
  const late = PATTERNS.five.wells.map((w) => (w.kind === 'inj' ? { ...w, from: Math.min(3, Math.max(0, Math.floor(f.years) - 1)) } : w))
  return [{ name: 'One well, no water', flow: { ...f, liq: f.liq / 4 }, wells: PATTERNS.one.wells }, { name: 'One pair', flow: { ...f, liq: f.liq / 2, inj: f.inj / 2 }, wells: PATTERNS.pair.wells }, { name: 'Four producers, water at once', flow: f, wells: PATTERNS.five.wells }, { name: 'Four producers, water later', flow: f, wells: late }]
}
const ROCK: [string, (keyof Flow)[]][] = [['Permeability', ['k']], ['Porosity', ['phi']], ['Residual oil', ['sor']]]
export function DecideTab({ f, plans, set, e, setE, sys }: { f: Flow; plans: Kept[]; set: (g: (p: Kept[]) => Kept[]) => void; e: Econ; setE: (e: Econ) => void; sys: System }) {
  const [busy, setBusy] = useState(''), [pickId, setPick] = useState(0), [by, setBy] = useState(0.2), [rock, setRock] = useState<{ id: number; by: number; out: (GridOut | Error)[] } | null>(null)
  const W = useMemo(() => new Map(plans.map((p) => [p.id, worth(p, e)] as const)), [plans, e]), done = plans.filter((p) => W.get(p.id)), sel = done.find((p) => p.id === pickId) ?? done[0], w = sel && W.get(sel.id)!
  const good = done.filter((p) => W.get(p.id)!.t.ok), best = [...good].sort((a, b) => W.get(b.id)!.r.npv - W.get(a.id)!.r.npv)[0], most = [...good].sort((a, b) => W.get(b.id)!.r.oil - W.get(a.id)!.r.oil)[0]
  const job = useRef<Batch | null>(null), all = (g: Parameters<typeof simulateAll>[0], p: (n: number) => void) => { job.current = simulateAll(g, p); return job.current.done }
  const runPlans = async (list: Kept[]) => {
    const ok = list.filter((p) => { const b = planProblems(p); if (b.length) p.bad = b.join(' '); return !b.length }); setBusy(`Running ${ok.length} plans`)
    const out = await all(ok.map((p) => gridOf(p.flow, p.wells)), (n) => setBusy(`${n} of ${ok.length} plans done`)); ok.forEach((p, i) => { const r = out[i]; if (r instanceof Error) { if (r.message !== 'Stopped.') p.bad = r.message } else { p.out = r; delete p.bad } }); set((old) => old.map((p) => list.find((q) => q.id === p.id) ?? p)); setBusy('')
  }
  const addReady = () => { const add: Kept[] = ready(f).slice(0, MAXP - plans.length).map((p) => ({ ...p, id: newId() })); set((o) => [...o, ...add]); void runPlans(add.map((p) => ({ ...p }))) }
  const waiting = plans.filter((p) => !p.out && !p.bad)
  const varyRock = async () => { if (!sel) return; const jobs = ROCK.flatMap(([, ks]) => [-by, by].map((s) => { const q = { ...sel.flow }; for (const k of ks) (q[k] as number) = (q[k] as number) * (1 + s); return { name: '', flow: q, wells: sel.wells } })); const bad = jobs.map(planProblems); setBusy('Running 6 cases'); const okI = jobs.map((_, i) => i).filter((i) => !bad[i].length), res = await all(okI.map((i) => gridOf(jobs[i].flow, jobs[i].wells)), (n) => setBusy(`${n} of ${okI.length} cases done`)), out: (GridOut | Error)[] = jobs.map((_, i) => new Error(bad[i].join(' '))); okI.forEach((i, n) => { out[i] = res[n] }); setRock({ id: sel.id, by, out }); setBusy('') }
  const swings = useMemo((): Swing[] => { if (!sel || !w) return []; const m = tornado(e, w.v, starts(sel), by); if (rock && rock.id === sel.id && rock.by === by) ROCK.forEach(([name], i) => { const q = [0, 1].map((s) => { const r = rock.out[2 * i + s]; return r instanceof Error || r.belowPb !== null ? NaN : dcf(e, yearly(r.steps), starts(sel)).npv }); m.push({ name, low: q[0], high: q[1] }) }); return widest(m.filter((s) => Number.isFinite(s.low) && Number.isFinite(s.high))) }, [sel, w, e, by, rock])
  const lost = rock && sel && rock.id === sel.id && rock.by === by ? ROCK.filter((_, i) => [0, 1].some((s) => { const r = rock.out[2 * i + s]; return r instanceof Error || r.belowPb !== null })).map(([n]) => n) : []
  const N = (k: keyof Econ, label: string, kind: Kind = 'none', pct = false, note?: string) => { const b = ECON_BOUNDS[k]!, s = pct ? 100 : 1; return <Num label={label} value={(e[k] as number) * s} set={(v) => setE({ ...e, [k]: v / s })} kind={kind} sys={sys} lo={b[0] * s} hi={b[1] * s} {...(note ? { note } : {})} /> }
  const vd = (k: Kind, v: number) => toDisplay(k, v, sys), many = plans.length
  return <div className="two">
    <div className="side"><h3>Money</h3><p className="cn">ILLUSTRATIVE values, invented for practice. Type your own. Money of today, in US dollars.</p>
      <details open><summary>Prices and costs</summary>{N('price', 'Oil price', 'bblcost')}{N('well', 'Each well', 'musd')}{N('plant', 'Plant and pipelines', 'musd')}{N('fixed', 'Fixed cost per year', 'musd')}{N('perOil', 'Cost per barrel of oil', 'bblcost')}{N('perWater', 'Cost per barrel of water', 'bblcost')}{N('perInj', 'Cost per barrel injected', 'bblcost')}{N('end', 'Closing the field', 'musd')}</details>
      <details><summary>Tax and discounting</summary>{N('disc', 'Discount rate', 'pct', true)}{N('royalty', 'Royalty on sales', 'pct', true)}{N('tax', 'Tax on profit', 'pct', true)}{N('dep', 'Years to write off spending')}<Check label="Stop when a year no longer pays" value={e.stop} set={(v) => setE({ ...e, stop: v })} /><p className="cn">Stopping early also brings the closing cost forward. If that cost is high, going on can be worth more.</p></details>
      <details><summary>Carbon dioxide</summary>{N('co2Up', 'Producing, kg per barrel', 'none', false, 'Norwegian shelf average in 2024, Offshore Norge')}{N('co2Burn', 'Burning, t per barrel', 'none', false, 'US EPA')}{N('co2Price', 'Price of CO₂, USD per t', 'none', false, 'paid on the producing part only')}</details>
      <button type="button" className="btn ghost wide" onClick={() => setE(ECON)}>Back to the example values</button>
    </div>
    <div className="body">
      <p className="synth"><b>{EDU}</b> The money values are illustrative. Use this to learn how a choice is made, not to make one.</p>
      <Panel title="Plans">
        <p>A plan is a set of wells and rates on a reservoir. Keep plans under <a href="#flow">Flow</a>, or start with four ready ones for the reservoir you set there.</p>
        <div className="row"><button type="button" className="btn" disabled={!!busy || many >= MAXP} onClick={addReady}>Run four ready plans</button>{waiting.length > 0 && !busy && <button type="button" className="btn ghost" onClick={() => void runPlans(waiting.map((p) => ({ ...p })))}>Run the {waiting.length} waiting plan{waiting.length > 1 ? 's' : ''}</button>}{busy && <button type="button" className="btn ghost" onClick={() => job.current?.stop()}>Stop</button>}<span className="cn" role="status">{busy}</span></div>
        {many > 0 && <div className="tw" tabIndex={0} role="region" aria-label="Plans side by side"><table className="cmp"><thead><tr><th scope="col">Plan</th>{plans.map((p) => <th scope="col" key={p.id}>{p.name}</th>)}</tr></thead><tbody>
          {([['Wells', (p) => describe(p)], [`Oil and water produced, at most, ${unitName('rate', sys)}`, (p) => fmt(vd('rate', p.flow.liq))], [`Water injected, ${unitName('rate', sys)}`, (p) => (p.wells.some((q) => q.kind === 'inj') ? fmt(vd('rate', p.flow.inj)) : 'none')], ['Rock', (p) => `${fmt(vd('perm', p.flow.k))} mD, φ ${fmt(p.flow.phi)}, ${fmt(vd('length', p.flow.h))} ${unitName('length', sys)}, ${p.flow.map}`]] as [string, (p: Kept) => string][]).map(([l, g]) => <tr key={l}><th scope="row">{l}</th>{plans.map((p) => <td key={p.id}>{g(p)}</td>)}</tr>)}
          {([[`Oil sold, ${unitName('volume', sys)}`, (q) => fmt(vd('volume', q.r.oil))], ['Recovery factor when stopped', (q, p) => `${fmt((100 * q.r.oil) / p.out!.ooip)}%`], ['Years in production', (q) => fmt(q.r.lastYear)], ['Spending on wells and plant, million USD', (q) => fmt(q.r.capex)], ['Net present value, million USD', (q) => fmt(q.r.npv)], ['Rate of return', (q) => (Number.isFinite(q.r.irr) ? `${fmt(100 * q.r.irr)}%` : 'none')], ['Paid back after, years, before the closing cost', (q) => (Number.isFinite(q.r.payback) ? fmt(q.r.payback) : 'never')], ['Oil price needed, USD/bbl', (q) => (Number.isFinite(q.even) ? fmt(q.even) : 'none')], ['CO₂ from producing, t', (q) => fmt(q.r.up)], ['CO₂ from burning the oil, t', (q) => fmt(q.r.burn)], ['Model valid', (q, p) => (q.t.ok ? (q.t.gas ? 'yes, but gas would form at a producer, so its rate is too high' : 'yes') : `only to year ${(p.out!.belowPb! / YEAR).toFixed(1)}: below the bubble point`)]] as [string, (q: Worth, p: Kept) => string][]).map(([l, g]) => <tr key={l} className={l.startsWith('Net') ? 'main' : ''}><th scope="row">{l}</th>{plans.map((p) => { const q = W.get(p.id); return <td key={p.id}>{q ? g(q, p) : l.startsWith('Oil sold') ? (p.bad ?? (busy ? 'running' : 'not run yet')) : ''}</td> })}</tr>)}
          <tr><th scope="row">Remove</th>{plans.map((p) => <td key={p.id}><button type="button" className="mini" disabled={!!busy} onClick={() => set((o) => o.filter((q) => q.id !== p.id))} aria-label={`Remove ${p.name}`}>Remove</button></td>)}</tr>
        </tbody></table></div>}
        {best && most && <p role="status" className="verdict">{W.get(best.id)!.r.npv > 0 ? <>With these values <b>{best.name}</b> is worth most, {fmt(W.get(best.id)!.r.npv)} million USD{most.id === best.id ? ', and it also sells the most oil.' : <>. <b>{most.name}</b> sells more oil but is worth less.</>}</> : 'With these values no plan earns the discount rate.'}{good.length < done.length && ' Plans that are not valid for the whole time are left out of this sentence.'}</p>}
      </Panel>
      {done.length > 0 && <Panel title="Plans over time"><Chart title="Oil produced" x={{ label: 'Time', unit: 'years' }} y={{ label: 'Oil', unit: unitName('volume', sys) }} zero series={done.map((p) => ({ name: p.name, x: p.out!.steps.map((s) => s.t / YEAR), y: p.out!.steps.map((s) => vd('volume', s.np)), color: plans.indexOf(p) }))} />
        <Chart title="Value so far, discounted" x={{ label: 'Year' }} y={{ label: 'Value', unit: 'million USD' }} zero series={done.map((p) => { const r = W.get(p.id)!.r; return { name: p.name, x: [0, ...r.rows.map((q) => q.year)], y: [-r.rows[0].capex, ...r.rows.map((q) => q.cum)], color: plans.indexOf(p) } })} note="Year 0 shows the first spending. The last point of a line is the net present value." /></Panel>}
      {sel && w && <Panel title="What matters most">
        <div className="row"><Pick label="Plan" value={String(sel.id)} set={(v) => setPick(Number(v))} options={done.map((p) => [String(p.id), p.name] as const)} /><Num label="Change each input by" value={by * 100} set={(v) => setBy(v / 100)} kind="pct" sys={sys} lo={1} hi={50} /><button type="button" className="btn ghost" disabled={!!busy} onClick={() => void varyRock()}>Also vary the rock (6 runs)</button></div>
        <dl className="stats"><Stat label="Net present value" value={w.r.npv} kind="musd" sys={sys} /><Stat label="Rate of return" value={100 * w.r.irr} kind="pct" sys={sys} note={!Number.isFinite(w.r.irr) ? 'none exists' : w.r.signs > 2 ? 'money goes out more than twice, so more than one rate may exist' : undefined} /><Stat label="Oil price needed" value={w.even} kind="bblcost" sys={sys} /><Stat label="CO₂ from producing" value={w.r.up} kind="mass" sys={sys} cls="estimated" /></dl>
        <Tornado s={swings} mid={w.r.npv} by={by} />{lost.length > 0 && <p className="alert">{lost.join(', ')}: a changed case could not run or fell below the bubble point, so it is not shown.</p>}<p className="cn">One input changes at a time, all others stay. “Tax and royalty” moves both together. In reality inputs change together, and some can change by far more than {fmt(by * 100)}%.</p>
        <details className="method"><summary>Cash flow of {sel.name}, year by year</summary><Cash r={w.r} sys={sys} /></details>
        <div className="row"><button type="button" className="btn ghost" onClick={() => download('cash-flow.csv', csv([['# Kerogenix educational model. Prices and costs are illustrative or typed by the student.'], ...cash(w.r, 'metric')]))}>Export the cash flow as CSV</button></div>
        <MethodCard id="econ.npv" /><MethodCard id="econ.co2" /></Panel>}
      {!many && <Alert>There is no plan yet. Run the four ready plans to begin.</Alert>}
    </div></div>
}
const cash = (r: Result, sys: System): (string | number)[][] => [['Year', `Oil, ${unitName('volume', sys)}`, 'Sales', 'Royalty', 'Running costs', 'Spending', 'Tax', 'Net cash', 'Value so far, discounted'], ...r.rows.map((q) => [q.year, +toDisplay('volume', q.oil, sys).toFixed(0), ...[q.revenue, q.royalty, q.opex, q.capex, q.tax, q.net, q.cum].map((v) => +v.toFixed(3))])]
export function Cash({ r, sys }: { r: Result; sys: System }) { const [h, ...b] = cash(r, sys); return <div className="tw" tabIndex={0} role="region" aria-label="Cash flow by year"><table><caption>Million USD unless stated</caption><thead><tr>{h.map((q) => <th scope="col" key={q}>{q}</th>)}</tr></thead><tbody>{b.map((q) => <tr key={q[0]}>{q.map((v, i) => (i ? <td key={i}>{fmt(v as number, 4)}</td> : <th scope="row" key={i}>{v}</th>))}</tr>)}</tbody></table></div> }
export function Tornado({ s, mid, by }: { s: Swing[]; mid: number; by: number }) {
  if (!s.length) return null
  const lo = Math.min(mid, ...s.flatMap((q) => [q.low, q.high])), hi = Math.max(mid, ...s.flatMap((q) => [q.low, q.high])), X = (v: number) => (hi > lo ? (100 * (v - lo)) / (hi - lo) : 50), pc = fmt(by * 100)
  return <figure className="chart torn"><figcaption><b>Net present value when one input changes by {pc}%, million USD</b></figcaption>
    <ul className="key"><li><svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" fill="var(--s1)" /></svg>input {pc}% lower</li><li><svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" fill="var(--s2)" /></svg>input {pc}% higher</li></ul>
    <table><thead className="vh"><tr><th scope="col">Input</th><th scope="col">Lower</th><th scope="col">Bars</th><th scope="col">Higher</th></tr></thead><tbody>{s.map((q) => <tr key={q.name}><th scope="row">{q.name}</th><td>{fmt(q.low)}</td><td className="bars" aria-hidden="true"><svg viewBox="0 0 100 20" preserveAspectRatio="none">{[[q.low, 1], [q.high, 2]].map(([v, c]) => <rect key={c} x={Math.min(X(v), X(mid))} y={3} height="14" width={Math.max(0.4, Math.abs(X(v) - X(mid)))} fill={`var(--s${c})`} />)}<path d={`M${X(mid)} 0V20`} stroke="var(--ink)" vectorEffect="non-scaling-stroke" /></svg></td><td>{fmt(q.high)}</td></tr>)}</tbody></table>
    <p className="cn">The line in the middle is the value with your inputs, {fmt(mid)}. Left number: input lower. Right number: input higher.</p></figure>
}
