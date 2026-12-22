// Browser runner: the simulation runs in a Web Worker (the architecture's main-thread rule), results come back as JSON.
const w = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' })
w.onmessage = (e) => { window.__RESULTS__ = e.data; document.getElementById('out').textContent = JSON.stringify(e.data, null, 1) }
