// The figures beside the picture: the pressure and temperature strip, emissions at each stop, and the parts of one barrel.
import { BARREL, BEFORE, EMISSIONS, STRIP, at, type Range, type Segment } from './facts'
import { lang, T } from './i18n'
import type { Route } from './routes'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e }
const link = (s: readonly [string, string], text = T('Source')) => { const a = el('a', '', text); a.href = s[1]; a.target = '_blank'; a.rel = 'noopener'; a.title = s[0]; return a }
const format = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-latn' : lang)
export const num = (v: number) => format.format(v)
export const amount = (r: Range, unit: string) => (r.air ? T('close to the pressure of the air') : r.one ? `${num(r.hi)} ${lang === 'ar' ? '\u200e' : ''}${unit}` : r.lo === undefined ? T('up to {b} {unit}', { b: num(r.hi), unit }) : T('{a} to {b} {unit}', { a: num(r.lo), b: num(r.hi), unit }))

// ---- pressure and temperature: two small charts on the time axis of the story, each with its own scale -----------------
interface Gauge { key: 'p' | 't'; name: string; unit: string; ticks: number[]; y: (v: number) => number }
const log = (a: number, b: number, shift = 0) => (v: number) => (Math.log(Math.max(a, v + shift)) - Math.log(a)) / (Math.log(b) - Math.log(a))
export const GAUGES: Gauge[] = [{ key: 'p', name: 'Pressure', unit: 'bar', ticks: [1, 100], y: log(0.01, 1000) }, { key: 't', name: 'Temperature', unit: '°C', ticks: [0, 1000], y: log(173, 2400, 273) }]
export class Strip {
  private rows: { value: HTMLElement; where: HTMLElement; plot: HTMLElement; now: HTMLElement; bars: HTMLElement[]; last: Range | null | undefined }[] = []; private r!: Route
  constructor(private box: HTMLElement) { for (const g of GAUGES) { const row = el('div', 'gauge'), text = el('div', 'read'), value = el('b'), where = el('small'), plot = el('div', 'plot'), now = el('i', 'now'); text.append(el('span', '', T(g.name)), value, where); row.append(text, plot); box.append(row); this.rows.push({ value, where, plot, now, bars: [], last: undefined }) } }
  draw(r: Route) {
    this.r = r; GAUGES.forEach((g, i) => {
      const w = this.rows[i]; w.plot.textContent = ''; w.last = undefined; for (const t of g.ticks) { const l = el('span', 'tick', `${num(t)} ${g.unit}`); l.style.bottom = `${g.y(t) * 100}%`; w.plot.append(l) }
      w.bars = STRIP[r.id][g.key].map((k) => { const b = el('i', k.lo === undefined ? 'open' : ''), x0 = r.secondsAt(k.from) / r.total, x1 = r.secondsAt(k.to) / r.total, y0 = k.lo === undefined ? 0 : g.y(k.lo), y1 = k.air ? 0.02 : g.y(k.hi); b.style.cssText = `left:${x0 * 100}%;width:${(x1 - x0) * 100}%;bottom:${y0 * 100}%;height:${(y1 - y0) * 100}%`; w.plot.append(b); return b }); w.plot.append(w.now)
    })
  }
  /** Line the charts up with the slider below them. */
  fit(bar: HTMLElement, scrub: HTMLElement) { const a = bar.getBoundingClientRect(), b = scrub.getBoundingClientRect(), l = b.left - a.left + 8; this.box.classList.toggle('tall', l < 180); this.box.style.setProperty('--l', `${l}px`); this.box.style.setProperty('--w', `${b.width - 16}px`) }
  at(u: number) {
    const x = (this.r.secondsAt(u) / this.r.total) * 100; GAUGES.forEach((g, i) => {
      const w = this.rows[i], list = STRIP[this.r.id][g.key], k = at(list, u) ?? null; w.now.style.left = `${x}%`; if (k === w.last) return; w.last = k; w.bars.forEach((b, j) => b.classList.toggle('on', list[j] === k))
      w.value.textContent = k ? amount(k, g.unit) : '–'; w.where.textContent = ''; w.where.append(el('span', '', k ? T(k.where) : T('No single typical figure here'))); if (k?.source) w.where.append(link(k.source))
    })
  }
}

// ---- emissions -----------------------------------------------------------------------------------------------------
export class Emit {
  private text = el('p', 'say'); private src = el('small'); private share = el('div', 'share'); private parts = el('ul'); private title = el('p', 'sub'); private r!: Route; private last = -1
  constructor(box: HTMLElement) { box.append(el('h2', '', T('Emissions')), this.text, this.src, this.share, this.title, this.parts) }
  draw(r: Route) {
    this.r = r; this.last = -1; const b = BEFORE[r.id === 'gas' ? 'gas' : 'oil'], most = Math.max(...b.parts.map((p) => p[2])); this.share.textContent = this.parts.textContent = ''
    for (const [name, v, seg] of [['Before use', b.share, 'before'], ['Burning it', 100 - b.share, 'burn']] as const) { const d = el('div', '', `${T(name)} ${num(v)} %`); d.dataset.seg = seg; d.style.flexGrow = String(v); this.share.append(d) }
    this.title.textContent = T(b.title) + ' '; this.title.append(link(b.partSource))
    for (const [seg, name, v, shown] of b.parts) { const li = el('li'), i = el('i'); li.dataset.seg = seg; i.style.width = `${(v / most) * 100}%`; li.append(el('span', '', T(name)), el('b', '', T(shown)), i); this.parts.append(li) }
  }
  at(u: number) {
    const n = Math.min(this.r.n - 1, Math.floor(u)); if (n === this.last) return; this.last = n; const e = EMISSIONS[this.r.id][n], big = (s: Segment) => (s === 'burn' ? 'burn' : s === 'none' ? '' : 'before')
    this.text.textContent = T(e.text); this.src.textContent = ''; if (e.source) this.src.append(link(e.source))
    for (const d of this.share.children as unknown as HTMLElement[]) d.classList.toggle('on', d.dataset.seg === big(e.seg)); for (const d of this.parts.children as unknown as HTMLElement[]) d.classList.toggle('on', e.seg !== 'none' && d.dataset.seg === e.seg)
  }
}

// ---- one barrel ----------------------------------------------------------------------------------------------------
export function barrel(box: HTMLElement) {
  const { parts, crude, total, source } = BARREL, l = el('ul')
  for (const [name, v, colour] of parts) { const li = el('li'), i = el('i'); i.style.cssText = `width:${(v / parts[0][1]) * 100}%;background:${colour}`; li.append(el('span', '', T(name)), el('b', '', `${num(Math.round((v / total) * 100))} %`), i); l.append(li) }
  const p = el('p', 'sub', T('Shares of the volume of all products, refineries in the United States, 2023. They got {total} gallons of products from {crude} gallons of crude oil: lighter products take more room. Other refineries make other shares.', { total: num(total), crude: num(crude) }) + ' '); p.append(link(source)); box.append(l, p)
}
