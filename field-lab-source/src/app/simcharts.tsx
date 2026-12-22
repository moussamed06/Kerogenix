// G4.5d "Model vs measured" panel: for the five producers in both data sets, monthly water cut, gas-oil ratio and bottom-hole pressure, model (simulated, dashed) against measured (solid).
// Gaps are months without a value: the line stops and starts again, never drawn to zero. The fixed simulation banner is part of the panel and cannot be hidden by props.
import { CLASS_TEXT, REGISTRY, swatchFor } from '../data/meta'
import type { SimSeriesDoc, SimSeriesRow } from '../data/access'
import { niceTicks } from '../data/logs'
import { monthNumber, NOT_COMPARED_NOTE, runsPath, SERIES, seriesRuns, seriesStat, SIM_WELLS, yRange, type SeriesDef } from '../data/simseries'
import { PilotBanner } from './SimBanner'
import { minus, type Lazy } from './layers'

const W = 400, H = 150, ML = 46, MR = 10, MT = 8, MB = 32
const AXIS = { wct: 'Water cut', gor: 'GOR', bhp: 'BHP' } as const // short y-axis titles; the figure caption gives the full name
const num = (v: number, d = 2) => minus(v.toLocaleString('en-US', { maximumFractionDigits: d }))

/** One chart: x is the month, y the quantity. Everything it draws comes from the rows it is given. */
export function SimChart({ well, def, rows }: { well: string; def: SeriesDef; rows: SimSeriesRow[] }) {
  const months = rows.map((r) => monthNumber(r.month)), m0 = Math.min(...months), m1 = Math.max(...months)
  const [y0, y1] = yRange(def, rows)
  const x = (m: number) => ML + ((m - m0) / (m1 - m0 || 1)) * (W - ML - MR), y = (v: number) => MT + (1 - (v - y0) / (y1 - y0)) * (H - MT - MB)
  const model = runsPath(seriesRuns(rows, def.model), x, y), meas = runsPath(seriesRuns(rows, def.meas), x, y)
  const years: number[] = []; for (let yr = Math.ceil(m0 / 12); yr * 12 <= m1; yr++) years.push(yr)
  const yt = niceTicks(y0, y1, 4), id = `sc-${well}-${def.id}`
  return (
    <svg className="fl-sc-svg" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={id} data-well={well} data-chart={def.id}>
      <title id={id}>{def.title} ({def.unit}) at {well}, monthly: model (simulated, dashed) and measured (solid)</title>
      {yt.map((t) => <line key={'g' + t} className="grid" x1={ML} x2={W - MR} y1={y(t)} y2={y(t)} />)}
      {years.map((yr) => <line key={'v' + yr} className="grid" x1={x(yr * 12)} x2={x(yr * 12)} y1={MT} y2={H - MB} />)}
      <rect className="frame" x={ML} y={MT} width={W - ML - MR} height={H - MT - MB} />
      {yt.map((t) => <g key={'y' + t}><line className="tick" x1={ML - 4} x2={ML} y1={y(t)} y2={y(t)} /><text className="tick" x={ML - 6} y={y(t) + 3} textAnchor="end">{num(t)}</text></g>)}
      {years.map((yr) => <g key={'x' + yr}><line className="tick" x1={x(yr * 12)} x2={x(yr * 12)} y1={H - MB} y2={H - MB + 4} /><text className="tick" x={x(yr * 12)} y={H - MB + 14} textAnchor="middle">{yr}</text></g>)}
      <text className="axis" x={(ML + W - MR) / 2} y={H - 3} textAnchor="middle">Month (tick at January)</text>
      <text className="axis" transform={`translate(10 ${(MT + H - MB) / 2}) rotate(-90)`} textAnchor="middle">{AXIS[def.id]} ({def.unit})</text>
      <g data-line="measured" data-runs={seriesRuns(rows, def.meas).length}>
        <path className="crv meas" d={meas.d} />{meas.dots.map(([cx, cy], i) => <circle key={i} className="dot meas" cx={cx} cy={cy} r={1.8} />)}
      </g>
      <g data-line="model" data-runs={seriesRuns(rows, def.model).length}>
        <path className="crv sim" d={model.d} />{model.dots.map(([cx, cy], i) => <circle key={i} className="dot sim" cx={cx} cy={cy} r={1.8} />)}
      </g>
    </svg>
  )
}

