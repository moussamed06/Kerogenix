// One self-contained page (dist/journey.html) for the preview: the built script and style go into the HTML.
import { readFileSync, writeFileSync } from 'node:fs'
let h = readFileSync('dist/index.html', 'utf8')
h = h.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, f) => `<style>${readFileSync('dist/' + f, 'utf8')}</style>`)
let js = ''
h = h.replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g, (_, f) => { js += readFileSync('dist/' + f, 'utf8').replace(/<\/script/g, '<\\/script'); return '' })
h = h.replace('</body>', () => `<script type="module">${js}</script>\n</body>`)
writeFileSync('dist/journey.html', h)
