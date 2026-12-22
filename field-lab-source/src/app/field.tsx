// G5: production month and playback, the facts of one well, and the production charts.
// Measured volumes are monthly sums of the operator's daily allocated volumes. The forecast is a scenario and never shares a line style with data.
import { useEffect, useState } from 'react'
import { loadField } from '../data/access'
import { cumulativeOil, fieldValues, monthText, monthValues, QUALIFIERS, runs, topName, topRows, WELL_IDS, wellState, type FieldDoc, type FieldWell, type WellId } from '../data/field'
import { niceTicks } from '../data/logs'
import { CLASS_TEXT, REGISTRY, swatchFor, type Labelled, type PropertyId } from '../data/meta'
import { COLOURS } from '../scene/Wells'
import { CasingPanel } from './casing'
import { CompletionPanel } from './completion'
import { minus, useLazy, type Lazy } from './layers'

export const useField = (): Lazy<Labelled<FieldDoc>> => useLazy<Labelled<FieldDoc>>(true, loadField)
export const FLOW_LABEL = 'Flow animation: visual representation of reported daily volumes. Not a fluid-flow simulation; speed and spacing are illustrative.'
export const RATIO_LABEL = 'Surface-volume ratio, not reservoir voidage; overstates reservoir VRR.'
export const SCENARIO_LABEL = 'Scenario: not Volve data'
const PLAY_MS = 450
const num = (v: number, d = 0) => minus(v.toLocaleString('en-US', { maximumFractionDigits: d }))
const day = (d: string) => `${Number(d.slice(8))} ${monthText(d.slice(0, 7))}`

/** The one date of the scene: which wells exist and flow. The reservoir model keeps its own dates. */
export function TimeControl({ f, month, setMonth, flow, setFlow, still }: { f: FieldDoc; month: number; setMonth: (i: number) => void; flow: boolean; setFlow?: (v: boolean) => void; still: boolean }) {
  const [playing, setPlaying] = useState(false), last = f.months.length - 1
  useEffect(() => {
    if (!playing) return
    if (month >= last) { setPlaying(false); return }
    const t = setTimeout(() => setMonth(month + 1), PLAY_MS); return () => clearTimeout(t)
  }, [playing, month]) // eslint-disable-line react-hooks/exhaustive-deps
  const s = f.wells.map((w) => wellState(f, w, month)), n = (k: string) => s.filter((x) => x === k).length
  return (
    <section className="fl-time" aria-label="Production month">
      <label className="fl-ve-ctl mono">Production month <b>{monthText(f.months[month])}</b>
        <input type="range" min={0} max={last} step={1} value={month} aria-valuetext={monthText(f.months[month])} onChange={(ev) => { setPlaying(false); setMonth(Number(ev.target.value)) }} /></label>
      <button type="button" className="btn" onClick={() => { if (!playing && month >= last) setMonth(0); setPlaying((p) => !p) }}>{playing ? 'Pause months' : 'Play months'}</button>
      <p className="mono fl-note" data-month={f.months[month]}>{n('producing')} wells producing, {n('injecting')} injecting, {n('shut in')} shut in. {num(cumulativeOil(f, month) / 1e6, 2)} million Sm³ of oil so far.</p>
      {setFlow && <label className="fl-chk mono"><input type="checkbox" checked={flow} onChange={(ev) => setFlow(ev.target.checked)} /><i className={swatchFor(REGISTRY.flowline_animation)} aria-hidden="true" />Flow {still ? 'arrows' : 'animation'}</label>}
    </section>
  )
}

export function FieldLegend({ flow, shotsFailed = false }: { flow: boolean; shotsFailed?: boolean }) {
  const rows: [string, string][] = [[COLOURS.producer, 'Producing'], [COLOURS.injector, 'Injecting water'], [COLOURS.shut, 'Shut in this month'], [COLOURS.selected, 'Selected well'], [COLOURS.perforation, 'Perforations, open'], [COLOURS.closed, 'Perforations shut off by a plug or straddle']]
  return (
    <section className="fl-lg" aria-label="Wells legend">
      <p className="mono fl-cls"><i className={swatchFor(REGISTRY.field_wells)} aria-hidden="true" />{CLASS_TEXT.computed}</p>
      <p className="fl-lg-t">Wells in the chosen month</p>
      {rows.map(([c, t]) => <p key={t} className="fl-lg-neg mono"><i className="fl-line" style={{ background: c, outline: '1px solid var(--ink)' }} aria-hidden="true" />{t}</p>)}
      <p className="mono fl-note">Orange plates: Top and Base Hugin picks. Picks flagged as fault-cut (FP) or not reached (NR) are left out. Picks are interpreted; perforation depths are those the reports give.</p>
      {shotsFailed && <p className="mono fl-note fl-err" role="alert">The perforations did not load, so none are drawn.</p>}
      <p className="mono fl-note">Pipes above the seabed and the line to the ship are schematic.</p>
      {flow && <p className="mono fl-note" data-flow-label>{FLOW_LABEL}</p>}
    </section>
  )
}

