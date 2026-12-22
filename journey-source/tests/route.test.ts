import { describe, expect, it } from 'vitest'
import { cameraAt, CAPTIONS, captionAt, PARCEL, parcelAt, secondsAt, SHOTS, STILLS, STOPS, TAGS, TOTAL, uAt } from '../src/route'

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
  it('shows no figure: numbers wait until they have a source', () => { for (const t of [...CAPTIONS, ...TAGS]) expect(t.text).not.toMatch(/\d/) })
})
