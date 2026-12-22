// M2b: the casing drawing of one well. A straightened well: depth is length along the well and to scale; widths are drawn far too wide on purpose and say so.
import { useState } from 'react'
import { loadCasing } from '../data/access'
import { agreement, KIND_TEXT, marks, SEABED, shoe, topOf, type CasingDoc, type CasingWell } from '../data/casing'
import { monthText, wellPoint, type FieldWell } from '../data/field'
import { CLASS_TEXT, REGISTRY, swatchFor, type Labelled } from '../data/meta'
import { spread } from './Drawing'
import { minus, useLazy, type Lazy } from './layers'

const num = (v: number, d = 1) => minus(v.toLocaleString('en-US', { maximumFractionDigits: d }))
const day = (d: string) => `${Number(d.slice(8))} ${monthText(d.slice(0, 7))}`
const W = 400, H = 620, T = 22, B = 14, CX = 128, PX_IN = 4.1
const half = (inch: number) => (inch * PX_IN) / 2

/** The drawing. `td` is the total depth, `hugin` the first Top Hugin pick. */
export function CasingSvg({ c, td, hugin, mark, note, prefix = '' }: { c: CasingWell; td: number; hugin: number | null; mark?: [number, number]; note?: string; prefix?: string }) {
  const y = (md: number) => T + ((md - 100) / (td * 1.01 - 100)) * (H - T - B), id = `${prefix}cas-${c.id.replace(' ', '')}`
  const ms = marks(c), ly = spread([y(SEABED), ...ms.map((m) => y(m.md))], 13.5, H - 6).slice(1)
  const wide = (md: number) => Math.max(...c.strings.flatMap((s) => s.segments.filter((g) => md >= g.top - 0.5 && md <= g.base + 0.5).map((g) => half(g.od_in))), 0)
  const holes = c.strings.filter((s) => s.hole_in && s.hole_base).sort((a, b) => b.hole_in! - a.hole_in!)
  const ticks = []; for (let d = 500; d < td; d += 500) ticks.push(d)
  return (
    <svg className="fl-sc-svg fl-cas" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={id} data-casing={c.id}>
      <title id={id}>Casing drawing of {c.id}. {ms.map((m) => m.text).join('; ')}. {mark ? `Marked in blue: ${note}.` : 'The table below lists the same depths.'}</title>
      <defs><pattern id={id + 'h'} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" className="cem-b" /><line x1="0" x2="0" y1="0" y2="5" className="cem" /></pattern></defs>
      {mark && <rect className="tour-mk" x={44} width={170} y={y(mark[0]) - 3} height={Math.max(8, y(mark[1]) - y(mark[0]) + 6)} />}
      {holes.map((s, i) => <rect key={s.name} className="hole" x={CX - half(s.hole_in!)} width={2 * half(s.hole_in!)} y={y(i ? holes[i - 1].hole_base! : SEABED)} height={y(s.hole_base!) - y(i ? holes[i - 1].hole_base! : SEABED)} />)}
      {c.strings.map((s) => s.cement && s.segments.map((g) => {
        // cement fills the ring between this pipe and what is outside it: the open hole below the last shoe, the wider pipe above it
        const top = Math.max(s.cement!.top, g.top), out = c.strings.filter((o) => o !== s && o.kind !== 'tie-back' && o.date < s.date && shoe(o) < shoe(s) && half(o.segments[o.segments.length - 1].od_in) > half(g.od_in))
        const cut = Math.max(SEABED, ...out.map(shoe)), rows: [number, number, number][] = []
        if (g.base > cut) rows.push([Math.max(top, cut), g.base, half(s.hole_in!)])
        if (top < cut && out.length) { const o = out.reduce((a, b) => (shoe(b) > shoe(a) ? b : a)); rows.push([Math.max(top, topOf(o)), Math.min(cut, g.base), half(o.segments[o.segments.length - 1].od_in)]) }
        return rows.filter(([a, b]) => b > a).map(([a, b, r], k) => [-1, 1].map((side) => <rect key={`${s.name}${g.od_in}${k}${side}`} fill={`url(#${id}h)`} x={side < 0 ? CX - r : CX + half(g.od_in)} width={Math.max(0, r - half(g.od_in))} y={y(a)} height={y(b) - y(a)} />))
      }))}
      {c.strings.map((s) => s.segments.map((g, i) => { const r = half(g.od_in), prev = s.segments[i - 1], a = prev ? prev.base : g.top
        return <g key={s.name + g.od_in + s.date} className={`pipe${s.kind === 'tie-back' ? ' tie' : ''}`}>
          {[-1, 1].map((d) => <g key={d}><line x1={CX + d * r} x2={CX + d * r} y1={y(a)} y2={y(g.base)} />{prev && <line x1={CX + d * half(prev.od_in)} x2={CX + d * r} y1={y(a)} y2={y(a)} />}
            {i === s.segments.length - 1 && s.kind !== 'tie-back' && <path className="shoe" d={`M${CX + d * r} ${y(g.base) - 9}L${CX + d * (r + 5)} ${y(g.base)}L${CX + d * r} ${y(g.base)}Z`} />}</g>)}
        </g> }))}
      <line className="sea" x1={34} x2={222} y1={y(SEABED)} y2={y(SEABED)} /><text x={226} y={y(SEABED) + 3}>seabed, {SEABED} m</text>
      {ticks.map((d) => <g key={d}><line className="tick" x1={36} x2={42} y1={y(d)} y2={y(d)} /><text className="axis" x={33} y={y(d) + 3} textAnchor="end">{num(d, 0)}</text></g>)}
      <line className="tick" x1={42} x2={42} y1={T} y2={H - B} /><text className="axis" x={2} y={11}>m along the well</text>
      {hugin !== null && <g><line className="hug" x1={42} x2={CX + 66} y1={y(hugin)} y2={y(hugin)} /><text className="hug-t" x={46} y={y(hugin) - 4}>Top Hugin</text></g>}
      {ms.map((m, i) => { const x0 = CX + wide(m.md) + (m.kind === 'shoe' ? 6 : 2); return <g key={m.text}><path className="lead" d={`M${x0} ${y(m.md)}L212 ${ly[i]}L222 ${ly[i]}`} /><text x={226} y={ly[i] + 3.5}>{m.text}</text></g> })}
      <line className="tick" x1={CX - 14} x2={CX + 14} y1={y(td)} y2={y(td)} />
    </svg>)
}

