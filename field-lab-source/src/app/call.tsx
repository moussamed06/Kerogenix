// "You make the call": the reader reads the logs of F-12, chooses where to perforate, and then sees what Equinor chose and what the well produced.
// Every number is computed from the data files. The page makes no forecast for the reader's choice, and says so.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { LogSeries } from '../data/access'
import { BLOCK_M, blocksOf, CALL_TRACKS, CURVES, factsAt, gaps, jobsOf, lastOil, layerOf, length, MAX_BLOCKS, mean, oilOf, opensShown, overlap, parsePicks, picksText, shotsOn, spansOf, summary, widestGap, type CallSeries, type Span, type Summary } from '../data/call'
import type { CompletionDoc } from '../data/completion'
import { monthText, monthValues, runs, WELL_IDS, type FieldDoc } from '../data/field'
import { curvePath, niceTicks } from '../data/logs'
import { CLASS_TEXT, derive, REGISTRY, swatchFor, type Labelled } from '../data/meta'
import { useWellLogs } from './logs'
import { minus, type Lazy } from './layers'

const num = (v: number, d = 0) => minus(v.toLocaleString('en-US', { maximumFractionDigits: d }))
const pct = (v: number | null) => (v === null ? 'no value' : v > 0 && v < 0.005 ? 'less than 1%' : `${num(v * 100)}%`)
const val = (v: number | null, d = 0) => (v === null ? 'no value' : num(v, d))
const day = (d: string) => `${Number(d.slice(8))} ${monthText(d.slice(0, 7))}`
const spanText = ([a, b]: Span, d = 0) => `${num(a, d)} to ${num(b, d)} m`
const list = (s: string[]) => (s.length < 2 ? s.join('') : `${s.slice(0, -1).join(', ')} and ${s[s.length - 1]}`)
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

const LOG_REG: Record<string, 'logs_measured_f12' | 'logs_interpreted_f12'> = { gr: 'logs_measured_f12', rt: 'logs_measured_f12', 'phi-sw': 'logs_interpreted_f12', k: 'logs_interpreted_f12' }
const PX = 5.6, TW = 104, EW = 62 // pixels per metre (a 5 m block is 28 px high), width of a track, width of the Equinor column

