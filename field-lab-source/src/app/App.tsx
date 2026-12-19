import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import type { OrbitControls as OrbitImpl } from 'three-stdlib'
import { BLOCK, exaggerate } from '../data/scene'
import { loadScene, type LabelledFaults, type LabelledScene } from '../data/access'
import { CLASSES, SWATCH } from '../data/meta'
import { CATALOG, CLASS_TEXT } from '../catalog'
import { Ocean, Picks, Seabed, TopHugin, Vessel, Well, type Palette } from '../scene/Objects'
import { Block, type BlockColours } from '../scene/Block'
import { Rig, RIG_PARTS } from '../scene/Rig'
import { PlaceholderLoad } from '../scene/Placeholder'
import { Adaptive, dprFor, isPhone, TIER_TEXT, type Tier } from './quality'
import { Drawing, type DrawReason } from './Drawing'
import { handleKey } from './keys'
import { Bench, type BenchResult } from './bench'
import { FaultLegend, GrLegend, initialLayers, initialSim, LayerControls, SimControls, SimLegend, ThicknessLegend, useFaultData, useGrData, useSimData, useSimMeta, useThicknessData, type LayerId } from './layers'
import { FaultLines, GrPathLayer, SimPressureLayer, SimWellLines, ThicknessLayer } from '../scene/Layers'
import { kLayers, kWithMostCells, simRange, wellAnchor, wellCentres, wellLabel } from '../scene/simpressure'
import { PilotBanner } from './SimBanner'
import { SimChartsPanel } from './simcharts'
import { GeologyPanel, useGeologyData } from './geology'
import { LogsPanel } from './logs'

type View = 'overview' | 'surface' | 'subsurface' | 'apart'
const VIEWS: Record<View, { pos: THREE.Vector3; target: THREE.Vector3 }> = {
  overview: { pos: new THREE.Vector3(4700, 900, 5600), target: new THREE.Vector3(50, -1650, 300) },
  surface: { pos: new THREE.Vector3(240, 120, 210), target: new THREE.Vector3(-10, 30, -45) },
  apart: { pos: new THREE.Vector3(360, 190, 330), target: new THREE.Vector3(0, 70, -30) },
  subsurface: { pos: new THREE.Vector3(1900, -1300, 2300), target: new THREE.Vector3(0, -2750, 250) },
}
const params = new URLSearchParams(location.search)
const BENCH = params.get('bench') === '1'
const LOAD_M1 = params.get('load') === 'm1' // G4 load test: un-styled Milestone 1-scale geometry
const ADAPT = !BENCH || params.get('adaptive') === '1' // the benchmark runs at fixed quality unless asked
const PHONE = isPhone(params.get('device'))
const BEST_TIER: Tier = PHONE ? 1 : 0 // phone preset: medium at most
const FORCE_TIER = (['0', '1', '2'].includes(params.get('tier') ?? '') ? Number(params.get('tier')) : null) as Tier | null
const MEMTEST = params.get('memtest') === '1' // exposes the renderer to scripts/memory.mjs (GPU memory check)
const MOTION_KEY = 'fl-motion'

function initialReduced(): boolean {
  const q = params.get('motion'); if (q === 'reduce') return true; if (q === 'full') return false
  try { const v = localStorage.getItem(MOTION_KEY); if (v === 'reduce') return true; if (v === 'full') return false } catch { /* storage blocked */ }
  return matchMedia('(prefers-reduced-motion: reduce)').matches
}
const hasWebGL2 = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }


// Dark showcase palette (owner, G4 quality pass): fixed, whatever the site theme, so the model reads the same.
const PALETTE: Palette = { ink: '#f2efe8', blue: '#3d5bff', paleBlue: '#a9b6ff', orange: '#ff5600', sea: '#2f6f9f', sand: '#8a7a5e', steel: '#7d858d', hull: '#e8e4da' }
const BLOCK_COLOURS: BlockColours = { rockTop: '#8c6b47', rockDeep: '#4a3a2c', below: '#262b33', hugin: '#ff7a2a', water: '#2f6f9f', base: '#3a3f47' }

/** Image-based light from a generated room (no download), for metal and paint to read as materials. */
function EnvLight() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env; scene.environmentIntensity = 0.55
    return () => { scene.environment = null; env.dispose(); pm.dispose() }
  }, [gl, scene])
  return null
}

