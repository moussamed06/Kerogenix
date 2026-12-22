import { describe, expect, it } from 'vitest'
import { spread } from '../src/app/Drawing'

describe('drawing label spacing', () => {
  it('keeps labels that are far apart where they are', () => {
    expect(spread([100, 900, 2000], 50, 3000)).toEqual([100, 900, 2000])
  })
  it('pushes crowded labels apart by at least the gap', () => {
    const y = spread([2804, 2813, 2818, 2910, 2944], 80, 5000)
    for (let i = 1; i < y.length; i++) expect(y[i] - y[i - 1]).toBeGreaterThanOrEqual(80)
    expect(y[0]).toBe(2804)
  })
  it('moves a crowded group up when it would pass the bottom limit', () => {
    const y = spread([2900, 2910, 2944], 100, 3000)
    expect(y[y.length - 1]).toBe(3000)
    for (let i = 1; i < y.length; i++) expect(y[i] - y[i - 1]).toBeGreaterThanOrEqual(100)
  })
})
