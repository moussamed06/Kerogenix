/* Reads Eclipse/OPM binary output (EGRID, INIT, UNRST, SMSPEC, UNSMRY) and turns a corner-point grid into drawable faces.
   No interface code and no library. Files are read in pieces, so a restart file larger than memory can be opened. */
const Ecl = (() => {
  const SIZE = { INTE: 4, REAL: 4, DOUB: 8, LOGI: 4, CHAR: 8, MESS: 0 }
  const size = t => { const s = SIZE[t] ?? (/^C0\d\d$/.test(t) ? +t.slice(1) : -1); if (s < 0) throw Error(`Unknown data type "${t}": this is not an unformatted Eclipse file.`); return s }
  const per = t => (t === 'CHAR' || t[0] === 'C' ? 105 : 1000), text = b => String.fromCharCode(...b)
  /** A source over a File, Blob or bytes: read(offset, length) gives a Uint8Array. */
  const source = b => b instanceof Uint8Array ? { size: b.length, read: async (o, n) => b.subarray(o, o + n) } : { size: b.size, read: async (o, n) => new Uint8Array(await b.slice(o, o + n).arrayBuffer()) }
  /** Lists every keyword: name, count, type, offset of its data. A file still being written ends early and is marked cut. */
  async function index(src) {
    const out = []; let o = 0, base = 0, buf = new Uint8Array(0)
    while (o + 24 <= src.size) {
      if (o < base || o + 24 > base + buf.length) { base = o; buf = await src.read(o, 16384) }
      const v = new DataView(buf.buffer, buf.byteOffset + o - base, 24)
      if (v.getInt32(0) !== 16 || v.getInt32(20) !== 16) throw Error('This is not an unformatted Eclipse file, or it is damaged.')
      const h = buf.subarray(o - base + 4, o - base + 20), t = text(h.subarray(12)), c = v.getInt32(12), s = size(t)
      if (c < 0) throw Error('Arrays of more than 2 billion values are not supported.')
      const next = o + 24 + c * s + (s ? 8 * Math.ceil(c / per(t)) : 0); if (next > src.size) { out.cut = true; break }
      out.push({ n: text(h.subarray(0, 8)).trim(), c, t, o: o + 24 }); o = next
    }
    return out
  }
  /** Loads a whole keyword as Float32Array, Int32Array, Float64Array or an array of strings. */
  async function load(src, e) {
    const s = size(e.t), p = per(e.t), b = await src.read(e.o, e.c * s + 8 * Math.ceil(e.c / p)), v = new DataView(b.buffer, b.byteOffset, b.length)
    const a = e.t === 'REAL' ? new Float32Array(e.c) : e.t === 'DOUB' ? new Float64Array(e.c) : e.t === 'INTE' || e.t === 'LOGI' ? new Int32Array(e.c) : []
    for (let i = 0, o = 0; i < e.c; o += 8) { o += 4; const m = Math.min(e.c, i + p)
      if (e.t === 'REAL') for (; i < m; i++, o += 4) a[i] = v.getFloat32(o)
      else if (e.t === 'DOUB') for (; i < m; i++, o += 8) a[i] = v.getFloat64(o)
      else if (Array.isArray(a)) for (; i < m; i++, o += s) a.push(text(b.subarray(o, o + s)).trim())
      else for (; i < m; i++, o += 4) a[i] = v.getInt32(o)
      o -= 4 }
    return a
  }
  /** Reads one number of a keyword without loading the rest. */
  async function one(src, e, i) { const s = size(e.t), b = await src.read(e.o + 4 + i * s + 8 * Math.floor(i / per(e.t)), s), v = new DataView(b.buffer, b.byteOffset, s); return e.t === 'REAL' ? v.getFloat32(0) : e.t === 'DOUB' ? v.getFloat64(0) : v.getInt32(0) }

  async function grid(src) {
    const ix = await index(src), main = ix.slice(0, (ix.findIndex(e => e.n === 'ENDGRID') + 1 || ix.length + 1)), get = async n => { const e = main.find(q => q.n === n); return e && load(src, e) }
    const head = await get('GRIDHEAD'), fh = await get('FILEHEAD'); if (!head) throw Error('No GRIDHEAD: please choose an .EGRID file.')
    if (head[0] !== 1 || (fh && fh[4] !== 0)) throw Error('Only corner-point grids are supported.')
    if (fh && fh[5] !== 0) throw Error('Dual-porosity grids are not supported yet.')
    const [, nx, ny, nz] = head, coord = await get('COORD'), z = await get('ZCORN'), ma = await get('MAPAXES'), n = nx * ny * nz, act = (await get('ACTNUM')) ?? new Int32Array(n).fill(1)
    if (!coord || !z || z.length !== 8 * n || coord.length !== 6 * (nx + 1) * (ny + 1)) throw Error('The grid file is incomplete.')
    const c = Float64Array.from(coord)
    if (ma) { const u = [ma[4] - ma[2], ma[5] - ma[3]], w = [ma[0] - ma[2], ma[1] - ma[3]], lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu && lw) for (let i = 0; i < c.length; i += 3) { const x = c[i], y = c[i + 1]; c[i] = ma[2] + x * u[0] / lu + y * w[0] / lw; c[i + 1] = ma[3] + x * u[1] / lu + y * w[1] / lw } }
    return activate({ nx, ny, nz, n, coord: c, z, unit: ((await get('GRIDUNIT')) ?? ['METRES'])[0], lgr: ix.filter(e => e.n === 'GRIDHEAD').length - 1 }, act)
  }
  /** Sets which cells are active. Intersect leaves cells without pore volume out of its results, so this can be needed again. */
  function activate(g, act) {
    const n = g.n, toAct = new Int32Array(n).fill(-1); let na = 0; for (let i = 0; i < n; i++) if (act[i]) toAct[i] = na++
    const toCell = new Int32Array(na); for (let i = 0; i < n; i++) if (toAct[i] >= 0) toCell[toAct[i]] = i
    Object.assign(g, { na, toAct, toCell }); const lo = [1e99, 1e99, 1e99], hi = [-1e99, -1e99, -1e99], q = [0, 0, 0]; for (let a = 0; a < na; a++) for (let k = 0; k < 8; k++) { corner(g, toCell[a], k, q); for (let d = 0; d < 3; d++) { if (q[d] < lo[d]) lo[d] = q[d]; if (q[d] > hi[d]) hi[d] = q[d] } }
    g.lo = lo; g.hi = hi; g.mid = lo.map((v, d) => (v + hi[d]) / 2); return g
  }
  const zi = (g, i, j, k, c) => (2 * k + (c >> 2)) * 4 * g.nx * g.ny + (2 * j + (c >> 1 & 1)) * 2 * g.nx + 2 * i + (c & 1)
  /** Corner c of a cell: bit 0 is the I side, bit 1 the J side, bit 2 the bottom. Gives x, y, depth. */
  function corner(g, cell, c, out) {
    const i = cell % g.nx, j = Math.floor(cell / g.nx) % g.ny, k = Math.floor(cell / (g.nx * g.ny)), z = g.z[zi(g, i, j, k, c)], p = 6 * ((j + (c >> 1 & 1)) * (g.nx + 1) + i + (c & 1)), a = g.coord, d = a[p + 5] - a[p + 2], t = d ? (z - a[p + 2]) / d : 0
    out[0] = a[p] + t * (a[p + 3] - a[p]); out[1] = a[p + 1] + t * (a[p + 4] - a[p + 1]); out[2] = z; return out
  }
  const centre = (g, cell) => { const s = [0, 0, 0], q = [0, 0, 0]; for (let c = 0; c < 8; c++) { corner(g, cell, c, q); for (let d = 0; d < 3; d++) s[d] += q[d] / 8 } return s }
  // The four corners of each face in drawing order: I-, I+, J-, J+, top, bottom.
  const FACE = [[0, 2, 6, 4], [1, 3, 7, 5], [0, 1, 5, 4], [2, 3, 7, 6], [0, 1, 3, 2], [4, 5, 7, 6]]
  /** Faces of the visible cells. A face is left out only where a visible neighbour meets it exactly, so fault steps stay in sight.
      With faults = true it gives only faces along I and J where an active neighbour does not meet the cell.
      Each corner takes 4 slots: x, y, z relative to the middle of the grid, and the active cell number. */
  function faces(g, vis, faults = false, tol = 0.05) {
    let cap = 1 << 16, n = 0, f = new Float32Array(cap * 16), u = new Uint32Array(f.buffer); const q = [0, 0, 0], step = [1, g.nx, g.nx * g.ny], z = g.z
    for (let a = 0; a < g.na; a++) {
      const cell = g.toCell[a]; if (!vis[a]) continue; const ijk = [cell % g.nx, Math.floor(cell / g.nx) % g.ny, Math.floor(cell / step[2])], [i, j, k] = ijk
      for (let s = 0; s < (faults ? 4 : 6); s++) {
        const d = s >> 1, up = s & 1, F = FACE[s]; let meet = false, near = -1
        if (up ? ijk[d] < [g.nx, g.ny, g.nz][d] - 1 : ijk[d] > 0) { near = g.toAct[cell + (up ? step[d] : -step[d])]
          if (near >= 0) { const w = [i, j, k]; w[d] += up ? 1 : -1; meet = true; for (const c of F) if (Math.abs(z[zi(g, i, j, k, c)] - z[zi(g, w[0], w[1], w[2], c ^ (1 << d))]) > tol) { meet = false; break } } }
        if (faults ? near < 0 || meet : near >= 0 && vis[near] && meet) continue
        if (s < 4 && z[zi(g, i, j, k, F[0])] === z[zi(g, i, j, k, F[3])] && z[zi(g, i, j, k, F[1])] === z[zi(g, i, j, k, F[2])]) continue
        if (n === cap) { cap *= 2; const f2 = new Float32Array(cap * 16); f2.set(f); f = f2; u = new Uint32Array(f.buffer) }
        for (let m = 0; m < 4; m++) { corner(g, cell, F[m], q); const o = n * 16 + m * 4; f[o] = q[0] - g.mid[0]; f[o + 1] = q[1] - g.mid[1]; f[o + 2] = g.mid[2] - q[2]; u[o + 3] = a }
        n++
      }
    }
    return { n, data: f.subarray(0, n * 16) }
  }
  /** Splits a restart file into steps. Keywords of local grid refinements are left out. */
  async function restart(src) {
    const ix = await index(src), steps = []; let s = null, inLgr = false
    for (const e of ix) { if (e.n === 'SEQNUM') { steps.push(s = { kw: {} }); inLgr = false } else if (e.n === 'LGR') inLgr = true; if (s && !inLgr && !(e.n in s.kw)) s.kw[e.n] = e }
    for (const q of steps) { const h = await load(src, q.kw.INTEHEAD); q.head = h; q.date = Date.UTC(h[66], h[65] - 1, h[64]); q.day = q.kw.DOUBHEAD ? await one(src, q.kw.DOUBHEAD, 0) : NaN }
    return Object.assign(steps, { cut: ix.cut })
  }
  /** Wells at one step: name, kind, open or shut, and the connected cells in order. */
  async function wells(src, st, g) {
    const h = st.head, k = st.kw, nw = h[16], nc = h[17], ni = h[24], nz = h[27], nk = h[32]; if (!nw || !k.IWEL || !k.ICON || !k.ZWEL) return []
    const [W, C, Z] = await Promise.all([k.IWEL, k.ICON, k.ZWEL].map(e => load(src, e))), out = []
    for (let w = 0; w < nw; w++) { const at = w * ni, cells = []
      for (let c = 0; c < Math.min(nc, W[at + 4]); c++) { const o = (w * nc + c) * nk, [q, i, j, l] = C.slice(o, o + 4); if (q > 0 && i > 0 && l > 0) cells.push({ q, cell: (l - 1) * g.nx * g.ny + (j - 1) * g.nx + i - 1, open: C[o + 5] > 0 }) }
      if (cells.length) out.push({ name: Z[w * nz], kind: ['', 'oil producer', 'oil injector', 'water injector', 'gas injector'][W[at + 6]] || 'well', open: W[at + 10] > 0, cells: cells.sort((a, b) => a.q - b.q) }) }
    return out
  }
  /** Summary vectors: a list of columns, and a function that reads one column without loading the others. */
  async function summary(spec, sm) {
    const ix = await index(spec), get = async n => { const e = ix.find(q => q.n === n); return e && load(spec, e) }, K = await get('KEYWORDS'), N = (await get('WGNAMES')) ?? (await get('NAMES')), U = await get('UNITS'); if (!K || !N) throw Error('The .SMSPEC file is incomplete.')
    const P = (await index(sm)).filter(e => e.n === 'PARAMS'); return { cols: K.map((k, i) => ({ k, w: N[i], u: U?.[i] ?? '', i })), read: async i => { const v = new Float32Array(P.length); for (let s = 0; s < P.length; s += 500) await Promise.all(P.slice(s, s + 500).map(async (e, m) => { v[s + m] = await one(sm, e, i) })); return v } }
  }
  return { source, index, load, one, grid, activate, corner, centre, faces, restart, wells, summary }
})()
if (typeof module !== 'undefined') module.exports = Ecl
