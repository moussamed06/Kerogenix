// G4 licence check (plan section 8): every installed package in package-lock.json must carry a licence
// on the allow-list, or be listed in APPROVED with the owner's approval. Run after `npm ci`.
// Usage: node scripts/licenses.mjs [out.json]
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const ALLOWED = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC', 'Zlib', 'CC0-1.0', '0BSD'])
// name@version → reason and approval. Version-pinned, so an upgrade is checked again.
const LCSS = 'Build-only CSS minifier required by Vite 8; not shipped to visitors. MPL-2.0 is file-level copyleft and puts no terms on the CSS it produces. Approved by the owner, G4 decision 1, 2026-12-17.'
const APPROVED = Object.fromEntries(['', '-android-arm64', '-darwin-arm64', '-darwin-x64', '-freebsd-x64', '-linux-arm-gnueabihf', '-linux-arm64-gnu', '-linux-arm64-musl', '-linux-x64-gnu', '-linux-x64-musl', '-win32-arm64-msvc', '-win32-x64-msvc'].map((p) => [`lightningcss${p}@1.33.0`, LCSS]))

const dir = resolve(import.meta.dirname, '..')
const lock = JSON.parse(readFileSync(resolve(dir, 'package-lock.json'), 'utf8'))

/** True when an SPDX expression is satisfied by allowed licences (OR: any side, AND: both sides). */
export function allowed(expr) {
  const e = String(expr || '').trim().replace(/^\((.*)\)$/, '$1')
  if (!e) return false
  if (/ OR /i.test(e)) return e.split(/ OR /i).some(allowed)
  if (/ AND /i.test(e)) return e.split(/ AND /i).every(allowed)
  return ALLOWED.has(e.replace(/[()]/g, '').trim())
}

/** A package with no licence field: read the first line of its LICENSE file, for well-known texts only. */
function fromLicenseFile(pkgDir) {
  for (const f of ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license', 'LICENCE']) {
    const p = resolve(pkgDir, f); if (!existsSync(p)) continue
    const head = readFileSync(p, 'utf8').slice(0, 400)
    if (/^\s*(The )?MIT License/i.test(head)) return 'MIT'
    if (/^\s*ISC License/i.test(head)) return 'ISC'
    if (/Apache License\s+Version 2\.0/i.test(head)) return 'Apache-2.0'
  }
  return null
}

const rows = []
for (const [path, meta] of Object.entries(lock.packages)) {
  if (!path) continue
  const pj = resolve(dir, path, 'package.json')
  const installed = existsSync(pj) ? JSON.parse(readFileSync(pj, 'utf8')) : null
  let lic = installed?.license ?? meta.license ?? null
  if (lic && typeof lic === 'object') lic = lic.type
  let from = 'package.json'
  if (!lic && installed) { lic = fromLicenseFile(resolve(dir, path)); from = lic ? 'LICENSE file' : 'none' }
  const name = path.replace(/^.*node_modules\//, '')
  const id = `${name}@${meta.version}`
  const ok = allowed(lic)
  // An approval covers build-only use (G4-C5): an approved package that becomes a runtime dependency is blocked again.
  const status = ok ? 'allowed' : APPROVED[id] && meta.dev ? 'approved' : 'blocked'
  rows.push({ id, license: lic, dev: !!meta.dev, optional: !!meta.optional, installed: !!installed, licence_from: from, status, ...(APPROVED[id] && !meta.dev ? { reason: 'approved for build-only use, but now a runtime dependency' } : {}) })
}
rows.sort((a, b) => a.id.localeCompare(b.id))
const blocked = rows.filter((r) => r.status === 'blocked')
const counts = rows.reduce((m, r) => ((m[r.license] = (m[r.license] || 0) + 1), m), {})
const out = { date: new Date().toISOString().slice(0, 10), allowed: [...ALLOWED], approved: APPROVED, total: rows.length, by_licence: counts, blocked: blocked.map((r) => r.id + ' ' + r.license), packages: rows }
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(out, null, 1) + '\n')
console.log(JSON.stringify({ total: rows.length, by_licence: counts, blocked: out.blocked }))
if (blocked.length) process.exitCode = 1
