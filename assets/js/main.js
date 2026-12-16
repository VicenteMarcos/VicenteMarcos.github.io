/* UI strings in the page language (Portuguese default, English under /en/) */
var MV_EN = (document.documentElement.lang || "").slice(0, 2) === "en";
function mvL(pt, en) { return MV_EN ? en : pt; }
/* Portfolio — small progressive enhancements. Everything works without JS. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- Mobile navigation ---------- */
  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav__toggle");
  if (nav && toggle) {
    var closeNav = function (returnFocus) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      if (returnFocus) toggle.focus();
    };
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) closeNav(true);
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target)) closeNav(false);
    });
  }

  /* ---------- Header border on scroll + reading progress ---------- */
  var header = document.querySelector(".site-header");
  var pillHeader = document.querySelector(".pill-header");
  var progress = document.querySelector(".progress");
  var article = document.querySelector(".case-body");
  var caseTrack = document.querySelector(".case3__track--mobile") || document.querySelector(".case3__track");
  var phoneMq = window.matchMedia("(max-width: 760px)"), undockT = null;
  var pillNavEl = pillHeader && pillHeader.querySelector(".pill-nav");
  function setPillH() { if (pillNavEl) pillHeader.style.setProperty("--pill-h", pillNavEl.offsetHeight + "px"); }
  setPillH(); window.addEventListener("resize", setPillH);
  var ticking = false;
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (pillHeader) pillHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    /* Case pages on phones: when the reading-progress bar sticks to the top, the menu travels down and docks
       at the bottom of the screen; when the bar lets go, it travels back up. Desktop keeps the usual menu. */
    if (pillHeader && caseTrack) {
      var dock = phoneMq.matches && caseTrack.getBoundingClientRect().top <= 0.5 && window.scrollY > 50;
      var was = pillHeader.classList.contains("is-dock");
      if (dock !== was) {
        pillHeader.classList.toggle("is-dock", dock);
        pillHeader.classList.toggle("is-undock", !dock);
        clearTimeout(undockT);
        if (!dock) undockT = setTimeout(function () { pillHeader.classList.remove("is-undock"); }, 950);
      }
    }
    if (progress && article) {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight * 0.6;
      var done = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), total);
      progress.style.transform = "scaleX(" + (total > 0 ? done / total : 0) + ")";
      /* Case pages on desktop: once the reading-progress bar appears, the menu stays visible 32px below it */
      if (pillHeader) {
        var below = !phoneMq.matches && done > 0 && getComputedStyle(progress).display !== "none";
        /* scrolling back up past the start of the reading: the menu only moves back up to its usual place,
           it does not leave the screen; it stays like that until the top of the page */
        if (!below && pillHeader.classList.contains("is-below-progress")) pillHeader.classList.add("is-return");
        if (below || window.scrollY <= 50) pillHeader.classList.remove("is-return");
        pillHeader.classList.toggle("is-below-progress", below);
      }
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Table of contents: highlight the section in view ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".toc a[href^='#']"));
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    tocLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var visible = {};
    var tocObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
      var current = null;
      tocLinks.some(function (a) {
        var id = a.getAttribute("href").slice(1);
        if (visible[id]) { current = id; return true; }
        return false;
      });
      if (current) {
        tocLinks.forEach(function (a) {
          var active = a.getAttribute("href").slice(1) === current;
          a.classList.toggle("is-active", active);
          if (active) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
        });
      }
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) tocObserver.observe(el);
    });
  }

  /* ---------- Gentle reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(reveals, function (el) { el.classList.add("is-visible"); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      Array.prototype.forEach.call(reveals, function (el) { revealObserver.observe(el); });
    }
  }

  /* ---------- Chart state switchers (e.g. perceptual map by segment) ----------
     Markup contract:
       <div data-chart-switch="id"> <button data-state="all" aria-pressed="true">…</button> … </div>
       Elements inside the chart with data-x-<state> / data-y-<state> attributes
       (circle → cx/cy, text → x/y) and optional data-note-<state> on the note element. */
  Array.prototype.forEach.call(document.querySelectorAll("[data-chart-switch]"), function (group) {
    var id = group.getAttribute("data-chart-switch");
    var chart = document.getElementById(id);
    if (!chart) return;
    var note = document.querySelector("[data-chart-note='" + id + "']");
    var buttons = group.querySelectorAll("button[data-state]");
    group.hidden = false;
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener("click", function () {
        var state = btn.getAttribute("data-state");
        Array.prototype.forEach.call(buttons, function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        Array.prototype.forEach.call(chart.querySelectorAll("[data-x-" + state + "]"), function (el) {
          var x = el.getAttribute("data-x-" + state);
          var y = el.getAttribute("data-y-" + state);
          if (el.tagName.toLowerCase() === "circle") {
            el.setAttribute("cx", x); el.setAttribute("cy", y);
          } else if (el.tagName.toLowerCase() === "g") {
            /* CSS transform (not the SVG attribute) so the move can transition */
            el.style.transform = "translate(" + x + "px, " + y + "px)";
          } else {
            el.setAttribute("x", x); el.setAttribute("y", y);
          }
        });
        Array.prototype.forEach.call(chart.querySelectorAll("[data-show]"), function (el) {
          var states = el.getAttribute("data-show").split(" ");
          el.style.display = states.indexOf(state) > -1 ? "" : "none";
        });
        var title = chart.querySelector("[data-title-" + state + "]");
        if (note) note.textContent = note.getAttribute("data-note-" + state) || "";
        if (title) title.textContent = title.getAttribute("data-title-" + state);
      });
    });
  });

  /* ---------- Case index filter ---------- */
  var filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    filterBar.hidden = false;
    var items = document.querySelectorAll("[data-skills]");
    var status = document.querySelector("[data-filter-status]");
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var value = btn.getAttribute("data-filter");
      Array.prototype.forEach.call(filterBar.querySelectorAll("button[data-filter]"), function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var shown = 0;
      Array.prototype.forEach.call(items, function (item) {
        var match = value === "all" || item.getAttribute("data-skills").split(" ").indexOf(value) > -1;
        item.classList.toggle("is-filtered-out", !match);
        if (match) shown++;
      });
      if (status) {
        var one = filterBar.getAttribute("data-shown-one") || "project shown";
        var many = filterBar.getAttribute("data-shown-many") || "projects shown";
        status.textContent = shown + " " + (shown === 1 ? one : many);
      }
    });
  }

  /* ---------- Footer year ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();

/* Home case blocks: every block gets the same size; each part (title, lead, tags, label, highlights, button) is as tall as its tallest counterpart */
(function () {
  var cards = [].slice.call(document.querySelectorAll(".project-grid .pc"));
  if (cards.length < 2) return;
  var parts = [".pc__title", ".pc__lead", ".pc__tags", ".pc__label"];
  function eq() {
    // only when blocks sit side by side; in a single column (option 07 on desktop, current layout on phones) each block keeps its own height
    var side = Math.abs(cards[0].getBoundingClientRect().top - cards[1].getBoundingClientRect().top) < 2;
    parts.concat([".pc__points li:nth-child(1)", ".pc__points li:nth-child(2)", ".pc__points li:nth-child(3)"]).forEach(function (sel) {
      var els = cards.map(function (c) { return c.querySelector(sel); }).filter(Boolean);
      els.forEach(function (e) { e.style.minHeight = ""; });
      if (!side) return;
      var h = Math.max.apply(null, els.map(function (e) { return e.getBoundingClientRect().height; }));
      els.forEach(function (e) { e.style.minHeight = h + "px"; });
    });
  }
  var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(eq, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(eq); else window.addEventListener("load", eq);
  eq();
})();

/* Hero tagline: the highlighted word follows the hero phase (caos → dados → síntese → fluxos → interfaces → decisões), each with its own entrance
   (caos shuffles, dados decodes from digits, síntese locks in syllable by syllable, fluxo chains letter by letter); still on "dados" with reduced motion */
(function () {
  var box = document.querySelector(".hx__word");
  if (!box) return;
  var inner = box.querySelector(".hx__word-in"), words = (box.getAttribute("data-words") || "").split(","), i = words.indexOf(inner.textContent.trim());
  if (words.length < 2) return;
  function reduced() { return window.mvPrefs ? window.mvPrefs.reduce() : window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function widthOf(w) {
    var probe = inner.cloneNode(false); probe.textContent = w; probe.className = "hx__word-in";
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    box.appendChild(probe); var bw = box.offsetWidth, sc = bw ? box.getBoundingClientRect().width / bw : 1, px = probe.getBoundingClientRect().width / (sc || 1); box.removeChild(probe); /* mede sem a escala da rolagem: a frase pode estar ampliada ou reduzida quando a palavra troca */
    var cs = getComputedStyle(box); return px + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  }
  function fit(w) { box.style.width = widthOf(w || inner.textContent) + "px"; }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); });
  window.addEventListener("resize", function () { fit(); });
  var slug = function (w) { return w.normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var timer = null;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  /* caos: letters swap places out of order several times, then sort into the word
     síntese: syllables (sín · te · se) arrive one after another from alternating heights and lock into the line, like pieces
     fluxo: each letter slides out from behind the previous one, touches it and stays */
  function animate(kind, nl) {
    var ls = Array.prototype.slice.call(nl), n = ls.length, xs = ls.map(function (l) { return l.offsetLeft; });
    if (kind === "caos") {
      var f = ls.map(function () { return []; }), em = parseFloat(getComputedStyle(inner).fontSize) || 16; // wider horizontal spread than the word itself
      for (var st = 0; st < 5; st++) {
        var perm = xs.map(function (x, k) { return k; }).sort(function () { return Math.random() - 0.5; });
        ls.forEach(function (l, k) { f[k].push({ transform: "translate(" + ((xs[perm[k]] - xs[k]) * 1.3 + rnd(-0.16, 0.16) * em).toFixed(1) + "px," + rnd(-0.2, 0.2).toFixed(2) + "em) rotate(" + rnd(-14, 14).toFixed(1) + "deg)", offset: st * 0.17 }); });
      }
      ls.forEach(function (l, k) { f[k].push({ transform: "none", offset: 1 }); l.animate(f[k], { duration: 1500, easing: "cubic-bezier(.5,0,.3,1)", fill: "backwards" }); });
    } else if (kind === "syn") {
      var groups = { "síntese": [3, 2, 2], synthesis: [3, 3, 3] }[inner.textContent] || [n], gi = [];
      groups.forEach(function (c, j) { for (var q = 0; q < c; q++) gi.push(j); });
      ls.forEach(function (l, k) {
        var j = gi[k], dy = j % 2 ? 0.32 : -0.32;
        l.animate([{ opacity: 0, transform: "translateY(" + dy + "em)" }, { opacity: 1, transform: "translateY(" + (dy * 0.6).toFixed(3) + "em)", offset: 0.35 },
          { opacity: 1, transform: "translateY(" + (-dy * 0.12).toFixed(3) + "em)", offset: 0.8 }, { opacity: 1, transform: "none" }],
          { duration: 700, delay: 150 + j * 260, easing: "cubic-bezier(.4,0,.2,1)", fill: "backwards" });
      });
    } else if (kind === "flow") {
      ls.forEach(function (l, k) {
        var from = k ? xs[k - 1] - xs[k] : -30, d = k * 170;
        l.animate([{ opacity: 0, transform: "translateX(" + from + "px)" }, { opacity: 1, transform: "translateX(" + (from * 0.3) + "px)", offset: 0.4 },
          { opacity: 1, transform: "translateX(2px)", offset: 0.8 }, { opacity: 1, transform: "none" }], { duration: 260, delay: d, easing: "ease-out", fill: "backwards" });
        if (k) ls[k - 1].animate([{ transform: "none" }, { transform: "translateX(-2px) scaleX(.92)" }, { transform: "none" }], { duration: 160, delay: d + 200 });
      });
    }
  }
  function play(w) {
    if (timer) { clearInterval(timer); timer = null; }
    var chars = w.split(""), mid = (chars.length - 1) / 2;
    var kind = { caos: "caos", chaos: "caos", "síntese": "syn", synthesis: "syn", fluxo: "flow", fluxos: "flow", flow: "flow", flows: "flow" }[w] || "";
    inner.className = "hx__word-in " + (kind ? "m-" + kind : "w-" + slug(w));
    inner.innerHTML = chars.map(function (ch, k) {
      var rx = ((k * 53) % 7 - 3) * 0.22, ry = ((k * 31) % 5 - 2) * 0.28, rr = ((k * 47) % 9 - 4) * 9;
      return '<span class="l" style="--i:' + k + ';--rx:' + rx + 'em;--ry:' + ry + 'em;--rr:' + rr + 'deg;--dx:' + ((k - mid) * 0.55).toFixed(2) + 'em">' + ch + "</span>";
    }).join("");
    if (kind && inner.animate) animate(kind, inner.querySelectorAll(".l"));
    if (w === "dados" || w === "data") {
      var ls = inner.querySelectorAll(".l"), t0 = performance.now();
      timer = setInterval(function () {
        var t = performance.now() - t0, done = 0;
        for (var k = 0; k < ls.length; k++) {
          if (t > 160 + k * 130) { ls[k].textContent = chars[k]; ls[k].classList.remove("is-scr"); done++; }
          else { ls[k].textContent = String(Math.floor(Math.random() * 10)); ls[k].classList.add("is-scr"); }
        }
        if (done === ls.length) { clearInterval(timer); timer = null; }
      }, 55);
    }
  }
  /* a palavra acompanha a fase do hero: caos → dados → síntese → fluxos → interfaces → decisões */
  var rail = document.querySelector(".hx__rail"), shown = inner.textContent.trim(), swapT = null;
  function show(next) {
    if (next === shown) return;
    shown = next; clearTimeout(swapT);
    if (reduced() || document.hidden) { if (timer) { clearInterval(timer); timer = null; } inner.className = "hx__word-in"; inner.textContent = next; fit(); return; }
    inner.classList.add("is-out");
    swapT = setTimeout(function () { fit(next); inner.classList.remove("is-out"); play(next); }, 260);
  }
  function sync() {
    var on = rail && rail.querySelector(".hx__ph.is-on");
    var k = on ? +on.getAttribute("data-step") : 1;
    if (words[k]) show(words[k]);
  }
  if (rail && window.MutationObserver) new MutationObserver(sync).observe(rail, { subtree: true, attributes: true, attributeFilter: ["class"] });
  sync();
})();

