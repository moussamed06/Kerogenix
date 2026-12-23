import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { bitAt, type Tag, type V3 } from './route'
import { PIG } from './gas'
import { OIL, ROUTES, type RouteId } from './routes'
import { NOTES, SITE } from './notes'
import { World } from './world'
import { lang, LANGS, load, page, T, type Lang } from './i18n'
import { QUESTIONS } from './facts'
import { barrel, Emit, Strip } from './panels'
import { mixAt, Sound } from './sound'
import { Ride } from './ride'
import { Kick, KICK_TAGS, KICK_U, type Choice } from './kick'

await load(); page()

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>('c'), cap = $('cap'), stops = $('stops'), scrub = $<HTMLInputElement>('scrub'), playBtn = $<HTMLButtonElement>('play'), autoBtn = $<HTMLButtonElement>('auto'), tagBox = $('tags')
const q = new URLSearchParams(location.search), reduce = matchMedia('(prefers-reduced-motion: reduce)')
// on the website the journey sits in a frame of the page (?embed=1), or fills the window with a way back
const onSite = import.meta.env.MODE === 'site', embed = onSite && q.has('embed')
if (onSite) document.body.classList.add(embed ? 'embed' : 'alone')
if (onSite && !embed) { const a = document.createElement('a'); a.href = lang === 'en' ? './index.html' : `../${lang}/journey/index.html`; a.id = 'home'; a.textContent = T('Back to the page'); document.querySelector('header')!.append(a) }
let still = reduce.matches || q.get('motion') === 'reduce'
type View = 'journey' | 'follow' | 'xray' | 'ride'
const VIEWS: [View, string][] = [['journey', 'Journey'], ['follow', 'Close up'], ['xray', 'X-ray'], ['ride', 'Ride along']], PATHS: [RouteId, string][] = [['oil', 'Oil'], ['gas', 'Gas'], ['water', 'Water'], ['jet', 'Jet fuel'], ['diesel', 'Diesel']]
let R = ROUTES[PATHS.find(([k]) => k === q.get('route'))?.[0] ?? 'oil']
let view: View = (VIEWS.find(([v]) => v === q.get('view'))?.[0]) ?? 'journey', s = R.secondsAt(Math.max(0, Math.min(R.n, Number(q.get('u') ?? 0) || 0))), playing = !still && !q.has('u'), auto = true, clock = 0
if (still && !q.has('u')) s = R.secondsAt(R.stills[0])

