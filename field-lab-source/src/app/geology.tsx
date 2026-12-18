// G4.5b geology context panel for F-12 and F-4: burial history (a scenario), published formation ages, plate position, regional source rock,
// and what was left out. Loads on first open through the data-access module. Every section shows its class and its source.
import { loadGeology, PLATE_AGES, TOP_HUGIN_UNIT, type Burial, type GeologyBundle } from '../data/access'
import { CLASS_TEXT, swatchFor, type Labelled } from '../data/meta'
import { SimBanner } from './SimBanner'
import { minus, useLazy, type Lazy } from './layers'

export const useGeologyData = (on: boolean): Lazy<GeologyBundle> => useLazy<GeologyBundle>(on, loadGeology)

/** A number without trailing zeros: 15.98, 0, 168.2. */
export const ma = (v: number) => minus(String(parseFloat(v.toFixed(2))))
const m0 = (v: number) => minus(Math.round(v).toLocaleString('en-US'))

export const STAGE_NOTE = 'stage-level ranges, not dated boundaries'
export const LEFT_OUT_SOURCE = 'Kerogenix source review for G4.5b (docs/field-lab/g4.5b/sources-and-decisions.md)'

// ---- burial chart ---------------------------------------------------------------------------------------------------
const W = 280, H = 250, PL = 44, PR = 12, PT = 10, PB = 36
const AGE_MAX = 171, DEPTH_MAX = 3000
export const xOf = (age: number) => PL + ((AGE_MAX - age) / AGE_MAX) * (W - PL - PR)
export const yOf = (d: number) => PT + (d / DEPTH_MAX) * (H - PT - PB)

/** Top of each unit against age, from the steps in which the unit is present. */
export function unitTops(b: Burial): Map<string, { age: number; top: number }[]> {
  const out = new Map<string, { age: number; top: number }[]>()
  for (const s of b.steps) for (const c of s.column) { const a = out.get(c.name) ?? []; a.push({ age: s.age_ma, top: c.top_m }); out.set(c.name, a) }
  return out
}

export function BurialChart({ burial, uid }: { burial: Labelled<Burial>; uid: string }) {
  const b = burial.value, tops = unitTops(b), hugin = tops.get(TOP_HUGIN_UNIT) ?? []
  const pts = (p: { age: number; top: number }[]) => p.map((q) => `${xOf(q.age).toFixed(1)},${yOf(q.top).toFixed(1)}`).join(' ')
  const xt = [0, 50, 100, 150, 170], yt = [0, 500, 1000, 1500, 2000, 2500, 3000]
  const last = hugin[0] // age 0 = present
  return (
    <figure className="fl-bur">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`bur-t-${uid} bur-d-${uid}`} className="fl-bur-svg">
        <title id={`bur-t-${uid}`}>Burial history at {b.well}, {b.path_kind}: depth below the sea floor against age. Scenario, not Volve data.</title>
        <desc id={`bur-d-${uid}`}>Top Hugin Formation goes from {m0(hugin[hugin.length - 1]?.top ?? 0)} m at {ma(hugin[hugin.length - 1]?.age ?? 0)} Ma to {m0(last?.top ?? 0)} m today. The same values are in the table below the chart.</desc>
        {yt.map((d) => <g key={d}><line className="grid" x1={PL} x2={W - PR} y1={yOf(d)} y2={yOf(d)} /><text className="tick" x={PL - 4} y={yOf(d) + 3} textAnchor="end">{m0(d)}</text></g>)}
        {xt.map((a) => <g key={a}><line className="grid" x1={xOf(a)} x2={xOf(a)} y1={PT} y2={H - PB} /><text className="tick" x={xOf(a)} y={H - PB + 11} textAnchor="middle">{a}</text></g>)}
        <rect className="frame" x={PL} y={PT} width={W - PL - PR} height={H - PT - PB} />
        {[...tops].filter(([n]) => n !== TOP_HUGIN_UNIT).map(([n, p]) => <polyline key={n} className="other" points={pts(p)} data-unit={n} />)}
        <polyline className="hugin" points={pts(hugin)} data-unit={TOP_HUGIN_UNIT} />
        {hugin.map((q) => <circle key={q.age} className="dot" cx={xOf(q.age)} cy={yOf(q.top)} r={2.4} />)}
        {last && <text className="lbl" x={xOf(0) - 4} y={yOf(last.top) - 6} textAnchor="end">Top Hugin</text>}
        <text className="axis" x={(PL + W - PR) / 2} y={H - 6} textAnchor="middle">Age (Ma, old on the left)</text>
        <text className="axis" transform={`translate(10 ${(PT + H - PB) / 2}) rotate(-90)`} textAnchor="middle">Depth below sea floor (m)</text>
      </svg>
      <figcaption className="mono fl-note">Top Hugin depth by age, {b.path_kind}. Heavy dashed line: top of the Hugin Formation. Light dashed lines: the other unit tops. Depths are below the sea floor of the time, not below the present one.</figcaption>
      <table className="fl-geo-t mono">
        <caption>Top Hugin depth by age, {b.path_kind} (text version of the chart), {b.well}</caption>
        <thead><tr><th scope="col">Age (Ma)</th><th scope="col">Depth below sea floor (m)</th></tr></thead>
        <tbody>{hugin.map((q) => <tr key={q.age}><th scope="row">{ma(q.age)}</th><td>{m0(q.top)}</td></tr>)}</tbody>
      </table>
    </figure>
  )
}

