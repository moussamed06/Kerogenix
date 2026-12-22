// M2e: the well tours. Every depth, date and log value that a step states is compared with the data it comes from.
import { readdirSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { BUILD, READ, TOURS, type Step } from '../src/app/learn'
import { SEABED, topOf, shoe, type CasingWell } from '../src/data/casing'
import { closedBy, shotLength, type CompletionWell } from '../src/data/completion'
import { TRACKS } from '../src/data/logs'
import { REGISTRY } from '../src/data/meta'
import { CATALOG } from '../src/catalog'

const read = (f: string) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'))
const cas = (id: string): CasingWell => read('casing.json').wells.find((w: { id: string }) => w.id === id)
const com = (id: string): CompletionWell => read('completion.json').wells.find((w: { id: string }) => w.id === id)
const step = (l: readonly Step[], id: string) => l.find((s) => s.id === id)!
const m0 = (v: number) => Math.round(v).toLocaleString('en-US')

const dir = new URL('../data/logs/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL(readdirSync(dir).find((f) => f.startsWith('15_9-F-12.meta.'))!, dir), 'utf8'))
const arr = (f: string) => { const b = gunzipSync(readFileSync(new URL('../data/' + f, import.meta.url))); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
const at = (id: string, md: number) => { const c = meta.curves.find((x: { id: string }) => x.id === id), d = arr(meta.files.find((f: { tag: string }) => f.tag === c.file).depth.file), v = arr(c.data.file); let k = 0; d.forEach((x, i) => { if (Math.abs(x - md) < Math.abs(d[k] - md)) k = i }); return v[k] }

describe('guided tours', () => {
  it('has three tours whose steps point at things that exist', () => {
    expect(TOURS.map((t) => [t.id, t.steps.length])).toEqual([['field', 10], ['build', 8], ['logs', 7]])
    expect(READ.filter((s) => s.tryFirst).map((s) => s.id)).toEqual(['permeability']) // the step just before the one that gives the answer away
    expect(READ[READ.findIndex((s) => s.tryFirst) + 1].id).toBe('choice')
    expect(READ.map((s) => !!s.stage.log?.hideShots)).toEqual([true, true, true, true, true, true, false]) // the answer is on show only in the last step
    const months = read('field.json').months
    for (const t of TOURS) {
      expect(new Set(t.steps.map((s) => s.id)).size).toBe(t.steps.length)
      for (const s of t.steps) {
        expect(CATALOG[s.stage.sel], s.id).toBeDefined(); expect(REGISTRY[s.reg], s.id).toBeDefined()
        if (s.stage.month) expect(months).toContain(s.stage.month)
        if (s.stage.log) { expect(s.stage.panel).toBe('logs'); for (const k of s.stage.log.tracks) expect(TRACKS.map((x) => x.id)).toContain(k) }
      }
    }
  })
  it('F-14 pipes: sizes, depths and months are those of the casing records', () => {
    const s = cas('F-14').strings, t = (id: string) => step(BUILD, id).text
    expect(s.map((x) => x.date.slice(0, 7))).toEqual(['2007-11', '2007-12', '2008-05', '2008-05', '2008-06'])
    expect([s[0].hole_in, s[0].segments[0].od_in, s[1].segments[0].od_in, s[4].segments[0].od_in]).toEqual([36, 30, 20, 7])
    expect(t('conductor')).toContain(`${m0(shoe(s[0]))} m`); expect(t('surface')).toContain(`${m0(shoe(s[1]))} m`)
    expect(t('cement')).toContain(`${m0(shoe(s[2]))} m and ${m0(shoe(s[3]))} m`); expect([s[2].cement!.basis, s[3].cement!.basis]).toEqual(['theoretical', 'theoretical'])
    expect(t('liner')).toContain(`${m0(topOf(s[4]))} m`); expect(t('liner')).toContain(`${m0(shoe(s[4]))} m`); expect(s[4].kind).toBe('liner')
    expect(step(BUILD, 'cement').stage.figure!.mark).toEqual([s[2].cement!.top, s[3].hole_base])
  })
  it('F-14 completion: packer, valve, holes and plugs are those of the records', () => {
    const c = com('F-14'), t = (id: string) => step(BUILD, id).text, part = (k: string) => c.parts.find((p) => p.kind === k)!
    expect(c.tubing.landed).toBe('2008-06-27'); expect(c.tubing.od_in).toBe(7)
    expect(t('tubing')).toContain(`${m0(part('packer').top)} m`); expect(t('valve')).toContain(`${m0(part('valve').top)} m`); expect(part('gauge').top).toBeLessThan(part('packer').top)
    expect([c.shots.length, Math.round(shotLength(c))]).toEqual([6, 73])
    const days = c.shots.map((s) => s.date).sort(); expect([days[0], days[5]]).toEqual(['2008-07-05', '2008-07-09'])
    expect([...c.shots].sort((a, b) => a.date.localeCompare(b.date) || b.top - a.top)[0].top).toBe(Math.max(...c.shots.map((s) => s.top)))
    expect(c.barriers.map((b) => [b.top, b.date.slice(0, 7)])).toEqual([[3274.8, '2010-09'], [3040, '2012-01']])
    const by = c.shots.map((s) => closedBy(s, c)?.top ?? null); expect([by.filter((x) => x === 3274.8).length, by.filter((x) => x === 3040).length, by.filter((x) => x === null).length]).toEqual([3, 1, 2])
  })
  /** The numbers a step states, as printed. A number the data does not give fails the test, and so does one that the text leaves out. */
  const says = (l: readonly Step[], id: string, want: string[]) => {
    const s = step(l, id), got = `${s.text} ${s.look}`.match(/\d+(,\d{3})*(\.\d+)?%?/g) ?? []
    expect([...new Set(got)].sort(), id).toEqual([...new Set(want)].sort())
  }
  const MONTH = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const my = (d: string) => `${MONTH[+d.slice(5, 7)]} ${d.slice(0, 4)}`, n = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  it('F-14 tour: every number and month in the text comes from the records, step by step', () => {
    const s = cas('F-14').strings, c = com('F-14'), part = (k: string) => c.parts.find((p) => p.kind === k)!, od = (i: number) => n(s[i].segments[0].od_in)
    const y = (d: string) => d.slice(0, 4), has = (id: string, ...t: string[]) => { for (const x of t) expect(step(BUILD, id).text, id).toContain(x) }
    says(BUILD, 'conductor', ['14', y(s[0].date), n(s[0].hole_in!), od(0), n(shoe(s[0])), n(SEABED)]); has('conductor', my(s[0].date))
    says(BUILD, 'surface', [y(s[1].date), od(1), n(shoe(s[1]))]); has('surface', my(s[1].date))
    says(BUILD, 'cement', [y(s[2].date), n(shoe(s[2])), n(shoe(s[3]))]); has('cement', my(s[2].date), my(s[3].date))
    says(BUILD, 'liner', [od(4), n(topOf(s[4])), n(shoe(s[4]))])
    says(BUILD, 'tubing', [n(c.tubing.od_in!), String(+c.tubing.landed!.slice(8)), y(c.tubing.landed!), n(part('packer').top)]); has('tubing', my(c.tubing.landed!))
    says(BUILD, 'valve', [n(part('valve').top)])
    const d = c.shots.map((x) => x.date).sort(), lastDay = d[d.length - 1]
    says(BUILD, 'shots', [String(+d[0].slice(8)), String(+lastDay.slice(8)), y(d[0]), n(shotLength(c)), '14']); has('shots', `between ${+d[0].slice(8)} and ${+lastDay.slice(8)} ${my(d[0])}`, 'six intervals')
    says(BUILD, 'plugs', c.barriers.flatMap((b) => [n(b.top, b.top % 1 ? 1 : 0), y(b.date)]).concat('14')); for (const b of c.barriers) has('plugs', `${n(b.top, b.top % 1 ? 1 : 0)} m in ${my(b.date)}`)
  })
  it('F-14 tour: the marked depths are those of the parts it talks about', () => {
    const s = cas('F-14').strings, c = com('F-14'), part = (k: string) => c.parts.find((p) => p.kind === k)!, m = (id: string) => step(BUILD, id).stage.figure!.mark
    expect(m('conductor')).toEqual([topOf(s[0]), shoe(s[0])]); expect(m('surface')).toEqual([topOf(s[1]), shoe(s[1])]); expect(m('liner')).toEqual([topOf(s[4]), shoe(s[4])])
    expect(m('tubing')).toEqual([part('gauge').top, c.tubing.end]); expect(m('valve')).toEqual([part('valve').top, part('annulus').base])
    const low = Math.max(...c.shots.map((x) => x.base)); expect(m('shots')).toEqual([Math.min(...c.shots.map((x) => x.top)), low]); expect(m('plugs')).toEqual([Math.min(...c.barriers.map((b) => b.top)), low])
  })
  it('F-12 tour: every number in the text is the sample at its depth, step by step', () => {
    const has = (id: string, ...t: string[]) => { for (const x of t) expect(step(READ, id).text, id).toContain(x) }
    const pc = (id: string, md: number) => n(at(id, md) * 100) + '%'
    has('gr', `At 3,190 m the log reads ${n(at('GR', 3190))},`); says(READ, 'gr', ['3,190', n(at('GR', 3190))])
    has('shale', `At 3,290 m, just below the Hugin sand, the same curve reads ${n(at('GR', 3290))}.`); says(READ, 'shale', ['3,290', n(at('GR', 3290))])
    has('density', `at 3,190 m the density is ${n(at('RHOB', 3190), 2)} g/cm³. At 3,290 m it is ${n(at('RHOB', 3290), 2)},`)
    has('resistivity', `RT is ${n(at('RT', 3190))} ohm.m at 3,190 m but only ${n(at('RT', 3255), 1)} at 3,255 m`); says(READ, 'resistivity', ['3,190', '3,255', n(at('RT', 3190)), n(at('RT', 3255), 1)]); expect(at('VSH', 3255)).toBeGreaterThan(at('VSH', 3190))
    has('saturation', `At 3,190 m water fills ${pc('SW', 3190)} of the pore space, at 3,255 m ${pc('SW', 3255)}.`); says(READ, 'saturation', ['3,190', '3,255', pc('SW', 3190), pc('SW', 3255)])
    has('permeability', `at 3,190 m and 3,250 m: ${pc('PHIF', 3190)} and ${pc('PHIF', 3250)}.`, `calculated permeability is ${n(at('KLOGH', 3190))} mD at the first depth and ${n(at('KLOGH', 3250), 1)} at the second`)
    const shots = com('F-12').shots, first = shots.filter((x) => x.date.startsWith('2008-02')), late = shots.filter((x) => !first.includes(x))
    expect(first).toHaveLength(5); expect(late).toHaveLength(1)
    has('choice', `In ${my(first[0].date)} five intervals of F-12 were perforated between ${n(Math.min(...first.map((x) => x.top)))} and ${n(Math.max(...first.map((x) => x.base)))} m.`)
    expect(step(READ, 'choice').look).toContain(`The top block, ${n(late[0].top)} to ${n(late[0].base)} m, was added in ${late[0].date.slice(0, 4)}.`)
    expect(READ.every((x) => x.stage.log!.well === 'F-12')).toBe(true)
  })
  it('F-12 logs: the quoted readings are the samples at those depths', () => {
    const f = (v: number, d = 0) => v.toFixed(d)
    expect([f(at('GR', 3190)), f(at('GR', 3290))]).toEqual(['28', '84'])
    expect([f(at('RHOB', 3190), 2), f(at('RHOB', 3290), 2)]).toEqual(['2.17', '2.59'])
    expect([f(at('RT', 3190)), f(at('RT', 3255), 1)]).toEqual(['625', '3.3'])
    expect([f(at('SW', 3190) * 100), f(at('SW', 3255) * 100)]).toEqual(['4', '37'])
    expect([f(at('PHIF', 3190) * 100), f(at('PHIF', 3250) * 100)]).toEqual(['25', '23'])
    expect([f(at('KLOGH', 3190)), f(at('KLOGH', 3250), 1)]).toEqual(['913', '0.9']); expect(at('VSH', 3250)).toBeGreaterThan(at('VSH', 3190))
    const text = READ.map((s) => s.text).join(' '); for (const n of ['28', '84', '2.17', '2.59', '625', '3.3', '4%', '37%', '25%', '23%', '913', '0.9']) expect(text).toContain(n)
    const shot = com('F-12').shots.filter((s) => s.date.startsWith('2008-02')); expect(shot).toHaveLength(5)
    expect([m0(Math.min(...shot.map((s) => s.top))), m0(Math.max(...shot.map((s) => s.base)))]).toEqual(['3,131', '3,281'])
    expect(com('F-12').shots.some((s) => s.top <= 3190 && s.base >= 3190)).toBe(false)
  })
})