/** The names each source uses for the seven wells (checked against data/sim-checks.json in the tests). */
export const ALIASES: Record<WellId, { deck: string; edm: string }> = {
  'F-12': { deck: 'P-F-12', edm: 'F-12' }, 'F-14': { deck: 'P-F-14', edm: 'F-14' }, 'F-11 B': { deck: 'P-F-11B', edm: 'F-11 B' }, 'F-15 D': { deck: 'P-F-15D', edm: 'F-15 D' },
  'F-1 C': { deck: 'P-F-1C', edm: 'F-1 C' }, 'F-4': { deck: 'I-F-4, I-F4G', edm: 'F-4' }, 'F-5': { deck: 'I-F-5, P-F-5', edm: 'F-5' },
}

export function WellSelect({ well, setWell }: { well: WellId; setWell: (w: WellId) => void }) {
  return <label className="mono fl-note fl-simk">Well <select value={well} onChange={(ev) => setWell(ev.target.value as WellId)}>{WELL_IDS.map((w) => <option key={w} value={w}>{w}</option>)}</select></label>
}

export function WellFacts({ w, f, month }: { w: FieldWell; f: FieldDoc; month: number }) {
  const v = monthValues(f, w.id, month), rate = (x: number | null) => (x === null ? 'no value' : `${num(x)} Sm³/d`)
  return (
    <div className="fl-wf">
      <table className="fl-geo-t mono">
        <caption>{w.name}, in {monthText(f.months[month])}: {wellState(f, w, month)}</caption>
        <tbody>
          <tr><th scope="row">Main use</th><td>{w.role === 'producer' ? 'Oil producer' : 'Water injector'}</td></tr>
          <tr><th scope="row">Drilling began</th><td>{day(w.entry)}</td></tr>
          <tr><th scope="row">Completed</th><td>{day(w.completed)}</td></tr>
          <tr><th scope="row">Plugged</th><td>{day(w.plugged)}</td></tr>
          <tr><th scope="row">Length along the well</th><td>{num(w.td_md_rkb_m)} m</td></tr>
          <tr><th scope="row">First Top Hugin pick</th><td>{(() => { const p = w.picks.find((q) => q.surface === 'top'); return p ? `${num(p.md_rkb_m, 1)} m along the well${p.qlf ? ` (marked ${p.qlf})` : ''}` : 'none' })()}</td></tr>
          <tr><th scope="row">Intervals in the perforation file (the 3D view uses all records)</th><td>{w.perforations.length || 'none'}</td></tr>
          {w.role === 'producer' || (v.oil ?? 0) > 0 ? <><tr><th scope="row">Oil</th><td>{rate(v.oil)}</td></tr><tr><th scope="row">Water</th><td>{rate(v.water)}</td></tr></> : null}
          {w.role === 'injector' && <tr><th scope="row">Water injected</th><td>{rate(v.wi)}</td></tr>}
        </tbody>
      </table>
      <p className="mono fl-note">Rates are the month’s allocated volume divided by its days.</p>
      <CasingPanel w={w} />
      <CompletionPanel w={w} />
      <WellTops w={w} />
    </div>
  )
}

