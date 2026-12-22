// M2c: the completion drawing of one well: the tubing and its parts inside the casing, and a second drawing, closer up, of the perforated part.
// Depth is length along the well and to scale in both; widths and the height of small parts are drawn too large on purpose, and say so.
import { useState } from 'react'
import { loadCasing, loadCompletion } from '../data/access'
import { shoe, topOf, type CasingDoc, type CasingWell } from '../data/casing'
import { closedBy, completionMarks, metres, PART_TEXT, partDepth, shotLength, type CompletionDoc, type CompletionWell, type PartKind } from '../data/completion'
import { monthText, wellPoint, type FieldWell } from '../data/field'
import { CLASS_TEXT, REGISTRY, swatchFor, type Labelled } from '../data/meta'
import { spread } from './Drawing'
import { minus, useLazy, type Lazy } from './layers'

const day = (d: string) => `${Number(d.slice(8))} ${monthText(d.slice(0, 7))}`
const W = 400, T = 22, B = 14, CX = 108, SEABED = 146, TUB = 13
const half = (inch: number) => inch * 2.4 + 6

/** One part of the string, drawn round the depth y. Shapes differ, so that no part is told by its colour alone. */
function Symbol({ kind, y, r }: { kind: PartKind; y: number; r: number }) {
  if (kind === 'packer' || kind === 'annulus') return <g className="pk">{[-1, 1].map((d) => <g key={d}><rect x={d < 0 ? CX - r : CX + TUB} y={y - 4} width={r - TUB} height={8} /><path d={`M${CX + d * TUB} ${y - 4}L${CX + d * r} ${y + 4}M${CX + d * TUB} ${y + 4}L${CX + d * r} ${y - 4}`} /></g>)}</g>
  if (kind === 'valve') return <g className="vl"><circle cx={CX} cy={y} r={7.5} /><line x1={CX - 7.5} x2={CX + 7.5} y1={y} y2={y} /></g>
  if (kind === 'gauge') return <path className="gg" d={`M${CX} ${y - 6}L${CX + 6} ${y}L${CX} ${y + 6}L${CX - 6} ${y}Z`} />
  if (kind === 'joint') return <g className="jt">{[-1, 1].map((d) => <rect key={d} x={CX + d * TUB - 3} y={y - 5} width={6} height={10} />)}</g>
  return <rect className="mn" x={CX + TUB} y={y - 5} width={6} height={10} />
}

