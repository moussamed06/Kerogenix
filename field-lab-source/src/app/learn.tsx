// G5: the guided tour "From reservoir to tanker", the component cards, the three check questions, and the Sources panel made from the registry.
import { useEffect, useRef, useState } from 'react'
import { CARDS, FIELD_PAGE, termText } from '../data/cards'
import type { WellId } from '../data/field'
import { CLASS_TEXT, CLASSES, INTERNAL, LICENCES, REGISTRY, swatchFor, type Meta, type PropertyId } from '../data/meta'
import type { LayerId } from './layers'

/** What a tour step asks the lab to show. Anything left out goes back to its default, so steps can be taken in any order. */
export interface Stage { view: 'overview' | 'surface' | 'subsurface' | 'reservoir' | 'ship'; sel: string; well?: WellId; who?: WellId | 'field'; layers?: LayerId[]; ve?: number; panel?: 'logs' | 'production'; month?: string }
export interface Step { id: string; title: string; text: string; look: string; reg: PropertyId; stage: Stage }
export const TOUR: readonly Step[] = [
  { id: 'rock', title: 'The oil starts in sandstone', reg: 'top_hugin_surface', stage: { view: 'reservoir', sel: 'surface' },
    text: 'The Hugin Formation is sand from an ancient coast, now rock, about 2.8 km below the sea. Oil sat in the tiny spaces between its grains.', look: 'The coloured surface is the top of that rock. Orange parts are higher, blue parts deeper.' },
  { id: 'thickness', title: 'How much rock is there?', reg: 'hugin_thickness_gross', stage: { view: 'reservoir', sel: 'thickness', layers: ['thickness'] },
    text: 'The distance from the top to the bottom of the formation changes from place to place. More rock can hold more oil, if it is good rock.', look: 'The colours now show that distance. Pink marks places where the two mapped surfaces cross.' },
  { id: 'log', title: 'What the well measured', reg: 'logs_measured_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs' },
    text: 'Tools in the hole measured the rock along the well. Gamma ray is low in clean sand and high in shale.', look: 'The sleeve on well F-12 shows gamma ray. Dark blue is sand, yellow is shale. The well logs panel shows the same curve and others.' },
  { id: 'wells', title: 'Seven wells, one starting point', reg: 'field_wells', stage: { view: 'subsurface', sel: 'fieldwells', well: 'F-14' },
    text: 'The wells start a few metres apart on the seabed and bend away to reach different parts of the reservoir.', look: 'Orange wells produce and blue wells inject, in the month on the slider. The white one, F-14, is selected.' },
  { id: 'perforations', title: 'Where the oil gets in', reg: 'perforation_shots', stage: { view: 'reservoir', sel: 'perfs', well: 'F-14' },
    text: 'A finished well is lined with steel. Holes are shot through the lining at the depth of the oil sand, and oil flows in through them.', look: 'Yellow marks the open intervals. The dark ones were shut off by a plug.' },
  { id: 'pressure', title: 'Keeping the pressure up', reg: 'production_monthly', stage: { view: 'subsurface', sel: 'fieldwells', well: 'F-4', who: 'field', panel: 'production' },
    text: 'Taking oil out lowers the pressure, and with it the flow. Volve pumped water into the reservoir through F-4 and F-5 to hold it up.', look: 'The arrows in F-4, drawn white, and in F-5, drawn blue, point down. The production panel shows how much water went in and what came out.' },
  { id: 'model', title: 'What the engineers’ model says', reg: 'sim_grid', stage: { view: 'reservoir', sel: 'simmodel', layers: ['sim'] },
    text: 'Between the wells, nobody can measure the pressure directly. Equinor built a computer model of the reservoir and tuned it to follow the wells. It follows some wells better than others.', look: 'Each block is one cell of that model, coloured by pressure. This is model output, not a measurement.' },
  { id: 'rig', title: 'Up to the rig', reg: 'rig_maersk_inspirer', stage: { view: 'surface', sel: 'rig' },
    text: 'What reaches the rig is a mix of oil, gas and water. The plant on deck separates them. The gas went to the nearby Sleipner A platform.', look: 'The boxes on deck stand for the plant. Their layout is schematic.' },
  { id: 'history', title: 'Eight years, month by month', reg: 'production_monthly', stage: { view: 'overview', sel: 'fieldwells', well: 'F-12', panel: 'production', month: '2008-06' },
    text: 'Production began in February 2008. Oil fell as water came through. New wells from 2013 on raised it again for a time.', look: 'Press “Play months” to watch wells appear, flow and stop.' },
  { id: 'ship', title: 'Off to market', reg: 'storage_vessel_navion_saga', stage: { view: 'ship', sel: 'vessel' },
    text: 'The oil was stored on the Navion Saga, and other tankers carried it away. The field closed in 2016 after about 10 million Sm³ of oil.', look: 'The ship’s length and width are real. Its position and the line to it are schematic.' },
]

export function Tour({ at, go, close, shown }: { at: number; go: (i: number) => void; close: () => void; shown: boolean }) {
  const s = TOUR[at], h = useRef<HTMLHeadingElement>(null), m = REGISTRY[s.reg]
  useEffect(() => { h.current?.focus({ preventScroll: true }) }, [at])
  return (
    <section className="fl-tour" id="tour" aria-labelledby="tour-h" onKeyDown={(e) => { if (e.key === 'Escape') close() }}>
      <p className="mono fl-note">From reservoir to tanker · Step {at + 1} of {TOUR.length}</p>
      <h2 id="tour-h" ref={h} tabIndex={-1}>{s.title}</h2>
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <p className="serif">{s.text}</p>
      {shown ? <p className="serif"><b>Look for:</b> {s.look}</p> : <p className="mono fl-note">This step points at the 3D view, which is off in drawing mode.</p>}
      <div className="fl-ctl">
        <button type="button" className="btn" disabled={at === 0} onClick={() => go(at - 1)}>Back</button>
        {at < TOUR.length - 1 ? <button type="button" className="btn p" onClick={() => go(at + 1)}>Next</button> : <button type="button" className="btn p" onClick={close}>Finish</button>}
        <button type="button" className="btn" onClick={close}>Leave tour</button>
      </div>
    </section>
  )
}