function Strip({ s, layer, blocks, picks, toggle, shots }: { s: CallSeries; layer: Span; blocks: Span[]; picks: number[]; toggle: (i: number) => void; shots: { first: Span[]; later: Span[] } | null }) {
  const H = (layer[1] - layer[0]) * PX, y = (md: number) => (md - layer[0]) * PX, full = picks.length >= MAX_BLOCKS
  const ticks = niceTicks(layer[0], layer[1], 15).filter((t) => t > layer[0])
  const paths = useMemo(() => CALL_TRACKS.map((t) => t.curves.map((c) => curvePath(s[c.id as keyof CallSeries].depth, s[c.id as keyof CallSeries].values, c.scale, (x) => x * TW, y, layer).d)), [s, layer]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="fl-logs-scroll fl-call-strip" role="region" aria-label="The logs of F-12 with your blocks, scroll sideways for more tracks" tabIndex={0}>
      <div className="fl-logs-row">
        <fieldset className="fl-call-pick">
          <legend className="mono fl-log-t">Your blocks<span>from, in metres along the well</span></legend>
          <div style={{ height: H }}>
            {blocks.map((b, i) => { const on = picks.includes(i); return (
              <label key={i} className={'mono' + (on ? ' on' : '')} style={{ top: y(b[0]), height: (b[1] - b[0]) * PX }}>
                <input type="checkbox" checked={on} disabled={!!shots || (full && !on)} onChange={() => toggle(i)} aria-label={spanText(b)} />{num(b[0])}
              </label>) })}
          </div>
        </fieldset>
        <div className="fl-log-col" style={{ width: EW }}>
          <div className="fl-log-h"><p className="mono fl-log-t">Equinor<br />2008</p></div>
          <svg className="fl-log-svg" width={EW} height={H} viewBox={`0 0 ${EW} ${H}`} role="img" aria-labelledby="call-eq" data-call-equinor={shots ? 'shown' : 'hidden'}>
            <title id="call-eq">{shots ? `Equinor in 2008: ${shots.first.map((x) => spanText(x, 1)).join('; ')}. Added in 2014 (outlined): ${shots.later.map((x) => spanText(x, 1)).join('; ')}.` : 'Hidden until you have made your choice'}</title>
            <rect className="frame" x={0.5} y={0.5} width={EW - 1} height={H - 1} />
            {shots ? <>
              {shots.first.map(([a, b]) => <rect key={a} className="shot" x={12} width={EW - 24} y={y(a)} height={y(Math.min(b, layer[1])) - y(a)} />)}
              {shots.later.map(([a, b]) => <g key={a}><rect className="shot off" x={12} width={EW - 24} y={y(a) + 1} height={y(b) - y(a) - 2} /><text x={EW / 2} y={y((a + b) / 2) + 3} textAnchor="middle">2014</text></g>)}
            </> : <text className="axis" x={EW / 2} y={70} textAnchor="middle">hidden</text>}
          </svg>
        </div>
        {CALL_TRACKS.map((t, k) => { const c0 = t.curves[0], a = Math.log10(c0.scale.min), b = Math.log10(c0.scale.max); return (
          <div key={t.id} className="fl-log-col" style={{ width: TW }}>
            <div className="fl-log-h">
              <p className="mono fl-log-t">{t.title}</p>
              {t.curves.map((c) => <p key={c.id} className="mono fl-log-s"><i className={`crv-key ${c.style}`} aria-hidden="true" /> {c.id} {num(c.scale.min, 2)} to {num(c.scale.max, 1)}{c.id === 'GR' ? ' API' : c.id === 'RT' ? ' ohm.m' : c.id === 'KLOGH' ? ' mD' : ''}{c.scale.log ? ' (log)' : ''}</p>)}
              <p className="mono fl-cls" data-call-class><i className={swatchFor(REGISTRY[LOG_REG[t.id]])} aria-hidden="true" />{CLASS_TEXT[REGISTRY[LOG_REG[t.id]].class]}{REGISTRY[LOG_REG[t.id]].class === 'interpreted' ? ', Equinor' : ''}</p>
            </div>
            <svg className="fl-log-svg" width={TW} height={H} viewBox={`0 0 ${TW} ${H}`} role="img" aria-labelledby={`call-t-${t.id}`} data-call-track={t.id}>
              <title id={`call-t-${t.id}`}>{t.title} from {spanText(layer)} along the well. The table of averages below has the same information per block.</title>
              {(c0.scale.log ? Array.from({ length: Math.floor(b + 1e-9) - Math.ceil(a - 1e-9) + 1 }, (_, i) => (Math.ceil(a - 1e-9) + i - a) / (b - a)) : [0.25, 0.5, 0.75]).map((x) => <line key={x} className="grid" x1={x * TW} x2={x * TW} y1={0} y2={H} />)}
              {ticks.map((d) => <line key={d} className="grid" x1={0} x2={TW} y1={y(d)} y2={y(d)} />)}
              {picks.map((i) => <rect key={i} className="mine" x={0} width={TW} y={y(blocks[i][0])} height={(blocks[i][1] - blocks[i][0]) * PX} />)}
              <rect className="frame" x={0.5} y={0.5} width={TW - 1} height={H - 1} />
              {t.curves.map((c, n) => <path key={c.id} className={`crv ${c.style}`} d={paths[k][n]} />)}
            </svg>
          </div>) })}
      </div>
    </div>)
}

