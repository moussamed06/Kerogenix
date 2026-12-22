// G4.5e location map: where Volve is, in two drawings (the North Sea; the field and this scene's block), with coordinates and distances.
// Loads when opened, through the data-access module. No map tiles and no other site is contacted.
import type { ReactNode } from 'react'
import { loadLocation, type LocationMap } from '../data/access'
import { CLASS_TEXT, REGISTRY, swatchFor, type Labelled, type PropertyId } from '../data/meta'
import { BLOCK } from '../data/scene'
import { useLazy, type Lazy } from './layers'

export const useLocationData = (on: boolean): Lazy<Labelled<LocationMap>> => useLazy<Labelled<LocationMap>>(on, loadLocation)
export const deg = (v: number, axis: 'lat' | 'lon') => `${Math.abs(v).toFixed(5)}° ${axis === 'lat' ? (v < 0 ? 'S' : 'N') : v < 0 ? 'W' : 'E'}`
const metres = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const W = 280, PAD = 0.5
type Frame = { x: (v: number) => number; y: (v: number) => number; h: number; px: number }
/** Equal scale on both axes; north (or minus z) is up. */
function frame(x0: number, x1: number, bottom: number, top: number): Frame {
  const s = (W - 2 * PAD) / (x1 - x0), up = top > bottom ? 1 : -1
  return { x: (v) => PAD + (v - x0) * s, y: (v) => PAD + (top - v) * up * s, h: Math.abs(top - bottom) * s + 2 * PAD, px: s }
}
const path = (ring: [number, number][], f: Frame) => 'M' + ring.map(([x, y]) => `${f.x(x).toFixed(1)} ${f.y(y).toFixed(1)}`).join('L') + 'Z'

function Furniture({ f, length, label }: { f: Frame; length: number; label: string }) {
  const y = f.h - 12, x = 12
  return <>
    <g className="scale"><path d={`M${x} ${y - 4}V${y}H${x + length * f.px}V${y - 4}`} /><text x={x + (length * f.px) / 2} y={y - 5} textAnchor="middle">{label}</text></g>
    <g className="north"><path d={`M${W - 18} 34V14m-4 6l4 -6l4 6`} /><text x={W - 18} y={46} textAnchor="middle">N</text></g>
  </>
}

const NAMES: [string, number, number][] = [['Norway', 775, 6590], ['Scotland', 80, 6370], ['Denmark', 826, 6165]]

export function RegionMap({ d }: { d: LocationMap }) {
  const [e0, e1, n0, n1] = d.window_km, f = frame(e0, e1, n0, n1), [tx, ty] = d.template.map
  return (
    <svg viewBox={`0 0 ${W} ${f.h.toFixed(1)}`} role="img" aria-labelledby="loc-r-t loc-r-d" className="fl-loc-svg">
      <title id="loc-r-t">Volve in the North Sea, between Norway and Scotland</title>
      <desc id="loc-r-d">{`Volve is ${d.coast.norway.km.toFixed(0)} km from the nearest land in Norway and ${d.coast.united_kingdom.km.toFixed(0)} km from the nearest land in the United Kingdom, islands included.`}</desc>
      <path className="land" d={d.land.map((r) => path(r, f)).join('')} />
      {(['norway', 'united_kingdom'] as const).map((k) => <line key={k} className="dist" x1={f.x(tx)} y1={f.y(ty)} x2={f.x(d.coast[k].map[0])} y2={f.y(d.coast[k].map[1])} />)}
      {NAMES.map(([n, x, y]) => <text key={n} className="land-name" x={f.x(x)} y={f.y(y)} textAnchor="middle">{n}</text>)}
      <text className="sea" x={f.x(470)} y={f.y(6330)} textAnchor="middle">North Sea</text>
      {(['norway', 'united_kingdom'] as const).map((k) => <circle key={k} className="end" cx={f.x(d.coast[k].map[0])} cy={f.y(d.coast[k].map[1])} r={1.8} />)}
      <circle className="spot" cx={f.x(tx)} cy={f.y(ty)} r={4} />
      <text className="name" x={f.x(tx)} y={f.y(ty) + 15} textAnchor="middle">Volve</text>
      <Furniture f={f} length={200} label="200 km" />
    </svg>
  )
}