/** Every formation top of one well, with the marks of the file in plain words. */
export function WellTops({ w }: { w: FieldWell }) {
  const rows = topRows(w), marks = [...new Set(rows.flatMap((t) => (t.qlf ? [t.qlf] : [])))]
  return (
    <details className="fl-log-text" data-well-tops={w.id}><summary className="mono">Formation tops of {w.id}</summary>
      <p className="mono fl-note"><i className={swatchFor(REGISTRY.well_picks)} aria-hidden="true" /> {CLASS_TEXT.interpreted}. Read by Equinor’s geologists; shown as reported.</p>
      <table className="fl-geo-t mono"><caption>{w.name}: where the well meets each rock layer, in metres</caption>
        <thead><tr><th scope="col">Rock layer</th><th scope="col">Along the well</th><th scope="col">Below sea level</th><th scope="col">Mark</th></tr></thead>
        <tbody>{rows.map((t, i) => <tr key={i}><td>{topName(t.name)}</td><td>{num(t.md_rkb_m, 1)}</td><td>{num(t.tvdss_m, 1)}</td><td>{t.qlf ? QUALIFIERS[t.qlf] : '–'}</td></tr>)}</tbody></table>
      {marks.length > 0 && <p className="mono fl-note">The marks are the file’s own, and it does not explain them further. Read a marked depth with care.</p>}
      <p className="mono fl-note">Length along the well is measured from the drill floor, 54.9 m above sea level. A layer can appear more than once where the well or a fault crosses it again.</p>
      <p className="mono fl-note">Source: Well_picks_Volve_v1.dat, Equinor, Volve data.</p>
    </details>)
}

export function AliasTable({ f }: { f: FieldDoc }) {
  return (
    <details className="fl-log-text"><summary className="mono">Names of the wells in each source</summary>
      <table className="fl-geo-t mono"><caption>One well, four names</caption>
        <thead><tr><th scope="col">Here and in surveys</th><th scope="col">Regulator no.</th><th scope="col">Production file</th><th scope="col">Reservoir model</th></tr></thead>
        <tbody>{f.wells.map((w) => <tr key={w.id}><th scope="row">{ALIASES[w.id].edm}</th><td>{w.npdid}</td><td>{w.production_file}</td><td>{ALIASES[w.id].deck}</td></tr>)}</tbody></table>
      <p className="mono fl-note">The production file calls F-11 B “F-11”. The model has two names for F-4 (water, gas) and for F-5 (injection, production).</p>
    </details>)
}

// ---- charts --------------------------------------------------------------------------------------------------
type Values = (number | null)[]
export interface Quantity { id: string; short: string; title: string; axis: string; unit: string; reg: PropertyId; note?: string; get: (f: FieldDoc, who: WellId | 'field', i: number) => number | null; fixed?: [number, number]; zero?: boolean }
const of = (k: 'oil' | 'gas' | 'water' | 'wi' | 'wct' | 'gor' | 'bhp' | 'whp' | 'choke') => (f: FieldDoc, who: WellId | 'field', i: number) => (who === 'field' ? null : monthValues(f, who, i)[k])
export const QUANTITIES: readonly Quantity[] = [
  { id: 'oil', short: 'Oil rate', title: 'Oil rate (allocated)', axis: 'Oil', unit: 'Sm³/d', reg: 'production_monthly', zero: true, get: (f, w, i) => (w === 'field' ? fieldValues(f, i).oil : of('oil')(f, w, i)) },
  { id: 'water', short: 'Water rate', title: 'Water rate (allocated)', axis: 'Water', unit: 'Sm³/d', reg: 'production_monthly', zero: true, get: (f, w, i) => (w === 'field' ? fieldValues(f, i).water : of('water')(f, w, i)) },
  { id: 'gas', short: 'Gas rate', title: 'Gas rate (allocated)', axis: 'Gas', unit: 'Sm³/d', reg: 'production_monthly', zero: true, get: (f, w, i) => (w === 'field' ? fieldValues(f, i).gas : of('gas')(f, w, i)) },
  { id: 'wi', short: 'Water injected', title: 'Water injected (allocated)', axis: 'Injected', unit: 'Sm³/d', reg: 'production_monthly', zero: true, get: (f, w, i) => (w === 'field' ? fieldValues(f, i).wi : of('wi')(f, w, i)) },
  { id: 'wct', short: 'Water cut', title: 'Water cut: water as a share of oil and water', axis: 'Water cut', unit: 'fraction', reg: 'water_cut', fixed: [0, 1], get: (f, w, i) => { if (w !== 'field') return of('wct')(f, w, i); const v = fieldValues(f, i); return v.oil !== null && v.water !== null && v.oil + v.water > 0 ? v.water / (v.oil + v.water) : null } },
  { id: 'gor', short: 'Gas-oil ratio', title: 'Gas-oil ratio', axis: 'GOR', unit: 'Sm³/Sm³', reg: 'gor', zero: true, get: (f, w, i) => { if (w !== 'field') return of('gor')(f, w, i); const v = fieldValues(f, i); return v.gas !== null && v.oil ? v.gas / v.oil : null } },
  { id: 'bhp', short: 'Downhole pressure', title: 'Pressure at the downhole gauge, mean of the days on stream', axis: 'Pressure', unit: 'bar', reg: 'production_daily', get: of('bhp') },
  { id: 'whp', short: 'Wellhead pressure', title: 'Pressure at the wellhead, mean of the days on stream', axis: 'Pressure', unit: 'bar', reg: 'production_daily', get: of('whp') },
  { id: 'choke', short: 'Choke opening', title: 'Choke opening, mean of the days on stream', axis: 'Choke', unit: '%', reg: 'production_daily', get: of('choke') },
  { id: 'ratio', short: 'Injection ratio', title: 'Water injected, divided by oil and water produced', axis: 'Ratio', unit: '', reg: 'injection_withdrawal_surface_ratio', zero: true, note: RATIO_LABEL, get: (f, w, i) => (w === 'field' ? fieldValues(f, i).injectionRatio : null) },
]

