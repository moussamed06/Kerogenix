// Adaptive quality (G4, owner: "make it as smooth as possible" on hardware we cannot test).
// Tier 0: full. Tier 1: resolution capped at 1x, wire overlays off. Tier 2: 0.7x resolution on 1x screens and 1x on high-density screens
// (a fixed 0.7 drew a 3x iPhone at about 1/18 of its pixels: G4 owner run), coarse ocean.
// Start-up probe (plan section 6): median frame time over 50 ms for 3 s at tier 2 -> drawing mode.
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

export type Tier = 0 | 1 | 2
export const TIER_TEXT = ['High', 'Medium', 'Low'] as const

export function dprFor(tier: Tier): number {
  const native = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1
  return tier === 0 ? Math.min(native, 2) : tier === 1 ? Math.min(native, 1) : native >= 1.5 ? 1 : 0.7
}

const SLOW_MS = 24      // a 1 s window slower than this (below ~42 fps) steps quality down
const FAST_MS = 12      // 5 windows faster than this step quality back up (once)
const FAIL_MS = 50      // plan section 6, drawing-mode threshold
const PROBE_S = 15      // the drawing-mode decision is only taken during start-up

const median = (a: number[]) => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)] }

export function Adaptive({ tier, setTier, onFail, ready }: { tier: Tier; setTier: (t: Tier) => void; onFail: () => void; ready: boolean }) {
  const { setDpr } = useThree()
  const st = useRef({ warm: 0, win: [] as number[], winT: 0, slowLow: [] as number[], fast: 0, elapsed: 0, downs: 0, upLocked: false, failed: false })
  useEffect(() => { setDpr(dprFor(tier)) }, [tier, setDpr])
  useFrame((_, dt) => {
    const s = st.current
    // Pauses, hidden tabs and on-demand gaps are not frame times. During start-up the loop runs continuously,
    // so a frame up to 1 s long is a real (very slow) frame and must count towards the drawing-mode decision.
    if (dt > (s.elapsed < PROBE_S ? 1 : 0.25) || s.failed || !ready) return
    if (s.warm < 1) { s.warm += dt; return } // skip the first second after the scene data arrives (shader compiles)
    s.elapsed += dt; s.win.push(dt * 1000); s.winT += dt
    if (tier === 2 && s.elapsed < PROBE_S) {
      s.slowLow.push(dt * 1000)
      let t = 0; for (let i = s.slowLow.length - 1; i >= 0; i--) t += s.slowLow[i] / 1000
      if (t >= 3 && median(s.slowLow) > FAIL_MS) { s.failed = true; onFail(); return }
      if (t >= 3) s.slowLow.shift()
    }
    if (s.winT < 1) return
    const m = median(s.win); s.win = []; s.winT = 0
    if (m > SLOW_MS && tier < 2) {
      s.downs++; s.fast = 0; if (s.downs > 1) s.upLocked = true
      setTier((tier + 1) as Tier)
    } else if (m < FAST_MS && tier > 0 && !s.upLocked) {
      if (++s.fast >= 5) { s.fast = 0; setTier((tier - 1) as Tier) }
    } else s.fast = 0
  })
  return null
}