function BlockTable({ s, blocks, picks }: { s: CallSeries; blocks: Span[]; picks: number[] }) {
  return (
    <details className="fl-log-text"><summary className="mono">The logs as a table: averages per block</summary>
      <div className="fl-cas-t" role="region" aria-label="Averages per block" tabIndex={0}>
        <table className="fl-geo-t mono"><caption>Plain average of the samples in each block of {BLOCK_M} m. GR and RT are measured; PHIF, SW and KLOGH are interpreted by Equinor</caption>
          <thead><tr><th scope="col">Metres along the well</th><th scope="col">GR (API)</th><th scope="col">RT (ohm.m)</th><th scope="col">PHIF</th><th scope="col">SW</th><th scope="col">KLOGH (mD)</th><th scope="col">Chosen</th></tr></thead>
          <tbody>{blocks.map((b, i) => <tr key={i}><th scope="row">{num(b[0])} to {num(b[1])}</th><td>{val(mean(s.GR, [b]))}</td><td>{val(mean(s.RT, [b]), 1)}</td><td>{pct(mean(s.PHIF, [b]))}</td><td>{pct(mean(s.SW, [b]))}</td><td>{val(mean(s.KLOGH, [b]), 1)}</td><td>{picks.includes(i) ? 'yes' : 'no'}</td></tr>)}</tbody></table>
      </div>
    </details>)
}

const W = 420, CH = 180, ML = 40, MR = 12, MT = 34, MB = 22
/** The share of water in what F-12 produced, month by month, with the dates of the jobs. */
function WaterChart({ f, marks }: { f: FieldDoc; marks: { date: string; text: string }[] }) {
  const v = f.months.map((_, i) => monthValues(f, 'F-12', i).wct), n = f.months.length - 1
  const x = (i: number) => ML + (i / n) * (W - ML - MR), y = (a: number) => MT + (1 - a) * (CH - MT - MB)
  return (
    <figure className="fl-sc-fig">
      <figcaption className="mono"><i className={swatchFor(REGISTRY.water_cut)} aria-hidden="true" /> F-12: water as a share of oil and water produced, by month. {CLASS_TEXT.measured}; volumes per well are allocated.</figcaption>
      <svg className="fl-sc-svg fl-call-chart" viewBox={`0 0 ${W} ${CH}`} width="100%" role="img" aria-labelledby="call-wc">
        <title id="call-wc">Share of water in the production of F-12, {monthText(f.months[0])} to {monthText(f.months[n])}. The text below gives the values around each job.</title>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => <g key={t}><line className="grid" x1={ML} x2={W - MR} y1={y(t)} y2={y(t)} /><text className="tick" x={ML - 5} y={y(t) + 3} textAnchor="end">{num(t * 100)}%</text></g>)}
        {f.months.map((m, i) => (m.endsWith('-01') ? <g key={m}><line className="grid" x1={x(i)} x2={x(i)} y1={MT} y2={CH - MB} /><text className="tick" x={x(i)} y={CH - 7} textAnchor="middle">{m.slice(0, 4)}</text></g> : null))}
        <rect className="frame" x={ML} y={MT} width={W - ML - MR} height={CH - MT - MB} />
        {marks.map((m) => { const i = f.months.indexOf(m.date.slice(0, 7)) + Number(m.date.slice(8)) / 31 - 0.5; return <g key={m.date}><line className="job" x1={x(i)} x2={x(i)} y1={MT - 6} y2={CH - MB} /><text x={x(i)} y={MT - 12} textAnchor={i < 12 ? 'start' : 'middle'}>{m.text}</text></g> })}
        {runs(v).map((r) => (r.length === 1 ? <circle key={r[0][0]} className="dot meas" cx={x(r[0][0])} cy={y(r[0][1])} r={2} /> : <path key={r[0][0]} className="crv meas" d={'M' + r.map(([i, a]) => `${x(i).toFixed(1)} ${y(a).toFixed(1)}`).join('L')} />))}
      </svg>
    </figure>)
}