const W = 400, H = 150, ML = 50, MR = 10, MT = 8, MB = 20
/** Monthly history of one quantity. A gap in the data is a gap in the line. Clicking picks the month; the slider does the same from the keyboard. */
export function HistoryChart({ q, who, f, month, setMonth, scenario }: { q: Quantity; who: WellId | 'field'; f: FieldDoc; month: number; setMonth: (i: number) => void; scenario?: boolean }) {
  const v: Values = f.months.map((_, i) => q.get(f, who, i)), sc = scenario && f.scenario.well === who && q.id === 'oil' ? f.scenario : null
  const some = v.filter((x): x is number => x !== null); if (!some.length) return null
  const start = f.months[0], idx = (m: string) => (Number(m.slice(0, 4)) - Number(start.slice(0, 4))) * 12 + Number(m.slice(5, 7)) - Number(start.slice(5, 7))
  const hi = Math.max(...some, ...(sc?.rate_sm3_d ?? [])), lo = Math.min(...some), pad = (hi - lo) * 0.06 || 1
  const [y0, y1] = q.fixed ?? [q.zero ? 0 : Math.max(0, lo - pad), hi + pad], end = Math.max(f.months.length - 1, sc ? idx(sc.months[sc.months.length - 1]) : 0)
  const x = (i: number) => ML + (i / end) * (W - ML - MR), y = (a: number) => MT + (1 - (a - y0) / (y1 - y0)) * (H - MT - MB)
  const years = Array.from({ length: 14 }, (_, k) => 2008 + k).map((yr) => ({ yr, i: idx(`${yr}-01`) })).filter((p) => p.i <= end)
  const now = v[month], id = `fc-${who.replace(' ', '')}-${q.id}`, unit = q.unit ? ` ${q.unit}` : '', dec = hi < 10 ? 2 : 0
  const line = (p: [number, number][]) => 'M' + p.map(([i, a]) => `${x(i).toFixed(1)} ${y(a).toFixed(1)}`).join('L')
  return (
    <figure className="fl-sc-fig">
      <figcaption className="mono"><i className={swatchFor(REGISTRY[q.reg])} aria-hidden="true" /> {q.title}{q.unit && ` (${q.unit})`}. <b>{monthText(f.months[month])}: {now === null ? 'no value' : num(now, dec) + unit}</b>{q.note && <> {q.note}</>}</figcaption>
      <svg className="fl-sc-svg fl-fc" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={id} data-field-chart={q.id}
        onClick={(ev) => { const r = ev.currentTarget.getBoundingClientRect(), i = Math.round(((((ev.clientX - r.left) / r.width) * W - ML) / (W - ML - MR)) * end); if (i >= 0 && i < f.months.length) setMonth(i) }}>
        <title id={id}>{q.title}, {who === 'field' ? 'all seven wells' : who}, by month from {monthText(start)} to {monthText(f.months[f.months.length - 1])}. Lowest {num(lo, dec)}, highest {num(Math.max(...some), dec)}{unit}.</title>
        {niceTicks(y0, y1, 4).map((t) => <g key={t}><line className="grid" x1={ML} x2={W - MR} y1={y(t)} y2={y(t)} /><text className="tick" x={ML - 5} y={y(t) + 3} textAnchor="end">{num(t, 2)}</text></g>)}
        {years.map((p, k) => <g key={p.yr}><line className="grid" x1={x(p.i)} x2={x(p.i)} y1={MT} y2={H - MB} />{(k % 2 === 0) && <text className="tick" x={x(p.i)} y={H - 6} textAnchor="middle">{p.yr}</text>}</g>)}
        <rect className="frame" x={ML} y={MT} width={W - ML - MR} height={H - MT - MB} />
        {sc && <path className="crv scen" data-scenario d={line(sc.months.map((m, k) => [idx(m), sc.rate_sm3_d[k]]))} />}
        {runs(v).map((r) => (r.length === 1 ? <circle key={r[0][0]} className="dot meas" cx={x(r[0][0])} cy={y(r[0][1])} r={1.8} /> : <path key={r[0][0]} className="crv meas" d={line(r)} />))}
        <line className="now" x1={x(month)} x2={x(month)} y1={MT} y2={H - MB} />
        {now !== null && <circle className="now-d" cx={x(month)} cy={y(now)} r={3.4} />}
      </svg>
    </figure>
  )
}

