// Data manifest (G4.5-0, revised architecture sections 3-4): copies each export in data/ to public/data/ under a
// content-hashed name and writes public/data/manifest.json with its SHA-256 and size. The browser loads only
// through src/data/access.ts, which checks the hash. Runs before every build (npm "prebuild").
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const SRC = new URL('../data/', import.meta.url), OUT = new URL('../public/data/', import.meta.url)
const FILES = { scene: 'scene.json', geology_context: 'geology_context.json', burial_f12: 'burial_f12.json', burial_f4: 'burial_f4.json' } // dataset key -> export in data/
// Versioned exports (G4.5b): the pipeline names them <stem>.<first 16 hex of SHA-256>.<ext>. Exactly one per key; the name is checked
// against the content hash, so a stale or hand-edited file stops the build. The browser still loads them only through the manifest.
const VERSIONED = { thickness: /^thickness\.[0-9a-f]{16}\.bin\.gz$/, thickness_meta: /^thickness-meta\.[0-9a-f]{16}\.json$/, faults: /^faults\.[0-9a-f]{16}\.json$/ }

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true })
const files = {}
for (const [key, name] of Object.entries(FILES)) {
  const buf = readFileSync(new URL(name, SRC)), sha256 = createHash('sha256').update(buf).digest('hex')
  const [stem, ext] = name.split(/\.(?=[^.]+$)/), path = `${stem}.${sha256.slice(0, 16)}.${ext}`
  writeFileSync(new URL(path, OUT), buf)
  files[key] = { path, sha256, bytes: buf.length }
}
for (const [key, re] of Object.entries(VERSIONED)) {
  const found = readdirSync(SRC).filter((n) => re.test(n))
  if (found.length !== 1) throw new Error(`manifest: expected one ${key} export in data/, found ${found.length}`)
  const name = found[0], buf = readFileSync(new URL(name, SRC)), sha256 = createHash('sha256').update(buf).digest('hex')
  // thickness.<hash>.bin.gz is named by the hash of the gzip file itself (the raw-bytes hash lives in the meta JSON); the JSON exports are named by theirs too (build scripts hash the file text)
  if (!name.includes(sha256.slice(0, 16))) throw new Error(`manifest: ${name} does not carry its content hash ${sha256.slice(0, 16)}`)
  writeFileSync(new URL(name, OUT), buf)
  files[key] = { path: name, sha256, bytes: buf.length }
}
// Well logs (G4.5c): data/logs/<well>.meta.<hash16>.json is the wellbore's meta (manifest keys logs_f12, logs_f4); every array it names
// (curves and one depth array per source file; no trajectory arrays) is a gzip of Float32 LE named by the hash of the .gz, served flat and registered under the key the meta uses
// ("logs/<name>"). Every file in data/logs/ must be named by its content hash, listed by a meta, and every file a meta names must exist.
const LOGS = new URL('../data/logs/', import.meta.url), LOG_WELLS = { '15_9-F-12': 'logs_f12', '15_9-F-4': 'logs_f4' }
{
  const names = readdirSync(LOGS).filter((n) => /\.(json|bin\.gz)$/.test(n)), named = new Set()
  const put = (name, key) => {
    const buf = readFileSync(new URL(name, LOGS)), sha256 = createHash('sha256').update(buf).digest('hex')
    if (!name.includes(sha256.slice(0, 16))) throw new Error(`manifest: ${name} does not carry its content hash ${sha256.slice(0, 16)}`)
    writeFileSync(new URL(name, OUT), buf); files[key] = { path: name, sha256, bytes: buf.length }; return buf
  }
  for (const [well, key] of Object.entries(LOG_WELLS)) {
    const found = names.filter((n) => n.startsWith(well + '.meta.') && n.endsWith('.json'))
    if (found.length !== 1) throw new Error(`manifest: expected one ${key} meta in data/logs/, found ${found.length}`)
    const meta = JSON.parse(put(found[0], key).toString('utf8')), refs = new Set()
    for (const f of meta.files) refs.add(f.depth.file)
    for (const c of meta.curves) refs.add(c.data.file)
    for (const r of refs) {
      const name = r.replace(/^logs\//, ''); if (!names.includes(name)) throw new Error(`manifest: ${key} names ${r}, which is not in data/logs/`)
      put(name, r); named.add(name)
    }
  }
  const stray = names.filter((n) => n.endsWith('.bin.gz') && !named.has(n)); if (stray.length) throw new Error(`manifest: data/logs/ has files no meta names: ${stray.join(', ')}`)
}
// Simulation pilot (G4.5d): data/sim/sim-pilot-meta.<hash16>.json (key sim_pilot_meta; named by the hash of its text) names the geometry and one pressure file per report step
// (each named by the hash of its .gz). They are served flat and registered under "sim/<meta key>" (sim/pilot-geometry, sim/pilot-pressure-000, ...). Every file in data/sim/ must be
// named by its content hash, named by the meta, and every file the meta names must exist.
{
  const SIM = new URL('../data/sim/', import.meta.url), names = readdirSync(SIM), named = new Set()
  const put = (name, key) => {
    const buf = readFileSync(new URL(name, SIM)), sha256 = createHash('sha256').update(buf).digest('hex')
    if (!name.includes(sha256.slice(0, 16))) throw new Error(`manifest: ${name} does not carry its content hash ${sha256.slice(0, 16)}`)
    writeFileSync(new URL(name, OUT), buf); files[key] = { path: name, sha256, bytes: buf.length }; named.add(name); return buf
  }
  const found = names.filter((n) => /^sim-pilot-meta\.[0-9a-f]{16}\.json$/.test(n))
  if (found.length !== 1) throw new Error(`manifest: expected one sim pilot meta in data/sim/, found ${found.length}`)
  const meta = JSON.parse(put(found[0], 'sim_pilot_meta').toString('utf8'))
  for (const [k, f] of Object.entries(meta.files)) {
    if (!names.includes(f.file)) throw new Error(`manifest: the sim meta names ${f.file}, which is not in data/sim/`)
    put(f.file, 'sim/' + k)
  }
  const stray = names.filter((n) => !named.has(n)); if (stray.length) throw new Error(`manifest: data/sim/ has files the meta does not name: ${stray.join(', ')}`)
}
writeFileSync(new URL('manifest.json', OUT), JSON.stringify({ version: 1, files }, null, 1) + '\n')
console.log('manifest:', readdirSync(OUT).join(', '))