function Result({ s, f, c, layer, mine, link }: { s: CallSeries; f: FieldDoc; c: CompletionDoc['wells'][number]; layer: Span; mine: Span[]; link: string }) {
  const first = shotsOn(c, true), later = shotsOn(c, false), eq = spansOf(first), both = length(overlap(mine, eq)), gap = widestGap(eq), closed = gaps(layer, eq)
  const you = summary(s, mine, layer), them = summary(s, eq, layer), all = summary(s, [layer], layer), jobs = jobsOf(f, c), start = factsAt(f, c, '2008-03'), rise = factsAt(f, c, '2009-12'), end = factsAt(f, c, lastOil(f, 'F-12'))
  const inGap = length(overlap(mine, [gap])), top = length(overlap(mine, spansOf(later))), kLate = mean(s.KLOGH, spansOf(later)), total = oilOf(f, 'F-12'), field = WELL_IDS.reduce((n, w) => n + oilOf(f, w), 0)
  const row = (name: string, get: (x: Summary) => string) => <tr><th scope="row">{name}</th><td>{get(you)}</td><td>{get(them)}</td><td>{get(all)}</td></tr>
  return (
    <div className="fl-call-res">
      <h4>Your choice beside theirs</h4>
      <p className="serif">On {day(first[0].date)} Equinor shot {COUNT[first.length]} intervals, {num(them.metres, 1)} m in all. {both > 0.05 ? <>You and they opened the same rock over <b>{num(both, 1)} m</b>.</> : <>None of your blocks overlaps theirs.</>}</p>
      <div className="fl-cas-t" role="region" aria-label="Your choice and Equinor’s, compared" tabIndex={0}>
        <table className="fl-geo-t mono" data-call-table><caption>Averages of the logs over the chosen metres. {CLASS_TEXT.interpreted}, except the gamma ray, which is measured</caption>
          <thead><tr><th scope="col">Reading</th><th scope="col">You</th><th scope="col">Equinor, 2008</th><th scope="col">Whole Hugin layer</th></tr></thead>
          <tbody>
            {row('Metres', (x) => num(x.metres, 1))}
            {row('Gamma ray, GR (API)', (x) => val(x.gr))}
            {row('Porosity, PHIF', (x) => pct(x.phif))}
            {row('Water in the pores, SW', (x) => pct(x.sw))}
            {row('Permeability, KLOGH (mD)', (x) => val(x.k))}
            {row('Share of the layer’s flow capacity (permeability × metres)', (x) => pct(x.share))}
          </tbody></table>
      </div>
      <p className="serif">The table compares the rock right beside the holes. It is not the share of the oil that the well can reach: oil also moves through the rock to holes above or below. And the well is slanted, so these metres are more than the thickness of the layer.</p>
      <h4>What stands out</h4>
      <p className="serif">On the logs, the most permeable rock is where Equinor did <b>not</b> shoot. The rock it opened averages {val(them.k)} mD, the rock it left closed {val(mean(s.KLOGH, closed))} mD. The longest closed stretch, {spanText(gap, 1)}, averages {val(mean(s.KLOGH, [gap]))} mD with only {pct(mean(s.SW, [gap]))} water in its pores. {inGap > 0.05 ? <>You opened {num(inGap, 1)} m of it.</> : <>You left it closed too.</>}</p>
      <p className="serif">The five separate intervals come from one record, Equinor’s perforation file; the daily report gives only one span, 3,130 to 3,281 m. The records we have do not say why the holes went there. That is a question to argue about, not a mistake to correct: the team may have known things these logs do not show.</p>
      <h4>What the well then did</h4>
      <WaterChart f={f} marks={[{ date: first[0].date, text: 'First holes' }, ...jobs.map((j) => ({ date: j.date, text: j.added.length ? 'Plug, new interval' : 'Plug' }))]} />
      <ol className="serif fl-call-story">
        <li><b>{monthText(start.month)}, the first full month:</b> {val(start.rate)} Sm³ of oil a day and {pct(start.wct)} water.</li>
        <li><b>{monthText(rise.month)}:</b> water has reached {pct(rise.wct)}. The oil rate is {val(rise.rate)} Sm³ a day.</li>
        {jobs.map((j) => <li key={j.date} data-job={j.date}><b>{day(j.date)}:</b> {j.added.length
          ? <>a second plug in the pipe, at {num(j.plug)} m, also closes the interval from {list(j.shut.map((x) => spanText([x.top, x.base], 1)))}. Of the intervals of 2008 only the top one stays open. On the same day {list(j.added.map((x) => spanText([x.top, x.base], 1)))} is shot, at the very top of the layer. It averages {val(kLate)} mD and had been left closed in 2008.</>
          : <>a plug in the pipe, at {num(j.plug)} m, closes the lower {COUNT[j.shut.length]} intervals.</>} Water was {pct(j.before.wct)} in {monthText(j.before.month)} and {pct(j.after.wct)} in {monthText(j.after.month)}. Oil went from {val(j.before.rate)} to {val(j.after.rate)} Sm³ a day.{j.added.length > 0 && <> Do not credit one cause: the plug, the new holes and the choke (the valve that controls the flow) changed together. The choke went from {val(j.before.choke)}% to {val(j.after.choke)}% open, and the well stood still in December.</>}</li>)}
        <li><b>{monthText(end.month)}, the last month with oil:</b> water is back at {pct(end.wct)} and the oil is down to {val(end.rate)} Sm³ a day. F-12 had made {num(total / 1e6, 2)} million Sm³ in all, {pct(total / field)} of the oil in the field’s production file.</li>
      </ol>
      <p className="mono fl-note">Oil a day is the month’s volume divided by the time the well was open.</p>
      <p className="serif">{top > 0.05 ? <>Your blocks cover {num(top, 1)} m of that top interval. At Equinor it was opened more than six years later.</> : <>You left that top interval closed, as Equinor did in 2008.</>}</p>
      <h4>What would your choice have made?</h4>
      <p className="serif">We do not know, and this page will not guess. An honest answer needs a simulation of the whole reservoir with all its wells. The comparison above is about the rock, not about barrels.</p>
      <h4>Questions to argue about</h4>
      <ol className="serif fl-call-story">
        <li>Water was pumped into this reservoir to push the oil. Which rock would that water run through first? Does that change your blocks?</li>
        <li>The lowest interval of 2008, {spanText(eq[eq.length - 1], 1)}, has {pct(mean(s.SW, [eq[eq.length - 1]]))} water in its pores on the logs, more than any other interval of that year. Would you have opened it?</li>
        <li>Holes can be added later, but not taken back without a plug. What would you leave for later?</li>
      </ol>
      <p className="mono fl-note"><a href={link}>A link to this choice</a>. It opens with the answer shown.</p>
    </div>)
}