/* Menu: measure the capsule's natural width so the bar can animate between the flat top bar and the capsule */
(function () {
  var hdr = document.querySelector(".pill-header"), nav = hdr && hdr.querySelector(".pill-nav");
  if (!nav) return;
  function measure() {
    if (window.innerWidth <= 760) { nav.style.removeProperty("--pill-w"); return; }
    var was = hdr.classList.contains("is-scrolled");
    hdr.classList.add("pill-measure", "is-scrolled");
    nav.style.setProperty("--pill-w", "max-content");
    var w = nav.getBoundingClientRect().width;
    nav.style.setProperty("--pill-w", Math.ceil(w) + "px");
    if (!was) hdr.classList.remove("is-scrolled");
    void nav.offsetWidth;
    hdr.classList.remove("pill-measure");
  }
  measure();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
})();

/* Phones: charts that are wider than the screen say so (edge fade, "Deslize" hint with a position track, a one-time nudge),
   and tables with three or more columns become one card per row, each value labelled with its column header. */
(function () {
  function reduced() { return window.mvPrefs ? window.mvPrefs.reduce() : window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  // brand case maps: a minimap (thumbnail of the whole chart with the visible window outlined) instead of the text hint
  Array.prototype.forEach.call(document.querySelectorAll(".chart-scroll[data-minimap]"), function (sc) {
    var svg = sc.querySelector("svg"); if (!svg) return;
    var mm = document.createElement("div");
    mm.className = "minimap"; mm.setAttribute("aria-hidden", "true");
    var art = document.createElement("div"); art.className = "minimap__art";
    var win = document.createElement("i"); win.className = "minimap__win";
    mm.appendChild(art); mm.appendChild(win);
    sc.parentNode.insertBefore(mm, sc.nextSibling);
    function paint() {
      var c = svg.cloneNode(true);
      c.removeAttribute("id"); c.style.minWidth = "0"; c.removeAttribute("role"); c.removeAttribute("aria-labelledby"); c.setAttribute("aria-hidden", "true"); c.setAttribute("focusable", "false");
      Array.prototype.forEach.call(c.querySelectorAll("[id]"), function (n) { n.removeAttribute("id"); });
      Array.prototype.forEach.call(c.querySelectorAll("title, desc"), function (n) { n.remove(); });
      art.innerHTML = ""; art.appendChild(c);
    }
    paint();
    var pt; new MutationObserver(function () { clearTimeout(pt); pt = setTimeout(paint, 120); }).observe(svg, { subtree: true, attributes: true, childList: true, characterData: true });
    var nudged = false;
    function upd() {
      var over = sc.scrollWidth > sc.clientWidth + 2, max = sc.scrollWidth - sc.clientWidth;
      sc.classList.toggle("is-scrollable", over); mm.classList.toggle("is-on", over);
      sc.classList.toggle("at-start", sc.scrollLeft < 4);
      sc.classList.toggle("at-end", sc.scrollLeft > max - 4);
      if (!over) return;
      var vis = sc.clientWidth / sc.scrollWidth, f = max ? sc.scrollLeft / max : 0;
      win.style.width = (vis * 100) + "%"; win.style.left = (f * (1 - vis) * 100) + "%";
    }
    function go(e) {
      var r = mm.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
      sc.scrollLeft = f * sc.scrollWidth - sc.clientWidth / 2;
    }
    var drag = false;
    mm.addEventListener("pointerdown", function (e) { drag = true; mm.setPointerCapture(e.pointerId); go(e); });
    mm.addEventListener("pointermove", function (e) { if (drag) go(e); });
    mm.addEventListener("pointerup", function () { drag = false; });
    mm.addEventListener("pointercancel", function () { drag = false; });
    sc.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
    setTimeout(upd, 0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es, ob) {
        es.forEach(function (e) {
          if (!e.isIntersecting || nudged) return;
          nudged = true; ob.disconnect();
          if (reduced() || !sc.classList.contains("is-scrollable") || sc.scrollLeft > 4) return;
          setTimeout(function () { sc.scrollTo({ left: 48, behavior: "smooth" }); setTimeout(function () { sc.scrollTo({ left: 0, behavior: "smooth" }); }, 520); }, 300);
        });
      }, { threshold: 0.6 }).observe(sc);
    }
  });
  Array.prototype.forEach.call(document.querySelectorAll(".chart-scroll:not([data-minimap])"), function (sc) {
    var hint = document.createElement("div");
    hint.className = "hscroll-hint"; hint.setAttribute("aria-hidden", "true");
    hint.innerHTML = '<span class="hscroll-hint__t">' + mvL("Deslize para ver o gráfico inteiro", "Swipe to see the whole chart") + ' <span class="hscroll-hint__arrow">→</span></span><span class="hscroll-hint__track"><i></i></span>';
    sc.parentNode.insertBefore(hint, sc.nextSibling);
    var thumb = hint.querySelector("i"), nudged = false;
    sc.setAttribute("aria-label", mvL("Gráfico; role para os lados para ver tudo", "Chart; scroll sideways to see it all"));
    function upd() {
      var over = sc.scrollWidth > sc.clientWidth + 2, max = sc.scrollWidth - sc.clientWidth;
      sc.classList.toggle("is-scrollable", over); hint.classList.toggle("is-on", over);
      sc.classList.toggle("at-start", sc.scrollLeft < 4);
      sc.classList.toggle("at-end", sc.scrollLeft > max - 4);
      if (over) {
        var w = sc.clientWidth / sc.scrollWidth;
        thumb.style.width = (w * 100) + "%";
        thumb.style.transform = "translateX(" + ((max ? sc.scrollLeft / max : 0) * (1 / w - 1) * 100) + "%)";
      }
      if (sc.scrollLeft > 24) hint.classList.add("was-swiped");
    }
    sc.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
    setTimeout(upd, 0);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es, ob) {
        es.forEach(function (e) {
          if (!e.isIntersecting || nudged) return;
          nudged = true; ob.disconnect();
          if (reduced() || !sc.classList.contains("is-scrollable") || sc.scrollLeft > 4) return;
          setTimeout(function () { sc.scrollTo({ left: 48, behavior: "smooth" }); setTimeout(function () { sc.scrollTo({ left: 0, behavior: "smooth" }); }, 520); }, 300);
        });
      }, { threshold: 0.6 }).observe(sc);
    }
  });
  Array.prototype.forEach.call(document.querySelectorAll(".table-wrap table"), function (t) {
    var heads = Array.prototype.map.call(t.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
    if (heads.length < 3) return;
    t.classList.add("table--stack");
    var tds = t.querySelectorAll("tbody td"), allNum = tds.length && Array.prototype.every.call(tds, function (c) { return c.classList.contains("num"); });
    if (allNum) { t.classList.add("table--num"); t.style.setProperty("--cols", Math.min(heads.length - 1, 4)); }
    Array.prototype.forEach.call(t.querySelectorAll("tbody tr"), function (tr) {
      Array.prototype.forEach.call(tr.children, function (c, i) { if (c.tagName === "TD" && heads[i]) c.setAttribute("data-label", heads[i]); });
    });
  });
})();

