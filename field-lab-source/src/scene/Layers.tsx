// React wrappers for the G4.5b display layers. Each layer builds its geometry, material and texture once per (data, exaggeration)
// and frees them when exaggeration changes or the layer is switched off (unmount), as the G4.5-0 lifecycle requires.
import { useEffect, useMemo } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import type { Labelled } from '../data/meta'
import type { FaultTrace, ThicknessGrid } from '../data/scene'
import { CLIP_PLANES } from './Block'
import { buildFaultLayer, buildThicknessLayer, TRACE_LIFT_M, type Layer } from './thickness'
import { buildGrLayer, type GrInput } from './grpath'
import { buildSimLayer, buildWellLayer, type WellCentres } from './simpressure'
import type { SimGeometry } from '../data/access'

/** A memoised layer that is disposed when replaced or unmounted. */
export function useLayer<T extends Layer>(make: () => T, deps: unknown[]): T {
  const layer = useMemo(make, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => layer.dispose(), [layer])
  return layer
}

export function ThicknessLayer({ grid, ve, onSelect }: { grid: Labelled<ThicknessGrid>; ve: number; onSelect: (id: string) => void }) {
  const layer = useLayer(() => buildThicknessLayer(grid.value, ve), [grid, ve])
  useEffect(() => { layer.material.clippingPlanes = CLIP_PLANES; layer.material.needsUpdate = true }, [layer])
  return <mesh geometry={layer.geometry} material={layer.material} renderOrder={2} onClick={(e) => { e.stopPropagation(); onSelect('thickness') }} />
}

export const TOP_FAULT_COLOUR = '#ffffff'
export const BASE_FAULT_COLOUR = '#ff9d7a'

export function FaultLines({ traces, ve, horizon, onSelect, onHover }: {
  traces: Labelled<FaultTrace[]>; ve: number; horizon: 'top' | 'base'; onSelect: (name: string) => void; onHover: (name: string | null) => void
}) {
  const { raycaster } = useThree()
  useEffect(() => { const old = raycaster.params.Line?.threshold; raycaster.params.Line = { threshold: 8 }; return () => { raycaster.params.Line = { threshold: old ?? 1 } } }, [raycaster])
  const layer = useLayer(() => buildFaultLayer(traces.value, ve, horizon === 'top' ? TOP_FAULT_COLOUR : BASE_FAULT_COLOUR, horizon === 'top' ? TRACE_LIFT_M : 0), [traces, ve, horizon])
  useEffect(() => { layer.material.clippingPlanes = CLIP_PLANES; layer.material.needsUpdate = true }, [layer])
  const name = (e: ThreeEvent<unknown>) => (e.index === undefined ? null : layer.traces[layer.owner[Math.floor(e.index / 2)]]?.fault ?? null)
  return (
    <lineSegments geometry={layer.geometry} material={layer.material} renderOrder={3}
      onClick={(e) => { e.stopPropagation(); const n = name(e); if (n) onSelect(n) }}
      onPointerOver={(e) => { e.stopPropagation(); onHover(name(e)) }} onPointerMove={(e) => onHover(name(e))} onPointerOut={() => onHover(null)} />
  )
}

/** Gamma ray sleeve along the F-12 well path (G4.5c). Rebuilt, and the old geometry freed, when the data or the vertical exaggeration changes. */
export function GrPathLayer({ input, ve, onSelect }: { input: GrInput; ve: number; onSelect: (id: string) => void }) {
  const layer = useLayer(() => buildGrLayer(input, ve), [input, ve])
  return <mesh geometry={layer.geometry} material={layer.material} renderOrder={2} onClick={(e) => { e.stopPropagation(); onSelect('grpath') }} />
}

/**
 * Model pressure layer (G4.5d): the faces of the pilot cells (all layers, or one K), coloured by the pressure of one report step. The geometry is rebuilt, and the old one freed,
 * when the data, the vertical exaggeration or the layer changes; a new report step only rewrites the colour attribute in place (nothing to free, nothing leaked).
 */
export function SimPressureLayer({ geometry, pressure, range, k, ve, onSelect }: {
  geometry: Labelled<SimGeometry>; pressure: Float32Array; range: { min: number; max: number }; k: number | null; ve: number; onSelect: (id: string) => void
}) {
  const layer = useLayer(() => { const l = buildSimLayer(geometry.value, ve, k); l.setPressure(pressure, range); return l }, [geometry, ve, k]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { layer.setPressure(pressure, range) }, [layer, pressure, range])
  return <mesh geometry={layer.geometry} material={layer.material} renderOrder={2} onClick={(e) => { e.stopPropagation(); onSelect('simpilot') }} />
}

/** Thin lines through the completion cell centres of the three pilot wells. */
export function SimWellLines({ wells, ve }: { wells: WellCentres[]; ve: number }) {
  const layer = useLayer(() => buildWellLayer(wells, ve), [wells, ve])
  return <lineSegments geometry={layer.geometry} material={layer.material} renderOrder={5} />
}
