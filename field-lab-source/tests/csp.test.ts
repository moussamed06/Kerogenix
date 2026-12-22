// G4: the built page carries a CSP that allows its inline scripts by hash and nothing looser.
import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const html = readFileSync(new URL('../../field-lab/index.html', import.meta.url), 'utf8')
const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1] ?? ''
const dir = (name: string) => csp.split('; ').find((d) => d.startsWith(name + ' ')) ?? ''

describe('built page Content-Security-Policy', () => {
  it('is the first element in <head>', () => {
    expect(html).toMatch(/<head>\s*<meta http-equiv="Content-Security-Policy"/)
  })
  it('allows every inline script by its hash', () => {
    for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      expect(dir('script-src')).toContain(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
    }
  })
  it('never allows eval, inline scripts in general, WebAssembly or workers', () => {
    expect(csp).not.toMatch(/unsafe-eval|wasm-unsafe-eval/)
    expect(dir('script-src')).not.toContain("'unsafe-inline'")
    expect(dir('worker-src')).toBe("worker-src 'none'")
    expect(dir('object-src')).toBe("object-src 'none'")
    expect(dir('connect-src')).toBe("connect-src 'self'")
  })
})
