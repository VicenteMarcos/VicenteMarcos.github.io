/* UI strings in the page language (Portuguese default, English under /en/) */
var MV_EN = (document.documentElement.lang || "").slice(0, 2) === "en";
function mvL(pt, en) { return MV_EN ? en : pt; }
/* Portfolio — small progressive enhancements. Everything works without JS. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------- Header border on scroll + reading progress ---------- */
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

  /* ---------- Footer year ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-year]"), function (el) {
    el.textContent = String(new Date().getFullYear());
  });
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
      Array.prototype.forEach.call(c.querySelectorAll("[tabindex]"), function (n) { n.removeAttribute("tabindex"); });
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

/* Real screens (cases): any screen opens in a zoomable viewer
   (fit to screen ⇄ actual size, drag or pinch to pan, Esc or ✕ to close, focus returns to the image that opened it). */
(function () {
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

/* Computador: faixa de contato com a mesma altura em todas as páginas (536 px, ou mais se o conteúdo pedir) */
(function () {
  var cb = document.querySelector('#contato.contact-band');
  if (!cb) return;
  var mq = window.matchMedia('(min-width: 761px)'), inner = cb.querySelector('.contact-band__grid');
  var BAND = 536, MIN_PAD = 48;
  function sync() {
    cb.style.paddingBlock = ''; var ft0 = cb.querySelector('.footer-slim'); if (ft0) ft0.style.marginTop = '';
    if (!mq.matches || !inner) return;
    var ch = inner.getBoundingClientRect().height;
    var h = Math.max(BAND, ch + 2 * MIN_PAD);
    cb.style.paddingBlock = (h - ch) / 2 + 'px';
    // the footer lives inside the band, under the centred content: it takes the bottom spacing instead of the band
    var ft = cb.querySelector('.footer-slim'); if (ft) { cb.style.paddingBottom = '0px'; ft.style.marginTop = (h - ch) / 2 + 'px'; }
  }
  sync();
  window.addEventListener('resize', sync);
  if (mq.addEventListener) mq.addEventListener('change', sync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  window.addEventListener('load', sync);
})();

/* Home · frase de abertura: uma grade de pixels se acende sobre cada palavra e vira a palavra */
(function () {
  "use strict";
  var h = document.querySelector(".hx__name"), root = document.documentElement;
  if (!h) return;
  function done() { root.classList.remove("hx-pre"); }
  if (!root.classList.contains("hx-pre") || (window.mvPrefs && window.mvPrefs.reduce())) { done(); return; }
  h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim());
  var i = 0, words = [];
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
        if (!/^[.,!?]$/.test(t)) words.push({ el: w, t: t, i: i - 1 });
        frag.appendChild(w);
      });
      el.replaceChild(frag, n);
    });
  }
  split(h);
  h.classList.add("hx-anim");
  /* pixels: um canvas por palavra, com quadrados pequenos (8 linhas) que acendem ao acaso, na cor da própria palavra, e dão lugar a ela */
  var ROWS = 8;
  function pulse(x) { return x <= 0 || x >= 1 ? 0 : x < 0.3 ? x / 0.3 : x < 0.6 ? 1 : (1 - x) / 0.4; }
  function build(w) {
    var el = w.el, W = el.offsetWidth, H = el.offsetHeight, cs = getComputedStyle(el), fs = parseFloat(cs.fontSize), k = Math.min(3, (devicePixelRatio || 1) * 1.5), cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true"); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    cv.style.cssText = "position:absolute;left:0;top:0;width:" + W + "px;height:" + H + "px;pointer-events:none"; el.appendChild(cv);
    var y0 = 0.14 * fs, c = (H - 0.26 * fs) / ROWS, n = Math.max(1, Math.round(W / c)), cw = W / n, cells = [];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < n; x++) cells.push({ x: x * cw, y: y0 + y * c, at: w.i * 120 + Math.random() * 500 });
    return { cv: cv, g: cv.getContext("2d"), k: k, W: W, H: H, w: cw, h: c, gap: Math.min(cw, c) * 0.1, cells: cells, end: w.i * 120 + 1500, col: cs.color };
  }
  function play() {
    var L = words.map(build), t0 = 0; done(); h.classList.add("is-go");
    requestAnimationFrame(function step(now) {
      if (!t0) t0 = now; var t = now - t0, live = false;
      L.forEach(function (o) {
        var g = o.g; g.setTransform(o.k, 0, 0, o.k, 0, 0); g.clearRect(0, 0, o.W, o.H); g.fillStyle = o.col; if (t < o.end) live = true;
        o.cells.forEach(function (c) { var v = pulse((t - c.at) / 1000) * 0.9; if (v < 0.02) return; g.globalAlpha = v; g.fillRect(c.x + o.gap / 2, c.y + o.gap / 2, o.w - o.gap, o.h - o.gap); });
      });
      if (live) requestAnimationFrame(step); else L.forEach(function (o) { o.cv.remove(); });
    });
  }
  var go = false; function start() { if (!go) { go = true; requestAnimationFrame(play); } }
  if (document.fonts && document.fonts.load) { document.fonts.load("700 80px Poppins").then(start, start); setTimeout(start, 400); } else start();
})();