/* Real screens (case "Onde está a minha proposta?"): dots follow the phone strip; any screen opens in a zoomable viewer
   (fit to screen ⇄ actual size, drag or pinch to pan, Esc or ✕ to close, focus returns to the image that opened it). */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("[data-shots]"), function (box) {
    var track = box.querySelector(".shots__track"), dots = box.querySelectorAll(".shots__dots i");
    function upd() {
      var kids = track.children, best = 0, bd = 1e9, mid = track.scrollLeft + track.clientWidth / 2;
      for (var i = 0; i < kids.length; i++) { var c = kids[i].offsetLeft + kids[i].offsetWidth / 2, d = Math.abs(c - mid); if (d < bd) { bd = d; best = i; } }
      for (var j = 0; j < dots.length; j++) dots[j].classList.toggle("on", j === best);
    }
    track.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd); upd();
  });
  var shots = document.querySelectorAll(".shot[data-full]");
  if (!shots.length) return;
  var dlg = document.createElement("dialog");
  dlg.className = "viewer"; dlg.setAttribute("aria-label", mvL("Tela ampliada", "Enlarged screen"));
  dlg.innerHTML = '<div class="viewer__bar"><button type="button" class="viewer__btn viewer__zoom" aria-label="' + mvL("Ver em tamanho real", "View at full size") + '" aria-pressed="false">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4M11 8.5v5M8.5 11h5"/></svg></button>' +
    '<button type="button" class="viewer__btn viewer__close" aria-label="' + mvL("Fechar", "Close") + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="viewer__pane"><img class="viewer__img" alt=""></div>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector(".viewer__img"), pane = dlg.querySelector(".viewer__pane"), zb = dlg.querySelector(".viewer__zoom"), opener = null;
  function setZoom(on, cx, cy) {
    var r = img.getBoundingClientRect(), fx = cx != null ? (cx - r.left) / r.width : .5, fy = cy != null ? (cy - r.top) / r.height : .5;
    dlg.classList.toggle("is-zoom", on); zb.setAttribute("aria-pressed", on ? "true" : "false");
    zb.setAttribute("aria-label", on ? mvL("Ajustar à tela", "Fit to screen") : mvL("Ver em tamanho real", "View at full size"));
    if (on) { pane.scrollLeft = fx * img.offsetWidth - pane.clientWidth / 2; pane.scrollTop = fy * img.offsetHeight - pane.clientHeight / 2; }
  }
  function open(btn) {
    opener = btn; img.src = btn.getAttribute("data-full");
    var inner = btn.querySelector("img"); img.alt = inner ? inner.alt : "";
    dlg.classList.remove("is-zoom"); zb.setAttribute("aria-pressed", "false");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    document.documentElement.classList.add("viewer-open");
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("viewer-open"); if (opener) opener.focus(); });
  Array.prototype.forEach.call(shots, function (b) { b.addEventListener("click", function () { open(b); }); });
  dlg.querySelector(".viewer__close").addEventListener("click", close);
  zb.addEventListener("click", function () { setZoom(!dlg.classList.contains("is-zoom")); });
  img.addEventListener("dblclick", function (e) { setZoom(!dlg.classList.contains("is-zoom"), e.clientX, e.clientY); });
  pane.addEventListener("click", function (e) { if (e.target === pane) close(); });
  // drag to pan with a mouse when zoomed (touch uses native scrolling and pinch)
  var drag = null;
  pane.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || !dlg.classList.contains("is-zoom")) return; drag = { x: e.clientX, y: e.clientY, l: pane.scrollLeft, t: pane.scrollTop }; pane.classList.add("is-drag"); });
  window.addEventListener("pointermove", function (e) { if (!drag) return; pane.scrollLeft = drag.l - (e.clientX - drag.x); pane.scrollTop = drag.t - (e.clientY - drag.y); });
  window.addEventListener("pointerup", function () { drag = null; pane.classList.remove("is-drag"); });
})();

