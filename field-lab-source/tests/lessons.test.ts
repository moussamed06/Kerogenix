// The printed lesson sheets (lessons/, written by scripts/lessons.py): their figures, worked out again here in other code, and their links.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { blocksOf, factsAt, gaps, layerOf, length, MAX_BLOCKS, mean, overlap, shotsOn, spansOf, widestGap, type Span } from '../src/data/call'
import type { CompletionWell } from '../src/data/completion'
import { cumulativeOil, WELL_IDS, type FieldDoc } from '../src/data/field'
import type { LogSeries } from '../src/data/logs'
import { TOURS } from '../src/app/learn'

const read = (f: string) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')), out = new URL('../../lessons/', import.meta.url)
const htm = (n: string) => readFileSync(new URL(n + '.html', out), 'utf8'), text = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&[lg]t;/g, '').replace(/\s+/g, ' ')
const rows = (h: string) => [...h.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((c) => c[1].replace(/<[^>]+>/g, '')))
const n = (v: number, d = 0) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }), pc = (v: number) => `${n(v * 100)}%`
const f = read('field.json') as FieldDoc, com = (id: string): CompletionWell => read('completion.json').wells.find((w: { id: string }) => w.id === id), cas = (id: string) => read('casing.json').wells.find((w: { id: string }) => w.id === id)
const dir = new URL('../data/logs/', import.meta.url), meta = JSON.parse(readFileSync(new URL(readdirSync(dir).find((x) => x.startsWith('15_9-F-12.meta.'))!, dir), 'utf8'))
const arr = (p: string) => { const b = gunzipSync(readFileSync(new URL('../data/' + p, import.meta.url))); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
const curve = (id: string) => { const m = meta.curves.find((x: { id: string }) => x.id === id); return { depth: arr(meta.files.find((x: { tag: string }) => x.tag === m.file).depth.file), values: arr(m.data.file) } as unknown as LogSeries }
const at = (id: string, md: number) => { const c = curve(id); let k = 0; c.depth.forEach((d, i) => { if (Math.abs(d - md) < Math.abs(c.depth[k] - md)) k = i }); return c.values[k] }
const IDS = ['field', 'well', 'logs', 'shoot']

describe('lesson sheets', () => {
  it('ask the same questions as their keys, and only the keys hold answers', () => {
    for (const id of IDS) {
      const q = (h: string) => [...h.matchAll(/<div class="q" id="(q\d+)"><p>([\s\S]*?)<\/p>/g)].map((m) => m[1] + m[2])
      expect(q(htm(id)).length, id).toBeGreaterThan(6); expect(q(htm(id))).toEqual(q(htm(id + '-key')))
      expect(htm(id)).not.toContain('class="ans"'); expect(htm(id + '-key').match(/class="ans"/g)!.length).toBe(q(htm(id)).length)
    }
    expect(htm('shoot')).not.toContain('Shot 2008')
  })
  it('link to pages, files and tour steps that exist', () => {
    for (const p of readdirSync(out).filter((x) => x.endsWith('.html'))) for (const [, href] of readFileSync(new URL(p, out), 'utf8').matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|#)/.test(href)) continue
      const [path, frag] = href.replace(/&amp;/g, '&').split('#'), [file, q] = path.split('?')
      expect(existsSync(new URL(file, out)), `${p}: ${href}`).toBe(true)
      if (frag) expect(readFileSync(new URL(file, out), 'utf8'), href).toContain(`id="${frag}"`)
      const s = new URLSearchParams(q), t = s.get('tour'); if (t) expect(Number(s.get('step')) >= 1 && Number(s.get('step')) <= TOURS.find((x) => x.id === t)!.steps.length, href).toBe(true)
    }
  })
  it('sheet 1: the yearly table and the totals', () => {
    const sum = (k: 'oil' | 'water' | 'wi', y: number) => WELL_IDS.reduce((s, w) => s + f.months.reduce((t, m, i) => t + (m.startsWith(`${y}`) ? f.history[w][k]?.[i] ?? 0 : 0), 0), 0)
    const t = rows(htm('field-key')).filter((r) => /^20\d\d$/.test(r[0])); expect(t).toHaveLength(9)
    for (const r of t) { const [o, w, i] = (['oil', 'water', 'wi'] as const).map((k) => sum(k, +r[0])); expect(r).toEqual([r[0], n(o / 1000), n(w / 1000), n(i / 1000), pc(w / (o + w)), n(i / (o + w), 2)]) }
    const total = cumulativeOil(f, f.months.length - 1); expect(text(htm('field-key'))).toContain(`or ${n(total / 1e6, 2)} million Sm³`); expect(text(htm('field-key'))).toContain(`about ${n((total * 6.2898) / 1e6)} million barrels`)
  })
  it('sheet 2: overlap, weight, volume and open metres', () => {
    const s = cas('F-14').strings, k = text(htm('well-key')), c = com('F-14'), seg = s[1].segments[0]
    expect(k).toContain(`= ${n(s[3].segments[1].base - s[4].segments[0].top, 1)} m`)
    expect(k).toContain(`about ${n(((seg.base - seg.top) * (seg.lb_ft * 1.488164)) / 1000)} tonnes`)
    expect(k).toContain(`= ${n((Math.PI * (c.tubing.id_in! * 25.4) ** 2) / 4e6 * c.tubing.end!, 1)} m³`)
    const open = (d: number) => c.shots.filter((x) => x.base <= d).reduce((a, x) => a + x.base - x.top, 0)
    for (const d of [9999, 3274.8, 3040]) expect(k).toContain(`${n(open(d), 1)} m`)
  })
  it('sheet 3: the shale formula gives Equinor’s curve, and the readings are the samples', () => {
    const g = curve('GR'), v = curve('VSH'), [a, b] = layerOf(f.wells.find((w) => w.id === 'F-12')!), vs = new Map<number, number>(); v.depth.forEach((d, i) => vs.set(Math.round(d * 1000), v.values[i]))
    let seen = 0, worst = 0; g.depth.forEach((d, i) => { const x = vs.get(Math.round(d * 1000)); if (d > a && d < b && x !== undefined && Number.isFinite(x) && Number.isFinite(g.values[i])) { seen++; worst = Math.max(worst, Math.abs((g.values[i] - 16) / 104 - x)) } })
    expect(seen).toBeGreaterThan(900); expect(worst).toBeLessThan(0.001)
    const k = text(htm('logs-key')); for (const x of [`GR ${n(at('GR', 3190))}`, `${n(at('GR', 3290))} API`, `RHOB ${n(at('RHOB', 3290), 2)}`, `${n(at('RT', 3190))} ohm.m`, `${n(at('KLOGH', 3250), 1)} mD`, `VSH is ${pc(at("VSH", 3250))} at 3,250 m against ${pc(at("VSH", 3190))}`]) expect(k).toContain(x)
  })
  it('sheet 4: the block table and the comparison are those of the exercise in the lab', () => {
    const w = com('F-12'), layer = layerOf(f.wells.find((x) => x.id === 'F-12')!), blocks = blocksOf(layer), eq = spansOf(shotsOn(w, true)), k = curve('KLOGH'), m = (id: string, s: Span) => mean(curve(id), [s])!
    const t = rows(htm('shoot-key')).filter((r) => /^\d+$/.test(r[0])); expect(t).toHaveLength(blocks.length)
    blocks.forEach((b, i) => { const rt = m('RT', b), kl = mean(k, [b])!, o = length(overlap([b], eq)); expect(t[i]).toEqual([`${i + 1}`, `${n(b[0])}–${n(b[1])}`, n(m('GR', b)), n(rt, rt >= 10 ? 0 : 1), pc(m('PHIF', b)), pc(m('SW', b)), n(kl, kl >= 10 ? 0 : 1), n(kl * (b[1] - b[0])), o > 0.05 ? n(o, 1) : '–']) })
    expect(rows(htm('shoot')).filter((r) => /^\d+$/.test(r[0])).map((r) => r.slice(0, 7))).toEqual(t.map((r) => r.slice(0, 7)))
    const h = text(htm('shoot-key')); expect(h).toContain(`${MAX_BLOCKS} blocks at most`); expect(h).toContain(`opened averages ${n(mean(k, eq)!)} mD`); expect(h).toContain(`closed averages ${n(mean(k, gaps(layer, eq))!)} mD`); expect(h).toContain(`averages ${n(mean(k, [widestGap(eq)])!)} mD`)
    for (const mo of ['2010-08', '2010-10', '2014-10', '2015-01']) { const x = factsAt(f, w, mo); expect(h).toContain(n(x.rate!)); expect(h).toContain(pc(x.wct!)) }
  })
})
