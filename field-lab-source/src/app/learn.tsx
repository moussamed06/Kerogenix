// The guided tours ("Reservoir to tanker" from G5; "How a well is built" and "Reading the logs" from M2e), the component cards, the three check questions, and the Sources panel made from the registry.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { loadCasing, loadCompletion } from '../data/access'
import { CARDS, FIELD_PAGE, termText } from '../data/cards'
import { shoe, type CasingDoc } from '../data/casing'
import type { CompletionDoc } from '../data/completion'
import type { FieldWell, WellId } from '../data/field'
import { CLASS_TEXT, CLASSES, INTERNAL, LICENCES, REGISTRY, swatchFor, type Labelled, type Meta, type PropertyId } from '../data/meta'
import { CasingSvg } from './casing'
import { CompletionSvg, ShotsSvg } from './completion'
import { useLazy, type LayerId } from './layers'
import type { LogStage } from './logs'

/** A drawing of F-14 shown inside the tour box, with one stretch of depth marked. */
export interface Figure { kind: 'casing' | 'completion' | 'shots'; mark: [number, number]; note: string }
/** What a tour step asks the lab to show. Anything left out goes back to its default, so steps can be taken in any order. */
export interface Stage { view: 'overview' | 'surface' | 'subsurface' | 'reservoir' | 'ship'; sel: string; well?: WellId; who?: WellId | 'field'; layers?: LayerId[]; ve?: number; panel?: 'logs' | 'production'; month?: string; figure?: Figure; log?: LogStage }
export interface Step { id: string; title: string; text: string; look: string; reg: PropertyId; stage: Stage; /** The next step gives away the answer of "You make the call": offer the exercise first. */ tryFirst?: true }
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