/** A row of buttons of which one is chosen; arrow keys move the choice. */
function radios<T extends string>(box: HTMLElement, list: [T, string][], now: () => T, set: (v: T) => void) {
  for (const [v, name] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = T(name); b.setAttribute('role', 'radio'); b.dataset.v = v; b.onclick = () => set(v); box.append(b) }
  box.onkeydown = (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? list.length - 1 : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); set(list[(list.findIndex(([v]) => v === now()) + d) % list.length][0]); box.querySelector<HTMLElement>('[aria-checked=true]')!.focus() }
}
const mark = (box: HTMLElement, v: string) => { for (const b of box.querySelectorAll('button')) { const on = b.dataset.v === v; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1 } }
radios($('views'), VIEWS, () => view, setView); radios($('routes'), PATHS, () => R.id, (id) => goRoute(id))
/** Everything on the page that depends on the route: stops, labels, colour. The 3D part adds its own labels. */
let onRoute = () => {}
const MINE: Record<RouteId, string> = { oil: 'Your oil', gas: 'Your gas', water: 'Your water', jet: 'Your jet fuel', diesel: 'Your diesel' }
function dress() {
  document.querySelector('h1')!.textContent = document.title = T({ oil: 'From the drill to the car', gas: 'From the drill to the flame', water: 'The water goes back down', jet: 'From the drill to the sky', diesel: 'From the drill to the ship' }[R.id])
  document.body.dataset.route = R.id; mark($('routes'), R.id); stops.textContent = ''; delete stops.dataset.n
  R.stops.forEach((name, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', T('Stop {n}: {name}', { n: i + 1, name: T(name) })); b.innerHTML = '<i></i><span></span>'; b.querySelector('span')!.textContent = T(name); b.onclick = () => goStop(i); li.append(b); stops.append(li) }); strip.draw(R); emit.draw(R); onRoute()
}
function goRoute(id: RouteId, stop = 0) { if (id !== R.id) { R = ROUTES[id]; jump = true; dress() } goStop(stop) }
let jump = false // a new route starts somewhere else: the camera goes there at once, not across the whole field
const SPEEDS = [1, 2, 3]
let speed = SPEEDS.includes(Number(q.get('speed'))) ? Number(q.get('speed')) : 1
for (const n of SPEEDS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = `${n}×`; b.setAttribute('aria-label', T('Speed {n} times', { n })); b.onclick = () => setSpeed(n); $('speed').append(b) }
function setSpeed(n: number) { speed = n; [...$('speed').children].forEach((b, i) => b.setAttribute('aria-pressed', String(SPEEDS[i] === n))) }
setSpeed(speed)

function shut() { resume = false; $('card').hidden = $('barrel').hidden = $('quiz').hidden = true; if (kick) endKick(false) }
// ---- the kick: once in the oil story the reader is the driller. The story waits while it plays.
let kick: Kick | null = null, kickSeen = false, kickRuns = true, goOn = false
const CHOICES: Record<Choice, string> = { shut: 'Shut the well in', wait: 'Wait and watch', again: 'Try again' }, METERS: [string, (k: Kick) => number][] = [['Mud tanks', (k) => 0.2 + 0.8 * k.gain], ['Flow out of the well', (k) => k.flow], ['Pressure under the preventer', (k) => k.pressure]]
for (const [name] of METERS) { const d = document.createElement('div'); d.innerHTML = '<span></span><i><b></b></i>'; d.querySelector('span')!.textContent = T(name); $('meters').append(d) }
function startKick() { kickSeen = true; goOn = playing; setPlay(false); $('card').hidden = $('barrel').hidden = $('quiz').hidden = true; kick = new Kick(); kickRuns = true; s = OIL.secondsAt(KICK_U); backToAuto(); if (still) kick.settle(); $('driller').hidden = false; playBtn.textContent = T('Pause'); acts() }
function endKick(play = goOn) { kick = null; $('driller').hidden = true; setPlay(play && !still) }
let shown = ''
/** The buttons of the moment. The first choice is not put under the reader's finger: the focus stays where it is unless it was on a button that goes away. */
function acts() {
  if (!kick) return; const c = kick.choices, id = c.join(); if (id === shown && $('acts').children.length) return; shown = id; const had = $('acts').contains(document.activeElement); $('acts').textContent = ''
  for (const a of c) { const b = document.createElement('button'); b.type = 'button'; b.textContent = T(CHOICES[a]); b.className = a === 'shut' ? 'main' : ''; b.onclick = () => { kick?.act(a); kickRuns = true; playBtn.textContent = T('Pause'); if (still) kick?.settle(); acts() }; $('acts').append(b) }
  const l = document.createElement('button'); l.type = 'button'; l.textContent = T('Back to the story'); l.onclick = () => { endKick(); canvas.focus() }; $('acts').append(l); if (had) $('acts').querySelector('button')!.focus()
}
$('drill').onclick = () => { startKick(); $('acts').querySelector('button')!.focus() }
function setView(v: View) { view = v; backToAuto(); mark($('views'), v) }
function goStop(i: number) { shut(); const k = Math.max(0, Math.min(R.n - 1, i)); s = R.secondsAt(still ? R.stills[k] : k + 0.001); backToAuto() }
function setPlay(p: boolean) { if (p && kick) endKick(false); playing = p && !still; if (playing && s >= R.total) s = 0; playBtn.textContent = T(playing ? 'Pause' : s >= R.total ? 'Replay' : 'Play') }
function backToAuto() { auto = true; autoBtn.hidden = true }
const toggle = () => { if (kick) { kickRuns = !kickRuns; playBtn.textContent = T(kickRuns ? 'Pause' : 'Play') } else { shut(); setPlay(!playing) } }
playBtn.onclick = toggle; autoBtn.onclick = () => { backToAuto(); canvas.focus() }
$('prev').onclick = () => goStop(Math.floor(R.uAt(s) - (still ? 0 : 0.12)) - (still ? 1 : 0)); $('next').onclick = () => goStop(Math.min(R.n - 1, Math.floor(R.uAt(s))) + 1)
scrub.oninput = () => { shut(); s = (Number(scrub.value) / 1000) * R.total; if (still) s = R.secondsAt(R.stills[Math.min(R.n - 1, Math.floor(R.uAt(s)))]); setPlay(false); backToAuto() }
addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement).closest('input,button,select,a') && (e.key === ' ' || e.key.startsWith('Arrow'))) return
  if (e.key === 'Escape') { if (document.body.classList.contains('clean')) return clean(false); if (!$('more').hidden) return options(false, true); if (!$('barrel').hidden) return lid(true); return closeNote() }
  if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey) return clean()
  if (e.key === ' ') { e.preventDefault(); if (!still || kick) toggle() } else if (e.key === 'ArrowRight') $('next').click(); else if (e.key === 'ArrowLeft') $('prev').click(); else if (/^[1-9]$/.test(e.key) && Number(e.key) <= R.n) goStop(Number(e.key) - 1); else if (!still && (e.key === '+' || e.key === '=')) setSpeed(Math.min(3, speed + 1)); else if (!still && e.key === '-') setSpeed(Math.max(1, speed - 1))
})
// ---- equipment notes: opening one stops the story, closing it goes on
let back: HTMLElement | null = null, resume = false
function openNote(id: string, from: HTMLElement) {
  const n = NOTES[id]; if (!n) return; if ($('card').hidden) resume = kick ? kickRuns : playing; if (kick) kickRuns = false; else setPlay(false); back = from
  $('cardname').textContent = T(n.name); $('what').textContent = T(n.what); $('value').hidden = !n.value; $('value').firstElementChild!.textContent = T(n.value?.[0] ?? ''); $('value').lastElementChild!.textContent = T(n.value?.[1] ?? '')
  const src = $('source'); src.hidden = !n.source; src.textContent = ''; if (n.source) { const a = document.createElement('a'); a.href = n.source[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n.source[0]; if (lang !== 'en') { a.lang = 'en'; a.dir = 'ltr' } src.append(T('Source:') + ' ', a) }
  const l = $<HTMLAnchorElement>('lesson'); l.hidden = !n.lesson; if (n.lesson) { l.textContent = T('Lesson: {name}', { name: T(n.lesson[0]) }); l.href = (onSite ? '../' : SITE) + (lang === 'en' || (/^book/.test(n.lesson[1]) && lang !== 'fr' && lang !== 'ar') ? '' : lang + '/') + n.lesson[1] }
  $('card').hidden = false; $('cardname').focus()
}
function closeNote() { if ($('card').hidden) return; $('card').hidden = true; (back?.isConnected && back.style.display !== 'none' ? back : canvas).focus(); if (resume) { if (kick) kickRuns = true; else setPlay(true) } resume = false }
$('close').onclick = closeNote
const motion = () => { still = reduce.matches || q.get('motion') === 'reduce'; playBtn.hidden = $('speed').hidden = still; if (still) { setPlay(false); goStop(Math.min(R.n - 1, Math.floor(R.uAt(s)))) } }
reduce.onchange = motion

// ---- options: figures, teacher mode, sound, language
const strip = new Strip($('strip')), emit = new Emit($('emit')), sound = new Sound(), wide = innerWidth > 900 && innerHeight > 600
let teacher = false, loud = false
const flag = (k: string, or: boolean) => (q.has(k) ? q.get(k) !== '0' : or)
function options(show = $('more').hidden, focus = false) { $('more').hidden = !show; $('open').setAttribute('aria-expanded', String(show)); if (show) $('more').querySelector<HTMLElement>('button')!.focus(); else if (focus) $('open').focus() }
function clean(on = !document.body.classList.contains('clean')) { options(false); document.body.classList.toggle('clean', on); canvas.focus() }
function choice(name: string, more: string, on: boolean, set: (v: boolean) => void) { const b = document.createElement('button'), t = document.createElement('span'), m = document.createElement('small'); b.type = 'button'; b.setAttribute('role', 'switch'); t.textContent = T(name); m.textContent = T(more); t.append(m); b.append(t); const put = (v: boolean) => { b.setAttribute('aria-checked', String(v)); set(v) }; b.onclick = () => put(b.getAttribute('aria-checked') !== 'true'); $('more').append(b); put(on) }
const fit = () => strip.fit($('bar'), scrub)
choice('Pressure and temperature', 'Typical values from the rock to the engine', flag('strip', wide), (v) => { $('strip').hidden = !v; fit() })
choice('Emissions', 'What each stop releases', flag('emissions', false), (v) => { $('emit').hidden = !v })
choice('Teacher mode', 'Big text, and a question at the end of every stop', flag('teacher', false), (v) => { teacher = v; document.body.classList.toggle('teacher', v); $('teach').hidden = !v; if (!v) $('quiz').hidden = true })
choice('Sound', 'Made by the browser, not recorded', false, (v) => { loud = v; if (v) sound.start(); else sound.stop() })
if (onSite) { const a = document.createElement('a'); a.href = lang === 'en' ? './sheet.html' : `../${lang}/journey/sheet.html`; a.target = '_blank'; a.textContent = T('Printable sheet for a class'); $('more').append(a) }
{ const l = document.createElement('label'), n = document.createElement('select'); l.append(T('Language'), n); for (const [k, name] of Object.entries({ en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', ar: 'العربية' } satisfies Record<Lang, string>)) n.add(new Option(name, k, k === lang, k === lang)); $('more').append(l)
  n.onchange = () => { const to = n.value as Lang; if (!LANGS.includes(to)) return; if (embed) { parent.location.href = new URL(to === 'en' ? './index.html' : `../${to}/journey/index.html`, location.href).href; return } const w = new URL(location.href); w.searchParams.set('lang', to); w.searchParams.set('route', R.id); w.searchParams.set('u', R.uAt(s).toFixed(3)); location.href = w.href } }
{ const b = document.createElement('button'), m = document.createElement('small'), t = document.createElement('span'); b.type = 'button'; t.textContent = T('Hide the controls'); m.textContent = T('For films and screenshots. Press H or tap the picture to bring them back.'); t.append(m); b.append(t); b.onclick = () => clean(true); $('more').append(b) }
$('open').onclick = () => options(); addEventListener('pointerdown', (e) => { if (!$('more').hidden && !(e.target as HTMLElement).closest('#more, #tools')) options(false) }); addEventListener('resize', fit)
// ---- one barrel
barrel($('cuts')); let wasPlaying = false
function lid(focus = false) { $('barrel').hidden = true; if (wasPlaying) setPlay(true); if (focus) $('what-in').focus() }
$('what-in').onclick = () => { wasPlaying = playing; setPlay(false); $('card').hidden = true; $('barrel').hidden = false; $('barrelname').focus() }; $('lid').onclick = () => lid(true)
for (const b of $('barrel').querySelectorAll<HTMLButtonElement>('[data-way]')) b.onclick = () => { const id = b.dataset.way as RouteId; $('barrel').hidden = true; if (id !== 'oil') goRoute(id); setPlay(true); canvas.focus() }
// ---- teacher mode
function ask(i: number) { const [a, b] = QUESTIONS[R.id][i]; setPlay(false); $('card').hidden = $('barrel').hidden = true; $('ask').textContent = T(a); $('answer').textContent = T(b); $('answer').hidden = true; $('show').hidden = false; $('quiz').hidden = false; $('ask').focus() }
$('show').onclick = () => { $('answer').hidden = false; $('show').hidden = true; $('on').focus() }; $('again').onclick = () => ask(Math.min(R.n - 1, Math.floor(R.uAt(s))))
$('on').onclick = () => { $('quiz').hidden = true; const u = R.uAt(s), n = Math.floor(u); if (u > n + 0.98 && n + 1 < R.n) { s = R.secondsAt(n + 1 + 1e-4); setPlay(true) } else if (still) goStop(n + 1); else if (s < R.total) setPlay(true); canvas.focus() }

let renderer: THREE.WebGLRenderer | null = null
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }) } catch { $('fail').hidden = false; canvas.hidden = true }
const words = (u: number) => {
  const t = T(kick ? kick.text : R.captionAt(u)); if (cap.textContent !== t) cap.textContent = t
  const n = Math.min(R.n - 1, Math.floor(u)); $('fork').hidden = R.id !== 'oil' || u < 3.1 || u > 3.95; strip.at(u); emit.at(u); $('split').hidden = R.id !== 'oil' || u < 5.42 || u > 6 || !$('barrel').hidden; $('dare').hidden = Boolean(kick) || R.id !== 'oil' || u < 1.5 || u > 1.76; if (kick) { METERS.forEach(([, f], i) => { ($('meters').children[i].querySelector('b') as HTMLElement).style.transform = `scaleX(${f(kick!).toFixed(3)})` }); acts() }
  if (stops.dataset.n !== String(n)) { stops.dataset.n = String(n); [...stops.querySelectorAll('button')].forEach((b, i) => { b.className = i < n ? 'past' : i === n ? 'now' : ''; if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current') }) }
  if (document.activeElement !== scrub || playing) scrub.value = String(Math.round((s / R.total) * 1000)); scrub.setAttribute('aria-valuetext', T('Stop {n}: {name}', { n: n + 1, name: T(R.stops[n]) }))
}

if (renderer) {
  const r = renderer, world = new World(), cam = new THREE.PerspectiveCamera(38, 1, 0.05, 1400), ctl = new OrbitControls(cam, canvas)
  // Three.js fixes a material as opaque when it first compiles; without this line the X-ray view could not fade materials later
  THREE.ShaderChunk.opaque_fragment = THREE.ShaderChunk.opaque_fragment.replace(/#ifdef OPAQUE[\s\S]*?#endif/, '')
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.62
  const pm = new THREE.PMREMGenerator(r); world.scene.environment = pm.fromScene(new RoomEnvironment(), 0.05).texture; world.scene.environmentIntensity = 0.28; pm.dispose()
  ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.minDistance = 1; ctl.maxDistance = 400; ctl.enabled = true
  // in the page, the wheel scrolls the page until the reader has clicked the model
  if (embed) { ctl.enableZoom = false; canvas.addEventListener('pointerdown', () => { ctl.enableZoom = true }, { capture: true }); addEventListener('blur', () => { ctl.enableZoom = false }) }
  let seen = true; if (embed) new IntersectionObserver((v) => { seen = v[v.length - 1].isIntersecting }).observe(canvas)
  let grab = false; ctl.addEventListener('start', () => { grab = true }); ctl.addEventListener('end', () => { grab = false }); ctl.addEventListener('change', () => { if (grab && auto) { auto = false; autoBtn.hidden = false } })
  let ratio = Math.min(devicePixelRatio, 2), slow = 0, fast = 0, x = view === 'xray' ? 1 : 0, f = view === 'follow' ? 1 : 0, g = 0, last = performance.now(), first = true
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setPixelRatio(ratio); r.setSize(w, h, false); cam.aspect = w / h; cam.setViewOffset(w, h, 0, Math.round(h * 0.1), w, h) }
  const ro = new ResizeObserver(size); ro.observe(canvas)
  const ride = new Ride(), UP = new THREE.Vector3(0, 1, 0); world.scene.add(ride.root)
  let pool: HTMLElement[] = [], mine = document.createElement('b'), kickTags: HTMLElement[] = []
  const tag = (t: Tag) => { const b = document.createElement(t.note ? 'button' : 'b'); b.textContent = T(t.text); if (t.water) b.className = 'water'; if (t.note) { const n = t.note; b.setAttribute('aria-haspopup', 'dialog'); b.onclick = () => openNote(n, b) } b.style.display = 'none'; tagBox.append(b); return b }
  onRoute = () => {
    tagBox.textContent = ''; pool = R.tags.map((t) => tag(t))
    mine = document.createElement('b'); mine.className = 'mine'; mine.textContent = T(MINE[R.id]); tagBox.append(mine); kickTags = R.id === 'oil' ? KICK_TAGS.map((t) => tag(t)) : []
  }
  // clicking the equipment itself opens the same note as its tag
  const ray = new THREE.Raycaster(), box = new THREE.Box3(), hit = new THREE.Vector3(); let down: [number, number] | null = null
  const under = (e: PointerEvent) => { const c = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - c.left) / c.width) * 2 - 1, 1 - ((e.clientY - c.top) / c.height) * 2), cam); let best = 1e9, id = ''; if (kick) return ''; const u = R.uAt(s); for (const [n, a, b, from, to] of R.parts) { if (u < from || u > to) continue; box.min.set(...a); box.max.set(...b); if (ray.ray.intersectBox(box, hit)) { const d = hit.distanceTo(ray.ray.origin); if (d < best) { best = d; id = n } } } return id }
  canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY] }); canvas.addEventListener('pointerup', (e) => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; if (document.body.classList.contains('clean')) return clean(false); const id = under(e); if (id) { backToAuto(); openNote(id, canvas) } })
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !e.buttons) canvas.style.cursor = under(e) ? 'pointer' : '' })
  let floor = 0, roof = 64, inside = 0
  const v = new THREE.Vector3(), pos = new THREE.Vector3(), look = new THREE.Vector3(), rects: number[][] = []
  /** Tags stay in the picture, off the controls and off each other. */
  const place = (b: HTMLElement, at: V3, dx: number, dy: number) => {
    v.set(...at).project(cam); const w = canvas.clientWidth, h = canvas.clientHeight, sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h
    if (v.z > 1 || sx < 4 || sx > w - 20 || sy < roof || sy > floor - 8) { b.style.display = 'none'; return }
    b.style.display = ''; const bw = b.offsetWidth, bh = b.offsetHeight; let X = Math.min(sx + dx, w - bw - 8), Y = sy + dy
    for (let i = 0; i < 6 && rects.some(([a, c, d, e]) => X < a + d && X + bw > a && Y < c + e && Y + bh > c); i++) Y += bh + 4
    if (Y > sy + dy && Y + bh > floor) { b.style.display = 'none'; return }
    rects.push([X, Y, bw, bh]); b.style.transform = `translate(${Math.round(X)}px,${Math.round(Y)}px)`
  }
  r.setAnimationLoop((now) => {
    if (!seen && !first) { last = now; return } // scrolled away: the story waits
    const dt = Math.min(0.1, (now - last) / 1000), raw = now - last; last = now
    const rate = playing ? speed : 1 // the scene and the camera keep up with the story
    const before = s; if (playing) { s += dt * rate; if (s >= R.total) { s = R.total; setPlay(false) }
      if (teacher) { const n = Math.floor(R.uAt(before) + 1e-6); if (R.uAt(s) >= n + 1 - 1e-6) { s = n + 1 < R.n ? R.secondsAt(n + 1 - 0.002) : R.total; ask(n) } } }
    if (playing && !kick && !kickSeen && R.id === 'oil' && before < OIL.secondsAt(KICK_U) && s >= OIL.secondsAt(KICK_U)) startKick()
    if (kick && kickRuns && !still) { kick.step(dt * speed); if (kick.phase === 'safe' && kick.t > 6 && goOn) endKick() }
    if (!still) clock += dt * rate
    if (jump) { jump = false; first = true }
    const u = R.uAt(s), p = R.parcelAt(u), ease = still || first ? 1 : 1 - Math.exp(-dt / 0.17)
    x += ((view === 'xray' ? 1 : 0) - x) * ease; const waits = R.id === 'oil' && u > 0.6 && u < 2.36; f += ((view === 'follow' || (view === 'ride' && !waits) ? 1 : 0) - f) * ease; g += ((view === 'ride' && !kick && !still ? 1 : 0) - g) * ease; if (g < 0.002) g = 0; if (x < 0.002) x = 0; if (x > 0.998) x = 1
    if (auto) {
      const a = kick ? kick.view : R.cameraAt(u), b = kick ? kick.view : R.followAt(u), sway = still ? 0 : Math.sin(clock * 0.18) * 0.05
      const mix = (i: number, k: 'pos' | 'look') => a[k][i] + (b[k][i] - a[k][i]) * f
      look.set(mix(0, 'look'), mix(1, 'look'), mix(2, 'look')); pos.set(mix(0, 'pos'), mix(1, 'pos'), mix(2, 'pos')).sub(look)
      const portrait = Math.max(1, Math.min(1.9, 1.25 / cam.aspect)); pos.multiplyScalar(portrait).applyAxisAngle(THREE.Object3D.DEFAULT_UP, sway).add(look)
      const k = first || still ? 1 : 1 - Math.exp((-dt * rate) / (kick ? 0.55 : 0.16)); cam.position.lerp(pos, k); ctl.target.lerp(look, k); let inn = 0
      if (g) { const q = ride.pose(R, u, clock, g); inn = q.w * g; cam.position.lerp(q.pos, inn); ctl.target.lerp(q.look, inn); cam.up.copy(UP).lerp(q.up, inn).normalize() } else { cam.up.copy(UP); ride.hide() }
      const fov = 38 + 34 * inn; if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix() } inside = inn; cam.lookAt(ctl.target)
    } else { ride.hide(); inside = 0; if (cam.fov !== 38) { cam.fov = 38; cam.updateProjectionMatrix() } cam.up.copy(UP); ctl.update() }
    if (loud) sound.mix(kick ? { wind: 0.5, rig: kick.pump, flow: kick.phase === 'blowout' ? 1 : 0.4 * kick.flow, alarm: kick.phase === 'choose' || kick.phase === 'wait' ? 0.6 : 0 } : mixAt(R.id, u), playing || (kick && kickRuns) ? 1 : 0.25)
    first = false; world.xray(x); world.update(R, u, clock, cam, p, ctl.target, kick)
    const all: THREE.Object3D[] = []; if (warm) { warm = false; world.scene.traverse((o) => { if (o.frustumCulled) { all.push(o); o.frustumCulled = false } }) } // one full frame sends every shape to the graphics card
    r.render(world.scene, cam); for (const o of all) o.frustumCulled = true
    words(u); rects.length = 0; const edge = canvas.getBoundingClientRect(); for (const q of ['togas', 'towater', 'drill', 'what-in', 'again']) { const c = $(q).getBoundingClientRect(); if (c.width) rects.push([c.left - edge.left, c.top - edge.top, c.width, c.height]) } roof = document.querySelector('header')!.offsetHeight + 14; if (innerWidth <= 640 && !$('emit').hidden) roof = $('emit').offsetTop + $('emit').offsetHeight + 4; floor = cap.getBoundingClientRect().top - canvas.getBoundingClientRect().top; const engine = R.id === 'oil' && u > 8.42; kickTags.forEach((b, i) => { const t = KICK_TAGS[i]; if (kick && t.on.includes(kick.phase)) place(b, t.at, 14, -12); else b.style.display = 'none' }); if (inside > 0.4) { for (const b of [...pool, mine]) b.style.display = 'none' } else if (u < R.ends && !kick) place(mine, p, engine ? -150 : 16, engine ? 6 : -34); else mine.style.display = 'none'
    if (inside <= 0.4) R.tags.forEach((t, i) => { if (u >= t.from && u <= t.to && !kick) place(pool[i], t.pig ? [PIG(u), t.at[1], t.at[2]] : t.bit === undefined ? t.at : [t.at[0], t.bit - bitAt(u), t.at[2]], 14, -12); else pool[i].style.display = 'none' })
    // resolution follows the frame time: down when it drops, back up slowly
    if (raw < 400) { slow = raw > 24 ? slow + 1 : Math.max(0, slow - 1); fast = raw < 14 ? fast + 1 : 0 }
    if (slow > 40 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.8); slow = 0; size() } else if (fast > 400 && ratio < Math.min(devicePixelRatio, 2)) { ratio = Math.min(devicePixelRatio, 2, ratio * 1.15); fast = 0; size() }
    canvas.dataset.ready = 'true'
  })
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); $('fail').hidden = false; $('fail').textContent = T('The browser stopped the 3D picture. Reload the page to bring it back.') })
  // Prepare the parts that are still out of sight now, in the background, so that nothing stutters when they come into view
  let warm = false; void r.compileAsync(world.scene, cam).then(() => { warm = true })
  if (q.has('stats')) Object.assign(window, { __ask: ask, __view: setView, __r: r, __kick: () => { startKick(); kickRuns = false; return kick }, __go: (id: RouteId, u: number) => { goRoute(id); jump = true; s = R.secondsAt(u) } })
} else { let l = performance.now(); setInterval(() => { const n = performance.now(); if (playing) s = Math.min(R.total, s + ((n - l) / 1000) * speed); l = n; words(R.uAt(s)) }, 200) }
$('togas').onclick = () => { goRoute('gas'); setPlay(true); stops.querySelector('button')!.focus() }; $('towater').onclick = () => { goRoute('water'); setPlay(true); stops.querySelector('button')!.focus() }
if (embed) addEventListener('message', (e) => { if (e.origin !== location.origin) return; const n = Number(e.data?.journeyStop), to = ROUTES[(e.data?.journeyRoute ?? 'oil') as RouteId]; if (to && n >= 1 && n <= to.n) { goRoute(to.id, n - 1); setPlay(true) } })
dress(); fit(); setView(view); setPlay(playing); playBtn.hidden = $('speed').hidden = still