/* Phones: press and hold on a real screen to see a large magnifier above the finger; drag to move it, lift to hide.
   A quick tap still opens the viewer. Page scrolling is untouched unless the magnifier is showing. */
(function () {
  var boxes = document.querySelectorAll("[data-loupe]");
  if (!boxes.length) return;
  var lens = document.createElement("div");
  lens.className = "loupe"; lens.setAttribute("aria-hidden", "true");
  document.body.appendChild(lens);
  var SIZE = function () { return Math.min(260, Math.round(window.innerWidth * 0.66)); };
  Array.prototype.forEach.call(boxes, function (box) {
    var btn = box.querySelector(".shot"), img = btn.querySelector("img"), src = btn.getAttribute("data-full");
    var timer = null, active = false, start = null, swallow = false;
    function place(x, y) {
      var r = img.getBoundingClientRect(), d = SIZE(), nat = img.naturalWidth || 1728;
      var fx = Math.min(1, Math.max(0, (x - r.left) / r.width)), fy = Math.min(1, Math.max(0, (y - r.top) / r.height));
      var mag = Math.max(2.5, (nat / r.width) * 0.8);           // about 80% of the screen's real size
      var bw = r.width * mag, bh = r.height * mag;
      lens.style.width = lens.style.height = d + "px";
      lens.style.backgroundImage = 'url("' + src + '")';
      lens.style.backgroundSize = bw + "px " + bh + "px";
      lens.style.backgroundPosition = (d / 2 - fx * bw) + "px " + (d / 2 - fy * bh) + "px";
      var lx = Math.min(window.innerWidth - d / 2 - 8, Math.max(d / 2 + 8, x)), ly = y - d / 2 - 40;
      if (ly - d / 2 < 8) ly = y + d / 2 + 40;                   // flip below the finger near the top edge
      lens.style.left = lx + "px"; lens.style.top = ly + "px";
    }
    function stop() { clearTimeout(timer); timer = null; if (active) { active = false; lens.classList.remove("on"); swallow = true; setTimeout(function () { swallow = false; }, 350); } }
    btn.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1 || window.innerWidth > 760) return;
      var t = e.touches[0]; start = { x: t.clientX, y: t.clientY };
      timer = setTimeout(function () { active = true; lens.classList.add("on"); place(start.x, start.y); if (navigator.vibrate) navigator.vibrate(8); }, 220);
    }, { passive: true });
    btn.addEventListener("touchmove", function (e) {
      var t = e.touches[0];
      if (active) { e.preventDefault(); place(t.clientX, t.clientY); return; }
      if (timer && (Math.abs(t.clientX - start.x) > 8 || Math.abs(t.clientY - start.y) > 8)) { clearTimeout(timer); timer = null; }
    }, { passive: false });
    btn.addEventListener("touchend", stop);
    btn.addEventListener("touchcancel", stop);
    btn.addEventListener("contextmenu", function (e) { if (active || timer) e.preventDefault(); });
    btn.addEventListener("click", function (e) { if (swallow) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  });
})();

/* "Onde a operação desacelera": scrolling row of cards; arrows step one card, dots show the first visible card */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("[data-jrail]"), function (r) {
    var tr = r.querySelector(".jrail__track"), cards = tr.children, ctl = r.querySelector(".jrail__ctl"),
        dots = r.querySelectorAll(".stp__dot"), arr = r.querySelectorAll(".stp__arr");
    function idx() {
      var a = 0, max = tr.scrollWidth - tr.clientWidth;
      if (tr.scrollLeft > max - 4) return cards.length - 1;
      for (var i = 0; i < cards.length; i++) if (cards[i].offsetLeft - tr.offsetLeft <= tr.scrollLeft + 8) a = i;
      return a;
    }
    function upd() {
      var over = tr.scrollWidth > tr.clientWidth + 2, max = tr.scrollWidth - tr.clientWidth, a = idx();
      ctl.hidden = !over;
      r.classList.toggle("is-start", tr.scrollLeft < 4); r.classList.toggle("is-end", tr.scrollLeft > max - 4);
      for (var i = 0; i < dots.length; i++) { dots[i].classList.toggle("is-on", i === a); dots[i].setAttribute("aria-current", i === a ? "true" : "false"); }
      arr[0].disabled = tr.scrollLeft < 4; arr[1].disabled = tr.scrollLeft > max - 4;
    }
    function to(i) { i = Math.max(0, Math.min(cards.length - 1, i)); tr.scrollTo({ left: cards[i].offsetLeft - tr.offsetLeft, behavior: "smooth" }); }
    arr[0].addEventListener("click", function () { to(idx() - 1); });
    arr[1].addEventListener("click", function () { to(idx() + 1); });
    Array.prototype.forEach.call(dots, function (d, i) { d.addEventListener("click", function () { to(i); }); });
    tr.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
    upd();
  });
})();