export function FieldMap({ d }: { d: LocationMap }) {
  const all = d.field.rings.flat(), pad = 700
  const xs = [...all.map((p) => p[0]), BLOCK.x0, BLOCK.x1], zs = [...all.map((p) => p[1]), BLOCK.z0, BLOCK.z1]
  const f = frame(Math.min(...xs) - pad, Math.max(...xs) + pad, Math.max(...zs) + pad, Math.min(...zs) - pad)
  return (
    <svg viewBox={`0 0 ${W} ${f.h.toFixed(1)}`} role="img" aria-labelledby="loc-f-t loc-f-d" className="fl-loc-svg">
      <title id="loc-f-t">The Volve field outline, this scene’s block and the platform position</title>
      <desc id="loc-f-d">The block is 2.4 by 2.4 km. The platform stood over the F template, inside the block.</desc>
      <path className="field" d={d.field.rings.map((r) => path(r, f)).join('')} />
      <rect className="block" x={f.x(BLOCK.x0)} y={f.y(BLOCK.z0)} width={(BLOCK.x1 - BLOCK.x0) * f.px} height={(BLOCK.z1 - BLOCK.z0) * f.px} />
      <circle className="spot" cx={f.x(0)} cy={f.y(0)} r={3.5} />
      <text className="name" x={f.x(0) + 7} y={f.y(0) + 3}>Platform</text>
      <text x={f.x(BLOCK.x0)} y={f.y(BLOCK.z1) + 11}>Block</text>
      <Furniture f={f} length={1000} label="1 km" />
    </svg>
  )
}

const Cls = ({ id, children }: { id: PropertyId; children: ReactNode }) =>
  <li className="mono"><i className={swatchFor(REGISTRY[id])} aria-hidden="true" /><span>{children} <b>{CLASS_TEXT[REGISTRY[id].class]}</b>. {REGISTRY[id].attribution}</span></li>

export function LocationSections({ data }: { data: Labelled<LocationMap> }) {
  const d = data.value, t = d.template
  return <>
    <p className="serif fl-loc-lead">Volve lies in the Norwegian sector of the North Sea, about {d.coast.norway.km.toFixed(0)} km from the nearest land in Norway and {d.coast.united_kingdom.km.toFixed(0)} km from the nearest land in the United Kingdom, islands included.</p>
    <figure className="fl-bur"><RegionMap d={d} /><figcaption className="mono fl-note">WGS 84 / UTM 31N; N is grid north. Coastline simplified for this size; the distances use the full coastline. Both dashed lines end on small islands.</figcaption></figure>
    <figure className="fl-bur"><FieldMap d={d} /><figcaption className="mono fl-note">Solid outline: the regulator’s field outline, updated {d.field.updated}. Dashed square: the block in this scene. Dot: the platform position. The regulator records the facility as removed in 2018.</figcaption></figure>
    <table className="fl-geo-t mono">
      <caption>Coordinates</caption>
      <thead><tr><th scope="col">Point</th><th scope="col">ED50 / UTM 31N (m)</th><th scope="col">WGS 84</th></tr></thead>
      <tbody>{[{ id: 'Platform', ...t }, ...d.block.corners.map((c) => ({ ...c, id: `Block ${c.id}` }))].map((c) =>
        <tr key={c.id}><th scope="row">{c.id}</th><td>{metres(c.e)} E<br />{metres(c.n)} N</td><td>{deg(c.lat, 'lat')}<br />{deg(c.lon, 'lon')}</td></tr>)}</tbody>
    </table>
    <p className="mono fl-note">Datum change: {d.check.transform}. The regulator’s own WGS 84 positions of {d.check.wellheads} F wellbores agree with it to {Math.ceil(d.check.max_offset_m * 100)} cm.</p>
    <ul className="fl-loc-src">
      <Cls id="location_coast">Coastline:</Cls>
      <Cls id="location_field_outline">Field outline:</Cls>
      <Cls id="location_positions">Positions and distances:</Cls>
    </ul>
  </>
}

export function LocationPanel({ state }: { state: Lazy<Labelled<LocationMap>> }) {
  return (
    <section className="fl-geo" id="loc-panel" aria-labelledby="loc-h">
      <h2 id="loc-h" className="mono fl-h">Location</h2>
      {state.status === 'loading' && <p className="mono fl-note" role="status">Loading the map…</p>}
      {state.status === 'error' && <p className="mono fl-note fl-err" role="alert">The map did not load ({state.message}).</p>}
      {state.status === 'ready' && <LocationSections data={state.data} />}
    </section>
  )
}