const F14: Pick<Stage, 'sel' | 'well'> = { sel: 'fieldwells', well: 'F-14' }
/** M2e: every depth and date is in casing.json or completion.json (tests/tours.test.ts compares them). */
export const BUILD: readonly Step[] = [
  { id: 'conductor', title: 'Start with a wide pipe', reg: 'casing_strings', stage: { view: 'surface', ...F14, month: '2008-07', figure: { kind: 'casing', mark: [140.1, 196.8], note: 'the 30 inch pipe' } },
    text: 'In November 2007 a hole 36 inches wide was drilled just below the seabed at well F-14. A 30 inch steel pipe went in, down to 197 m. It keeps the loose seabed out of the hole.', look: 'The widest pipe, at the very top of the drawing. Depths are counted along the well from the drill floor, 146 m above the seabed.' },
  { id: 'surface', title: 'Then a narrower one', reg: 'casing_strings', stage: { view: 'subsurface', ...F14, month: '2008-07', figure: { kind: 'casing', mark: [138.9, 1076.9], note: 'the 20 inch pipe' } },
    text: 'The next hole is drilled through the first pipe, so it must be narrower. In December 2007 a 20 inch pipe was set at 1,077 m.', look: 'The small triangle at the lower end of the pipe. That end is called the shoe.' },
  { id: 'cement', title: 'Cement behind the steel', reg: 'cement_tops', stage: { view: 'subsurface', ...F14, month: '2008-07', figure: { kind: 'casing', mark: [1701, 2788], note: 'the cement behind the two pipes of May 2008' } },
    text: 'Two more pipes followed in May 2008, to 2,275 m and 2,784 m. Cement is pumped down inside each pipe and comes up behind it. It holds the pipe and stops fluids moving from one layer to another.', look: 'The hatched bands are cement. Behind these two pipes its top is a calculated depth, not a measured one.' },
  { id: 'liner', title: 'A liner through the oil sand', reg: 'casing_strings', stage: { view: 'reservoir', ...F14, month: '2008-07', figure: { kind: 'casing', mark: [2616, 3695], note: 'the 7 inch liner' } },
    text: 'The last pipe, 7 inches wide, does not reach back to the top. It starts at 2,616 m, inside the pipe above, and ends at 3,695 m. A pipe like this is called a liner. It crosses the Hugin sand.', look: 'The narrow pipe at the bottom, and the line marked Top Hugin.' },
  { id: 'tubing', title: 'The pipe the oil flows through', reg: 'completion_parts', stage: { view: 'subsurface', ...F14, month: '2008-07', figure: { kind: 'completion', mark: [2541.12, 2619.6], note: 'the gauge, the packer and the lower end of the tubing' } },
    text: 'The oil enters the liner, then flows up inside a separate 7 inch tubing, in place on 27 June 2008. A packer at 2,596 m seals the space around the tubing, so the oil does not touch the pipes above it.', look: 'The packer is the crossed box near the lower end. The diamond above it is a gauge that measures pressure and temperature.' },
  { id: 'valve', title: 'A valve that shuts by itself', reg: 'completion_parts', stage: { view: 'surface', ...F14, month: '2008-07', figure: { kind: 'completion', mark: [489.98, 516.48], note: 'the safety valve and the upper packer' } },
    text: 'At 490 m, below the seabed, sits the safety valve. It stays open only while it is held open from above. If that control is lost, it closes and the well is shut.', look: 'The circle with a line through it, near the top of the drawing.' },
  { id: 'shots', title: 'Making holes for the oil', reg: 'perforation_shots', stage: { view: 'reservoir', sel: 'perfs', well: 'F-14', month: '2008-07', figure: { kind: 'shots', mark: [3005, 3354.2], note: 'the six perforated intervals' } },
    text: 'The liner is solid steel, so holes are shot through it. F-14 got six intervals between 5 and 9 July 2008, 73 m of pipe in all, starting from the deepest.', look: 'The blocks beside the pipe, each with its depths and month.' },
  { id: 'plugs', title: 'Closing the lower part', reg: 'perforation_shots', stage: { view: 'reservoir', sel: 'perfs', well: 'F-14', month: '2012-03', figure: { kind: 'shots', mark: [3040, 3354.2], note: 'the part below the two plugs' } },
    text: 'A plug at 3,274.8 m in September 2010 shut off the three lowest intervals. Another at 3,040 m in January 2012 shut off one more. Two of the six stayed open above it.', look: 'Hollow blocks are shut off. Open “Production history” and choose F-14 to see its oil and water in those months.' },
]
/** M2e: the values quoted are the samples of the F-12 logs at the reading depth (tests/tours.test.ts compares them). */
export const READ: readonly Step[] = [
  { id: 'gr', title: 'Gamma ray: is it sand?', reg: 'logs_measured_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs', log: { well: 'F-12', md: 3190, tracks: [], hideShots: true } },
    text: 'A tool in the well records natural radioactivity. Shale has more of it than clean sand. At 3,190 m the log reads 28, a clean sand.', look: 'The blue line crosses the tracks at 3,190 m. The gamma ray curve swings to the left there.' },
  { id: 'shale', title: 'Gamma ray: more shale', reg: 'logs_measured_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs', log: { well: 'F-12', md: 3290, tracks: [], hideShots: true } },
    text: 'At 3,290 m, just below the Hugin sand, the same curve reads 84. More gamma ray usually means more shale. It is a hint, not proof: some sands are radioactive too.', look: 'The curve moves right at the blue line, below the mark Hugin Base.' },
  { id: 'density', title: 'Density and neutron: how much pore space?', reg: 'logs_measured_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs', log: { well: 'F-12', md: 3190, tracks: ['rhob-nphi'], hideShots: true } },
    text: 'Rock with more pores is lighter. In the sand at 3,190 m the density is 2.17 g/cm³. At 3,290 m it is 2.59, close to solid rock. The neutron curve responds to the fluid in the pores.', look: 'Compare the density at the two depths by moving the reading slider.' },
  { id: 'resistivity', title: 'Resistivity: oil or water?', reg: 'logs_measured_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs', log: { well: 'F-12', md: 3255, tracks: ['resistivity'], hideShots: true } },
    text: 'Salt water carries electric current and oil does not. RT is 625 ohm.m at 3,190 m but only 3.3 at 3,255 m, although both have pores. That points to more water in the deeper rock. Shale lowers the reading too, and there is more of it at 3,255 m.', look: 'RT drops a few metres above the blue line. The scale is logarithmic: each step is ten times more.' },
  { id: 'saturation', title: 'From measurement to interpretation', reg: 'logs_interpreted_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs', log: { well: 'F-12', md: 3255, tracks: ['resistivity', 'interpreted'], hideShots: true } },
    text: 'Equinor’s specialists turned these curves into porosity and water saturation. At 3,190 m water fills 4% of the pore space, at 3,255 m 37%. These numbers are calculated and depend on the method chosen.', look: 'SW, the dashed curve, moves right where RT moves left.' },
  { id: 'permeability', title: 'Pores are not enough', reg: 'logs_interpreted_f12', stage: { view: 'subsurface', sel: 'grpath', layers: ['gr'], panel: 'logs', log: { well: 'F-12', md: 3250, tracks: ['interpreted', 'klogh'], hideShots: true } },
    text: 'Permeability says how easily fluid moves. The porosity is much the same at 3,190 m and 3,250 m: 25% and 23%. Yet the calculated permeability is 913 mD at the first depth and 0.9 at the second, where there is more shale.', look: 'KLOGH falls by a thousand times while PHIF hardly moves.', tryFirst: true },
  { id: 'choice', title: 'Where the holes went', reg: 'perforation_shots', stage: { view: 'reservoir', sel: 'perfs', well: 'F-12', panel: 'logs', month: '2008-06', log: { well: 'F-12', md: 3170, tracks: ['resistivity', 'klogh'] } },
    text: 'In February 2008 five intervals of F-12 were perforated between 3,131 and 3,281 m. The very good sand near 3,190 m is not among them. The logs do not say why: engineers also weigh where water may come from and how the sands connect.', look: 'The column “Holes shot” beside the depth scale. The top block, 3,126 to 3,131 m, was added in 2014. Hollow blocks were shut off later.' },
]
export type TourId = 'field' | 'build' | 'logs'
export const TOURS: readonly { id: TourId; name: string; steps: readonly Step[] }[] = [
  { id: 'field', name: 'From reservoir to tanker', steps: TOUR },
  { id: 'build', name: 'How a well is built (F-14)', steps: BUILD },
  { id: 'logs', name: 'Reading the logs (F-12)', steps: READ },
]
/** Where a visitor is: which tour, and which step of it. */
export interface TourAt { tour: TourId; at: number }

