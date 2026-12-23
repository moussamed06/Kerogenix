import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { writePages } from './scripts/pages.mjs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Link the live Kerogenix stylesheet and script instead of bundling them, so the workspace always
// uses the site's current chrome. Tags injected here are not processed by Vite.
const kerogenixChrome = (): Plugin => ({
  name: 'kerogenix-chrome',
  transformIndexHtml: {
    order: 'post',
    handler: () => [
      { tag: 'link', attrs: { rel: 'stylesheet', href: '../assets/css/petropath.css' }, injectTo: 'head-prepend' },
      { tag: 'link', attrs: { rel: 'icon', href: '../favicon.svg', type: 'image/svg+xml' }, injectTo: 'head' },
      { tag: 'script', attrs: { src: '../assets/js/data.js', defer: true }, injectTo: 'head' },
      { tag: 'script', attrs: { src: '../assets/js/petropath.js', defer: true }, injectTo: 'head' },
    ],
  },
})

// Content-Security-Policy (plan section 8), added to the built page only: the dev server injects inline
// scripts that it would block. Inline scripts in the page are allowed by hash, computed here.
// 'unsafe-inline' is for styles only: the site script writes style attributes (logo tile hues).
// img-src allows any https host because the shared sidebar shows partner logos from many sites.
// Workers are the page's own files (file reading and the flow model). No WebAssembly, no eval.
// The site script (../assets/js/petropath.js) writes one fixed inline onerror handler on sidebar logos
// (fallback letter tile). It is allowed by its exact hash ('unsafe-hashes'), read from the script at build.
const sha = (t: string) => `'sha256-${createHash('sha256').update(t).digest('base64')}'`
export const siteHandlers = (js: string): string[] =>
  [...new Set([...js.matchAll(/ on[a-z]+="([^"]*)"/g)].map((m) => m[1].replace(/\\'/g, "'")))]
export const cspFor = (html: string, handlers: string[] = []): string => {
  const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => sha(m[1]))
  const attr = handlers.length ? ["'unsafe-hashes'", ...handlers.map(sha)] : []
  return [
    "default-src 'self'",
    ['script-src', "'self'", ...hashes, ...attr].join(' '),
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
}
const withCsp = (html: string): string => {
  const handlers = siteHandlers(readFileSync(new URL('../assets/js/petropath.js', import.meta.url), 'utf8'))
  return html.replace('<head>', `<head>\n<meta http-equiv="Content-Security-Policy" content="${cspFor(html, handlers)}">`)
}
const csp = (): Plugin => ({ name: 'kerogenix-csp', apply: 'build', transformIndexHtml: { order: 'post', handler: withCsp } })
// After the build, the same page in French, German, Spanish and Arabic.
const languages = (): Plugin => ({
  name: 'kerogenix-languages',
  apply: 'build',
  closeBundle: () => writePages(readFileSync(new URL('../engineering/index.html', import.meta.url), 'utf8'), withCsp),
})

export default defineConfig({
  base: './',
  plugins: [react(), kerogenixChrome(), csp(), languages()],
  build: { outDir: '../engineering', emptyOutDir: true, cssTarget: ['chrome123', 'firefox120', 'safari17.5'] },
  worker: { format: 'es' },
  server: { fs: { allow: ['..'] } },
})