function Legend() {
  const sim = REGISTRY.sim_series_model, ms = REGISTRY.sim_series_measured
  return (
    <ul className="fl-sc-key mono" aria-label="Which line is which">
      <li><i className="crv-key sim" aria-hidden="true" /><i className={swatchFor(sim)} aria-hidden="true" /><span><b>Dashed line: model.</b> {CLASS_TEXT.simulated}. Equinor’s Eclipse run, not re-run or adjusted.</span></li>
      <li><i className="crv-key meas" aria-hidden="true" /><i className={swatchFor(ms)} aria-hidden="true" /><span><b>Solid line: measured.</b> {CLASS_TEXT.measured}. Volve production data, monthly; per-well volumes are allocated.</span></li>
    </ul>
  )
}

/** The charts of one well, presentational: `meta` supplies every value shown. */
export function SimChartsView({ meta }: { meta: SimSeriesDoc }) {
  return (
    <div className="fl-sc-w">
      <PilotBanner meta={meta} />
      <Legend />
      <p className="mono fl-note">{NOT_COMPARED_NOTE}</p>
      <p className="mono fl-note">Gaps are months with no value: the line stops and starts again, and is never drawn to zero. {meta.note}</p>
      {SIM_WELLS.filter((w) => meta.wells[w]).map((w) => {
        const { rows, wellbore, ref_depth_m: ref } = meta.wells[w]
        return (
          <section key={w} className="fl-sc-well" data-well={w} aria-label={`${w} model versus measured`}>
            <h3 className="mono fl-h4">{w} ({wellbore})</h3>
            {ref !== null && <p className="mono fl-note">Model pressure is at {num(ref, 1)} m, the well’s reference depth in the model.</p>}
            {SERIES.map((def) => <figure key={def.id} className="fl-sc-fig"><figcaption className="mono">{def.title} ({def.unit})</figcaption><SimChart well={w} def={def} rows={rows} /></figure>)}
            <details className="fl-log-text">
              <summary className="mono">Text version of the {w} charts (table)</summary>
              <table className="fl-geo-t mono fl-log-tab" data-well={w}>
                <caption>{w}: months with a value, and the range of the values</caption>
                <thead><tr><th scope="col">Quantity</th><th scope="col">Model months</th><th scope="col">Model range</th><th scope="col">Measured months</th><th scope="col">Measured range</th></tr></thead>
                <tbody>{SERIES.map((def) => {
                  const a = seriesStat(rows, def.model), b = seriesStat(rows, def.meas), r = (s: ReturnType<typeof seriesStat>) => (s.n ? `${num(s.min!)} to ${num(s.max!)}` : 'none')
                  return <tr key={def.id}><th scope="row">{def.title} ({def.unit})</th><td>{a.n} of {rows.length}</td><td>{r(a)}</td><td>{b.n} of {rows.length}</td><td>{r(b)}</td></tr>
                })}</tbody>
              </table>
            </details>
          </section>)
      })}
      <p className="mono fl-note fl-src">Source: {REGISTRY.sim_series_model.attribution} Model: Equinor Volve Eclipse model {meta.source.case}. Measured: Volve production data.</p>
    </div>
  )
}

export function SimChartsPanel({ state }: { state: Lazy<SimSeriesDoc> }) {
  return (
    <section className="fl-simc" id="simchart-panel" aria-labelledby="simchart-h">
      <h2 id="simchart-h" className="mono fl-h">Model vs measured (five producers)</h2>
      {state.status === 'loading' || state.status === 'idle' ? <p className="mono fl-note" role="status">Loading the model series…</p> : null}
      {state.status === 'error' && <p className="mono fl-note fl-err" role="alert">The model series did not load ({state.message}).</p>}
      {state.status === 'ready' && <SimChartsView meta={state.data} />}
    </section>
  )
}