const DEFAULT_SHOWN = ['oil', 'water', 'wi', 'wct', 'gor', 'bhp', 'ratio']
/** The production panel: the whole field or one well, the quantities the reader picks, the scenario on its own well, and the check against the regulator. */
export function ProductionView({ data, month, setMonth, who, setWho }: { data: Labelled<FieldDoc>; month: number; setMonth: (i: number) => void; who: WellId | 'field'; setWho: (w: WellId | 'field') => void }) {
  const f = data.value, [on, setOn] = useState<string[]>(DEFAULT_SHOWN), [scen, setScen] = useState(false), s = f.scenario
  const has = QUANTITIES.filter((q) => f.months.some((_, i) => q.get(f, who, i) !== null))
  const pct = (a: number, b: number) => `${minus((((a - b) / b) * 100).toFixed(1))}%`
  return (
    <div className="fl-sc-w">
      <label className="mono fl-note fl-simk">Show <select value={who} onChange={(ev) => setWho(ev.target.value as WellId | 'field')}><option value="field">All seven wells</option>{WELL_IDS.map((w) => <option key={w} value={w}>{w}</option>)}</select></label>
      <fieldset className="fl-qs"><legend className="mono fl-note">Quantities</legend>
        {has.map((q) => <label key={q.id} className="fl-chk mono"><input type="checkbox" checked={on.includes(q.id)} onChange={(ev) => setOn((o) => (ev.target.checked ? [...o, q.id] : o.filter((k) => k !== q.id)))} />{q.short}</label>)}
      </fieldset>
      <p className="mono fl-note"><i className={swatchFor(REGISTRY.production_monthly)} aria-hidden="true" /> {CLASS_TEXT.measured}. Volumes per well are <b>allocated</b>: the total was metered and shared out between the wells. Rates are the month’s volume divided by its days. Click a chart, or use the month slider, to read a month.</p>
      {s.well === who && <label className="fl-chk mono"><input type="checkbox" checked={scen} onChange={(ev) => setScen(ev.target.checked)} /><i className={swatchFor(REGISTRY.arps_forecast)} aria-hidden="true" />Add a decline forecast</label>}
      {s.well === who && scen && <div className="fl-scen" role="note" data-scenario-label>
        <p><b>{SCENARIO_LABEL}.</b> Dashed orange line, on the oil chart.</p>
        <ul className="mono fl-note">
          <li>Arps decline with b = {s.b} (exponential), fitted by Kerogenix to {s.months_fitted} months, {monthText(s.fit_from)} to {monthText(s.fit_to)}.</li>
          <li>Starts at {num(s.qi_sm3_d)} Sm³/d and falls {num((1 - Math.exp(-s.di_per_month)) * 100, 1)}% a month. Typical misfit over the fit: {num((Math.exp(s.rms_ln) - 1) * 100)}%.</li>
          <li>From {monthText(s.forecast_from)} on it is a forecast: it assumes that the well, its choke and the injection had carried on unchanged. The field was in fact shut down in September 2016.</li>
        </ul></div>}
      {has.filter((q) => on.includes(q.id)).map((q) => <HistoryChart key={q.id} q={q} who={who} f={f} month={month} setMonth={setMonth} scenario={scen} />)}
      <details className="fl-log-text"><summary className="mono">Yearly totals, checked against the regulator</summary>
        <table className="fl-geo-t mono"><caption>Oil and gas, all wells, in thousand Sm³ (oil) and million Sm³ (gas)</caption>
          <thead><tr><th scope="col">Year</th><th scope="col">Oil, file</th><th scope="col">Oil, regulator</th><th scope="col">Gap</th><th scope="col">Gas, file</th><th scope="col">Gas, regulator</th><th scope="col">Gap</th></tr></thead>
          <tbody>{f.regulator_by_year.map((r) => <tr key={r.year}><th scope="row">{r.year}</th><td>{num(r.oil_file_sm3 / 1e3)}</td><td>{num(r.oil_regulator_sm3 / 1e3)}</td><td>{pct(r.oil_file_sm3, r.oil_regulator_sm3)}</td><td>{num(r.gas_file_sm3 / 1e6)}</td><td>{num(r.gas_regulator_sm3 / 1e6)}</td><td>{pct(r.gas_file_sm3, r.gas_regulator_sm3)}</td></tr>)}</tbody></table>
        <p className="mono fl-note">The two sources can count gas differently (for example gas used as fuel), which we have not resolved for 2008.</p></details>
      <AliasTable f={f} />
      <p className="mono fl-note fl-src">Source: {REGISTRY.production_daily.attribution} Regulator totals: {REGISTRY.regulator_yearly_totals.attribution}</p>
    </div>
  )
}
export function ProductionPanel({ state, ...rest }: { state: Lazy<Labelled<FieldDoc>>; month: number; setMonth: (i: number) => void; who: WellId | 'field'; setWho: (w: WellId | 'field') => void }) {
  return (
    <section className="fl-simc" id="prod-panel" aria-labelledby="prod-h">
      <h2 id="prod-h" className="mono fl-h">Production history</h2>
      {state.status === 'ready' ? <ProductionView data={state.data} {...rest} /> : state.status === 'error' ? <p className="mono fl-note fl-err" role="alert">The production history did not load ({state.message}).</p> : <p className="mono fl-note" role="status">Loading the production history…</p>}
    </section>)
}