// ---- panel ----------------------------------------------------------------------------------------------------------
function Cls({ m }: { m: Parameters<typeof swatchFor>[0] }) {
  return <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{m.class === 'computed' && m.kind === 'scenario' ? 'Scenario, computed by Kerogenix' : CLASS_TEXT[m.class]}</p>
}
const Src = ({ children }: { children: React.ReactNode }) => <p className="mono fl-note fl-src">Source: {children}</p>

export function GeologyPanel({ state }: { state: Lazy<GeologyBundle> }) {
  return (
    <section className="fl-geo" id="geo-panel" aria-labelledby="geo-h">
      <h2 id="geo-h" className="mono fl-h">Geology context (F-12 and F-4)</h2>
      {state.status === 'loading' && <p className="mono fl-note" role="status">Loading geology context…</p>}
      {state.status === 'error' && <p className="mono fl-note fl-err" role="alert">The geology context did not load ({state.message}).</p>}
      {state.status === 'ready' && <GeologySections data={state.data} />}
    </section>
  )
}

function BurialWell({ burial, uid }: { burial: Labelled<Burial>; uid: string; first: boolean }) {
  const b = burial.value
  return (
    <div className="fl-geo-w" data-well={uid} role="group" aria-labelledby={`geo-w-${uid}`}>
      <h4 id={`geo-w-${uid}`} className="mono fl-h4">Well {b.well}: {b.path_kind}</h4>
      <Cls m={burial.meta} />
      <SimBanner meta={burial.meta as Extract<typeof burial.meta, { class: 'computed' }>} />
      <BurialChart burial={burial} uid={uid} />
      <p className="mono fl-note">Method: {b.method}.</p>
      <h5 className="mono fl-h4">Assumptions ({b.well})</h5>
      <ul className="fl-geo-l mono">{b.assumptions.map((x) => <li key={x}>{x}</li>)}</ul>
      <h5 className="mono fl-h4">Sources ({b.well})</h5>
      <ul className="fl-geo-l mono fl-src">{b.sources.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  )
}

export function GeologySections({ data }: { data: GeologyBundle }) {
  const { geology: g } = data, burials = [data.burial, data.burialF4], a = g.ages.value, p = g.plate.value, r = g.sourceRock.value
  return (
    <>
      <section className="fl-geo-s" data-section="burial" aria-labelledby="geo-bur">
        <h3 id="geo-bur" className="fl-lg-t">Burial history, wells {burials[0].value.well} and {burials[1].value.well.replace(/^NO 15\/9-/, '')}</h3>
        {burials.map((x, k) => <BurialWell key={x.id} burial={x} uid={x.id} first={k === 0} />)}
      </section>

      <section className="fl-geo-s" data-section="ages" aria-labelledby="geo-age">
        <h3 id="geo-age" className="fl-lg-t">Formation ages</h3>
        <Cls m={g.ages.meta} />
        <p className="mono fl-note">Published age statements: {STAGE_NOTE}; formation boundaries are not dated to stage boundaries.</p>
        <table className="fl-geo-t mono">
          <caption>Published age and approximate range per unit</caption>
          <thead><tr><th scope="col">Unit</th><th scope="col">Published age (and note)</th><th scope="col">Approx. Ma (base to top)</th></tr></thead>
          <tbody>{a.units.map((u) => <tr key={u.unit}><th scope="row">{u.unit}</th><td>{u.published_age}{u.note && <span className="fl-unit-note"><br />{u.note}</span>}</td><td>{ma(u.approx_base_ma)} to {ma(u.approx_top_ma)}</td></tr>)}</tbody>
        </table>
        <h4 className="mono fl-h4">Left out of the table</h4>
        <ul className="fl-geo-l mono">{a.left_out.map((l) => <li key={l.unit}><b>{l.unit}</b>: {l.reason}</li>)}</ul>
        <Src>{a.source.join('; ')}</Src>
      </section>

      <section className="fl-geo-s" data-section="plate" aria-labelledby="geo-plate">
        <h3 id="geo-plate" className="fl-lg-t">Plate position</h3>
        <Cls m={g.plate.meta} />
        <p className="mono fl-note">Paleolatitude of the present point {p.point}. Latitude only.</p>
        <table className="fl-geo-t mono">
          <caption>Paleolatitude by age</caption>
          <thead><tr><th scope="col">Age (Ma)</th><th scope="col">Paleolatitude (degrees north)</th></tr></thead>
          <tbody>{PLATE_AGES.map((age) => <tr key={age}><th scope="row">{age}</th><td>{minus(p.paleolatitude.find((q) => q.age_ma === age)!.lat_deg_n.toFixed(1))}</td></tr>)}</tbody>
        </table>
        <p className="mono fl-note">{p.display}.</p>
        <Src>{p.source}</Src>
      </section>

      <section className="fl-geo-s" data-section="source-rock" aria-labelledby="geo-sr">
        <h3 id="geo-sr" className="fl-lg-t">Source rock</h3>
        <Cls m={g.sourceRock.meta} />
        <p className="mono fl-note"><b>{r.scope}</b></p>
        <table className="fl-geo-t mono">
          <caption>Average restored organic carbon and hydrogen index</caption>
          <thead><tr><th scope="col">Unit</th><th scope="col">Restored TOC (wt %)</th><th scope="col">HI (mg HC/g TOC)</th><th scope="col">Described as</th></tr></thead>
          <tbody>{r.units.map((u) => <tr key={u.unit}><th scope="row">{u.unit}</th><td>{minus(String(u.toc_wt_pct))}</td><td>{minus(String(u.hi))}</td><td>{u.summary || 'no description cited'}</td></tr>)}</tbody>
        </table>
        <p className="mono fl-note">{r.measure_note}</p>
        <p className="mono fl-note">{r.well_note}</p>
        <Src>{r.source}</Src>
      </section>

      <section className="fl-geo-s" data-section="left-out" aria-labelledby="geo-lo">
        <h3 id="geo-lo" className="fl-lg-t">Left out, and why</h3>
        <ul className="fl-geo-l mono">{g.leftOut.map((l) => <li key={l.item}><b>{l.item}</b>: {l.reason}</li>)}</ul>
        <Src>{LEFT_OUT_SOURCE}</Src>
      </section>
    </>
  )
}
