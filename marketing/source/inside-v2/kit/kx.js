// Kerogenix v2 films: shared helpers for HyperFrames + GSAP.
// Everything is deterministic: no Math.random, no timers. Times are seconds on the main timeline.
window.KX = (() => {
  const C = { ink: '#111111', orange: '#FF5600', blue: '#0007CB', paper: '#F4EEE3', sand: '#EADFCB', mute: '#6E6A78', water: '#8E95CF' };
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  // beat grid: bpm -> beat, bar; b(n) = n beats, B(n) = n bars
  function grid(bpm) { const beat = 60 / bpm, bar = 4 * beat; return { bpm, beat, bar, b: n => n * beat, B: n => n * bar }; }

  // the Kerogenix logo as inline SVG (same drawing as the posters); h = height in px of the mark row
  function logoSVG(scale = 1) {
    const w = 330, h = 100;
    return `<svg width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(10,4) scale(0.86)" fill="none" stroke="${C.ink}" stroke-linecap="square">
        <rect x="0" y="0" width="16" height="16" fill="${C.blue}" stroke="none"/>
        <path d="M8 16 V92" stroke-width="7"/><path d="M20 50 L58 6" stroke-width="5"/>
        <path d="M20 37 L48 5 M30 59 L64 20" stroke-width="2.4" opacity=".55"/>
        <path d="M11 50 C22 50 30 56 38 66 L50 80" stroke-width="7"/>
        <path d="M60 74 C60 74 51 85 51 91 A9 9 0 0 0 69 91 C69 85 60 74 60 74 Z" fill="${C.orange}" stroke="none"/>
      </g>
      <text x="92" y="62" font-family="Kx Inter, Inter" font-weight="400" font-size="46" letter-spacing="-1.4" fill="${C.ink}">Kerogen<tspan fill="${C.orange}">ix</tspan></text>
    </svg>`;
  }

  // a light paper grain, drawn once from a hash (no randomness)
  function grain(el) {
    const c = document.createElement('canvas'); c.width = 270; c.height = 480; c.style.width = '1080px'; c.style.height = '1920px'; c.id = 'grain';
    const g = c.getContext('2d'), im = g.createImageData(270, 480);
    for (let k = 0; k < 270 * 480; k++) { let h = (k * 374761393) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; h ^= h >>> 16; const v = 128 + ((h >>> 0) % 128); im.data[4 * k] = im.data[4 * k + 1] = im.data[4 * k + 2] = v; im.data[4 * k + 3] = 255; }
    g.putImageData(im, 0, 0); c.style.imageRendering = 'auto'; el.appendChild(c); return c;
  }

  // wrap each word of el in <span class="w"> (keeps <br> breaks); returns the spans
  function words(el) {
    const parts = el.innerHTML.split(/(<br\s*\/?>)/);
    el.innerHTML = parts.map(p => /^<br/.test(p) ? p : p.split(/(\s+)/).map(w => w.trim() ? `<span class="w">${w}</span>` : w).join('')).join('');
    return Array.from(el.querySelectorAll('.w'));
  }
  // same for letters
  function letters(el) {
    el.innerHTML = Array.from(el.textContent).map(ch => ch === ' ' ? ' ' : `<span class="w">${ch}</span>`).join('');
    return Array.from(el.querySelectorAll('.w'));
  }

  // show a scene (hard cut) from t0 to t1
  function cut(tl, sel, t0, t1) { tl.set(sel, { visibility: 'visible' }, t0); if (t1 != null) tl.set(sel, { visibility: 'hidden' }, t1); }

  // a word slams in: big and slightly turned, lands with a snappy overshoot
  function slam(tl, targets, t, o = {}) {
    tl.fromTo(targets, { scale: o.from ?? 2.2, opacity: 0, rotation: o.rot ?? -4, y: o.y ?? 0, x: o.x ?? 0 },
      { scale: 1, opacity: 1, rotation: 0, y: 0, x: 0, duration: o.d ?? 0.24, ease: o.ease ?? 'back.out(2.4)', stagger: o.stagger ?? 0 }, t);
  }
  // rise in from below with a mask feel
  function rise(tl, targets, t, o = {}) {
    tl.fromTo(targets, { yPercent: o.from ?? 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: o.d ?? 0.32, ease: o.ease ?? 'expo.out', stagger: o.stagger ?? 0.06 }, t);
  }
  // fast exit
  function out(tl, targets, t, o = {}) { tl.to(targets, { opacity: 0, scale: o.scale ?? 0.9, yPercent: o.y ?? 0, duration: o.d ?? 0.14, ease: 'power2.in', stagger: o.stagger ?? 0 }, t); }
  // camera shake on a landing
  function shake(tl, target, t, amp = 16, d = 0.3) {
    tl.to(target, { keyframes: { x: [amp, -amp * .8, amp * .55, -amp * .3, amp * .12, 0], y: [-amp * .6, amp * .5, -amp * .3, amp * .2, 0, 0], ease: 'none' }, duration: d }, t);
  }
  // a small zoom punch on each listed time (lock the frame to the kick)
  function punch(tl, target, times, amt = 0.03, d = null) {
    times.forEach(t => tl.fromTo(target, { scale: 1 + amt }, { scale: 1, duration: d ?? 0.22, ease: 'power3.out', immediateRender: false }, t));
  }
  // a number counts to its value; fmt turns the tweened value into text
  function count(tl, el, from, to, t, d, fmt = v => Math.round(v).toLocaleString('en-US'), ease = 'power3.out') {
    const o = { v: from }; el.textContent = fmt(from);
    tl.fromTo(o, { v: from }, { v: to, duration: d, ease, onUpdate: () => { el.textContent = fmt(o.v); } }, t);
    tl.call(() => { el.textContent = fmt(to); }, null, t + d + 0.001);
  }
  // a colour panel wipes across the frame (dir: 'up' | 'down' | 'left' | 'right')
  function wipe(tl, el, t, dir = 'up', d = 0.3, ease = 'expo.inOut') {
    const from = { up: 'inset(100% 0 0 0)', down: 'inset(0 0 100% 0)', left: 'inset(0 0 0 100%)', right: 'inset(0 100% 0 0)' }[dir];
    tl.set(el, { visibility: 'visible' }, t);
    tl.fromTo(el, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease, immediateRender: false }, t);
  }

  // the shared ending: logo, end line, free line, rule, web address. Call build first, then play at t.
  function buildEnding(root, endText) {
    const d = document.createElement('div'); d.id = 'ending';
    d.innerHTML = `<div class="logo">${logoSVG(1.25)}</div><div class="endline">${endText.replace(/\n/g, '<br>')}</div>
      <div class="free">Free for every petroleum engineering student.</div><div class="rule"></div><div class="url">www.kerogenix.site</div>`;
    root.appendChild(d); words(d.querySelector('.endline')); return d;
  }
  function playEnding(tl, t, o = {}) {
    const snap = !!o.snap;
    if (o.wipe !== false) wipe(tl, '#ending', t, o.dir ?? 'up', snap ? 0.28 : 0.6); else cut(tl, '#ending', t);
    tl.fromTo('#ending .logo', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: snap ? .3 : .6, ease: snap ? 'back.out(2)' : 'power3.out' }, t + (snap ? .1 : .35));
    const lines = $$('#ending .endline .w');
    tl.fromTo(lines.length ? lines : '#ending .endline', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: snap ? .28 : .6, ease: snap ? 'back.out(2.2)' : 'power3.out', stagger: snap ? .05 : .04 }, t + (snap ? .2 : .55));
    tl.fromTo('#ending .free', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .5, ease: 'power2.out' }, t + (snap ? .55 : 1.0));
    tl.fromTo('#ending .rule', { scaleX: 0 }, { scaleX: 1, duration: snap ? .3 : .6, ease: 'expo.out' }, t + (snap ? .7 : 1.2));
    tl.fromTo('#ending .url', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: snap ? .3 : .6, ease: snap ? 'back.out(2)' : 'power3.out' }, t + (snap ? .8 : 1.35));
  }

  // one deterministic camera for a whole film: zoom punches [[t, amount]] and shakes [[t, px]], computed from time
  function camera(tl, target, o = {}) {
    const P = o.punches || [], S = o.shakes || [], D = o.dur || 30, el = typeof target === 'string' ? $(target) : target, p = { t: 0 };
    const apply = () => {
      const t = p.t; let sc = 1, x = 0, y = 0;
      for (const [t0, a] of P) { const d = t - t0; if (d >= 0 && d < 0.5) sc += a * Math.exp(-d / 0.075); }
      for (const [t0, a0] of S) { const d = t - t0, a = Math.min(a0, 22); if (d >= 0 && d < 0.5) { const e = Math.exp(-d / 0.09); x += a * e * Math.sin(d * 95); y += a * 0.6 * e * Math.cos(d * 77); } }
      gsap.set(el, { scale: sc, x, y, force3D: false });
    };
    tl.fromTo(p, { t: 0 }, { t: D, duration: D, ease: 'none', onUpdate: apply }, 0);
  }
  function beats(g, from, to) { const out = []; for (let t = from; t < to - 1e-6; t += g.beat) out.push(t); return out; }
  function register(id, tl) { window.__timelines = window.__timelines || {}; window.__timelines[id] = tl; }
  return { C, $, $$, grid, camera, beats, logoSVG, grain, words, letters, cut, slam, rise, out, shake, punch, count, wipe, buildEnding, playEnding, register };
})();