/** The whole well: casing in grey, the tubing with its parts, and the span of the perforations. */
export function CompletionSvg({ c, cas, td, mark, note, prefix = '' }: { c: CompletionWell; cas: CasingWell; td: number; mark?: [number, number]; note?: string; prefix?: string }) {
  const H = 560, y = (md: number) => T + ((md - 100) / (td * 1.01 - 100)) * (H - T - B), id = `${prefix}com-${c.id.replace(' ', '')}`
  const lo = Math.min(...c.shots.map((s) => s.top)), hi = Math.max(...c.shots.map((s) => s.base))
  const ms = [...completionMarks(c), { md: (lo + hi) / 2, text: `Perforations, ${metres(lo)} to ${metres(hi)} m` }], ly = spread([y(SEABED), ...ms.map((m) => y(m.md))], 13.5, H - 6).slice(1)
  const inner = (md: number) => { const r = cas.strings.flatMap((s) => s.segments.filter((g) => md >= g.top && md <= g.base).map((g) => half(g.od_in))); return r.length ? Math.min(...r) : half(9.625) }
  const ticks = []; for (let d = 500; d < td; d += 500) ticks.push(d)
  return (
    <svg className="fl-sc-svg fl-cas fl-com" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={id} data-completion={c.id}>
      <title id={id}>Completion drawing of {c.id}. {ms.map((m) => m.text).join('; ')}. {mark ? `Marked in blue: ${note}.` : 'The tables below list the same depths.'}</title>
      {mark && <rect className="tour-mk" x={44} width={134} y={y(mark[0]) - 3} height={Math.max(8, y(mark[1]) - y(mark[0]) + 6)} />}
      {cas.strings.filter((s) => s.kind !== 'conductor').map((s) => s.segments.map((g, i) => { const a = i ? s.segments[i - 1].base : g.top, r = half(g.od_in)
        return <g key={s.date + s.name + g.od_in} className="old">{[-1, 1].map((d) => <g key={d}><line x1={CX + d * r} x2={CX + d * r} y1={y(a)} y2={y(g.base)} />{i > 0 && <line x1={CX + d * half(s.segments[i - 1].od_in)} x2={CX + d * r} y1={y(a)} y2={y(a)} />}</g>)}</g> }))}
      <rect className="tub" x={CX - TUB} width={2 * TUB} y={T} height={y(c.tubing.end) - T} />
      {[-1, 1].map((d) => <line key={d} className="tub-w" x1={CX + d * TUB} x2={CX + d * TUB} y1={T} y2={y(c.tubing.end)} />)}
      {c.parts.map((p) => { const m = (p.top + p.base) / 2; return <g key={p.kind} className={p.between ? 'unsure' : undefined}><Symbol kind={p.kind} y={y(m)} r={inner(m)} /></g> })}
      {c.shots.map((s) => [-1, 1].map((d) => <rect key={`${s.top}${d}`} className="sh" x={d < 0 ? CX - half(7) - 12 : CX + half(7)} width={12} y={y(s.top)} height={Math.max(1, y(s.base) - y(s.top))} />))}
      <line className="sea" x1={34} x2={188} y1={y(SEABED)} y2={y(SEABED)} /><text x={196} y={y(SEABED) + 3}>seabed, {SEABED} m</text>
      {ticks.map((d) => <g key={d}><line className="tick" x1={36} x2={42} y1={y(d)} y2={y(d)} /><text className="axis" x={33} y={y(d) + 3} textAnchor="end">{metres(d)}</text></g>)}
      <line className="tick" x1={42} x2={42} y1={T} y2={H - B} /><text className="axis" x={2} y={11}>m along the well</text>
      {ms.map((m, i) => <g key={m.text}><path className="lead" d={`M${CX + (i === ms.length - 1 ? half(7) + 14 : i === ms.length - 2 ? TUB + 2 : inner(m.md) + 2)} ${y(m.md)}L180 ${ly[i]}L192 ${ly[i]}`} /><text x={196} y={ly[i] + 3.5}>{m.text}</text></g>)}
    </svg>)
}

/** Closer up: every perforated interval with the month it was made, and the plugs and straddles set later. */
export function ShotsSvg({ c, td, mark, note, prefix = '' }: { c: CompletionWell; td: number; mark?: [number, number]; note?: string; prefix?: string }) {
  const items = [...c.shots.map((s) => ({ md: (s.top + s.base) / 2, text: `${metres(s.top, 1)} to ${metres(s.base, 1)} m, ${monthText(s.date.slice(0, 7))}`, end: 16 })),
    ...c.barriers.map((b) => ({ md: b.kind === 'plug' ? b.top : b.base, text: `${b.kind === 'plug' ? 'plug' : 'straddle'}, ${metres(b.top, 1)} m, ${monthText(b.date.slice(0, 7))}`, end: 0 }))].sort((a, b) => a.md - b.md)
  const H = Math.max(300, items.length * 17 + 70), lo = Math.min(...c.shots.map((s) => s.top)), hi = Math.max(...c.shots.map((s) => s.base)), pad = (hi - lo) * 0.05, step = hi - lo > 700 ? 200 : hi - lo > 300 ? 100 : 50
  const a = lo - pad, b = Math.min(td, hi + pad), y = (md: number) => T + ((md - a) / (b - a)) * (H - T - B), ly = spread(items.map((m) => y(m.md)), 14, H - 6), R = 20, id = `${prefix}sho-${c.id.replace(' ', '')}`
  const ticks = []; for (let d = Math.ceil(a / step) * step; d < b; d += step) ticks.push(d)
  return (
    <svg className="fl-sc-svg fl-cas fl-com" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-labelledby={id} data-shots={c.id}>
      <title id={id}>Perforated part of {c.id}, closer up: {c.shots.length} intervals and {c.barriers.length} later plugs or straddles. {mark ? `Marked in blue: ${note}.` : 'The table below lists them.'}</title>
      {mark && <rect className="tour-mk" x={CX - 42} width={84} y={y(mark[0]) - 3} height={Math.max(8, y(mark[1]) - y(mark[0]) + 6)} />}
      {[-1, 1].map((d) => <g className="pipe" key={d}><line x1={CX + d * R} x2={CX + d * R} y1={T} y2={H - B} /></g>)}
      {c.shots.map((s) => [-1, 1].map((d) => <rect key={`${s.top}${d}`} className={closedBy(s, c) ? 'sh shut' : 'sh'} x={d < 0 ? CX - R - 16 : CX + R + 1} width={15} y={y(s.top)} height={Math.max(2, y(s.base) - y(s.top) - 1)} />))}
      {c.barriers.map((p) => p.kind === 'plug' ? <rect key={p.top} className="plug" x={CX - R + 2} width={2 * R - 4} y={y(p.top) - 3.5} height={7} />
        : <g key={p.top}>{[-1, 1].map((d) => <rect key={d} className="plug" x={d < 0 ? CX - R + 2 : CX + R - 7} width={5} y={y(p.top) - 1} height={y(p.base) - y(p.top) + 2} />)}</g>)}
      {ticks.map((d) => <g key={d}><line className="tick" x1={36} x2={42} y1={y(d)} y2={y(d)} /><text className="axis" x={33} y={y(d) + 3} textAnchor="end">{metres(d)}</text></g>)}
      <line className="tick" x1={42} x2={42} y1={T} y2={H - B} /><text className="axis" x={2} y={11}>m along the well</text>
      {items.map((m, i) => <g key={m.text}><path className="lead" d={`M${CX + R + m.end + 2} ${y(m.md)}L170 ${ly[i]}L182 ${ly[i]}`} /><text x={186} y={ly[i] + 3.5}>{m.text}</text></g>)}
    </svg>)
}