/* Contact band: copy e-mail / WhatsApp number to the clipboard, with visible and announced confirmation */
(function () {
  var status = document.querySelector("[data-copy-status]");
  function fallback(text) {
    var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} t.remove(); return ok;
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    var label = btn.querySelector(".cb-act__l"), original = label.textContent, timer;
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function () {
        btn.classList.add("is-copied"); label.textContent = btn.getAttribute("data-done");
        if (status) status.textContent = btn.getAttribute("data-done") + ": " + btn.getAttribute("data-copy");
        clearTimeout(timer); timer = setTimeout(function () { btn.classList.remove("is-copied"); label.textContent = original; }, 2400);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { if (fallback(text)) done(); });
      else if (fallback(text)) done();
    });
  });
})();




/* Computador: faixa de contato com a mesma altura em todas as páginas (536 px, ou mais se o conteúdo pedir);
   na home, a faixa da frase acompanha essa altura */
(function () {
  var cb = document.querySelector('#contato.contact-band'), st = document.querySelector('.statement--band');
  if (!cb) return;
  var mq = window.matchMedia('(min-width: 761px)'), inner = cb.querySelector('.contact-band__grid');
  var stInner = st && st.querySelector('.container');
  var BAND = 536, MIN_PAD = 48;
  function sync() {
    cb.style.paddingBlock = ''; var ft0 = cb.querySelector('.footer-slim'); if (ft0) ft0.style.marginTop = '';
    if (st) st.style.paddingBlock = '';
    if (!mq.matches || !inner) return;
    var ch = inner.getBoundingClientRect().height;
    var sh = stInner ? stInner.getBoundingClientRect().height : 0;
    var h = Math.max(BAND, ch + 2 * MIN_PAD, sh + 2 * MIN_PAD);
    cb.style.paddingBlock = (h - ch) / 2 + 'px';
    // the footer lives inside the band, under the centred content: it takes the bottom spacing instead of the band
    var ft = cb.querySelector('.footer-slim'); if (ft) { cb.style.paddingBottom = '0px'; ft.style.marginTop = (h - ch) / 2 + 'px'; }
    if (stInner) st.style.paddingBlock = (h - sh) / 2 + 'px';
  }
  sync();
  window.addEventListener('resize', sync);
  if (mq.addEventListener) mq.addEventListener('change', sync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  window.addEventListener('load', sync);
})();

/* Telas mobile nos cases: avisa quando a tela tem mais conteúdo para rolar (some ao chegar no fim) */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".phone"), function (ph) {
    var sc = ph.querySelector(".phone__scr"); if (!sc) return;
    function upd() {
      var can = sc.scrollHeight > sc.clientHeight + 4;
      ph.classList.toggle("is-scrollable", can);
      ph.classList.toggle("is-end", !can || sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4);
    }
    sc.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd);
    Array.prototype.forEach.call(sc.querySelectorAll("img"), function (i) { if (!i.complete) i.addEventListener("load", upd); });
    upd();
  });
})();

/* Telas mobile altas: rolagem automática (desce devagar, pausa, volta), só quando visível.
   Pausa enquanto a pessoa interage; desligada com "reduzir movimento". */
(function () {
  // Só o controle "reduzir movimento" do próprio site desliga a rolagem (pedido do autor).
  function reduced() { return document.documentElement.classList.contains("a11y-motion"); }
  Array.prototype.forEach.call(document.querySelectorAll(".phone"), function (ph) {
    var sc = ph.querySelector(".phone__scr"); if (!sc) return;
    var visible = false, holdUntil = 0, phase = "wait-top", t0 = 0, from = 0, raf = null;
    var SPEED_DOWN = 45, SPEED_UP = 160, WAIT_TOP = 1400, WAIT_END = 1800;   // px/s, ms
    function max() { return sc.scrollHeight - sc.clientHeight; }
    function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    function tick(now) {
      raf = null;
      if (!visible || reduced() || max() <= 4) { ph.classList.remove("is-auto"); if (reduced()) sc.scrollTop = 0; return; }
      ph.classList.add("is-auto");
      if (now < holdUntil) { phase = "wait-top"; t0 = now; schedule(); return; }
      var m = max();
      if (phase === "wait-top") { if (now - t0 > WAIT_TOP) { phase = "down"; t0 = now; from = sc.scrollTop; } }
      else if (phase === "down") {
        var d = Math.max(400, (m - from) / SPEED_DOWN * 1000), k = Math.min(1, (now - t0) / d);
        sc.scrollTo({ top: from + (m - from) * ease(k), behavior: "instant" });
        if (k >= 1) { phase = "wait-end"; t0 = now; }
      } else if (phase === "wait-end") { if (now - t0 > WAIT_END) { phase = "up"; t0 = now; from = sc.scrollTop; } }
      else if (phase === "up") {
        var d2 = Math.max(400, from / SPEED_UP * 1000), k2 = Math.min(1, (now - t0) / d2);
        sc.scrollTo({ top: from * (1 - ease(k2)), behavior: "instant" });
        if (k2 >= 1) { phase = "wait-top"; t0 = now; }
      }
      schedule();
    }
    function schedule() { if (!raf) raf = requestAnimationFrame(tick); }
        if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { visible = e.isIntersecting; if (visible) { t0 = performance.now(); schedule(); } });
      }, { threshold: 0.3 }).observe(ph);
    }
    Array.prototype.forEach.call(sc.querySelectorAll("img"), function (i) { if (!i.complete) i.addEventListener("load", schedule); });
    new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  });
})();

/* Computador: barra de rolagem curta (160 px) para o trilho de telas, no lugar da barra nativa.
   Mesma aparência da barra fina; só aparece quando as telas não cabem. */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".phrail"), function (r) {
    var tr = r.querySelector(".jrail__track"); if (!tr) return;
    var bar = document.createElement("div"); bar.className = "phbar"; bar.setAttribute("aria-hidden", "true");
    var th = document.createElement("span"); th.className = "phbar__t"; bar.appendChild(th);
    tr.insertAdjacentElement("afterend", bar);
    function upd() {
      var max = tr.scrollWidth - tr.clientWidth, W = bar.clientWidth;
      bar.classList.toggle("is-on", max > 2);
      if (max <= 2 || !W) return;
      var w = Math.max(24, W * tr.clientWidth / tr.scrollWidth);
      th.style.width = w + "px";
      th.style.transform = "translateX(" + (tr.scrollLeft / max) * (W - w) + "px)";
    }
    var x0 = null, s0 = 0;
    th.addEventListener("pointerdown", function (e) { x0 = e.clientX; s0 = tr.scrollLeft; th.setPointerCapture(e.pointerId); e.preventDefault(); });
    th.addEventListener("pointermove", function (e) {
      if (x0 === null) return;
      var W = bar.clientWidth, w = th.offsetWidth, max = tr.scrollWidth - tr.clientWidth;
      tr.scrollLeft = s0 + (e.clientX - x0) * max / Math.max(1, W - w);
    });
    th.addEventListener("pointerup", function () { x0 = null; });
    bar.addEventListener("pointerdown", function (e) {
      if (e.target !== bar) return;
      var k = (e.clientX - bar.getBoundingClientRect().left) / bar.clientWidth;
      tr.scrollTo({ left: k * (tr.scrollWidth - tr.clientWidth), behavior: "smooth" });
    });
    tr.addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd); window.addEventListener("load", upd);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(upd);
    upd();
  });
})();