export function CardsPanel({ card, setCard, select }: { card: string; setCard: (id: string) => void; select: (sel: string) => void }) {
  const c = CARDS.find((x) => x.id === card) ?? CARDS[0]
  return (
    <section className="fl-simc" id="cards-panel" aria-labelledby="cards-h">
      <h2 id="cards-h" className="mono fl-h">Parts of the system</h2>
      <label className="mono fl-note fl-simk">Part <select value={c.id} onChange={(ev) => setCard(ev.target.value)}>{CARDS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <article className="fl-card" data-card={c.id}>
        <h3>{c.name}</h3>
        <h4 className="mono">What it is</h4><p className="serif">{c.what}</p>
        <h4 className="mono">Why it is there</h4><p className="serif">{c.why}</p>
        <h4 className="mono">How it works</h4><p className="serif">{c.how}</p>
        <h4 className="mono">At Volve</h4><p className="serif">{c.volve}</p>
        {c.regs.map((r) => <p key={r} className="mono fl-cls"><i className={swatchFor(REGISTRY[r])} aria-hidden="true" />{REGISTRY[r].name}: {CLASS_TEXT[REGISTRY[r].class]}</p>)}
        <p className="mono fl-note">Source: {c.source}.{c.source.toLowerCase().includes('field page') && <> <a href={FIELD_PAGE.url}>Read the field page</a>.</>}</p>
        <p className="mono fl-note">In the glossary: {c.terms.map((t, i) => <span key={t}>{i > 0 && ', '}<a href={`../glossary.html#${t}`}>{termText(t)}</a></span>)}</p>
        {c.sel && <button type="button" className="btn" onClick={() => select(c.sel!)}>Select it in the lab</button>}
      </article>
    </section>
  )
}

interface Question { id: string; q: string; options: string[]; right: number; why: string }
export const QUESTIONS: readonly Question[] = [
  { id: 'inject', q: 'Why did Volve pump water into the reservoir?', options: ['To hold the pressure up and push oil toward the producers', 'To cool the rock', 'To clean the wells'], right: 0,
    why: 'Taking oil out lowers the pressure. Water pumped in through F-4 and F-5 held it up.' },
  { id: 'wct', q: 'A well makes 200 Sm³ of oil and 600 Sm³ of water in a day. What is its water cut?', options: ['33%', '75%', '300%'], right: 1,
    why: 'Water cut is water divided by oil and water together: 600 ÷ (200 + 600) = 0.75.' },
  { id: 'model', q: 'The reservoir model shows 310 bar in a cell far from any well. What is that number?', options: ['A measurement', 'The geologist’s reading of a log', 'A calculated value that nobody has measured there'], right: 2,
    why: 'Away from the wells, pressure is not measured directly. This value comes from the model, so the lab marks it as simulated.' },
]
export function CheckPanel() {
  const [ans, setAns] = useState<Record<string, number>>({})
  return (
    <section className="fl-simc" id="check-panel" aria-labelledby="check-h">
      <h2 id="check-h" className="mono fl-h">Check yourself</h2>
      {QUESTIONS.map((q) => { const a = ans[q.id]; return (
        <fieldset key={q.id} className="fl-q" data-q={q.id}><legend className="serif">{q.q}</legend>
          {q.options.map((o, i) => <label key={o} className="fl-chk serif"><input type="radio" name={`q-${q.id}`} checked={a === i} onChange={() => setAns((s) => ({ ...s, [q.id]: i }))} />{o}</label>)}
          <p className="serif fl-ans" role="status">{a === undefined ? '' : <><b>{a === q.right ? 'Yes.' : 'Not quite.'}</b> {q.why}</>}</p>
        </fieldset>) })}
    </section>
  )
}

/** Everything the lab shows, by class, straight from the registry: nothing here is typed by hand. */
export function SourcesPanel() {
  const all = (Object.entries(REGISTRY) as [string, Meta][]).filter(([id]) => !INTERNAL.includes(id as PropertyId))
  return (
    <section className="fl-simc" id="sources-panel" aria-labelledby="src-h">
      <h2 id="src-h" className="mono fl-h">Sources and classes</h2>
      <p className="serif">Every value and shape in the lab is on this list, with where it comes from. The mark shows how far it can be trusted as data.</p>
      {CLASSES.map((k) => { const e = all.filter(([, m]) => m.class === k); return (
        <details key={k} className="fl-log-text" data-class={k}><summary className="mono">{CLASS_TEXT[k]} ({e.length})</summary>
          <ul className="fl-srcs">{e.map(([id, m]) => <li key={id} data-reg={id}><i className={swatchFor(m)} aria-hidden="true" /><span><b>{m.name}</b>{m.units !== 'none' && ` (${m.units})`}.{m.source.length > 0 && ` From: ${m.source.map((s) => s.dataset).join(', ')}.`} {m.note ?? ''} <span className="fl-credit">{m.attribution}</span></span></li>)}</ul>
        </details>) })}
      <h3 className="mono fl-h4">Licences</h3>
      <ul className="fl-srcs">{LICENCES.map((l) => <li key={l.name}><span><a href={l.url}>{l.name}</a>: {l.covers}.</span></li>)}</ul>
      <p className="mono fl-note">The same list is <a href="../sources.html#field-lab">on the site’s sources page</a>.</p>
    </section>
  )
}