type Got = { s: CallSeries }
export interface Choice { picks: number[]; shown: boolean }
interface Props { shots: Lazy<Labelled<CompletionDoc>>; /** The choice made before the panel was closed, or null. */ kept: Choice | null; keep: (c: Choice) => void; close: () => void }
/** The frame: it stands from the first click, also while the field data is still loading. */
export function CallPanel({ field, close, ...rest }: Props & { field: Lazy<Labelled<FieldDoc>> }) {
  return (
    <section className="fl-call" id="call-panel" aria-labelledby="call-h">
      <div className="fl-call-top">
        <h2 id="call-h" tabIndex={-1}>You make the call: where would you shoot?</h2>
        <button type="button" className="btn" onClick={close}>Close</button>
      </div>
      <p className="serif">It is early 2008. Well F-12 is drilled and lined with steel, so no oil can get in yet. Holes have to be shot through the pipe, and you decide where. You see real logs of the well through the Hugin sandstone, the rock that holds the oil, and what Equinor worked out from them.</p>
      {field.status === 'ready' ? <Exercise field={field.data} {...rest} /> : field.status === 'error' ? <p className="mono fl-note fl-err" role="alert">The exercise did not load ({field.message}).</p> : <p className="mono fl-note" role="status">Loading the well…</p>}
    </section>)
}
function Exercise({ field, shots, kept, keep }: Omit<Props, 'close'> & { field: Labelled<FieldDoc> }) {
  const f = field.value, layer = useMemo(() => layerOf(f.wells.find((w) => w.id === 'F-12')!), [f]), blocks = useMemo(() => blocksOf(layer), [layer])
  const params = useMemo(() => new URLSearchParams(location.search), [])
  const [picks, setPicks] = useState<number[]>(() => kept?.picks ?? parsePicks(params.get('picks'), blocks.length)), [shown, setShown] = useState(() => kept?.shown ?? opensShown(params.get('call'), picks)), [msg, setMsg] = useState('')
  useEffect(() => keep({ picks, shown }), [picks, shown]) // eslint-disable-line react-hooks/exhaustive-deps
  const link = useMemo(() => { const q = new URLSearchParams(params); q.set('call', '2'); q.delete('picks'); return `?${q}&picks=${picksText(picks)}` }, [params, picks])
  const { meta, series, load } = useWellLogs('F-12'), ready = meta.status === 'ready', res = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (ready) load([...CURVES]) }, [ready]) // eslint-disable-line react-hooks/exhaustive-deps
  const bad = meta.status === 'error' ? meta.message : CURVES.map((c) => series[c]).find((x) => x?.status === 'error')?.message ?? (shots.status === 'error' ? shots.message : null)
  const got = useMemo((): Got | null => {
    const l = CURVES.map((c) => series[c]); if (!l.every((x) => x?.status === 'ready')) return null
    const parts = l.map((x) => (x as { data: Labelled<LogSeries> }).data)
    // derive() refuses to file the averages above the class of the logs they come from
    const d = derive('interval_averages', (...v: LogSeries[]) => Object.fromEntries(CURVES.map((c, i) => [c, v[i]])) as unknown as CallSeries, ...parts)
    return { s: d.value }
  }, [series])
  const c = shots.status === 'ready' ? shots.data.value.wells.find((w) => w.id === 'F-12')! : null
  const mine = picks.map((i) => blocks[i]), m = length(mine), theirs = c ? { first: spansOf(shotsOn(c, true)), later: spansOf(shotsOn(c, false)) } : null
  const shoot = () => { if (!picks.length) { setMsg('Choose at least one block first.'); return } setMsg(''); setShown(true); setTimeout(() => res.current?.focus(), 0) }
  if (bad) return <p className="mono fl-note fl-err" role="alert">The exercise did not load ({bad}).</p>
  if (!got || !theirs || !c) return <p className="mono fl-note" role="status">Loading the logs of F-12…</p>
  return (
    <div className={'fl-call-g' + (shown ? ' shown' : '')}>
      {!shown && <div className="fl-call-intro">
        <h3 ref={res} tabIndex={-1}>Your turn</h3>
        <p className="serif">Tick the blocks you would open, then press the button “Shoot, and show me”. You have {MAX_BLOCKS} blocks of {BLOCK_M} m, which is about as many metres as Equinor shot. You do not have to use them all.</p>
        <dl className="fl-call-how">{CALL_TRACKS.map((t) => <div key={t.id}><dt className="mono">{t.title}</dt><dd className="serif">{t.how}</dd></div>)}</dl>
        <p className="mono fl-note fl-call-narrow">The four tracks do not fit on a narrow screen: scroll them sideways.</p>
      </div>}
      <Strip s={got.s} layer={layer} blocks={blocks} picks={picks} shots={shown ? theirs : null} toggle={(i) => { setMsg(''); setPicks((p) => (p.includes(i) ? p.filter((k) => k !== i) : p.length < MAX_BLOCKS ? [...p, i].sort((a, b) => a - b) : p)) }} />
      <div className="fl-call-side">
        {shown && <h3 ref={res} tabIndex={-1}>What happened</h3>}
        <p className="serif" role="status" data-call-count><b>{picks.length} of {MAX_BLOCKS} blocks, {num(m, 1)} m.</b>{!shown && picks.length >= MAX_BLOCKS && ' All used: take one away to move it.'}{msg && ` ${msg}`}</p>
        <div className="fl-ctl">
          {shown ? <button type="button" className="btn p" onClick={() => { setShown(false); setTimeout(() => res.current?.focus(), 0) }}>Change my choice</button>
            : <><button type="button" className="btn p" onClick={shoot}>Shoot, and show me</button><button type="button" className="btn" onClick={() => { setPicks([]); setMsg('') }}>Clear</button></>}
        </div>
        {shown && <Result s={got.s} f={f} c={c} layer={layer} mine={mine} link={link} />}
      </div>
      <div className="fl-call-foot">
        <BlockTable s={got.s} blocks={blocks} picks={picks} />
        <p className="mono fl-note">Depths are metres along the well from the drill floor. The limit of {MAX_BLOCKS} blocks is a rule of this exercise. Equinor was called StatoilHydro in 2008. Sources: {REGISTRY.interval_averages.attribution} Logs, daily reports, perforation file and production file.</p>
      </div>
    </div>)
}