type V3 = [number, number, number]
interface LabelItem { key: string; text: string; at: () => V3; sel?: string; part?: boolean }

/** Projects label anchors to screen each frame and moves the overlay elements (no per-label React roots). */
function LabelSync({ items, els }: { items: LabelItem[]; els: React.RefObject<Map<string, HTMLElement>> }) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  const dims = useMemo(() => new WeakMap<HTMLElement, [number, number]>(), [])
  useFrame(() => {
    const placed: { x: number; y: number; w: number; h: number }[] = []
    const vis = items.flatMap((it) => {
      const el = els.current.get(it.key); if (!el) return []
      v.set(...it.at()).project(camera)
      const off = v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1
      el.style.visibility = off ? 'hidden' : 'visible'
      if (off) return []
      let sz = dims.get(el); if (!sz) { sz = [el.offsetWidth + 6, el.offsetHeight + 3]; dims.set(el, sz) } // measured once: no layout per frame
      return [{ el, x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height, w: sz[0], h: sz[1] }]
    }).sort((p, q) => q.y - p.y)
    for (const l of vis) { // lift a label above any label it would overlap (greedy, bottom first)
      let y = l.y, moved = true
      while (moved) { moved = false; for (const o of placed) if (Math.abs(l.x - o.x) < (l.w + o.w) / 2 && Math.abs(y - o.y) < (l.h + o.h) / 2) { y = o.y - (l.h + o.h) / 2; moved = true } }
      placed.push({ x: l.x, y, w: l.w, h: l.h })
      l.el.style.transform = `translate(${l.x}px, ${y}px) translate(-50%, -100%)`
    }
  })
  return null
}

function CameraRig({ view, reduced, controls }: { view: View; reduced: boolean; controls: React.RefObject<OrbitImpl | null> }) {
  const { camera } = useThree()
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
  })
  return null
}

