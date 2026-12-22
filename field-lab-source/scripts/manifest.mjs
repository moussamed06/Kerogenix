// Data manifest (G4.5-0, revised architecture sections 3-4): copies each export in data/ to public/data/ under a
// content-hashed name and writes public/data/manifest.json with its SHA-256 and size. The browser loads only
// through src/data/access.ts, which checks the hash. Runs before every build (npm "prebuild").
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const SRC = new URL('../data/', import.meta.url), OUT = new URL('../public/data/', import.meta.url)
const FILES = { scene: 'scene.json', geology_context: 'geology_context.json', burial_f12: 'burial_f12.json', burial_f4: 'burial_f4.json', location: 'location.json', field: 'field.json', casing: 'casing.json', completion: 'completion.json' } // dataset key -> export in data/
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
const LOGS = new URL('../data/logs/', import.meta.url), LOG_WELLS = { '15_9-F-12': 'logs_f12', '15_9-F-4': 'logs_f4', '15_9-F-14': 'logs_f14', '15_9-F-11_B': 'logs_f11b', '15_9-F-15_D': 'logs_f15d', '15_9-F-1_C': 'logs_f1c', '15_9-F-5': 'logs_f5' }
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
// Reservoir model (G4.5d): data/sim/sim-meta.<hash16>.json (key sim_model_meta) and sim-series.<hash16>.json (key sim_series), each named by the hash of its text. The meta names
// every geometry and property file with its SHA-256 and size; those files are copied but not listed in the manifest (the app checks them against the meta, which it pins). Every file the meta names
// must exist with those bytes, and data/sim/ may hold nothing else.
{
  const SIM = new URL('../data/sim/', import.meta.url), names = readdirSync(SIM), named = new Set()
  const put = (name, want, size) => {
    if (!names.includes(name)) throw new Error(`manifest: ${name} is not in data/sim/`)
    const buf = readFileSync(new URL(name, SIM)), sha256 = createHash('sha256').update(buf).digest('hex')
    if (!name.includes(sha256.slice(0, 16)) || (want && (want !== sha256 || size !== buf.length))) throw new Error(`manifest: ${name} does not match its content hash or its entry in the meta`)
    writeFileSync(new URL(name, OUT), buf); named.add(name); return { buf, entry: { path: name, sha256, bytes: buf.length } }
  }
  const one = (stem, key) => {
    const found = names.filter((n) => n.startsWith(stem + '.') && n.endsWith('.json'))
    if (found.length !== 1) throw new Error(`manifest: expected one ${stem} in data/sim/, found ${found.length}`)
    const r = put(found[0]); files[key] = r.entry; return r.buf
  }
  const meta = JSON.parse(one('sim-meta', 'sim_model_meta').toString('utf8')); one('sim-series', 'sim_series')
  const bin = (stem, f) => put(`${stem}.${f.sha256.slice(0, 16)}.bin.gz`, f.sha256, f.gz_bytes)
  for (const p of meta.parts) for (const f of p.geometry) bin(f.stem, f)
  for (const p of Object.values(meta.properties)) p.steps.forEach((r, i) => r.forEach((f, j) => bin(`${p.stem}-${meta.parts[j].id}-${String(meta.steps[i].seq).padStart(3, '0')}`, f)))
  const stray = names.filter((n) => !named.has(n)); if (stray.length) throw new Error(`manifest: data/sim/ has files the meta does not name: ${stray.join(', ')}`)
}
writeFileSync(new URL('manifest.json', OUT), JSON.stringify({ version: 1, files }, null, 1) + '\n')
{ const all = readdirSync(OUT), bins = all.filter((n) => n.endsWith('.bin.gz')); console.log('manifest:', all.filter((n) => !bins.includes(n)).join(', '), `and ${bins.length} binary files`) }