export function CasingView({ data, w }: { data: Labelled<CasingDoc>; w: FieldWell }) {
  const c = data.value.wells.find((x) => x.id === w.id)!, notes = c.strings.flatMap((s) => [s.note && `${s.name}: ${s.note}`, s.cement?.note && `${s.name} cement: ${s.cement.note}`].filter((t): t is string => !!t))
  const td = Math.max(w.td_md_rkb_m, ...c.strings.map(shoe)), hugin = w.picks.find((p) => p.surface === 'top')?.md_rkb_m ?? null, bores = [...new Set(c.strings.map((s) => s.bore))].filter((b) => b !== w.id)
  const below = (md: number) => { const p = wellPoint(w, md); return p ? num(-p[1], 0) : '–' }
  return (
    <>
      <figure className="fl-sc-fig">
        <figcaption className="mono"><i className={swatchFor(REGISTRY.casing_strings)} aria-hidden="true" /> {CLASS_TEXT.measured}. The steel pipes of {w.id} as built, straightened out. Depth is to scale; <b>widths are drawn far too wide</b>. In 2016 the wells were plugged, and some upper pipes were cut and pulled: that is not drawn.</figcaption>
        <CasingSvg c={c} td={td} hugin={hugin} />
      </figure>
      <ul className="fl-sc-key mono">
        <li><svg width="26" height="14" aria-hidden="true" className="fl-cas"><line className="key-pipe" x1="13" x2="13" y1="0" y2="14" /></svg><span>Steel pipe. The small triangle is its shoe, the lower end.</span></li>
        <li><svg width="26" height="14" aria-hidden="true" className="fl-cas"><rect width="26" height="14" fill={`url(#cas-${c.id.replace(' ', '')}h)`} /></svg><span><i className={swatchFor(REGISTRY.cement_tops)} aria-hidden="true" /> {CLASS_TEXT.interpreted}. Cement. Its top is mostly the target of the job, not a measurement: see the table. Where no top is reported, no cement is drawn.</span></li>
        <li><svg width="26" height="14" aria-hidden="true" className="fl-cas"><rect className="hole" x=".5" y=".5" width="25" height="13" /></svg><span>Drilled hole</span></li>
      </ul>
      <div className="fl-cas-t" tabIndex={0} role="region" aria-label={`Table of the pipes of ${w.id}`}>
        <table className="fl-geo-t mono"><caption>{w.name}: pipes in the order they went in. Depths in metres along the well from the drill floor.</caption>
          <thead><tr><th scope="col">Pipe</th><th scope="col">Top</th><th scope="col">Shoe</th><th scope="col">Shoe below sea level</th><th scope="col">Cement top</th><th scope="col">Date reported</th><th scope="col">Shoe depth found in</th></tr></thead>
          <tbody>{c.strings.map((s) => { const ab = (v: number) => (s.about?.includes(v) ? 'about ' : '')
            return <tr key={s.date + s.name}><th scope="row">{s.name}<br />{s.kind}</th><td>{ab(topOf(s))}{num(topOf(s))}</td><td>{ab(shoe(s))}{num(shoe(s))}</td><td>{below(shoe(s))}</td>
              <td>{s.cement ? <>{num(s.cement.top)}<br />{s.cement.basis}</> : s.kind === 'tie-back' ? 'not cemented in this record' : 'not reported'}</td><td>{day(s.date)}</td><td>{agreement(s)}</td></tr> })}</tbody></table></div>
      <details className="fl-log-text"><summary className="mono">Steel of each pipe</summary>
        <div className="fl-cas-t" tabIndex={0} role="region" aria-label={`Table of the steel of ${w.id}`}><table className="fl-geo-t mono"><caption>As the pipe lists give it. A dash means that the list is missing.</caption>
          <thead><tr><th scope="col">Pipe</th><th scope="col">From, m</th><th scope="col">To, m</th><th scope="col">Inside, inch</th><th scope="col">Weight, lb/ft</th><th scope="col">Grade</th><th scope="col">Thread</th></tr></thead>
          <tbody>{c.strings.flatMap((s) => s.segments.map((g) => <tr key={s.date + g.od_in}><th scope="row">{num(g.od_in, 3)} inch</th><td>{num(g.top)}</td><td>{num(g.base)}</td><td>{g.id_in ?? '–'}</td><td>{g.lb_ft ?? '–'}</td><td>{g.grade ?? '–'}</td><td>{g.thread ?? '–'}</td></tr>))}</tbody></table></div>
        <p className="mono fl-note">Where a pipe is made of more than one type of steel or weight, the table gives the type that makes up most of its length.</p></details>
      <ul className="mono fl-note fl-cas-n">
        {[...new Set(c.strings.map((s) => s.kind))].map((k) => <li key={k}>{KIND_TEXT[k]}.</li>)}
        <li>Cement top, “logged”: {data.value.basis.logged}. “Reported”: {data.value.basis.reported}. “Theoretical”: {data.value.basis.theoretical}.</li>
        {bores.length > 0 && <li>{w.id} was drilled as a side branch. Its upper pipes were set in {bores.join(' and ')}.</li>}
        {notes.map((t) => <li key={t}>{t}</li>)}
        <li>The records are all the operator’s own. That they agree shows careful copying, not separate measurements.</li>
        <li>The pipes between the seabed and the platform are not drawn. The production tubing is in the completion drawing.</li>
      </ul>
      <p className="mono fl-note">Source: daily drilling reports, final well reports and the well database (EDM), Equinor, Volve data.</p>
    </>)
}

export function CasingPanel({ w }: { w: FieldWell }) {
  const [open, setOpen] = useState(false), st: Lazy<Labelled<CasingDoc>> = useLazy<Labelled<CasingDoc>>(open, loadCasing)
  return (
    <details className="fl-log-text" data-well-casing={w.id} onToggle={(e) => { if (e.target === e.currentTarget && e.currentTarget.open) setOpen(true) }}><summary className="mono">Casing drawing of {w.id}</summary>
      {st.status === 'ready' ? <CasingView data={st.data} w={w} /> : st.status === 'error' ? <p className="mono fl-note fl-err" role="alert">The casing drawing did not load ({st.message}).</p> : <p className="mono fl-note" role="status">Loading the casing drawing…</p>}
    </details>)
}