/** Fault name and method on hover or select; a list makes every fault reachable from the keyboard. */
function FaultInspector({ faults, fault, hover, setFault }: { faults: LabelledFaults | null; fault: string | null; hover: string | null; setFault: (n: string | null) => void }) {
  if (!faults) return <p className="mono fl-note">Switch on the fault trace layer to read fault names.</p>
  const names = [...new Set([...faults.top.value, ...faults.base.value].map((t) => t.fault))].sort()
  const shown = hover ?? fault
  const on = (h: 'Top Hugin' | 'Base Hugin', t: { fault: string; method: string }[]) => t.filter((x) => x.fault === shown).map((x) => <p key={h} className="serif fl-partinfo"><b>{h}.</b> {x.method}</p>)
  return (
    <div className="fl-fault">
      <label className="mono fl-note">Inspect a fault <select value={fault ?? ''} onChange={(ev) => setFault(ev.target.value || null)}>
        <option value="">None</option>{names.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      {shown && <><p className="serif"><b>{shown}</b></p>{on('Top Hugin', faults.top.value)}{on('Base Hugin', faults.base.value)}</>}
    </div>
  )
}

export function App() {
  const [scene, setScene] = useState<LabelledScene | null>(null)
  const data = scene?.data ?? null
  const [err, setErr] = useState<string | null>(null)
  const [view, setView] = useState<View>('overview')
  const [apart, setApart] = useState(false)
  const [part, setPart] = useState<string | null>(null)
  const [ve, setVe] = useState(1)
  const [sel, setSel] = useState<string>('rig')
  const [reduced, setReducedState] = useState(initialReduced)
  const [bench, setBench] = useState<BenchResult | null>(null)
  const [readyAt, setReadyAt] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [tier, setTier] = useState<Tier>(FORCE_TIER ?? BEST_TIER)
  const [draw, setDraw] = useState<DrawReason | null>(() => (params.get('mode') === 'drawing' ? 'user' : hasWebGL2() ? null : 'nowebgl'))
  const [canvasKey, setCanvasKey] = useState(0)
  const [probing, setProbing] = useState(true)
  const [visible, setVisible] = useState(true)
  const [layers, setLayers] = useState(() => initialLayers(location.search))
  const [fault, setFault] = useState<string | null>(null)
  const [hoverFault, setHoverFault] = useState<string | null>(null)
  const [geoOpen, setGeoOpen] = useState(() => params.get('geology') === '1')
  const geo = useGeologyData(geoOpen)
  const [logsOpen, setLogsOpen] = useState(() => params.get('logs') === '1')
  const grData = useGrData(layers.gr, data)
  const [simChartOpen, setSimChartOpen] = useState(() => params.get('simchart') === '1')
  const [sim0] = useState(() => initialSim(location.search))
  const [simStep, setSimStep] = useState(sim0.step)
  const [simK, setSimK] = useState<number | null>(sim0.k)
  const simMeta = useSimMeta(layers.sim || simChartOpen)
  const simData = useSimData(layers.sim, simMeta, simStep)
  const simM = simMeta.status === 'ready' ? simMeta.data : null, simGeo = simData.geometry.status === 'ready' ? simData.geometry.data : null
  const simLayers = useMemo(() => (simGeo ? kLayers(simGeo.value) : null), [simGeo])
  const simKEff = PHONE ? (simK ?? (simGeo ? kWithMostCells(simGeo.value) : null)) : simK // phone preset: a slice, never all layers
  const simRng = useMemo(() => (simM ? simRange(simM) : null), [simM])
  const simWells = useMemo(() => (simM && simGeo ? wellCentres(simM, simGeo.value) : null), [simM, simGeo])
  const thick = useThicknessData(layers.thickness), faultData = useFaultData(layers.faults)
  const palette = PALETTE
  const explode = useRef(0)
  const labelEls = useRef(new Map<string, HTMLElement>())
  const labels: LabelItem[] = useMemo(() => apart
    ? RIG_PARTS.map((p) => ({ key: 'p-' + p.id, text: p.name, part: true, at: () => [p.anchor[0] + p.offset[0] * explode.current, p.anchor[1] + p.offset[1] * explode.current, p.anchor[2] + p.offset[2] * explode.current] as V3 }))
    : [
      { key: 'rig', text: 'Mærsk Inspirer', sel: 'rig', at: () => [0, 130, -45] },
      { key: 'vessel', text: 'Navion Saga', sel: 'vessel', at: () => [-640, 45, -620] },
      { key: 'sea', text: 'Sea level 0 m', sel: 'ocean', at: () => [BLOCK.x0, 0, BLOCK.z1] },
      { key: 'seabed', text: 'Seabed −91 m', sel: 'seabed', at: () => [BLOCK.x1, -91, BLOCK.z0] },
      { key: 'hugin', text: 'Top Hugin (reservoir)', sel: 'surface', at: () => [BLOCK.x1, exaggerate(-2818, ve), BLOCK.z1] },
      { key: 'well', text: 'Well F-12', sel: 'well', at: () => [-420, exaggerate(-3053, ve) - 40, 360] },
      ...(layers.sim && simWells ? simWells.flatMap((w) => { const a = wellAnchor(w); return a ? [{ key: 'sim-' + w.name, text: wellLabel(w), sel: 'simpilot', at: () => [a[0], exaggerate(a[1], ve) + 25, a[2]] as V3 }] : [] }) : []),
    ], [apart, ve, layers.sim, simWells])
  const controls = useRef<OrbitImpl | null>(null)
  const box = useRef<HTMLDivElement | null>(null)
  const lost = useRef({ retried: false, timer: 0 })

  const setReduced = (v: boolean) => { setReducedState(v); try { localStorage.setItem(MOTION_KEY, v ? 'reduce' : 'full') } catch { /* storage blocked */ } }

  useEffect(() => { loadScene().then((d) => { setReadyAt(performance.now()); setScene(d) }).catch((e) => setErr(e instanceof Error ? e.message : String(e))) }, [])
  useEffect(() => { if (bench) (window as unknown as { __BENCH__: unknown }).__BENCH__ = { ...bench, tier, adaptive: ADAPT, preset: PHONE ? 'phone' : 'desktop', sim_layer: layers.sim && !!simData.shown && !!simGeo, load: LOAD_M1 ? 'm1' : 'g3', reduced_motion: reduced } }, [bench])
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
  const retry3D = () => { lost.current.retried = false; setTier(FORCE_TIER ?? BEST_TIER); setProbing(true); setDraw(null); setCanvasKey((k) => k + 1) }
  const resetView = () => { const c = controls.current, v = VIEWS[view]; if (c) { c.object.position.copy(v.pos); c.target.copy(v.target); c.update() } }

  if (err) return <p className="serif fl-msg">The scene data did not load ({err}).</p>
  const e = CATALOG[sel]
  const frameloop = BENCH || probing ? 'always' : !visible ? 'never' : reduced ? 'demand' : 'always'
  const detail = tier === 0

  return (
    <div className={'fl-grid' + (logsOpen || simChartOpen ? ' logs-open' : '')}>
      {draw ? <Drawing scene={scene} reason={draw} onRetry={draw === 'nowebgl' ? null : retry3D} /> : (
      <div className="fl-canvas" ref={box} data-ready={data ? 'true' : 'false'} data-tier={tier} tabIndex={0} role="group"
        aria-label="3D view of the Volve field" aria-describedby="fl-keys"
        onKeyDown={(ev) => { if (handleKey(ev, controls.current, resetView)) ev.preventDefault() }}>
        <Canvas key={canvasKey} frameloop={frameloop} camera={{ fov: 40, near: 2, far: 60000, position: VIEWS.overview.pos.toArray() }} dpr={dprFor(tier, PHONE)} shadows={detail ? 'percentage' : false}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: BENCH || params.has('shot') }}
          onCreated={({ gl }) => { gl.localClippingEnabled = true; onContext(gl); if (MEMTEST) (window as unknown as { __FL_GL__: unknown }).__FL_GL__ = gl }}>
          <Suspense fallback={null}>
            {detail && <EnvLight />}
            <hemisphereLight args={['#dfe8ff', '#2a2420', 0.9]} />
            <directionalLight position={[260, 420, 180]} intensity={2.6} castShadow={detail}
              shadow-mapSize={[2048, 2048]} shadow-camera-left={-170} shadow-camera-right={170} shadow-camera-top={170} shadow-camera-bottom={-170}
              shadow-camera-near={50} shadow-camera-far={1200} shadow-bias={-0.0004} />
            <directionalLight position={[-900, 300, -400]} intensity={0.6} color={'#9fb6ff'} />
            <Ocean palette={palette} still={reduced} onSelect={setSel} segments={tier === 2 ? 48 : 160} />
            <Rig exploded={apart} focus={part} still={reduced} amountOut={explode} onSelect={setSel} onPart={(id) => { setSel('rig'); setPart(id) }} />
            <Vessel onSelect={setSel} />
            {scene && <>
              <Block seabed={scene.seabed} surface={scene.surface} ve={ve} colours={BLOCK_COLOURS} onSelect={setSel} detail={detail} />
              <Seabed grid={scene.seabed} palette={palette} onSelect={setSel} wire={detail} />
              <TopHugin grid={scene.surface} ve={ve} palette={palette} onSelect={setSel} wire={detail} covered={(layers.thickness && thick.status === 'ready') || (layers.sim && !!simGeo && !!simData.shown)} />
              <Well well={scene.well} ve={ve} palette={palette} onSelect={setSel} />
              {layers.thickness && thick.status === 'ready' && <ThicknessLayer grid={thick.data} ve={ve} onSelect={setSel} />}
              {layers.faults && faultData.status === 'ready' && <>
                <FaultLines traces={faultData.data.top} ve={ve} horizon="top" onSelect={(n) => { setSel('faults'); setFault(n) }} onHover={setHoverFault} />
                <FaultLines traces={faultData.data.base} ve={ve} horizon="base" onSelect={(n) => { setSel('faults'); setFault(n) }} onHover={setHoverFault} />
              </>}
              {layers.gr && grData.status === 'ready' && <GrPathLayer input={grData.data.input} ve={ve} onSelect={setSel} />}
              {layers.sim && simGeo && simData.shown && simRng && (!PHONE || simKEff !== null) && <>
                <SimPressureLayer geometry={simGeo} pressure={simData.shown.values.value} range={simRng} k={simKEff} ve={ve} onSelect={setSel} />
                {simWells && <SimWellLines wells={simWells} ve={ve} />}
              </>}
              <Picks picks={scene.picks} ve={ve} palette={palette} onSelect={setSel} />
              {LOAD_M1 && <PlaceholderLoad data={scene.data} ve={ve} palette={palette} wire={detail} />}
            </>}
          </Suspense>
          <OrbitControls ref={controls} makeDefault enableDamping={!reduced} maxDistance={20000} minDistance={20} />
          {ADAPT && FORCE_TIER === null && <Adaptive key={canvasKey} tier={tier} setTier={setTier} onFail={() => setDraw('probe')} ready={!!data} best={BEST_TIER} phone={PHONE} />}
          {!BENCH && data && <LabelSync items={labels} els={labelEls} />}
          {BENCH ? <Bench onDone={setBench} readyAt={readyAt} /> : <CameraRig view={view} reduced={reduced} controls={controls} />}
        </Canvas>
        {!BENCH && data && <div className="fl-lbls" aria-hidden="true">
          {labels.map((l) => <span key={l.key} className={'fl-lbl' + (l.part ? ' part' : '')} ref={(el) => { if (el) labelEls.current.set(l.key, el); else labelEls.current.delete(l.key) }}
            onClick={l.sel ? () => setSel(l.sel!) : undefined} style={{ visibility: 'hidden' }}>{l.text}</span>)}
        </div>}
        <p id="fl-keys" className="fl-keys mono">Drag or use arrow keys to turn · Shift + arrows to move · + and − to zoom · Home to reset</p>
        {LOAD_M1 && <p className="fl-load mono" role="note">Load test: grey and orange shapes are placeholders at Milestone 1 scale, not Volve data.</p>}
        {layers.sim && simM && <div className={'fl-simov' + (ve !== 1 ? ' with-ve' : '')}><PilotBanner meta={simM} /></div>}
        {ve !== 1 && <p className="fl-ve mono" role="status">Vertical exaggeration {ve}× below the seabed</p>}
        {BENCH && !bench && <p id="bench" className="mono" role="status">Benchmark running. Keep this tab open and in front.</p>}
        {bench && <div id="bench" className="mono" role="status">
          <p>Benchmark done: p50 {String(bench.p50_ms)} ms, p95 {String(bench.p95_ms)} ms.</p>
          <button type="button" onClick={() => navigator.clipboard?.writeText(JSON.stringify((window as unknown as { __BENCH__: unknown }).__BENCH__)).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy results'}</button>
          <pre>{JSON.stringify(bench, null, 1)}</pre>
        </div>}
      </div>)}

      <aside className="fl-side" aria-label="Field lab controls and inspector">
        {!draw && <>
          <div className="fl-ctl" role="group" aria-label="View">
            {(['overview', 'surface', 'subsurface'] as const).map((v) => (
              <button key={v} type="button" className={'btn' + (view === v ? ' p' : '')} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'overview' ? 'Overview' : v === 'surface' ? 'Rig' : 'Subsurface'}</button>))}
          </div>
          <label className="fl-ve-ctl mono">Vertical exaggeration <b>{ve}×</b>
            <input type="range" min={1} max={5} step={1} value={ve} onChange={(ev) => setVe(Number(ev.target.value))} aria-valuetext={`${ve} times below the seabed`} />
          </label>
          <label className="fl-chk mono"><input type="checkbox" checked={reduced} onChange={(ev) => setReduced(ev.target.checked)} /> Reduced motion</label>
          <p className="mono fl-note">Picture quality: {TIER_TEXT[tier]}{FORCE_TIER === null ? (PHONE ? ' (phone setting: lighter detail, no shadows; lowered further if needed)' : ' (set automatically to keep movement smooth)') : ''}</p>
          <LayerControls on={layers} set={(id: LayerId, v) => setLayers((l) => ({ ...l, [id]: v }))} status={{ thickness: thick, faults: faultData, gr: grData, sim: simMeta.status === 'ready' && simData.geometry.status !== 'idle' ? simData.geometry : simMeta }}
            extra={{ sim: simM && <SimControls meta={simM} step={simStep} onStep={setSimStep} layers={simLayers} k={simKEff} onK={setSimK} phone={PHONE} loading={simData.pressure.status === 'loading'} /> }} />
          <button type="button" className="btn fl-drawbtn" onClick={() => setDraw('user')}>Show as a drawing</button>
        </>}
        <button type="button" className="btn fl-drawbtn" aria-expanded={geoOpen} aria-controls="geo-panel" onClick={() => setGeoOpen((o) => !o)}>{geoOpen ? 'Hide geology context (F-12 and F-4)' : 'Geology context (F-12 and F-4)'}</button>
        {geoOpen && <GeologyPanel state={geo} />}
        <button type="button" className="btn fl-drawbtn" aria-expanded={logsOpen} aria-controls="logs-panel" onClick={() => setLogsOpen((o) => !o)}>{logsOpen ? 'Hide well logs (F-12, F-4)' : 'Well logs (F-12, F-4)'}</button>
        {logsOpen && <LogsPanel scenePicks={scene?.picks.value ?? null} />}
        <button type="button" className="btn fl-drawbtn" aria-expanded={simChartOpen} aria-controls="simchart-panel" onClick={() => setSimChartOpen((o) => !o)}>{simChartOpen ? 'Hide model vs measured (P-F-12, P-F-14)' : 'Model vs measured (P-F-12, P-F-14)'}</button>
        {simChartOpen && <SimChartsPanel state={simMeta} />}

        <h2 className="mono fl-h">Objects</h2>
        <ul className="fl-objs">
          {Object.values(CATALOG).map((c) => (
            <li key={c.id}><button type="button" className={'fl-obj' + (sel === c.id ? ' on' : '')} aria-pressed={sel === c.id} onClick={() => setSel(c.id)}>
              <i className={SWATCH[c.cls]} aria-hidden="true" />{c.name}</button></li>
          ))}
        </ul>

        <section className="fl-insp" aria-live="polite" aria-labelledby="insp-h">
          <p className="mono fl-cls"><i className={SWATCH[e.cls]} aria-hidden="true" />{CLASS_TEXT[e.cls]}</p>
          <h2 id="insp-h">{e.name}</h2>
          <p className="serif">{e.what}</p>
          {e.id === 'rig' && !draw && <div className="fl-apart">
            <button type="button" className={'btn' + (apart ? ' p' : '')} aria-pressed={apart}
              onClick={() => { const on = !apart; setApart(on); setView(on ? 'apart' : 'surface'); if (!on) setPart(null) }}>{apart ? 'Put back together' : 'Take apart'}</button>
            {apart && <ol className="fl-parts mono" aria-label="Rig parts">
              {RIG_PARTS.map((p) => <li key={p.id}><button type="button" className={part === p.id ? 'on' : ''} aria-pressed={part === p.id}
                onClick={() => setPart(part === p.id ? null : p.id)} onMouseEnter={() => setPart(p.id)} onFocus={() => setPart(p.id)}>{p.name}</button></li>)}
            </ol>}
            {apart && part && (() => { const p = RIG_PARTS.find((q) => q.id === part)!; return <p className="serif fl-partinfo"><b>{p.name}.</b> {p.what}</p> })()}
          </div>}
          {e.id === 'faults' && <FaultInspector faults={layers.faults && faultData.status === 'ready' ? faultData.data : null} fault={fault} hover={hoverFault} setFault={setFault} />}
          <dl>
            <dt className="mono">Source</dt><dd>{e.source}</dd>
            {e.method && <><dt className="mono">Method</dt><dd>{e.method}</dd></>}
            {e.note && <><dt className="mono">Note</dt><dd>{e.note}</dd></>}
          </dl>
        </section>

        <h2 className="mono fl-h">Legend</h2>
        <ul className="fl-legend mono">
          {CLASSES.map((k) => (
            <li key={k}><i className={SWATCH[k]} aria-hidden="true" />{CLASS_TEXT[k]}</li>
          ))}
        </ul>
        {!draw && layers.thickness && thick.status === 'ready' && <ThicknessLegend grid={thick.data} />}
        {!draw && layers.faults && faultData.status === 'ready' && <FaultLegend faults={faultData.data} />}
        {!draw && layers.gr && grData.status === 'ready' && <GrLegend data={grData.data} />}
        {!draw && layers.sim && simM && simData.shown && <SimLegend meta={simM} seq={simData.shown.seq} k={simKEff} faces={null} />}
        <p className="mono fl-note">Scene date {data?.scene_date ?? '2014-06-30'} · ED50 / UTM 31N · metres · tube widths not to scale</p>
      </aside>
    </div>
  )
}