/* Home · frase de abertura: uma grade de pixels se acende sobre cada palavra e vira a palavra */
(function () {
  "use strict";
  var h = document.querySelector(".hx__name"), root = document.documentElement;
  if (!h) return;
  function done() { root.classList.remove("hx-pre"); }
  if (!root.classList.contains("hx-pre") || (window.mvPrefs && window.mvPrefs.reduce())) { done(); return; }
  h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
  var i = 0;
  function split(el) {
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 1) { split(n); return; }
      if (n.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (t) {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
        var w = document.createElement("span");
        w.className = "hx-w" + (/^[.,!?]$/.test(t) ? " hx-w--p" : "");
        w.setAttribute("aria-hidden", "true");
        w.style.setProperty("--i", i++);
        w.textContent = t;
        /* grade de pixels: quadradinhos que se acendem em ordem aleatória sobre a palavra e dão lugar a ela */
        if (!/^[.,!?]$/.test(t)) {
          var g = document.createElement("span"), cols = Math.max(2, t.length), wi = i - 1;
          g.className = "hx-px"; g.setAttribute("aria-hidden", "true"); g.style.setProperty("--c", cols);
          for (var q = 0; q < cols * 4; q++) { var px = document.createElement("i"); px.style.setProperty("--d", Math.round(wi * 120 + Math.random() * 500) + "ms"); g.appendChild(px); }
          w.appendChild(g);
        }
        frag.appendChild(w);
      });
      el.replaceChild(frag, n);
    });
  }
  split(h);
  h.classList.add("hx-anim");
  requestAnimationFrame(function () { done(); h.classList.add("is-go"); });
})();

/* ===== Thumbnails dos cases: paralaxe em camadas no hover =====
   Cada mockup é uma camada recortada sobre um fundo limpo (as de celular já vêm com sombra própria). Com o mouse em cima,
   a tela da frente acompanha mais o cursor, as de trás menos, e o fundo vai no sentido contrário.
   Só em dispositivos com mouse; desligado com movimento reduzido. */
(function () {
  var L = {
    parc: [[17.383, 15.688, 29.727, 82.188, "v2-l", "l"], [52.578, 15.688, 29.727, 82.188, "v2-r", "r"], [34.648, 6.438, 30.781, 88.625, "v2-c", "c"]],
    par: [[77.344, 30.5, 14.492, 47.562, "d2", "r"], [8.164, 30.5, 14.492, 47.562, "d1", "l"], [21.875, 21.5, 56.25, 57, "d0", "c"]],
    cdb: [[17.383, 15.688, 29.727, 82.188, "v2-l", "l"], [52.578, 15.688, 29.727, 82.188, "v2-r", "r"], [34.648, 6.438, 30.781, 88.625, "v2-c", "c"]],
    brand: [[10, 15.25, 80, 72, "d0", "c"]]
  };
  var depth = { c: 1, l: .55, r: .7 };
  if (!window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  function off() { return document.documentElement.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  document.querySelectorAll(".pc .project-card__media > img").forEach(function (img) {
    var m = /thumb-([a-z]+)\.webp/.exec(img.getAttribute("src") || ""); if (!m || !L[m[1]]) return;
    var key = m[1], base = img.getAttribute("src").replace(/thumb-[a-z]+\.webp.*$/, "layers/thumb-" + key);
    var media = img.parentNode, card = media.closest(".pc"), built = false, lys = [], bg;
    function build() {
      if (built) return; built = true;
      var box = document.createElement("span"); box.className = "lx"; box.setAttribute("aria-hidden", "true");
      bg = document.createElement("img"); bg.className = "lx__bg lx__bg--theme"; bg.alt = ""; bg.setAttribute("data-plate", base); bg.src = base + "-plate" + (document.documentElement.getAttribute("data-theme") === "dark" ? "-dark" : "") + ".webp" + "?v=c14"; box.appendChild(bg);
      L[key].forEach(function (d) {
        var ly = document.createElement("span"), im = document.createElement("img");
        ly.className = "lx__ly" + (/^v2-/.test(d[4]) ? " lx__ly--baked" : ""); ly.dataset.r = d[5];
        ly.style.cssText = "left:" + d[0] + "%;top:" + d[1] + "%;width:" + d[2] + "%;height:" + d[3] + "%";
        im.alt = ""; if (/^v2-/.test(d[4])) im.setAttribute("data-layer", base + "-" + d[4]); im.src = base + "-" + d[4] + (/^v2-/.test(d[4]) && document.documentElement.getAttribute("data-theme") === "dark" ? "-dark" : "") + ".webp"; ly.appendChild(im); box.appendChild(ly); lys.push(ly);
      });
      var imgs = box.querySelectorAll("img"), left = imgs.length;
      [].forEach.call(imgs, function (i) { function ok() { if (--left === 0) media.classList.add("is-lx"); } if (i.complete) ok(); else { i.onload = ok; i.onerror = function () {}; } });
      media.appendChild(box);
    }
    function set(x, y) {
      if (!bg) return;
      bg.style.setProperty("--bx", (-x * 1.6).toFixed(2) + "%"); bg.style.setProperty("--by", (-y * 1.6).toFixed(2) + "%");
      lys.forEach(function (ly) { var k = depth[ly.dataset.r];
        ly.style.setProperty("--tx", (x * 20 * k).toFixed(1) + "px"); ly.style.setProperty("--ty", (y * 12 * k).toFixed(1) + "px"); });
    }
    card.addEventListener("mouseenter", function () { if (!off()) build(); });
    card.addEventListener("mousemove", function (e) {
      if (off() || !built) return;
      var r = media.getBoundingClientRect();
      var x = Math.max(-.5, Math.min(.5, (e.clientX - r.left) / r.width - .5)), y = Math.max(-.5, Math.min(.5, (e.clientY - r.top) / r.height - .5));
      media.classList.add("is-mv"); set(x, y);
    });
    card.addEventListener("mouseleave", function () { media.classList.remove("is-mv"); set(0, 0); });
  });
})();

/* ===== Barras pareadas: controle segmentado destaca um produto ou compara os dois ===== */
(function () {
  document.querySelectorAll("[data-pair]").forEach(function (box) {
    var g = box.querySelector("[data-pair-seg]"); if (!g) return;
    g.hidden = false;
    g.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        box.setAttribute("data-focus", b.dataset.v);
      });
    });
  });
})();