/* ===== Thumbnails dos cases: paralaxe em camadas no hover =====
   Cada mockup é uma camada recortada sobre um fundo limpo (as de celular já vêm com sombra própria). Com o mouse em cima,
   a tela da frente acompanha mais o cursor, as de trás menos, e o fundo vai no sentido contrário.
   Só em dispositivos com mouse; desligado com movimento reduzido. */
(function () {
  var L = {
    parc: [[17.383, 15.688, 29.727, 82.188, "v2-l", "l"], [52.578, 15.688, 29.727, 82.188, "v2-r", "r"], [34.648, 6.438, 30.781, 88.625, "v2-c", "c"]],
    par: [[74.609, 29.875, 17.422, 48.312, "v3-r", "r"], [8.008, 29.875, 17.383, 48.312, "v3-l", "l"], [22.656, 21.5, 54.688, 57, "v3-c", "c"]],
    cdb: [[17.383, 15.688, 29.727, 82.188, "v2-l", "l"], [52.578, 15.688, 29.727, 82.188, "v2-r", "r"], [34.648, 6.438, 30.781, 88.625, "v2-c", "c"]],
    brand: [[10, 15.25, 80, 72, "d0", "c"]],
    parccena: [], parcena: [], cdbcena: [] // cenas: imagem única, que se aproxima e acompanha o cursor
  };
  var depth = { c: 1, l: .55, r: .7 };
  if (!window.matchMedia || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  function off() { return innerWidth <= 760 || document.documentElement.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  document.querySelectorAll(".pc .project-card__media > img").forEach(function (img) {
    var m = /thumb-([a-z]+)(?:-dark)?\.webp/.exec(img.getAttribute("src") || ""); if (!m || !L[m[1]]) return;
    var key = m[1], base = img.getAttribute("src").replace(/thumb-[a-z]+(?:-dark)?\.webp.*$/, "layers/thumb-" + key);
    var media = img.parentNode, card = media.closest(".pc"), built = false, lys = [], bg;
    function build() {
      if (built) return; built = true;
      var box = document.createElement("span"); box.className = "lx"; box.setAttribute("aria-hidden", "true");
      bg = document.createElement("img"); bg.className = "lx__bg lx__bg--theme"; bg.alt = ""; if (!L[key].length) { bg.className = "lx__bg lx__bg--cena"; bg.src = img.currentSrc || img.src; } else { bg.setAttribute("data-plate", base); bg.src = base + "-plate" + (document.documentElement.getAttribute("data-theme") === "dark" ? "-dark" : "") + ".webp" + "?v=c16"; } box.appendChild(bg);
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

/* ===== Thumbnails dos cases: papel com grão claro ou escuro, conforme o tema ===== */
(function () {
  var root = document.documentElement;
  function apply() {
    var dk = root.getAttribute("data-theme") === "dark";
    document.querySelectorAll("img").forEach(function (im) {
      var src = im.getAttribute("src") || "", m = /thumb-((?:parc|par|cdb)(?:cena)?|brand)(-dark)?\.webp/.exec(src);
      if (m) { var want = "thumb-" + m[1] + (dk ? "-dark" : "") + ".webp"; if (m[0] !== want) { if (im.srcset) im.srcset = im.srcset.replace(/(thumb-[a-z]+)(-dark)?(-1280)?\.webp/g, function (x, n, d, z) { return n + (dk ? "-dark" : "") + (z || "") + ".webp"; }); im.setAttribute("src", src.replace(m[0], want)); } }
    });
    document.querySelectorAll("img.lx__bg--cena").forEach(function (bg) { var im = bg.closest(".project-card__media").querySelector("img"); if (bg.src !== im.src) bg.src = im.src; });
    document.querySelectorAll("img[data-layer]").forEach(function (li) { var want = li.getAttribute("data-layer") + (dk ? "-dark" : "") + ".webp"; if (li.getAttribute("src") !== want) li.setAttribute("src", want); });
    document.querySelectorAll("img.lx__bg--theme").forEach(function (bg) { var want = bg.getAttribute("data-plate") + "-plate" + (dk ? "-dark" : "") + ".webp" + "?v=c16"; if (bg.getAttribute("src") !== want) bg.setAttribute("src", want); });
  }
  apply();
  if (window.MutationObserver) new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();

/* Home · saudação em "onda de foco": no estado inicial (antes de qualquer rolagem), uma onda de desfoque percorre
   a saudação palavra a palavra (Olá → sou → o → Marcos) e recomeça. Para assim que a rolagem começa (volta nítida,
   suavemente); recomeça só se a página voltar ao topo. Com "Pausar animações" ou prefers-reduced-motion, fica nítida e parada. */
(function () {
  "use strict";
  var h = document.querySelector(".hx__name"), root = document.documentElement;
  if (!h) return;
  var words = [], on = false;
  function still() { return (window.mvPrefs && window.mvPrefs.reduce && window.mvPrefs.reduce()) || root.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function split() {
    var tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], t;
    while ((t = tw.nextNode())) if (t.nodeValue.trim()) nodes.push(t);
    nodes.forEach(function (nd) {
      var fr = document.createDocumentFragment();
      nd.nodeValue.split(/(\s+)/).forEach(function (x) { if (!x) return; if (/^\s+$/.test(x)) fr.appendChild(document.createTextNode(x)); else { var s = document.createElement("span"); s.className = "nf-w"; s.textContent = x; fr.appendChild(s); words.push(s); } });
      nd.parentNode.replaceChild(fr, nd);
    });
    words.forEach(function (s, i) { s.style.animationDelay = (i * 0.28).toFixed(2) + "s"; });
  }
  function start() { if (on || still() || scrollY > 2) return; on = true; words.forEach(function (s) { s.style.filter = s.style.opacity = s.style.transition = ""; }); h.classList.add("is-wave"); }
  function stop() {
    if (!on) return; on = false;
    /* congela onde a onda está e solta até ficar nítida, sem salto */
    words.forEach(function (s) { var c = getComputedStyle(s); s.style.transition = "none"; s.style.filter = c.filter; s.style.opacity = c.opacity; });
    h.classList.remove("is-wave"); void h.offsetWidth;
    words.forEach(function (s) { s.style.transition = ""; s.style.filter = "none"; s.style.opacity = "1"; });
  }
  function onScroll() { if (scrollY > 2 || still()) stop(); else start(); }
  function go() { if (!h.getAttribute("aria-label")) h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim()); split(); onScroll(); addEventListener("scroll", onScroll, { passive: true }); new MutationObserver(onScroll).observe(root, { attributes: true, attributeFilter: ["class"] }); }
  /* espera a entrada do nome (grade de pixels) terminar */
  function wait() {
    if (!root.classList.contains("hx-pre")) { go(); return; }
    var mo = new MutationObserver(function () { if (!root.classList.contains("hx-pre")) { mo.disconnect(); go(); } });
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wait); else wait();
})();

/* Home · ritmo do palco: até a metade do anel de progresso, uma "tela" de rolagem vale uma etapa; dali em diante a rolagem
   acelera aos poucos (até ~2,7× no fim). u(x): posição na história (0 a UNITS) para x de 0 a 1 do palco · len: rolagem total, em etapas. */
window.mvSteps = [0, 1, 2, 4, 5]; /* fases do hero que a rolagem percorre: caos → dados → síntese → interfaces → resultados */
window.mvPace = (function () {
  "use strict";
  var U0 = 2.5, T = 0.54;
  function cut(n) { return U0 + (n - U0 - 0.5) / 2; }                 /* metade do anel */
  function rest(n) { return (n - cut(n)) * T; }                        /* rolagem que sobra depois dela */
  return {
    len: function (n) { return cut(n) + rest(n); },
    u: function (x, n) {
      var c = cut(n), d = rest(n), s = Math.max(0, Math.min(1, x)) * (c + d); if (s <= c) return s;
      var t = s - c, a = 2 * (n - c - d) / (d * d); return Math.min(n, c + t + a * t * t / 2);
    }
  };
})();

/* Home · anel de rolagem: aparece desde a primeira tela, no canto, e se fecha conforme a rolagem avança pelas fases do hero
   (com a seta atravessando o centro), para deixar claro que a página continua andando. Some quando os Cases chegam.
   É um botão: na primeira tela leva à frase e ao hero; depois, aos Cases. Com "Pausar animações", a seta fica parada. */
(function () {
  "use strict";
  var root = document.documentElement, EN = (root.lang || "pt").indexOf("en") === 0;
  function still() { return root.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function init() {
    var hx = document.querySelector("section.hx"); if (!hx) return;
    var ring = document.createElement("button"); ring.type = "button"; ring.className = "pring";
    ring.setAttribute("aria-label", EN ? "Scroll down" : "Role para baixo");
    ring.innerHTML = '<svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true"><circle class="pring__0" cx="28" cy="28" r="26.5"/><circle class="pring__1" cx="28" cy="28" r="26.5" stroke-linecap="round"/></svg>' +
      '<span class="pring__ar" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M5 13l7 7 7-7"/></svg></span>';
    document.body.appendChild(ring);
    ring.addEventListener("click", function () {
      var pin = document.querySelector(".sfx-pin"), t = document.querySelector(".hx__tagline"), cs = document.getElementById("projetos"), top;
      if (scrollY <= 24) /* primeira tela: até a frase e o hero inteiros (com a história ativa, a 0,62 da altura da tela) */
        top = pin ? scrollY + pin.getBoundingClientRect().top + (window.mvView ? window.mvView.sm() : innerHeight) * 0.62 : (t ? scrollY + t.getBoundingClientRect().top - 120 : innerHeight);
      else top = cs ? scrollY + cs.getBoundingClientRect().top : scrollY + innerHeight;
      scrollTo({ top: Math.round(top), behavior: still() ? "auto" : "smooth" });
    });
    var steps = window.mvSteps.length, UNITS = 3 + steps, last = "";
    function frame() {
      var pin = document.querySelector(".sfx-pin"), on, p;
      if (pin) {
        var span = Math.max(1, pin.offsetHeight - hx.offsetHeight), u = window.mvPace.u(-pin.getBoundingClientRect().top / span, UNITS);
        on = u < UNITS - 0.2; p = Math.max(0, Math.min(1, u / (UNITS - 0.5)));
      } else { /* sem o palco: o anel acompanha a rolagem até os Cases */
        var cs = document.getElementById("projetos"), end = cs ? Math.max(1, scrollY + cs.getBoundingClientRect().top - innerHeight) : 1;
        on = scrollY < end; p = Math.max(0, Math.min(1, scrollY / end));
      }
      var key = (on ? 1 : 0) + ":" + p.toFixed(3);
      if (key !== last) { last = key; ring.classList.toggle("is-on", on); ring.tabIndex = on ? 0 : -1; ring.style.setProperty("--p", p.toFixed(4)); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* Home · topo recua e desfoca com o progresso do palco: enquanto a rolagem passa pelas fases do hero (topo parado),
   o topo inteiro encolhe aos poucos (até 95%) e, só na saída, desfoca (até 4px), junto com o anel de progresso — mostra que a página
   continua andando. Volta ao normal se a rolagem voltar para antes das fases. Com "Pausar animações" ou reduced-motion, não muda. */
(function () {
  "use strict";
  var root = document.documentElement;
  function still() { return (window.mvPrefs && window.mvPrefs.reduce && window.mvPrefs.reduce()) || root.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function init() {
    var hx = document.querySelector("section.hx"); if (!hx) return;
    var steps = window.mvSteps.length, UNITS = 3 + steps, U0 = 2.5, last = "";
    hx.style.transformOrigin = "50% 40%";
    function frame() {
      var pin = document.querySelector(".sfx-pin");
      if (pin) {
        var span = Math.max(1, pin.offsetHeight - hx.offsetHeight), u = window.mvPace.u(-pin.getBoundingClientRect().top / span, UNITS);
        var p = still() ? 0 : Math.max(0, Math.min(1, (u - U0) / (UNITS - U0 - 0.5))), e = p * p * (3 - 2 * p), q = still() ? 0 : Math.max(0, Math.min(1, (u - UNITS + 0.55) / 0.55)), key = e.toFixed(3) + q.toFixed(3); /* q: o desfoque só entra na saída; as fases ficam nítidas */
        if (key !== last) { last = key;
          hx.style.filter = q > 0.001 ? "blur(" + (4 * q).toFixed(2) + "px)" : "";
          hx.style.scale = e > 0.001 ? (1 - 0.05 * e).toFixed(4) : ""; }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
