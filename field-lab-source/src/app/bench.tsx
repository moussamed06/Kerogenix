// Benchmark protocol, plan section 7: 5 s warm-up, then the fixed camera path through 5 waypoints over 30 s.
// The path advances 1/60 s per rendered frame, so every device renders the same frames whatever its speed.
import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export const WARMUP_S = 5, PATH_S = 30, STEP_S = 1 / 60

/** Scene-frame waypoints (metres, x east, y up, z south; rig at the origin, seabed about −91 m). */
export const WAYPOINTS: { name: string; pos: [number, number, number]; target: [number, number, number] }[] = [
  { name: 'surface overview', pos: [430, 150, 560], target: [-60, 20, -200] },
  { name: 'rig close-up', pos: [140, 70, 170], target: [0, 40, 0] },
  { name: 'underwater', pos: [220, -60, 260], target: [0, -91, 0] },
  { name: 'subsurface with well and surface', pos: [1900, -1300, 2300], target: [0, -2750, 250] },
  { name: 'back to surface', pos: [430, 150, 560], target: [-60, 20, -200] },
]

/** Camera pose at path time t (seconds, 0..PATH_S): smooth-stepped between consecutive waypoints. */
export function poseAt(t: number): { pos: THREE.Vector3; target: THREE.Vector3 } {
  const seg = PATH_S / (WAYPOINTS.length - 1)
  const c = Math.min(Math.max(t, 0), PATH_S)
  const i = Math.min(Math.floor(c / seg), WAYPOINTS.length - 2)
  const u = (c - i * seg) / seg, s = u * u * (3 - 2 * u)
  const a = WAYPOINTS[i], b = WAYPOINTS[i + 1]
  return {
    pos: new THREE.Vector3(...a.pos).lerp(new THREE.Vector3(...b.pos), s),
    target: new THREE.Vector3(...a.target).lerp(new THREE.Vector3(...b.target), s),
  }
}

export type BenchResult = Record<string, number | string | boolean | null | Record<string, number>>

const pct = (sorted: number[], k: number) => (sorted.length ? +sorted[Math.floor(k * (sorted.length - 1))].toFixed(2) : null)

/** Renders the scene itself (priority 1) so it can wrap each frame in a GPU timer query where the browser offers one. */
export function Bench({ onDone, readyAt }: { onDone: (r: BenchResult) => void; readyAt: number | null }) {
  const { camera, gl, scene } = useThree()
  const st = useRef({ t: -WARMUP_S, firstFrame: 0, dts: [] as number[], calls: [] as number[], tris: [] as number[], gpu: [] as number[], pending: [] as WebGLQuery[], done: false })
  const ctx = gl.getContext() as WebGL2RenderingContext
  const ext = useRef(ctx.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null)

  useFrame((_, dt) => {
    const s = st.current
    if (!s.firstFrame && readyAt !== null) s.firstFrame = performance.now() // first frame with the scene data, not the empty view
    if (s.done) { gl.render(scene, camera); return }
    const p = poseAt(Math.max(0, s.t))
    camera.position.copy(p.pos); camera.lookAt(p.target)

    const e = ext.current
    let q: WebGLQuery | null = null
    if (e) { q = ctx.createQuery(); if (q) ctx.beginQuery(e.TIME_ELAPSED_EXT, q) }
    gl.render(scene, camera)
    if (e && q) { ctx.endQuery(e.TIME_ELAPSED_EXT); if (s.t >= 0) s.pending.push(q); else ctx.deleteQuery(q) }
    if (e && s.pending.length) { // collect finished GPU timings; drop all of them if the GPU was disjoint
      const disjoint = ctx.getParameter(e.GPU_DISJOINT_EXT)
      while (s.pending.length && ctx.getQueryParameter(s.pending[0], ctx.QUERY_RESULT_AVAILABLE)) {
        const done = s.pending.shift()!; if (!disjoint) s.gpu.push(ctx.getQueryParameter(done, ctx.QUERY_RESULT) / 1e6); ctx.deleteQuery(done)
      }
    }

    if (s.t >= 0) { s.dts.push(dt * 1000); s.calls.push(gl.info.render.calls); s.tris.push(gl.info.render.triangles) }
    s.t += STEP_S
    if (s.t >= PATH_S) {
      s.done = true
      const d = [...s.dts].sort((a, b) => a - b), g = [...s.gpu].sort((a, b) => a - b)
      const dbg = ctx.getExtension('WEBGL_debug_renderer_info')
      const res = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).concat(performance.getEntriesByType('navigation') as PerformanceResourceTiming[])
      const byType: Record<string, number> = {}
      for (const r of res) { const k = (r.name.split('?')[0].match(/\.(js|css|json|html|svg|png|jpe?g|webp|woff2?)$/)?.[1] ?? (r.initiatorType || 'other')); byType[k] = (byType[k] || 0) + (r.transferSize || 0) }
      const mem = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory
      onDone({
        protocol: 'plan-7-v1', frames: d.length, p50_ms: pct(d, 0.5), p95_ms: pct(d, 0.95),
        gpu_timer: e ? (g.length ? 'EXT_disjoint_timer_query_webgl2' : 'available, no valid samples') : 'not available',
        gpu_p50_ms: pct(g, 0.5), gpu_p95_ms: pct(g, 0.95), gpu_samples: g.length,
        draw_calls: Math.max(...s.calls), triangles: Math.max(...s.tris), draw_calls_p50: pct([...s.calls].sort((a, b) => a - b), 0.5),
        triangles_p50: pct([...s.tris].sort((a, b) => a - b), 0.5), textures: gl.info.memory.textures, geometries: gl.info.memory.geometries,
        time_to_interactive_ms: readyAt === null ? null : Math.round(readyAt), time_to_first_frame_ms: Math.round(s.firstFrame),
        js_heap_mb: mem ? +(mem.usedJSHeapSize / 1048576).toFixed(1) : null,
        renderer: dbg ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(ctx.getParameter(ctx.RENDERER)),
        user_agent: navigator.userAgent, viewport: `${innerWidth}x${innerHeight}`, dpr: devicePixelRatio,
        canvas: `${gl.domElement.width}x${gl.domElement.height}`, date: new Date().toISOString(),
        transfer_bytes: res.reduce((n, r) => n + (r.transferSize || 0), 0), transfer_by_type: byType,
      })
    }
  }, 1)
  return null
}
