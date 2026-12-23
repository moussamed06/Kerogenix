/* Digital edition behaviour: search, contents drawer, ember-guide section tracking,
   glossary filter, figure lightbox. No external dependencies; works from file:// too. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ROOT = document.documentElement.getAttribute("data-root") || "";

  /* ------------------------------------------------ search */
  var dlg = $("#search"), input = $("#q"), res = $("#res"), loaded = false, idx = null, sel = -1;
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function loadIndex(cb) {
    if (loaded) return cb();
    var s = document.createElement("script");
    s.src = ROOT + "assets/search-index.js";
    s.onload = function () { idx = (window.BOOK_INDEX || []).map(function (e) { e.n = norm(e.t + " " + e.x); return e; }); loaded = true; cb(); };
    s.onerror = function () { res.innerHTML = '<div class="hint">L’index de recherche n’a pas pu être chargé.</div>'; };
    document.head.appendChild(s);
  }
  function openSearch() {
    if (!dlg) return;
    dlg.hidden = false; document.body.style.overflow = "hidden";
    input.value = input.value || ""; input.focus(); input.select();
    loadIndex(function () { run(); });
  }
  function closeSearch() { if (!dlg) return; dlg.hidden = true; document.body.style.overflow = ""; }
  function escH(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function snippet(text, terms) {
    var t = norm(text), pos = -1;
    for (var i = 0; i < terms.length; i++) { var p = t.indexOf(terms[i]); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
    var a = Math.max(0, pos - 70), b = Math.min(text.length, (pos < 0 ? 0 : pos) + 170);
    var s = (a > 0 ? "… " : "") + text.slice(a, b) + (b < text.length ? " …" : "");
    var out = escH(s);
    terms.forEach(function (w) {
      if (w.length < 2) return;
      var re = new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
      out = out.replace(re, "<mark>$1</mark>");
    });
    return out;
  }
  function run() {
    var q = norm(input.value.trim());
    sel = -1;
    if (!q) { res.innerHTML = '<div class="hint">Cherchez dans tout le livre : chapitres, sections, figures, tableaux, termes du glossaire. Essayez « kérogène », « Archie », « Chinguetti » ou « P90 ».</div>'; return; }
    var terms = q.split(/\s+/).filter(Boolean);
    var hits = [];
    for (var i = 0; i < idx.length; i++) {
      var e = idx[i], ok = true, score = 0;
      for (var j = 0; j < terms.length; j++) {
        var p = e.n.indexOf(terms[j]);
        if (p < 0) { ok = false; break; }
        var tp = norm(e.t).indexOf(terms[j]);
        score += (tp >= 0 ? 30 : 0) + (p < 400 ? 4 : 0) + (e.k === "g" ? 6 : 0) + (e.k === "s" ? 2 : 0);
        var c = 0, k = -1; while ((k = e.n.indexOf(terms[j], k + 1)) >= 0 && c < 20) c++;
        score += c;
      }
      if (ok) hits.push([score, e]);
    }
    hits.sort(function (a, b) { return b[0] - a[0]; });
    if (!hits.length) { res.innerHTML = '<div class="hint">Aucun résultat pour « ' + escH(input.value) + ' ».</div>'; return; }
    res.innerHTML = hits.slice(0, 40).map(function (h) {
      var e = h[1];
      return '<a class="hit" href="' + ROOT + e.u + '"><div class="where">' + escH(e.w) + '</div><div class="ttl">' + escH(e.t) +
        '</div><div class="snip">' + snippet(e.x, terms) + "</div></a>";
    }).join("") + (hits.length > 40 ? '<div class="hint">' + hits.length + " résultats ; les 40 premiers sont affichés.</div>" : "");
  }
  if (dlg) {
    input.addEventListener("input", function () { if (loaded) run(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) closeSearch(); if (e.target.closest("a.hit")) closeSearch(); });
    input.addEventListener("keydown", function (e) {
      var hs = $$("a.hit", res);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (!hs.length) return;
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + hs.length) % hs.length;
        hs.forEach(function (h, i) { h.classList.toggle("sel", i === sel); });
        hs[sel].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && hs.length) { e.preventDefault(); (hs[sel >= 0 ? sel : 0]).click(); }
    });
  }
  $$("[data-open-search]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openSearch(); }); });

  /* ------------------------------------------------ contents drawer */
  var drawer = $("#drawer");
  function openDrawer() { if (drawer) { drawer.hidden = false; var a = $(".sheet a[aria-current]", drawer); if (a) a.scrollIntoView({ block: "center" }); } }
  function closeDrawer() { if (drawer) drawer.hidden = true; }
  $$("[data-open-drawer]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); openDrawer(); }); });
  if (drawer) drawer.addEventListener("click", function (e) { if (e.target === drawer || e.target.closest(".close") || e.target.closest("a")) closeDrawer(); });

  document.addEventListener("keydown", function (e) {
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") { closeSearch(); closeDrawer(); closeLight(); }
    if (!dlg || !dlg.hidden) return;
    if (/input|textarea/i.test(document.activeElement.tagName)) return;
    var prev = $('link[rel="prev"]'), next = $('link[rel="next"]');
    if (e.key === "ArrowLeft" && e.altKey && prev) location.href = prev.href;
    if (e.key === "ArrowRight" && e.altKey && next) location.href = next.href;
  });

  /* ------------------------------------------------ ember guide: active section */
  var rail = $(".rail"), marker = $(".rail .marker");
  if (rail && "IntersectionObserver" in window) {
    var links = $$("a[data-sec]", rail), map = {};
    links.forEach(function (a) { map[a.getAttribute("data-sec")] = a; });
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute("data-sec")); }).filter(Boolean);
    var current = null;
    function activate(id) {
      if (id === current || !map[id]) return; current = id;
      links.forEach(function (a) { a.classList.toggle("on", a === map[id]); });
      var a = map[id], r = a.getBoundingClientRect(), rr = rail.getBoundingClientRect();
      if (marker) marker.style.top = (a.offsetTop + a.offsetHeight / 2 - 5) + "px";
      if (r.top < rr.top + 40 || r.bottom > rr.bottom - 40) a.scrollIntoView({ block: "center" });
    }
    var obs = new IntersectionObserver(function (entries) {
      var vis = heads.filter(function (h) { return h.getBoundingClientRect().top < window.innerHeight * 0.35; });
      if (vis.length) activate(vis[vis.length - 1].id); else if (heads[0]) activate(heads[0].id);
    }, { rootMargin: "0px 0px -60% 0px", threshold: [0, 1] });
    heads.forEach(function (h) { obs.observe(h); });
    window.addEventListener("scroll", function () {
      var vis = heads.filter(function (h) { return h.getBoundingClientRect().top < window.innerHeight * 0.35; });
      if (vis.length) activate(vis[vis.length - 1].id);
    }, { passive: true });
    if (heads[0]) activate(heads[0].id);
  }

  /* ------------------------------------------------ glossary filter */
  var gf = $("#gfilter");
  if (gf) {
    var items = $$(".glossary .gl"), cnt = $("#gcount");
    var nn = items.map(function (g) { return norm(g.textContent); });
    gf.addEventListener("input", function () {
      var q = norm(gf.value.trim()), n = 0;
      items.forEach(function (g, i) { var show = !q || nn[i].indexOf(q) >= 0; g.classList.toggle("hide", !show); if (show) n++; });
      if (cnt) cnt.textContent = n + " sur " + items.length + " termes";
    });
  }

  /* ------------------------------------------------ figure lightbox */
  var light = $("#light");
  function closeLight() { if (light) { light.hidden = true; light.innerHTML = ""; document.body.style.overflow = ""; } }
  $$("figure .fig-svg, figure .art").forEach(function (box) {
    var b = document.createElement("button");
    b.className = "btn sm zoom"; b.type = "button"; b.textContent = "Agrandir";
    b.addEventListener("click", function () {
      if (!light) return;
      var svg = box.querySelector("svg"); if (!svg) return;
      light.innerHTML = '<div class="wrap"></div>';
      light.firstChild.appendChild(svg.cloneNode(true));
      light.hidden = false; document.body.style.overflow = "hidden";
    });
    box.appendChild(b);
  });
  if (light) light.addEventListener("click", closeLight);

  /* ------------------------------------------------ heading anchors */
  $$(".chapter-body h2[id], .chapter-body h3[id]").forEach(function (h) {
    var a = document.createElement("a"); a.className = "anchor"; a.href = "#" + h.id; a.setAttribute("aria-label", "Lien vers cette section"); a.textContent = "#";
    h.appendChild(a);
  });

  /* ------------------------------------------------ visitor counts: no cookies, live addresses only */
  if (/^(www\.)?kerogenix\.site$|^kerogenix\.vercel\.app$/.test(location.hostname)) {
    var count = document.createElement("script"); count.defer = true; count.src = "/_vercel/insights/script.js"; document.head.appendChild(count);
  }

  /* ------------------------------------------------ My progress and offline use, shared with the rest of the site */
  if (/^http/.test(location.protocol)) {
    var home = location.pathname.replace(/((fr|ar)\/)?book\/[^\/]*$/, "");
    var reader = document.createElement("script"); reader.src = home + "assets/js/reader.js"; document.head.appendChild(reader);
  }
})();