/* ===== Thumbnails dos cases: papel com grão claro ou escuro, conforme o tema ===== */
(function () {
  var root = document.documentElement;
  function apply() {
    var dk = root.getAttribute("data-theme") === "dark";
    document.querySelectorAll("img").forEach(function (im) {
      var src = im.getAttribute("src") || "", m = /thumb-(parc|par|cdb|brand)(-dark)?\.webp/.exec(src);
      if (m) { var want = "thumb-" + m[1] + (dk ? "-dark" : "") + ".webp"; if (m[0] !== want) im.setAttribute("src", src.replace(m[0], want)); }
    });
    document.querySelectorAll("img[data-layer]").forEach(function (li) { var want = li.getAttribute("data-layer") + (dk ? "-dark" : "") + ".webp"; if (li.getAttribute("src") !== want) li.setAttribute("src", want); });
    document.querySelectorAll("img.lx__bg--theme").forEach(function (bg) { var want = bg.getAttribute("data-plate") + "-plate" + (dk ? "-dark" : "") + ".webp" + "?v=c14"; if (bg.getAttribute("src") !== want) bg.setAttribute("src", want); });
  }
  apply();
  if (window.MutationObserver) new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();

/* ===== Topo em blocos (referência: kenjilambert.com): nome, texto e bloco frase + hero sobem em cadeia — cada um se aproxima do de cima até uma distância mínima e passa a acompanhá-lo. O que é coberto desfoca, esmaece e diminui; o bloco só desfoca ao sair pelo alto ===== */
(function () {
  var name = document.querySelector(".hx__name"), bio = document.querySelector(".hx__bio"), blk = document.querySelector(".hx__block"), tag = blk && blk.querySelector(".hx__tagline"), stg = blk && blk.querySelector(".hx__stage"); if (!name || !blk) return;
  var R = document.documentElement;
  function off() { return R.classList.contains("a11y-motion") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function set(el, k, grow) { if (!el) return;
    el.style.filter = k > 0.01 ? "blur(" + (k * 12).toFixed(2) + "px)" : ""; el.style.opacity = k > 0.01 ? (1 - k * 0.85).toFixed(3) : "";
    var sc = (grow || 0) * 0.25 - k * 0.14; el.style.scale = Math.abs(sc) > 0.002 ? (1 + sc).toFixed(4) : ""; }
  function upd() {
    R.style.setProperty("--hx-nh", Math.round(name.getBoundingClientRect().height / (parseFloat(name.style.scale) || 1) + 8) + "px");
    if (off()) { [name, bio, blk, tag, stg].forEach(function (e) { e && (e.style.filter = e.style.opacity = e.style.scale = e.style.translate = ""); }); R.style.removeProperty("--hx-rise"); R.style.removeProperty("--hx-hold"); R.style.removeProperty("--hx-p"); return; }
    var vh = innerHeight, s = scrollY, nav = document.querySelector(".pill-nav"), mb = nav ? nav.getBoundingClientRect().bottom : 80, FD = 40, T = mb + 24, /* o texto para (e some) no mesmo lugar onde o nome some, logo abaixo do menu */ mob = innerWidth <= 760;
    var ss = function (a, b, x) { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, tr = function (el) { return el ? parseFloat(((el.style.translate || "").split(" ")[1])) || 0 : 0; };
    /* posições de layout (sem os deslocamentos da rolagem) */
    var nL = name.getBoundingClientRect().top - tr(name) + s, nH = name.offsetHeight,
        bL = bio ? bio.getBoundingClientRect().top - tr(bio) + s : nL + nH, bH = bio ? bio.offsetHeight : 0,
        kL = blk.getBoundingClientRect().top - tr(blk) + s, tOff = tag ? tag.getBoundingClientRect().top - blk.getBoundingClientRect().top : 0, tL = kL + tOff;
    var g1 = mob ? 24 : 36, g2 = mob ? 64 : 112; /* distâncias mínimas: nome→texto e texto→frase */
    /* trilho: o nome sobe a 30% da velocidade até sumir; depois tudo segue a rolagem normal */
    var nb = Math.max(40, (nL - mb) / 0.3), NH = 0.9 * nb, trk = 0.3 * Math.min(s, NH) + Math.max(0, s - NH), nameV = nL - trk;
    /* cada elemento sobe com a página até chegar à distância mínima do de cima; aí passa a acompanhá-lo */
    var bioB = function (x) { return Math.max(bL - x, nL - (0.3 * Math.min(x, NH) + Math.max(0, x - NH)) + nH + g1); }, bioV = bioB(s);
    /* assim que o nome some, o texto sobe rápido (2,5× a rolagem) até o lugar dele perto do menu; depois volta ao ritmo normal */
    /* assim que o nome começa a desfocar, o texto passa a ocupar o lugar dele: vai da distância mínima até a posição do nome enquanto ele some */
    var sb = 0.15 * nb, wN = ss(sb, NH, Math.min(s, NH)), nameAt = function (x) { return nL - (0.3 * Math.min(x, NH) + Math.max(0, x - NH)); };
    if (s <= NH) bioV = bioB(s) + (nameAt(s) - bioB(s)) * wN;
    else { var b0 = nameAt(NH), KF = 2.5, sx = NH + Math.max(0, b0 - T) / KF; bioV = b0 > T ? (s < sx ? b0 - KF * (s - NH) : T - (s - sx)) : b0 - (s - NH); }
    var tagV = Math.max(tL - s, bioV + bH + g2), bioVis = Math.max(bioV, T);
    name.style.translate = Math.abs(nameV - (nL - s)) > 0.5 ? "0 " + (nameV - (nL - s)).toFixed(1) + "px" : "";
    /* nome: encolhe (a partir do topo) para manter sempre a distância mínima até o texto que sobe; quanto menor, mais desfocado; some quando fica muito pequeno */
    name.style.transformOrigin = "50% 0"; var nsc = cl((bioV - g1 - nameV) / Math.max(1, nH)), kf = 1 - nsc;
    name.style.scale = nsc < 0.998 ? Math.max(0.06, nsc).toFixed(4) : ""; name.style.filter = kf > 0.004 ? "blur(" + (kf * 28).toFixed(2) + "px)" : "";
    var nop = ss(0.06, 0.4, nsc); name.style.opacity = nop < 0.999 ? nop.toFixed(3) : ""; name.style.pointerEvents = nop < 0.1 ? "none" : "";
    /* texto: cresce, fica grande; ao chegar perto do menu para no lugar, diminui e some antes de a frase ocupar o lugar dele */
    var q = cl((T + bH + g2 - tagV) / Math.max(1, bH + g2));
    if (bio) { var p = cl((bL - bioV) / Math.max(1, bL - T)), bw = bio.offsetWidth || 1, cap = Math.max(0, Math.min(0.16, (document.documentElement.clientWidth - 48) / bw - 1));
      bio.style.translate = Math.abs(bioVis - (bL - s)) > 0.5 ? "0 " + (bioVis - (bL - s)).toFixed(1) + "px" : "";
      /* como o nome: quando a frase chega à distância mínima, o texto encolhe a partir do topo para mantê-la, desfoca cada vez mais e some quando fica minúsculo */
      bio.style.transformOrigin = "50% 0"; var bsU = Math.min((tagV - g2 - bioVis) / Math.max(1, bH), (T + (mob ? 40 : 56)) - bioV > 0 ? 1 - ((T + (mob ? 40 : 56)) - bioV) / Math.max(1, bH * 1.2 + (mob ? 40 : 56)) : 9), /* começa a diminuir um pouco antes de chegar ao topo (ou quando a frase se aproxima, o que vier antes) */ bsc = cl(bsU), gp = ss(0, 0.35, p), bsz = Math.min(0.7 + (0.3 + cap) * gp, bsU), kb = 1 - bsc; /* em repouso: pequeno (70%) e desfocado; cresce e fica nítido com a rolagem */
      bio.style.scale = Math.abs(bsz - 1) > 0.002 ? Math.max(0.06, bsz).toFixed(4) : ""; var bbl = Math.max(kb * 28, (1 - gp) * 16); bio.style.filter = bbl > 0.05 ? "blur(" + bbl.toFixed(2) + "px)" : "";
      var bop = ss(0.06, 0.4, bsc); bio.style.opacity = bop < 0.999 ? bop.toFixed(3) : ""; bio.style.pointerEvents = bop < 0.1 ? "none" : ""; }
    /* bloco frase + hero: segue o texto a uma distância mínima */
    var blkTr = tagV - tOff - (kL - s); blk.style.translate = Math.abs(blkTr) > 0.5 ? "0 " + blkTr.toFixed(1) + "px" : "";
    if (tag) {
      /* largura máxima da frase: cada linha medida pelo texto, e na linha da palavra que muda soma-se a diferença até a palavra mais longa da lista (com a caixa que a envolve) */
      var sc0 = parseFloat(tag.style.scale) || 1, wd = tag.querySelector(".hx__word"), wi = wd && wd.querySelector(".hx__word-in"), extra = 0, tw = 0;
      if (wi) { var pr = document.createElement("span"), wcs = getComputedStyle(wi); pr.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:" + wcs.font + ";letter-spacing:" + wcs.letterSpacing;
        document.body.appendChild(pr); pr.textContent = wi.textContent; var curW = pr.getBoundingClientRect().width, maxW = curW;
        (wd.getAttribute("data-words") || "").split(",").forEach(function (x) { pr.textContent = x; maxW = Math.max(maxW, pr.getBoundingClientRect().width); }); pr.remove(); extra = maxW - curW; }
      [].forEach.call(tag.querySelectorAll(".hx__l"), function (l) { var rg = document.createRange(), L = 1e9, Rr = -1e9; rg.selectNodeContents(l); [].forEach.call(rg.getClientRects(), function (q) { if (q.width) { L = Math.min(L, q.left); Rr = Math.max(Rr, q.right); } });
        if (Rr > L) tw = Math.max(tw, (Rr - L) / sc0 + (wd && l.contains(wd) ? extra : 0)); });
      var ctn = document.querySelector("#projetos .container") || document.querySelector(".container"), util = document.documentElement.clientWidth - 48;
      if (ctn) { var ccs = getComputedStyle(ctn); util = ctn.clientWidth - parseFloat(ccs.paddingLeft) - parseFloat(ccs.paddingRight); }
      var tcap = tw ? Math.max(0, Math.min(0.03, util / tw - 1)) : 0; /* pico de até 3%, sem passar da área útil mesmo com a palavra mais longa */
      var kt = cl((T - tagV) / Math.max(16, T - mb)), t0 = -0.15 * (1 - ss(0, 1, q)), pb = cl((T + 40 - tagV) / 40);
      set(tag, kt, (Math.sin(Math.PI * pb) * tcap + t0) / 0.25); tag.style.opacity = kt > 0.001 ? (1 - kt).toFixed(3) : ""; tag.style.pointerEvents = kt > 0.9 ? "none" : ""; }
    /* hero: menor (80%) até a frase começar a ocupar o lugar do texto; então cresce até ~150% a partir da base */
    var u = (T + bH + g2) - tagV, half = 0.5 * (bH + g2), s3 = s + (tagV - mb); /* s3: rolagem em que a frase termina de sumir */
    if (stg) { var sr = stg.getBoundingClientRect(); set(stg, cl((0.02 - sr.top / vh) / 0.35), cl((u - half) / (vh * 0.6)) * 2.6);
      var stTr = 0;
      if (u < half) { var s0 = 0.8 + 0.2 * cl(1 - (tagV - (T + half)) / Math.max(1, tL - (T + half))); stg.style.scale = s0.toFixed(4); stTr = -(1 - s0) * stg.offsetHeight; }
      /* Cases: primeiro o hero some (parado), depois Cases sobe rápido até o título ficar perto do menu */
      var rise = Math.round(Math.min(stg.offsetHeight * 1.0, vh * 0.7)), /* deslocamento maior: Cases chega ao topo mais cedo */ cs = getComputedStyle(R), cur0 = parseFloat(cs.getPropertyValue("--hx-rise")) || 0, pe0 = parseFloat(cs.getPropertyValue("--hx-p")) || 0, h0 = parseFloat(cs.getPropertyValue("--hx-hold")) || 0;
      var pj = document.getElementById("projetos"), pt2 = pj && (pj.querySelector("#projetos-title") || pj), snapY = s3 + 400;
      if (pt2) snapY = Math.round(pt2.getBoundingClientRect().top + s - cur0 * (1 - pe0) - h0 + blkTr - mb - (mob ? 32 : 48));
      var FA = Math.max(50, (snapY - s3) * 0.35), hA = cl((s - s3) / FA), hp = cl((s - s3 - FA) / Math.max(40, snapY - s3 - FA));
      var hold = Math.min(Math.max(s - s3, 0), FA), pe = rise ? 1 - (rise + hold) * (1 - hp) / rise : hp;
      R.style.setProperty("--hx-rise", rise + "px"); R.style.setProperty("--hx-p", pe.toFixed(4)); R.style.setProperty("--hx-hold", blkTr.toFixed(1) + "px");
      if (hA > 0.005) stg.style.opacity = Math.max(0, 1 - hA).toFixed(3);
      /* o hero diminui junto com a frase: começa quando ela começa a sumir e continua enquanto ele some */
      var hk = ss(0, 1, (T - tagV) / (T - mb + FA)); if (hk > 0.002) stg.style.scale = ((parseFloat(stg.style.scale) || 1) * (1 - 0.5 * hk)).toFixed(4);
      if (s > s3) stTr = Math.min(s, Math.max(s3, snapY)) - s3;
      stg.style.translate = Math.abs(stTr) > 0.5 ? "0 " + stTr.toFixed(1) + "px" : "";
      /* o hero nunca encosta na frase: se crescer até ela, o tamanho é limitado para manter um respiro */
      if (tag && (parseFloat(tag.style.opacity || "1") > 0.02)) { var sr2 = stg.getBoundingClientRect(), tb2 = tag.getBoundingClientRect().bottom, gapT = mob ? 16 : 32, hS = parseFloat(stg.style.scale) || 1, maxS = (sr2.bottom - tb2 - gapT) / Math.max(1, stg.offsetHeight);
        if (sr2.top < tb2 + gapT && hS > maxS) stg.style.scale = Math.max(0.3, maxS).toFixed(4); } }
  }
  [name, bio, tag, stg].forEach(function (el) { if (el) el.style.willChange = "filter, opacity, scale"; });
  addEventListener("scroll", function () { requestAnimationFrame(upd); }, { passive: true }); addEventListener("resize", upd); addEventListener("load", upd);
  new MutationObserver(upd).observe(R, { attributes: true, attributeFilter: ["class"] }); upd();
})();
