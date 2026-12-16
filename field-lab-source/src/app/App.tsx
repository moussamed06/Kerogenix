import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky } from '@react-three/drei'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'
import { loadScene, type SceneData } from '../data/scene'
import { CATALOG, CLASS_TEXT } from '../catalog'
import { Ocean, Picks, Rig, Seabed, TopHugin, Vessel, Well, type Palette } from '../scene/Objects'
import { PlaceholderLoad } from '../scene/Placeholder'
import { Adaptive, dprFor, TIER_TEXT, type Tier } from './quality'
import { Drawing, type DrawReason } from './Drawing'
import { handleKey } from './keys'

type View = 'surface' | 'subsurface'
const VIEWS: Record<View, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  surface: { pos: new THREE.Vector3(430, 150, 560), target: new THREE.Vector3(-60, 20, -200) },
  subsurface: { pos: new THREE.Vector3(1900, -1300, 2300), target: new THREE.Vector3(0, -2750, 250) },
}
const params = new URLSearchParams(location.search)
const BENCH = params.get('bench') === '1'
const LOAD_M1 = params.get('load') === 'm1' // G4 load test: un-styled Milestone 1-scale geometry
const ADAPT = !BENCH || params.get('adaptive') === '1' // the benchmark runs at fixed quality unless asked
const FORCE_TIER = (['0', '1', '2'].includes(params.get('tier') ?? '') ? Number(params.get('tier')) : null) as Tier | null
const MOTION_KEY = 'fl-motion'

function initialReduced(): boolean {
  const q = params.get('motion'); if (q === 'reduce') return true; if (q === 'full') return false
  try { const v = localStorage.getItem(MOTION_KEY); if (v === 'reduce') return true; if (v === 'full') return false } catch { /* storage blocked */ }
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}
const hasWebGL2 = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }


