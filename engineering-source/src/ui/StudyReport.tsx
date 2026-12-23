import type { Econ } from '../econ/dcf'
import { fmt, type System } from '../core/units'
import { fluid, totals } from '../res/plan'
import { describe, type Kept, worth } from './Decide'
import { EDU, Forecast, type Ran, RunNotes } from './Flow'
import { Ref, Table, val } from './Report'
const MAPS = { even: 'even', patchy: 'patchy, synthetic', channel: 'channel, synthetic', barrier: 'barrier, synthetic' }
/** The Flow and Decide parts of the printed study. */
export function StudySections({ ran, old, plans, e, sys }: { ran: Ran | null; old: boolean; plans: Kept[]; e: Econ; sys: System }) {
  const f = ran?.flow, T = ran && totals(ran.out), W = plans.flatMap((p) => { const w = worth(p, e); return w ? [{ p, w }] : [] }), q = f && fluid(f)
  return <>
    {ran && f && T && q && <><h4>Flow</h4><p className="synth"><b>{EDU}</b></p><p>{describe({ name: '', flow: f, wells: ran.wells })}, {fmt(f.years)} years.{ran.from && ` Thickness, porosity, water and permeability were taken from ${ran.from}.`}</p>{old && <p className="alert">These are the results of an earlier run. The inputs on the Flow page have changed since then.</p>}
      <Table head={['Result', 'Value', 'Kind of value']} rows={[['Oil in place', val(ran.out.ooip, 'volume', sys), 'calculated'], ['Oil produced', val(T.oil, 'volume', sys), 'simulated'], ['Recovery factor', `${fmt(100 * T.rf)}%`, 'simulated'], ['Water injected', val(T.injected, 'volume', sys), 'simulated'], ['Water reaches a producer', Number.isFinite(T.breakthrough) ? `after ${fmt(T.breakthrough)} years` : 'not in this time', 'simulated'], ['Average pressure at the end', val(T.p, 'pressure', sys), 'simulated']]} />
      <RunNotes r={ran.out} sys={sys} /><Forecast r={ran.out} wells={ran.wells} sys={sys} />
      <Table head={['Input', 'Chosen value']} rows={[['Rock', `porosity ${fmt(f.phi)}, permeability ${val(f.k, 'perm', sys)} (${MAPS[f.map]}), net thickness ${val(f.h, 'length', sys)}, ${val(f.lx, 'length', sys)} by ${val(f.ly, 'length', sys)}, starting water ${fmt(f.sw)}`], ['Relative permeability', `residual oil ${fmt(f.sor)}, end points ${fmt(f.krw)} water and ${fmt(f.kro)} oil, exponents ${fmt(f.nw)} and ${fmt(f.no)}`], ['Pressure', `${val(f.p0, 'pressure', sys)} at the start; producers at least ${val(f.bhpP, 'pressure', sys)}, injectors at most ${val(f.bhpI, 'pressure', sys)}`], ['Oil, from correlations', `bubble point ${val(q.pb, 'pressure', sys)}, volume factor ${fmt(q.bo, 4)}, viscosity ${val(q.mu, 'visc', sys)}`], ['Water', `viscosity ${val(f.muw, 'visc', sys)}, volume factor ${fmt(f.bw)}`], ['Rates, all wells', `oil and water ${val(f.liq, 'rate', sys)}, injection ${val(f.inj, 'rate', sys)}`]]} /><Ref ids={['grid.impes', 'bl.corey', 'pvt.pb', 'pvt.bo', 'pvt.muo']} /></>}
    {W.length > 0 && <><h4>Decision</h4><p className="synth"><b>{EDU}</b> Prices and costs are illustrative or typed by the student.</p>
      <Table head={['Plan', 'Wells', 'Oil sold', 'Net present value, million USD', 'Oil price needed, USD/bbl', 'CO₂ from producing, t', 'Model valid']} rows={W.map(({ p, w }) => [p.name, describe(p), val(w.r.oil, 'volume', sys), fmt(w.r.npv), Number.isFinite(w.even) ? fmt(w.even) : 'none', fmt(w.r.up), w.t.ok ? (w.t.gas ? 'yes, but gas would form at a producer' : 'yes') : 'not to the end'])} />
      <Table head={['Money input', 'Chosen value']} rows={[['Oil price', `${fmt(e.price)} USD/bbl`], ['Wells and plant', `${fmt(e.well)} million USD each, plant ${fmt(e.plant)}, closing ${fmt(e.end)}`], ['Running costs', `${fmt(e.fixed)} million USD a year; per barrel ${fmt(e.perOil)} oil, ${fmt(e.perWater)} water, ${fmt(e.perInj)} injected`], ['Tax', `royalty ${fmt(100 * e.royalty)}%, tax on profit ${fmt(100 * e.tax)}%, written off in ${fmt(e.dep)} years`], ['Discount rate', `${fmt(100 * e.disc)}%`], ['Carbon dioxide', `${fmt(e.co2Up)} kg per barrel produced, ${fmt(e.co2Price)} USD per t`]]} /><Ref ids={['econ.npv', 'econ.co2']} /></>}
  </>
}
