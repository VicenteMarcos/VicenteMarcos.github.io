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
  var ticking = false;
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (pillHeader) pillHeader.classList.toggle("is-scrolled", window.scrollY > 24);
    if (progress && article) {
      var rect = article.getBoundingClientRect();
      var total = rect.height - window.innerHeight * 0.6;
      var done = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), total);
      progress.style.transform = "scaleX(" + (total > 0 ? done / total : 0) + ")";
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

/* Hero tagline: the highlighted word cycles caos → dados → síntese → fluxo, each with its own entrance
   (caos scatters and settles, dados decodes from digits, síntese converges, fluxo flows in a wave); still on "dados" with reduced motion */
(function () {
  var box = document.querySelector(".hx__word");
  if (!box) return;
  var inner = box.querySelector(".hx__word-in"), words = (box.getAttribute("data-words") || "").split(","), i = words.indexOf(inner.textContent.trim());
  if (words.length < 2) return;
  function reduced() { return window.mvPrefs ? window.mvPrefs.reduce() : window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function widthOf(w) {
    var probe = inner.cloneNode(false); probe.textContent = w; probe.className = "hx__word-in";
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
    box.appendChild(probe); var px = probe.getBoundingClientRect().width; box.removeChild(probe);
    var cs = getComputedStyle(box); return px + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  }
  function fit(w) { box.style.width = widthOf(w || inner.textContent) + "px"; }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fit(); });
  window.addEventListener("resize", function () { fit(); });
  var slug = function (w) { return w.normalize("NFD").replace(/[̀-ͯ]/g, ""); };
  var timer = null;
  function play(w) {
    if (timer) { clearInterval(timer); timer = null; }
    var chars = w.split(""), mid = (chars.length - 1) / 2;
    inner.className = "hx__word-in w-" + slug(w);
    inner.innerHTML = chars.map(function (ch, k) {
      var rx = ((k * 53) % 7 - 3) * 0.22, ry = ((k * 31) % 5 - 2) * 0.28, rr = ((k * 47) % 9 - 4) * 9;
      return '<span class="l" style="--i:' + k + ';--rx:' + rx + 'em;--ry:' + ry + 'em;--rr:' + rr + 'deg;--dx:' + ((k - mid) * 0.55).toFixed(2) + 'em">' + ch + "</span>";
    }).join("");
    if (w === "dados") {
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
  setInterval(function () {
    if (reduced() || document.hidden) { if (inner.textContent !== "dados") { inner.className = "hx__word-in"; inner.textContent = "dados"; fit(); } return; }
    i = (i + 1) % words.length;
    var next = words[i];
    inner.classList.add("is-out");
    setTimeout(function () {
      fit(next);
      inner.classList.remove("is-out");
      play(next);
    }, 260);
  }, 2800);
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