function useThemePalette(): [Palette, boolean] {
  const read = (): [Palette, boolean] => {
    const cs = getComputedStyle(document.documentElement)
    const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f
    const probe = document.createElement('span'); probe.style.color = 'var(--bg)'; document.body.appendChild(probe)
    const bg = getComputedStyle(probe).color; probe.remove()
    const dark = /rgb\((\d+)/.test(bg) && Number(RegExp.$1) < 80
    const resolve = (name: string, fallback: string) => {
      const p = document.createElement('span'); p.style.color = `var(${name}, ${fallback})`; document.body.appendChild(p)
      const c = getComputedStyle(p).color; p.remove(); return c || v(name, fallback)
    }
    return [{
      ink: resolve('--ink', '#111'), blue: resolve('--blue', '#0007cb'), paleBlue: dark ? '#c7caff' : '#b4b8ff', orange: '#ff5600',
      sea: dark ? '#123a5e' : '#3f7fa8', sand: dark ? '#5d5444' : '#b8a888',
      steel: dark ? '#9aa0a6' : '#5b6168', hull: dark ? '#c9c4b8' : '#e9e5dc',
    }, dark]
  }
  const [state, set] = useState(read)
  useEffect(() => {
    const mo = new MutationObserver(() => set(read()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    const mq = matchMedia('(prefers-color-scheme: dark)'); const f = () => set(read()); mq.addEventListener('change', f)
    return () => { mo.disconnect(); mq.removeEventListener('change', f) }
  }, [])
  return state
}

function CameraRig({ view, reduced, controls }: { view: View; reduced: boolean; controls: React.RefObject<OrbitImpl | null> }) {
  const { camera, scene } = useThree()
  const anim = useRef<{ t: number; from: THREE.Vector3; to: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3 } | null>(null)
  const first = useRef(true)
  useEffect(() => {
    const c = controls.current; const v = VIEWS[view]
    if (first.current || reduced || !c) {
      camera.position.copy(v.pos); c?.target.copy(v.target); c?.update(); first.current = false; return
    }
    anim.current = { t: 0, from: camera.position.clone(), to: v.pos.clone(), fromT: c.target.clone(), toT: v.target.clone() }
  }, [view, reduced])
  useFrame((_, dt) => {
    const a = anim.current, c = controls.current
    if (a && c) {
      a.t = Math.min(1, a.t + dt / 1.8); const e = a.t < 0.5 ? 4 * a.t ** 3 : 1 - (-2 * a.t + 2) ** 3 / 2
      camera.position.lerpVectors(a.from, a.to, e); c.target.lerpVectors(a.fromT, a.toT, e); c.update()
      if (a.t >= 1) anim.current = null
    }
    const under = camera.position.y < 0
    const fog = scene.fog as THREE.FogExp2
    fog.color.set(under ? '#0b2236' : '#cfd8de'); fog.density = under ? 0.00022 : 0.00004
  })
  return null
}

type BenchResult = Record<string, number | string>

function Bench({ onDone }: { onDone: (r: BenchResult) => void }) {
  const { camera, gl } = useThree()
  const t = useRef(0), dts = useRef<number[]>([]), done = useRef(false)
  useFrame((_, dt) => {
    if (done.current) return
    t.current += 1 / 60 // fixed path: 1200 frames, independent of frame rate
    const s = t.current / 20, a = s * Math.PI * 2
    const y = s < 0.5 ? 200 - s * 2 * 3000 : -2800 + (s - 0.5) * 2 * 3000
    camera.position.set(Math.cos(a) * 1800, y + 600, Math.sin(a) * 1800); camera.lookAt(0, Math.min(0, y), 0)
    if (t.current > 0.5) dts.current.push(dt * 1000)
    if (t.current >= 20) {
      done.current = true; const d = [...dts.current].sort((p, q) => p - q)
      const q = (k: number) => +d[Math.floor(k * (d.length - 1))].toFixed(2)
      const ctx = gl.getContext(), dbg = ctx.getExtension('WEBGL_debug_renderer_info')
      onDone({
        frames: d.length, p50_ms: q(0.5), p95_ms: q(0.95), draw_calls: gl.info.render.calls, triangles: gl.info.render.triangles,
        renderer: dbg ? String(ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : String(ctx.getParameter(ctx.RENDERER)),
        user_agent: navigator.userAgent, viewport: `${innerWidth}x${innerHeight}`, dpr: devicePixelRatio,
        canvas: `${gl.domElement.width}x${gl.domElement.height}`, date: new Date().toISOString(),
        transfer_bytes: (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).concat(performance.getEntriesByType('navigation') as PerformanceResourceTiming[]).reduce((n, r) => n + (r.transferSize || 0), 0),
      })
    }
  })
  return null
}

export function App() {
  const [data, setData] = useState<SceneData | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [view, setView] = useState<View>('surface')
  const [ve, setVe] = useState(1)
  const [sel, setSel] = useState<string>('rig')
  const [reduced, setReducedState] = useState(initialReduced)
  const [bench, setBench] = useState<BenchResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [tier, setTier] = useState<Tier>(FORCE_TIER ?? 0)
  const [draw, setDraw] = useState<DrawReason | null>(() => (params.get('mode') === 'drawing' ? 'user' : hasWebGL2() ? null : 'nowebgl'))
  const [canvasKey, setCanvasKey] = useState(0)
  const [probing, setProbing] = useState(true)
  const [visible, setVisible] = useState(true)
  const [palette, dark] = useThemePalette()
  const controls = useRef<OrbitImpl | null>(null)
  const box = useRef<HTMLDivElement | null>(null)
  const lost = useRef({ retried: false, timer: 0 })

  const setReduced = (v: boolean) => { setReducedState(v); try { localStorage.setItem(MOTION_KEY, v ? 'reduce' : 'full') } catch { /* storage blocked */ } }

  useEffect(() => { loadScene().then(setData).catch((e) => setErr(String(e))) }, [])
  useEffect(() => { if (bench) (window as unknown as { __BENCH__: unknown }).__BENCH__ = { ...bench, tier, adaptive: ADAPT, load: LOAD_M1 ? 'm1' : 'g3' } }, [bench])
  useEffect(() => { if (!data) return; const t = setTimeout(() => setProbing(false), 9000); return () => clearTimeout(t) }, [canvasKey, data])
  useEffect(() => { // stop drawing while the 3D view is scrolled out of sight
    const el = box.current; if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting)); io.observe(el); return () => io.disconnect()
  }, [draw])

  const onContext = (gl: THREE.WebGLRenderer) => {
    const cv = gl.domElement
    cv.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault()
      lost.current.timer = window.setTimeout(() => { // not restored within 3 s
        if (!lost.current.retried) { lost.current.retried = true; setCanvasKey((k) => k + 1) } else setDraw('context')
      }, 3000)
    })
    cv.addEventListener('webglcontextrestored', () => clearTimeout(lost.current.timer))
  }
  const retry3D = () => { lost.current.retried = false; setTier(FORCE_TIER ?? 0); setProbing(true); setDraw(null); setCanvasKey((k) => k + 1) }
  const resetView = () => { const c = controls.current, v = VIEWS[view]; if (c) { c.object.position.copy(v.pos); c.target.copy(v.target); c.update() } }

  if (err) return <p className="serif fl-msg">The scene data did not load ({err}).</p>
  const e = CATALOG[sel]
  const frameloop = BENCH || probing ? 'always' : !visible ? 'never' : reduced ? 'demand' : 'always'
  const detail = tier === 0

  return (
    <div className="fl-grid">
      {draw ? <Drawing data={data} reason={draw} onRetry={draw === 'nowebgl' ? null : retry3D} /> : (
      <div className="fl-canvas" ref={box} data-ready={data ? 'true' : 'false'} data-tier={tier} tabIndex={0} role="group"
        aria-label="3D view of the Volve field" aria-describedby="fl-keys"
        onKeyDown={(ev) => { if (handleKey(ev, controls.current, resetView)) ev.preventDefault() }}>
        <Canvas key={canvasKey} frameloop={frameloop} camera={{ fov: 45, near: 1, far: 40000, position: VIEWS.surface.pos.toArray() }} dpr={dprFor(tier)}
          gl={{ antialias: true, preserveDrawingBuffer: BENCH || params.has('shot') }}
          onCreated={({ scene, gl }) => { scene.fog = new THREE.FogExp2('#cfd8de', 0.00004); onContext(gl) }}>
          <Suspense fallback={null}>
            <Sky distance={30000} sunPosition={dark ? [-200, 40, -1000] : [300, 400, -1000]} turbidity={dark ? 12 : 6} rayleigh={dark ? 0.6 : 1.4} />
            <hemisphereLight args={['#ffffff', '#334455', dark ? 0.7 : 1.1]} />
            <directionalLight position={[800, 1500, 600]} intensity={dark ? 1.2 : 2.2} />
            <Ocean palette={palette} still={reduced} onSelect={setSel} segments={tier === 2 ? 48 : 160} />
            <Rig palette={palette} onSelect={setSel} />
            <Vessel palette={palette} onSelect={setSel} />
            {data && <>
              <Seabed data={data} palette={palette} onSelect={setSel} wire={detail} />
              <TopHugin data={data} ve={ve} palette={palette} onSelect={setSel} wire={detail} />
              <Well data={data} ve={ve} palette={palette} onSelect={setSel} />
              <Picks picks={data.picks.picks} ve={ve} palette={palette} onSelect={setSel} />
              {LOAD_M1 && <PlaceholderLoad data={data} ve={ve} palette={palette} />}
            </>}
          </Suspense>
          <OrbitControls ref={controls} makeDefault enableDamping={!reduced} maxDistance={15000} />
          {ADAPT && FORCE_TIER === null && <Adaptive key={canvasKey} tier={tier} setTier={setTier} onFail={() => setDraw('probe')} ready={!!data} />}
          {BENCH ? <Bench onDone={setBench} /> : <CameraRig view={view} reduced={reduced} controls={controls} />}
        </Canvas>
        <p id="fl-keys" className="fl-keys mono">Drag or use arrow keys to turn · Shift + arrows to move · + and − to zoom · Home to reset</p>
        {LOAD_M1 && <p className="fl-load mono" role="note">Load test: grey and orange shapes are placeholders at Milestone 1 scale, not Volve data.</p>}
        {ve !== 1 && <p className="fl-ve mono" role="status">Vertical exaggeration {ve}× below the seabed</p>}
        {BENCH && !bench && <p id="bench" className="mono" role="status">Benchmark running. Keep this tab open and in front.</p>}
        {bench && <div id="bench" className="mono" role="status">
          <p>Benchmark done: p50 {bench.p50_ms} ms, p95 {bench.p95_ms} ms.</p>
          <button type="button" onClick={() => navigator.clipboard?.writeText(JSON.stringify((window as unknown as { __BENCH__: unknown }).__BENCH__)).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy results'}</button>
          <pre>{JSON.stringify(bench, null, 1)}</pre>
        </div>}
      </div>)}

      <aside className="fl-side" aria-label="Field lab controls and inspector">
        {!draw && <>
          <div className="fl-ctl" role="group" aria-label="View">
            <button type="button" className={'btn' + (view === 'surface' ? ' p' : '')} aria-pressed={view === 'surface'} onClick={() => setView('surface')}>Surface</button>
            <button type="button" className={'btn' + (view === 'subsurface' ? ' p' : '')} aria-pressed={view === 'subsurface'} onClick={() => setView('subsurface')}>Subsurface</button>
          </div>
          <label className="fl-ve-ctl mono">Vertical exaggeration <b>{ve}×</b>
            <input type="range" min={1} max={5} step={1} value={ve} onChange={(ev) => setVe(Number(ev.target.value))} aria-valuetext={`${ve} times below the seabed`} />
          </label>
          <label className="fl-chk mono"><input type="checkbox" checked={reduced} onChange={(ev) => setReduced(ev.target.checked)} /> Reduced motion</label>
          <p className="mono fl-note">Picture quality: {TIER_TEXT[tier]}{FORCE_TIER === null ? ' (set automatically to keep movement smooth)' : ''}</p>
          <button type="button" className="btn fl-drawbtn" onClick={() => setDraw('user')}>Show as a drawing</button>
        </>}

        <h2 className="mono fl-h">Objects</h2>
        <ul className="fl-objs">
          {Object.values(CATALOG).map((c) => (
            <li key={c.id}><button type="button" className={'fl-obj' + (sel === c.id ? ' on' : '')} aria-pressed={sel === c.id} onClick={() => setSel(c.id)}>
              <i className={'cls ' + c.cls} aria-hidden="true" />{c.name}</button></li>
          ))}
        </ul>

        <section className="fl-insp" aria-live="polite" aria-labelledby="insp-h">
          <p className="mono fl-cls"><i className={'cls ' + e.cls} aria-hidden="true" />{CLASS_TEXT[e.cls]}</p>
          <h2 id="insp-h">{e.name}</h2>
          <p className="serif">{e.what}</p>
          <dl>
            <dt className="mono">Source</dt><dd>{e.source}</dd>
            {e.method && <><dt className="mono">Method</dt><dd>{e.method}</dd></>}
            {e.note && <><dt className="mono">Note</dt><dd>{e.note}</dd></>}
          </dl>
        </section>

        <h2 className="mono fl-h">Legend</h2>
        <ul className="fl-legend mono">
          {(['measured', 'interpreted', 'reconstructed', 'synthetic', 'visual'] as const).map((k) => (
            <li key={k}><i className={'cls ' + k} aria-hidden="true" />{CLASS_TEXT[k]}</li>
          ))}
        </ul>
        <p className="mono fl-note">Scene date {data?.scene_date ?? '2014-06-30'} · ED50 / UTM 31N · metres · tube widths not to scale</p>
      </aside>
    </div>
  )
}