// ---- plan view (drawing mode, and beside the section) ----------------------------------------------------------
/** The seven well paths seen from above, at equal scale, north up. */
export function PlanSheet({ f, month, well }: { f: FieldDoc; month: number; well: WellId }) {
  const pts = f.wells.flatMap((w) => w.points), x0 = Math.min(...pts.map((p) => p[0])) - 250, x1 = Math.max(...pts.map((p) => p[0])) + 480, z0 = Math.min(...pts.map((p) => p[2])) - 180, z1 = Math.max(...pts.map((p) => p[2])) + 260
  const k = 400 / (x1 - x0), X = (v: number) => (v - x0) * k, Z = (v: number) => (v - z0) * k, h = (z1 - z0) * k
  return (
    <figure className="fl-fig fl-plan">
      <svg viewBox={`0 0 400 ${h.toFixed(0)}`} role="img" aria-labelledby="pl-t pl-d" className="fl-loc-svg">
        <title id="pl-t">Plan of the seven Volve wells, seen from above</title>
        <desc id="pl-d">{f.wells.map((w) => { const e = w.points[w.points.length - 1]; return `${w.id} ends ${num(Math.hypot(e[0], e[2]))} m ${bearing(e[0], e[2])} of the platform.` }).join(' ')}</desc>
        {f.wells.map((w) => { const s = wellState(f, w, month); return <path key={w.id} className={'pw ' + (s === 'producing' ? 'prod' : s === 'injecting' ? 'inj' : 'idle') + (w.id === well ? ' sel' : '')} d={'M' + w.points.map((p) => `${X(p[0]).toFixed(1)} ${Z(p[2]).toFixed(1)}`).join('L')} /> })}
        {f.wells.map((w) => { const e = w.points[w.points.length - 1], a = X(e[0]); return <g key={w.id}><circle className="end" cx={a} cy={Z(e[2])} r={2.4} /><text x={a + 5} y={Z(e[2]) + (w.id === 'F-14' ? 12 : 3)}>{w.id}</text></g> })}
        <rect className="spot" x={X(0) - 4} y={Z(0) - 4} width={8} height={8} />
        <g className="scale"><path d={`M12 ${h - 16}v4H${12 + 500 * k}v-4`} /><text x={12 + 250 * k} y={h - 17} textAnchor="middle">500 m</text></g>
        <g className="north"><path d="M382 34V14m-4 6l4 -6l4 6" /><text x={382} y={46} textAnchor="middle">N</text></g>
      </svg>
      <figcaption className="mono">Seen from above, in {monthText(f.months[month])}. Solid: producing. Long dashes: injecting. Dotted: not flowing. The square is the platform. Paths computed by Kerogenix from Equinor’s surveys; grid north is up.</figcaption>
    </figure>)
}
const bearing = (x: number, z: number) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round((((Math.atan2(x, -z) * 180) / Math.PI + 360) % 360) / 45) % 8]
