// Lists the npm packages whose code ends up in the built lab bundle (for CREDITS.md). Writes nothing to disk.
import { build } from 'vite'
const pk = new Set()
await build({ configFile: process.cwd() + '/vite.config.ts', logLevel: 'silent', build: { write: false }, plugins: [{ name: 'list', generateBundle(_, bundle) { for (const c of Object.values(bundle)) if (c.type === 'chunk') for (const id of Object.keys(c.modules)) { const m = id.match(/node_modules\/((?:@[^/]+\/)?[^/]+)/); if (m && c.modules[id].renderedLength > 0) pk.add(m[1]) } } }] })
console.log([...pk].sort().join('\n'))
