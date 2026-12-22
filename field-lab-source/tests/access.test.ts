// G4.5-0 data access: checksum, size, timeout and shape validation.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { DataError, loadScene, validateScene, verify } from '../src/data/access'

const buf = readFileSync(new URL('../data/scene.json', import.meta.url))
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
const sha = createHash('sha256').update(buf).digest('hex')
const scene = () => JSON.parse(buf.toString('utf8'))

afterEach(() => vi.unstubAllGlobals())

describe('verify', () => {
  it('accepts the export with its manifest entry', async () => {
    await expect(verify(ab, { path: 'scene.x.json', sha256: sha, bytes: buf.length })).resolves.toBeUndefined()
  })
  it('refuses a changed byte', async () => {
    const c = new Uint8Array(ab.slice(0)); c[100] ^= 1
    await expect(verify(c.buffer, { path: 'scene.x.json', sha256: sha, bytes: buf.length })).rejects.toThrow(/checksum/)
  })
  it('refuses a wrong size', async () => {
    await expect(verify(ab.slice(1), { path: 'scene.x.json', sha256: sha, bytes: buf.length })).rejects.toThrow(/bytes/)
  })
})

describe('validateScene', () => {
  it('accepts the committed export', () => { expect(() => validateScene(scene())).not.toThrow() })
  const broken: [string, (s: any) => void][] = [
    ['version', (s) => { s.version = 2 }],
    ['grid row length', (s) => { s.surface.nodes[3].pop() }],
    ['grid node', (s) => { s.seabed.nodes[0][0] = [1, 'x', 3] }],
    ['well path station', (s) => { s.well.points[5][3] = -1 }],
    ['pick', (s) => { s.picks.picks[0].x = null }],
    ['frame', (s) => { delete s.frame.origin_e }],
  ]
  for (const [what, f] of broken) it(`refuses a bad ${what}`, () => { const s = scene(); f(s); expect(() => validateScene(s)).toThrow(DataError) })
})

describe('loadScene', () => {
  const ok = (body: BodyInit) => Promise.resolve(new Response(body, { status: 200 }))
  const manifest = JSON.stringify({ version: 1, files: { scene: { path: 'scene.0123.json', sha256: sha, bytes: buf.length } } })
  it('loads, checks and labels the scene', async () => {
    vi.stubGlobal('fetch', vi.fn((u: string) => ok(u.endsWith('manifest.json') ? manifest : buf)))
    const s = await loadScene()
    expect(s.seabed.meta.class).toBe('computed')
    expect(s.surface.meta.class).toBe('interpreted')
    expect(s.well.value.points.length).toBeGreaterThan(10)
  })
  it('refuses a manifest path that leaves the data folder', async () => {
    vi.stubGlobal('fetch', vi.fn(() => ok(JSON.stringify({ version: 1, files: { scene: { path: '../x.json', sha256: sha, bytes: 1 } } }))))
    await expect(loadScene()).rejects.toThrow(/no valid scene entry/)
  })
  it('gives up after the timeout', async () => {
    vi.stubGlobal('fetch', vi.fn((_u: string, o: RequestInit) => new Promise((_r, rej) => o.signal!.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError'))))))
    await expect(loadScene({ timeoutMs: 50 })).rejects.toThrow(/no answer within/)
  })
})

describe('loadScene failures', () => {
  it('reports an HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('', { status: 404 }))))
    await expect(loadScene()).rejects.toThrow(/HTTP 404/)
  })
  it('reports export bytes that are not JSON', async () => {
    const bad = new TextEncoder().encode('{"version": 1, ')
    const h = createHash('sha256').update(bad).digest('hex')
    const man = JSON.stringify({ version: 1, files: { scene: { path: 'scene.bad.json', sha256: h, bytes: bad.length } } })
    vi.stubGlobal('fetch', vi.fn((u: string) => Promise.resolve(new Response(u.endsWith('manifest.json') ? man : bad, { status: 200 }))))
    await expect(loadScene()).rejects.toThrow(/not valid JSON/)
  })
})

describe('loadScene stalled download', () => {
  it('times out when the body stops arriving after the headers', async () => {
    const stalled = (o: RequestInit) => new Response(new ReadableStream({ start(c) { c.enqueue(new Uint8Array([123])); o.signal!.addEventListener('abort', () => c.error(new DOMException('aborted', 'AbortError'))) } }), { status: 200 })
    vi.stubGlobal('fetch', vi.fn((_u: string, o: RequestInit) => Promise.resolve(stalled(o))))
    await expect(loadScene({ timeoutMs: 50 })).rejects.toThrow(/no answer within/)
  })
})
