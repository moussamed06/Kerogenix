// Data manifest (G4.5-0, revised architecture sections 3-4): copies each export in data/ to public/data/ under a
// content-hashed name and writes public/data/manifest.json with its SHA-256 and size. The browser loads only
// through src/data/access.ts, which checks the hash. Runs before every build (npm "prebuild").
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const SRC = new URL('../data/', import.meta.url), OUT = new URL('../public/data/', import.meta.url)
const FILES = { scene: 'scene.json' } // dataset key -> export in data/

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true })
const files = {}
for (const [key, name] of Object.entries(FILES)) {
  const buf = readFileSync(new URL(name, SRC)), sha256 = createHash('sha256').update(buf).digest('hex')
  const [stem, ext] = name.split(/\.(?=[^.]+$)/), path = `${stem}.${sha256.slice(0, 16)}.${ext}`
  writeFileSync(new URL(path, OUT), buf)
  files[key] = { path, sha256, bytes: buf.length }
}
writeFileSync(new URL('manifest.json', OUT), JSON.stringify({ version: 1, files }, null, 1) + '\n')
console.log('manifest:', readdirSync(OUT).join(', '))