const Key = ({ kind }: { kind: PartKind }) => <svg width="34" height="18" viewBox={`${CX - 30} 0 60 32`} aria-hidden="true" className="fl-cas fl-com"><rect className="tub" x={CX - TUB} width={2 * TUB} y={0} height={32} /><Symbol kind={kind} y={16} r={28} /></svg>

export function CompletionView({ data, casing, w }: { data: Labelled<CompletionDoc>; casing: CasingDoc; w: FieldWell }) {
  const c = data.value.wells.find((x) => x.id === w.id)!, cas = casing.wells.find((x) => x.id === w.id)!, td = Math.max(w.td_md_rkb_m, ...cas.strings.map(shoe)), t = c.tubing
  const below = (md: number) => { const p = wellPoint(w, md); return p ? minus(metres(-p[1])) : '–' }, liner = cas.strings.filter((s) => s.kind === 'liner').at(-1)!
  const planned = c.parts.some((p) => p.basis === 'planned drawing')
  const shut = c.shots.filter((s) => closedBy(s, c)).length, bases = [...new Set([t.basis, ...c.parts.map((p) => p.basis)])], notes = [...c.notes, ...c.parts.flatMap((p) => (p.note ? [`${PART_TEXT[p.kind].name}: ${p.note}`] : [])), ...c.shots.flatMap((s) => (s.note ? [`${metres(s.top, 1)} to ${metres(s.base, 1)} m: ${s.note}`] : []))]
  return (
    <>
      <figure className="fl-sc-fig">
        <figcaption className="mono"><i className={swatchFor(REGISTRY.completion_parts)} aria-hidden="true" /> {planned ? 'Planned depths, checked against the lengths run' : CLASS_TEXT.measured}. The tubing of {w.id} and its parts, inside the casing (thin lines), straightened out. Depths are to scale; <b>widths and small parts are drawn far too large</b>.</figcaption>
        <CompletionSvg c={c} cas={cas} td={td} />
      </figure>
      <ul className="fl-sc-key mono">{[...new Set(c.parts.map((p) => p.kind))].map((k) => <li key={k}><Key kind={k} /><span><b>{PART_TEXT[k].name}:</b> {PART_TEXT[k].what}.</span></li>)}</ul>
      <figure className="fl-sc-fig">
        <figcaption className="mono"><i className={swatchFor(REGISTRY.perforation_shots)} aria-hidden="true" /> {CLASS_TEXT.measured}. Closer up: where holes were shot through the steel liner of {w.id}, and when.{shut > 0 && ' Hollow marks: shut off later by a plug or a straddle.'}</figcaption>
        <ShotsSvg c={c} td={td} />
      </figure>
      <div className="fl-cas-t" tabIndex={0} role="region" aria-label={`Table of the parts of ${w.id}`}>
        <table className="fl-geo-t mono"><caption>{w.name}: the tubing and its parts. Depths in metres along the well from the drill floor.</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Depth</th><th scope="col">Below sea level</th><th scope="col">Known from</th></tr></thead>
          <tbody>
            {c.parts.map((p) => <tr key={p.kind}><th scope="row">{PART_TEXT[p.kind].name}</th><td>{partDepth(p)}</td><td>{p.between ? '–' : below(p.top)}</td><td>{p.basis}</td></tr>)}
            <tr><th scope="row">Lower end of the tubing</th><td>{t.about ? 'about ' : ''}{metres(t.end, 1)}</td><td>{below(t.end)}</td><td>{t.basis}</td></tr>
          </tbody></table></div>
      <div className="fl-cas-t" tabIndex={0} role="region" aria-label={`Table of the perforations of ${w.id}`}>
        <table className="fl-geo-t mono"><caption>{w.name}: {c.shots.length} perforated intervals, {metres(shotLength(c), 1)} m of pipe in all{shut > 0 && `; ${metres(shotLength(c, true), 1)} m not shut off before the well was plugged in 2016`}</caption>
          <thead><tr><th scope="col">From, m</th><th scope="col">To, m</th><th scope="col">Top below sea level</th><th scope="col">Shot on</th><th scope="col">Shut off later</th><th scope="col">Found in</th></tr></thead>
          <tbody>{c.shots.map((s) => { const b = closedBy(s, c); return <tr key={s.top}><th scope="row">{metres(s.top, 1)}</th><td>{metres(s.base, 1)}</td><td>{below(s.top)}</td><td>{day(s.date)}</td><td>{b ? `${b.kind} at ${metres(b.top, 1)} m, ${day(b.date)}` : 'no'}</td><td>{s.records.join(', ')}</td></tr> })}</tbody></table></div>
      <ul className="mono fl-note fl-cas-n">
        <li>Tubing: {t.od_in} inch steel pipe{t.lb_ft ? `, ${t.lb_ft} lb/ft, grade ${t.grade}` : '; weight and grade are not in the records'}. In place on {day(t.landed)}. Its lower end sits in the top of the 7 inch liner, which starts at {metres(topOf(liner), 1)} m.</li>
        {bases.map((b) => <li key={b}>“{b[0].toUpperCase() + b.slice(1)}”: {data.value.basis[b]}.</li>)}
        {c.barriers.length > 0 && <li>A plug shuts off everything below it. A straddle is a sleeve that covers one interval. The reports say that they were set; how well they sealed is not shown.</li>}
        <li>“Shut off later: no” means that the daily reports mention no plug or straddle over the interval.</li>
        {notes.map((n) => <li key={n}>{n}</li>)}
        <li>In 2016 the well was plugged for good and its tubing was pulled, in whole or in part. That is not drawn.</li>
      </ul>
      <p className="mono fl-note">Source: daily drilling reports, final well reports and the perforation file, Equinor, Volve data.</p>
    </>)
}

export function CompletionPanel({ w }: { w: FieldWell }) {
  const [open, setOpen] = useState(false), st: Lazy<Labelled<CompletionDoc>> = useLazy<Labelled<CompletionDoc>>(open, loadCompletion), cas: Lazy<Labelled<CasingDoc>> = useLazy<Labelled<CasingDoc>>(open, loadCasing)
  const bad = st.status === 'error' ? st.message : cas.status === 'error' ? cas.message : null
  return (
    <details className="fl-log-text" data-well-completion={w.id} onToggle={(e) => { if (e.target === e.currentTarget && e.currentTarget.open) setOpen(true) }}><summary className="mono">Completion drawing of {w.id}</summary>
      {st.status === 'ready' && cas.status === 'ready' ? <CompletionView data={st.data} casing={cas.data.value} w={w} /> : bad !== null ? <p className="mono fl-note fl-err" role="alert">The completion drawing did not load ({bad}).</p> : <p className="mono fl-note" role="status">Loading the completion drawing…</p>}
    </details>)
}
