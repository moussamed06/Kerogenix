import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { grain, GAP } from '../src/pore'
import { NOTES } from '../src/notes'
import { COLUMN, crankAt, bitAt, holeAt, PARTS, PORE_WAY, WELL, cameraAt, CAPTIONS, captionAt, PARCEL, parcelAt, secondsAt, SHOTS, STILLS, STOPS, TAGS, TOTAL, uAt } from '../src/route'

describe('route', () => {
  it('has nine stops, and time and place convert both ways', () => {
    expect(STOPS).toHaveLength(9); expect(STILLS).toHaveLength(9)
    for (let u = 0; u <= 9; u += 0.25) expect(uAt(secondsAt(u))).toBeCloseTo(u, 6)
    expect(uAt(TOTAL + 5)).toBe(9); STILLS.forEach((u, i) => expect(Math.floor(u)).toBe(i))
  })
  it('keeps every list in order', () => { for (const l of [PARCEL, SHOTS, CAPTIONS]) l.forEach((k, i) => { if (i) expect(k.u, `${i}`).toBeGreaterThan(l[i - 1].u) }) })
  it('never jumps: the parcel and the camera move in small steps', () => {
    for (let s = 0.02; s <= TOTAL; s += 0.02) {
      const a = parcelAt(uAt(s - 0.02)), b = parcelAt(uAt(s)), c = cameraAt(uAt(s - 0.02)).pos, d = cameraAt(uAt(s)).pos
      expect(Math.hypot(...a.map((v, i) => v - b[i])), `parcel ${uAt(s)}`).toBeLessThan(1.2); expect(Math.hypot(...c.map((v, i) => v - d[i])), `camera ${uAt(s)}`).toBeLessThan(1.6)
    }
  })
  it('has at least two captions a stop, short, and tags inside the story', () => {
    STOPS.forEach((_, i) => expect(CAPTIONS.filter((c) => Math.floor(c.u + 0.15) === i).length, STOPS[i]).toBeGreaterThanOrEqual(2))
    for (const c of CAPTIONS) expect(c.text.length).toBeLessThan(100)
    for (const t of TAGS) expect(t.to).toBeGreaterThan(t.from)
    expect(captionAt(5.8)).toContain('Only part')
  })
  it('keeps the parcel in the pores, between the grains', () => { for (let i = 1; i < PORE_WAY.length; i++) for (let k = 0; k <= 10; k++) { const [a, b] = [PORE_WAY[i - 1], PORE_WAY[i]]; expect(grain(a[0] + ((b[0] - a[0]) * k) / 10, a[1] + ((b[1] - a[1]) * k) / 10)).toBeLessThan(GAP) } })
  it('drills in order: the bit never goes below the hole, and the hole ends inside the reservoir', () => { let last = 0; for (let u = 1; u < 3; u += 0.005) { const h = holeAt(u); expect(h).toBeGreaterThanOrEqual(last); if (u > 1.13) expect(bitAt(u)).toBeLessThanOrEqual(h + 1e-9); last = h } expect(last).toBe(WELL.deep) })
  it('gives every note a text, and every value a source', () => {
    for (const t of TAGS) if (t.note) expect(NOTES[t.note], t.text).toBeTruthy(); for (const p of PARTS) expect(NOTES[p[0]], p[0]).toBeTruthy()
    for (const [k, n] of Object.entries(NOTES)) { expect(n.what.length, k).toBeGreaterThan(40); expect(n.what, k).not.toMatch(/\d/); expect(Boolean(n.value), k).toBe(Boolean(n.source)); if (n.source) expect(n.source[1]).toMatch(/^https:/); if (n.lesson) { const [file, id] = n.lesson[1].split('#'), html = readFileSync('../' + file, 'utf8'); if (id) expect(html, k).toContain(`id="${id}"`) } }
  })
  it('shows no figure: numbers wait until they have a source', () => { for (const t of [...CAPTIONS, ...TAGS]) expect(t.text).not.toMatch(/\d/) })
  it('runs the four strokes in order: the crank only turns forward, sprays going down, lights the mix at the top', () => {
    for (let u = 8.44; u < 9; u += 0.002) expect(crankAt(u + 0.002)).toBeGreaterThanOrEqual(crankAt(u) - 1e-9)
    const turn = (u: number) => crankAt(u) / Math.PI; expect(turn(8.45) % 4).toBeLessThan(1); expect(turn(8.48) % 4).toBeLessThan(1) // intake
    expect(Math.abs(turn(8.6) - 2)).toBeLessThan(0.05); expect(turn(8.68)).toBeGreaterThan(2); expect(turn(8.68)).toBeLessThan(3) // spark at the top, then power
  })
  it('keeps the oil inside the vessels: over the weir, below the liquid, up the column', () => {
    for (let u = 3.32; u < 3.7; u += 0.005) { const [x, y] = parcelAt(u); expect(Math.abs(y - 2.1)).toBeLessThan(1.18); if (Math.abs(x - 19.45) < 0.08) expect(y).toBeGreaterThan(2.37) }
    let y0 = 0; for (let u = 5.5; u < 5.75; u += 0.005) { const [x, y] = parcelAt(u); expect(Math.abs(x - COLUMN[0])).toBeLessThan(1.48); expect(y).toBeGreaterThanOrEqual(y0); y0 = y }
    for (let u = 7.7; u < 7.8; u += 0.01) { const [x, y] = parcelAt(u); expect(Math.abs(y + 2.1)).toBeLessThan(0.89); expect(Math.abs(x - 226)).toBeLessThan(2.4) }
  })
  it('every equipment note can be opened from a label or from the model', () => {
    const open = new Set([...TAGS.map((t) => t.note), ...PARTS.map((q) => q[0])])
    expect(Object.keys(NOTES).filter((k) => !open.has(k))).toEqual([])
  })
})
