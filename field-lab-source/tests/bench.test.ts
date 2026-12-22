import { describe, expect, it } from 'vitest'
import { PATH_S, poseAt, WAYPOINTS } from '../src/app/bench'

describe('benchmark camera path (plan section 7)', () => {
  it('has the five protocol waypoints over 30 s', () => {
    expect(WAYPOINTS.map((w) => w.name)).toEqual(['surface overview', 'rig close-up', 'underwater', 'subsurface with well and surface', 'back to surface'])
    expect(PATH_S).toBe(30)
  })
  it('passes through every waypoint exactly', () => {
    WAYPOINTS.forEach((w, i) => {
      const p = poseAt((i * PATH_S) / (WAYPOINTS.length - 1))
      expect(p.pos.toArray().map((v) => +v.toFixed(6))).toEqual(w.pos)
      expect(p.target.toArray().map((v) => +v.toFixed(6))).toEqual(w.target)
    })
  })
  it('is underwater at the underwater waypoint and below the reservoir top at the subsurface one', () => {
    expect(poseAt(15).pos.y).toBeLessThan(0)
    expect(poseAt(15).pos.y).toBeGreaterThan(-91)
    expect(poseAt(22.5).target.y).toBeLessThan(-2700)
  })
})
