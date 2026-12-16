// Scene data: types, frame conversion and pure geometry helpers (unit-tested).
// Frame (G2 report, section 2): origin = F template centre, ED50 / UTM 31N (EPSG:23031);
// x = east, y = up (0 = mean sea level), z = south; metres.

export const FRAME = { originE: 435049.98, originN: 6478563.52 } as const
export const SEABED_REF_Y = -91.0 // regulator water depth at the F template (Sodir, NLOD)

export type XYZ = [number, number, number]
export type DataClass = 'measured' | 'interpreted' | 'reconstructed' | 'synthetic' | 'visual'

export interface Pick {
  surface: string; md_rkb_m: number; qlf: string | null
  x: number; y: number; z: number; easting: number; northing: number; tvdss_m: number
}
export interface Grid { rows: number; cols: number; nodes: (XYZ | null)[][] }
export interface SceneData {
  version: number
  scene_date: string
  frame: { crs: string; origin_e: number; origin_n: number }
  facilities: { water_depth_m: number; rkb_m: number }
  well: { name: string; points: [number, number, number, number][] }
  picks: { picks: Pick[] }
  surface: Grid & { name: string; display: string }
  seabed: Grid & { name: string; check: Record<string, number> }
}

/** ED50 / UTM 31N easting, northing and TVDSS (m, positive down) to scene x, y, z. */
export function toScene(easting: number, northing: number, tvdss: number): XYZ {
  return [easting - FRAME.originE, -tvdss, -(northing - FRAME.originN)]
}

/** Vertical exaggeration below the seabed reference only, so the rig and sea stay true scale. */
export function exaggerate(y: number, ve: number): number {
  return y >= SEABED_REF_Y ? y : SEABED_REF_Y + (y - SEABED_REF_Y) * ve
}

/** Point on a well polyline at a measured depth (linear between stations). */
export function pointAtMd(points: [number, number, number, number][], md: number): XYZ {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i]
    if (b[3] >= md) {
      const t = (md - a[3]) / (b[3] - a[3])
      return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]
    }
  }
  const l = points[points.length - 1]
  return [l[0], l[1], l[2]]
}

/** Triangle mesh arrays for a regular grid with holes: only quads with four nodes are drawn. */
export function gridMesh(g: Grid, ve: number): { positions: Float32Array; indices: Uint32Array; ys: Float32Array } {
  const n = g.rows * g.cols
  const positions = new Float32Array(n * 3)
  const ys = new Float32Array(n)
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const p = g.nodes[r][c], k = r * g.cols + c
    if (p) { positions[k * 3] = p[0]; positions[k * 3 + 1] = exaggerate(p[1], ve); positions[k * 3 + 2] = p[2]; ys[k] = p[1] }
  }
  const idx: number[] = []
  for (let r = 0; r < g.rows - 1; r++) for (let c = 0; c < g.cols - 1; c++) {
    const a = r * g.cols + c, b = a + 1, d = a + g.cols, e = d + 1
    if (g.nodes[r][c] && g.nodes[r][c + 1] && g.nodes[r + 1][c] && g.nodes[r + 1][c + 1]) idx.push(a, d, b, b, d, e)
  }
  return { positions, indices: Uint32Array.from(idx), ys }
}

export async function loadScene(url = './data/scene.json'): Promise<SceneData> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`scene data ${r.status}`)
  return r.json()
}
