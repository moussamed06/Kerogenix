import { afterEach, describe, expect, it, vi } from 'vitest'
import { dprFor, isPhone } from '../src/app/quality'

afterEach(() => vi.unstubAllGlobals())

describe('phone preset', () => {
  it('URL overrides win', () => {
    expect(isPhone('phone')).toBe(true)
    expect(isPhone('desktop')).toBe(false)
  })
  it('detects a touch-only small screen, not a touch laptop or a tablet', () => {
    const at = (coarse: boolean, w: number, h: number) => {
      vi.stubGlobal('window', { matchMedia: () => ({ matches: coarse }) })
      vi.stubGlobal('screen', { width: w, height: h })
      return isPhone(null)
    }
    expect(at(true, 402, 874)).toBe(true)    // iPhone 17
    expect(at(true, 820, 1180)).toBe(false)  // iPad: short side over 600
    expect(at(false, 1920, 1080)).toBe(false) // laptop
  })
  it('phone medium tier is 1.5x on a 3x screen; desktop tiers unchanged', () => {
    vi.stubGlobal('devicePixelRatio', 3)
    expect(dprFor(1, true)).toBe(1.5)
    expect(dprFor(0)).toBe(2)
    expect(dprFor(1)).toBe(1)
    expect(dprFor(2)).toBe(1)
  })
})
