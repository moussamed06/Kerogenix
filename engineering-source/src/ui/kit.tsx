import { tx } from '../core/i18n'
import { type ReactNode, useEffect, useId, useState } from 'react'
import { fmt, fromDisplay, type Kind, type System, toDisplay, unitName } from '../core/units'
import { CLASS_TEXT, type DataClass } from '../core/dataset'
import { method } from '../core/registry'

const show = (v: number) => (Number.isFinite(v) ? String(+v.toPrecision(6)) : '')
export function Num({ label, value, set, kind = 'none', sys, lo, hi, note }: { label: string; value: number; set: (v: number) => void; kind?: Kind; sys: System; lo?: number; hi?: number; note?: ReactNode }) {
  const id = useId(), [text, setText] = useState(() => show(toDisplay(kind, value, sys)))
  useEffect(() => { setText((t) => { const now = fromDisplay(kind, Number(t.replace(',', '.')), sys); return t !== '' && Math.abs(now - value) <= 1e-5 * Math.abs(value) ? t : show(toDisplay(kind, value, sys)) }) }, [value, sys, kind])
  const v = text.trim() === '' ? NaN : fromDisplay(kind, Number(text.replace(',', '.')), sys)
  const eps = 1e-9 * Math.max(1, Math.abs(v)), bad = !Number.isFinite(v) ? tx`Type a number` : lo !== undefined && v < lo - eps ? tx`At least ${show(toDisplay(kind, lo, sys))}` : hi !== undefined && v > hi + eps ? tx`At most ${show(toDisplay(kind, hi, sys))}` : ''
  return (
    <div className="f">
      <label htmlFor={id}>{label}{unitName(kind, sys) && <>{' '}<span className="u">{unitName(kind, sys)}</span></>}</label>
      <input id={id} inputMode="decimal" autoComplete="off" value={text} aria-invalid={!!bad} aria-describedby={bad || note ? `${id}n` : undefined}
        onChange={(e) => { const t = e.target.value; setText(t); const n = t.trim() === '' ? NaN : fromDisplay(kind, Number(t.replace(',', '.')), sys); const e2 = 1e-9 * Math.max(1, Math.abs(n)); if (Number.isFinite(n) && (lo === undefined || n >= lo - e2) && (hi === undefined || n <= hi + e2)) set(n) }}
        onBlur={() => { if (bad) setText(show(toDisplay(kind, value, sys))) }} />
      {(bad || note) && <small id={`${id}n`} className={bad ? 'bad' : ''}>{bad || note}</small>}
    </div>
  )
}
export function Pick<T extends string>({ label, value, set, options, note }: { label: string; value: T; set: (v: T) => void; options: readonly (readonly [T, string])[]; note?: ReactNode }) {
  const id = useId()
  return <div className="f"><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={(e) => set(e.target.value as T)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{note && <small>{note}</small>}</div>
}
export function Check({ label, value, set }: { label: string; value: boolean; set: (v: boolean) => void }) { return <label className="chk"><input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} />{label}</label> }
export const Cls = ({ c }: { c: DataClass }) => <span className="cl" title={CLASS_TEXT[c].text}><i className={`cls ${c}`} aria-hidden="true" />{CLASS_TEXT[c].label}</span>
export function Stat({ label, value, kind = 'none', sys, digits, cls = 'computed', note }: { label: string; value: number; kind?: Kind; sys: System; digits?: number; cls?: DataClass; note?: ReactNode }) {
  return <div className="stat"><dt>{label}</dt><dd><b>{fmt(toDisplay(kind, value, sys), digits)}</b>{Number.isFinite(value) && unitName(kind, sys) && <span> {unitName(kind, sys)}</span>}</dd><dd className="n"><Cls c={cls} />{note && <> · {note}</>}</dd></div>
}
export function MethodCard({ id }: { id: string }) {
  const m = method(id)
  return <details className="method"><summary>{tx`${m.name}: equation, source and limits`}</summary><p className="eq">{m.equation}</p>{m.inputs.length > 0 && <p>{m.inputs.map((i) => `${i.sym}: ${i.name}${i.lo !== undefined ? tx` (usual ${i.lo} to ${i.hi} ${unitName(i.kind, 'metric')})` : ''}`).join('; ')}.</p>}<p><b>{tx`Gives`}</b> {m.output}. <b>{m.status === 'approximation' ? tx`An approximation.` : tx`A standard method.`}</b></p><p><b>{tx`Source`}</b> {m.reference}</p><p><b>{tx`Limits`}</b> {m.limits}</p></details>
}
export function download(name: string, text: string, type = 'text/csv') {
  const u = URL.createObjectURL(new Blob([type.includes('csv') ? '\uFEFF' + text : text], { type: `${type};charset=utf-8` })), a = document.createElement('a')
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000)
}
export const Panel = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => <section className="panel" id={id} aria-label={title}><h3>{title}</h3>{children}</section>
export const Alert = ({ children }: { children: ReactNode }) => <p className="alert" role="alert"><b>{tx`Cannot calculate.`}</b> {children}</p>
