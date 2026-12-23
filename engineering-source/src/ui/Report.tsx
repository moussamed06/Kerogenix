import { tx } from '../core/i18n'
import { useMemo, type ReactNode } from 'react'
import { check } from '../core/check'
import type { Dataset } from '../core/dataset'
import { method } from '../core/registry'
import { fmt, type Kind, type System, toDisplay, unitName } from '../core/units'
import { evaluate, type PetroParams, validate } from '../petro/evaluate'
import { compare, K_OPT, payNotes, PHI_OPT, SW_OPT, VSH_OPT } from './Rock'
export const val = (v: number, k: Kind, s: System, d?: number) => `${fmt(toDisplay(k, v, s), d)}${Number.isFinite(v) && unitName(k, s) ? ` ${unitName(k, s)}` : ''}`
export const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => <div className="tw" tabIndex={0} role="region" aria-label={head.join(', ')}><table><thead><tr>{head.map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th scope="row" key={j}>{c}</th>))}</tr>)}</tbody></table></div>
const Ref = ({ ids }: { ids: string[] }) => <Table head={[tx`Method`, tx`Equation`, tx`Source`, tx`Limits`]} rows={ids.map((i) => { const m = method(i); return [m.name, m.equation, m.reference, m.limits] })} />
export function ReportTab({ d, p, sys, children }: { d: Dataset | undefined; p: PetroParams | undefined; sys: System; children?: ReactNode }) {
  const e = useMemo(() => { if (!d || !p || validate(p).length) return undefined; try { return evaluate(d, p) } catch { return undefined } }, [d, p]), iss = useMemo(() => (d ? check(d) : []), [d]), L = <T extends string>(o: [T, string][], v: T) => o.find((q) => q[0] === v)?.[1] ?? v
  return <div className="body report">
    <div className="row noprint"><button type="button" className="btn" onClick={() => window.print()}>{tx`Print or save as PDF`}</button></div>
    <h3>{tx`Engineering study`}</h3><p className="src">{tx`Made with the Kerogenix engineering workspace on ${new Date().toISOString().slice(0, 10)}. For learning: not for decisions about a real well or field.`}</p>
    {!d && !children && <p>{tx`Nothing to report yet. Load data first.`}</p>}
    {d && <><h4>{tx`Data`}</h4><p>{d.name}. {d.source}. {d.credit}</p><ul className="notes">{d.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>{iss.some((i) => i.level !== 'info') && <Table head={[tx`Curve`, tx`Finding`]} rows={iss.filter((i) => i.level !== 'info').map((i) => [i.curve, i.text])} />}</>}
    {e && p && <><h4>{tx`Rock`}</h4>
      <Table head={[tx`Result`, tx`Value`, tx`Kind of value`]} rows={[[tx`Interval`, tx`${val(p.top, 'length', sys, 5)} to ${val(p.base, 'length', sys, 5)}, along the well`, tx`chosen`], [tx`Gross thickness, ${e.pay.vertical ? tx`true vertical` : tx`along the well`}`, val(e.pay.gross, 'length', sys), tx`calculated`], [tx`Net pay`, val(e.pay.pay, 'length', sys), tx`calculated`], [tx`Net to gross`, fmt(e.pay.ntg), tx`calculated`], [tx`Porosity of pay`, fmt(e.pay.phi), tx`calculated`], [tx`Water saturation of pay`, fmt(e.pay.sw), tx`calculated`], [tx`Permeability of pay`, val(e.pay.k, 'perm', sys), tx`estimated`]]} />
      <ul className="notes">{payNotes(e).map((t) => <li key={t}>{t}</li>)}</ul>
      <Table head={[tx`Input`, tx`Chosen value`]} rows={[[tx`Curves`, [p.gr, p.rhob, p.nphi, p.rt].filter(Boolean).join(', ')], [tx`Gamma-ray lines`, tx`clean ${p.grClean}, shale ${p.grShale} API`], [tx`Shale volume`, L(VSH_OPT, p.vsh)], [tx`Porosity`, tx`${L(PHI_OPT, p.phi)}; matrix ${val(p.rhoMa, 'density', sys)}, fluid ${val(p.rhoFl, 'density', sys)}${p.phi === 'volve' ? `; A ${p.volveA}, B ${p.volveB}` : ''}${p.correct ? tx`; shale part taken out (${p.phiShD} density, ${p.phiShN} neutron)` : ''}`], [tx`Water saturation`, `${L(SW_OPT, p.sw)}; Rw ${p.rw} ohm·m, a ${p.a}, m ${p.m}, n ${p.n}${p.sw !== 'archie' ? tx`, shale ${p.rsh} ohm·m` : ''}`], [tx`Permeability`, L(K_OPT, p.k)], [tx`Cutoffs`, tx`shale volume ≤ ${p.cutVsh}, porosity ≥ ${p.cutPhi}, water saturation ≤ ${p.cutSw}`]]} />
      {compare(e, p).length > 0 && <Table head={[tx`Yours minus the other interpretation`, tx`Middle difference`, tx`Correlation r`]} rows={compare(e, p).map((q) => [q.name, q.log ? `× ${fmt(10 ** q.p50)}` : q.p50.toFixed(3), Number.isFinite(q.r) ? q.r.toFixed(3) : ''])} />}
      <Ref ids={[`vsh.${p.vsh}`, `phi.${p.phi}`, `sw.${p.sw}`, `k.${p.k}`]} /></>}
    {children}
  </div>
}
export { Ref }