function TourFigure({ f, w }: { f: Figure; w: FieldWell }) {
  const cas = useLazy<Labelled<CasingDoc>>(true, loadCasing), com = useLazy<Labelled<CompletionDoc>>(f.kind !== 'casing', loadCompletion)
  const bad = cas.status === 'error' ? cas.message : com.status === 'error' ? com.message : null
  if (bad !== null) return <p className="mono fl-note fl-err" role="alert">The drawing did not load ({bad}).</p>
  if (cas.status !== 'ready' || (f.kind !== 'casing' && com.status !== 'ready')) return <p className="mono fl-note" role="status">Loading the drawing…</p>
  const c = cas.data.value.wells.find((x) => x.id === w.id)!, td = Math.max(w.td_md_rkb_m, ...c.strings.map(shoe)), k = com.status === 'ready' ? com.data.value.wells.find((x) => x.id === w.id)! : null
  return (
    <figure className="fl-sc-fig fl-tour-fig" data-figure={f.kind}>
      <figcaption className="mono fl-note">Marked in blue: {f.note}. Depth is to scale; widths are drawn far too wide.</figcaption>
      {f.kind === 'casing' ? <CasingSvg c={c} td={td} hugin={w.picks.find((p) => p.surface === 'top')?.md_rkb_m ?? null} mark={f.mark} note={f.note} prefix="tour-" />
        : f.kind === 'completion' ? <CompletionSvg c={k!} cas={c} td={td} mark={f.mark} note={f.note} prefix="tour-" /> : <ShotsSvg c={k!} td={td} mark={f.mark} note={f.note} prefix="tour-" />}
    </figure>)
}

export function Tour({ tour, at, go, close, exercise, shown, wells = null, children }: { tour: TourId; at: number; go: (i: number) => void; close: () => void; exercise: () => void; shown: boolean; wells?: FieldWell[] | null; children?: ReactNode }) {
  const t = TOURS.find((x) => x.id === tour)!, TOUR = t.steps, s = TOUR[at], w = wells?.find((x) => x.id === s.stage.well), h = useRef<HTMLHeadingElement>(null), m = REGISTRY[s.reg]
  useEffect(() => { h.current?.focus({ preventScroll: true }) }, [tour, at])
  return (
    <section className="fl-tour" id="tour" aria-labelledby="tour-h" onKeyDown={(e) => { if (e.key === 'Escape') close() }}>
      <p className="mono fl-note">{t.name} · Step {at + 1} of {TOUR.length}</p>
      <h2 id="tour-h" ref={h} tabIndex={-1}>{s.title}</h2>
      <p className="mono fl-cls"><i className={swatchFor(m)} aria-hidden="true" />{CLASS_TEXT[m.class]}</p>
      <p className="serif">{s.text}</p>
      {shown || s.stage.figure || s.stage.log ? <p className="serif"><b>Look for:</b> {s.look}</p> : <p className="mono fl-note">This step points at the 3D view, which is off in drawing mode.</p>}
      <div className="fl-ctl">
        <button type="button" className="btn" disabled={at === 0} onClick={() => go(at - 1)}>Back</button>
        {at < TOUR.length - 1 ? <button type="button" className="btn p" onClick={() => go(at + 1)}>Next</button> : <button type="button" className="btn p" onClick={close}>Finish</button>}
        <button type="button" className="btn" onClick={close}>Leave tour</button>
      </div>
      {s.tryFirst && <><p className="serif">The next step tells where Equinor shot the holes. You can choose for yourself first.</p><button type="button" className="btn fl-drawbtn" id="tour-call" onClick={exercise}>Try it: where would you shoot?</button></>}
      {s.stage.figure && w && <TourFigure f={s.stage.figure} w={w} />}
      {children}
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
