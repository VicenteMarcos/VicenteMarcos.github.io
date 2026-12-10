/* Micro-animations on scroll, interactive charts and the case-page stage track.
   Everything here is an enhancement: without JS the pages read the same, just static. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("mo");
  var reduce = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var hasIO = "IntersectionObserver" in window;
  var lang = (root.lang || "pt").slice(0, 2);
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------------- 1. Reveal blocks as they enter the viewport ---------------- */
  var REVEAL = [
    ".case3__meta > div", ".case3__glance > div", ".case3__panel > .bx", ".case3 .step__side", ".case3 .step__main > p", ".case3 .step__main > ul > li",
    ".case3 .step__main > ol > li:not(.finding)", ".case3 .questions li", ".case3 .method", ".case3 .stat", ".case3 blockquote",
    ".case3 .note", ".case3 .table-wrap", ".case3 tbody tr", ".case3__end > *",
    ".v2 .section-head", ".v2 .statement__text", ".v2 .service", ".v2 .process__step", ".v2 .prose > p", ".v2 .split > div > h2",
    ".v2 .about-hero__title", ".v2 .id-card > div", ".v2 .contact-band h2", ".v2 .contact-band__list > li", ".v2 .others-wrap",
    // every page: headings, paragraphs, figures, cards and list items appear as they scroll into view
    ".case3 .figure", ".case3 .finding", ".case3 h3.case3__sub", ".case3 .journey__step", ".pmap > li", ".case3 .findings > li",
    ".tl__item", ".tl .section-head", ".v2 .about-hero__lead", ".v2 .portrait", ".v2 .service__list > li", ".v2 .chip-list > li",
    ".v2 .contact-band .kicker", ".v2 .contact-band__sub", ".v2 .stp", ".v2 .split > div > p", ".v2 .exp li",
    ".project-grid > li", ".case-card", ".capabilities > li", ".process > li", ".brief", ".more-work > li", ".section-head", ".prose > p", ".prose > h2", ".prose > h3"
  ].join(",");
  var targets = $$(REVEAL).filter(function (el) { return !el.classList.contains("reveal") && !el.closest(".reveal"); });
  targets.forEach(function (el) { el.classList.add("rv"); });
  if (!hasIO || reduce) {
    targets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var batch = [], flushQueued = false;
    var flush = function () {
      flushQueued = false;
      // stagger siblings that arrive together, top to bottom
      batch.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
      batch.forEach(function (el, i) { el.style.setProperty("--d", Math.min(i * 70, 420) + "ms"); el.classList.add("in"); });
      batch = [];
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target); batch.push(e.target);
        if (!flushQueued) { flushQueued = true; requestAnimationFrame(flush); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- 2. Count numbers up when they appear ---------------- */
  var NUMS = $$(".case3 .method strong.big, .case3 .stat__value, .case3 .big, .pc__metrics strong");
  var fmt = function (v, dec) { return v.toLocaleString(lang === "pt" ? "pt-BR" : "en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
  NUMS.forEach(function (el) {
    var txt = el.textContent.trim();
    var all = txt.match(/\d[\d.]*(,\d+)?/g);
    if (!all || all.length !== 1 || reduce || !hasIO) return;   // only single, plain numbers
    var m = txt.match(/^(.*?)(\d[\d.]*(?:,\d+)?)(.*)$/);
    var raw = m[2], dec = (raw.split(",")[1] || "").length, target = parseFloat(raw.replace(/\./g, "").replace(",", "."));
    if (!isFinite(target) || target === 0) return;
    var pre = m[1], post = m[3];
    var obs = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      obs.disconnect();
      var t0 = performance.now(), dur = 900;
      (function step(now) {
        var f = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - f, 3);
        el.textContent = pre + fmt(target * e, dec) + post;
        if (f < 1) requestAnimationFrame(step); else el.textContent = txt;
      })(t0);
    }, { threshold: 0.6 });
    obs.observe(el);
  });

  /* ---------------- 3. Charts: entrance + interaction ---------------- */
  var tip = document.createElement("div");
  tip.className = "ch-tip"; tip.setAttribute("aria-hidden", "true");
  document.body.appendChild(tip);
  var clean = function (s) { return (s || "").replace(/\s+/g, " ").trim(); };
  var txtOf = function (el, sel) { var n = el.querySelector(sel); return n ? clean(n.textContent) : ""; };
  var numOf = function (s) { var m = (s || "").match(/[−-]?\d+(?:[.,]\d+)?/); return m ? parseFloat(m[0].replace("−", "-").replace(",", ".")) : NaN; };

  // each mark type: selector and how to describe it (title, detail)
  var MARKS = [
    [".hbar", function (el) {
      var g = el.closest(".hbars__group"); var t = g ? txtOf(g, ".hbars__title") : "";
      return [txtOf(el, ".hbar__value"), txtOf(el, ".hbar__label") + (t ? " · " + t : "")];
    }],
    [".diverge__row", function (el) {
      var yes = txtOf(el, ".diverge__yes"), no = txtOf(el, ".diverge__no"), net = txtOf(el, ".diverge__net"), dk = txtOf(el, ".diverge__dk");
      return [txtOf(el, ".diverge__label"), (lang === "en" ? "Yes " : "Sim ") + yes + (lang === "en" ? " · No " : " · Não ") + no + (net ? (lang === "en" ? " · Net " : " · Saldo ") + net : "") + (dk ? (lang === "en" ? " · Don’t know " : " · Não sei ") + dk : "")];
    }],
    [".funnel__row", function (el) {
      var rows = $$(".funnel__row", el.parentNode), i = rows.indexOf(el);
      var v = numOf(txtOf(el, ".funnel__bar")), prev = i > 0 ? numOf(txtOf(rows[i - 1], ".funnel__bar")) : NaN;
      var d = isFinite(v) && isFinite(prev) && prev ? (v / prev - 1) * 100 : NaN;
      return [txtOf(el, ".funnel__label") + " · " + txtOf(el, ".funnel__bar"),
        isFinite(d) ? (d < 0 ? "−" : "+") + fmt(Math.abs(d), 1) + (lang === "en" ? "% vs the previous step" : "% em relação à etapa anterior") : (lang === "en" ? "Start of the funnel" : "Ponto de partida do funil")];
    }],
    [".compare__row", function (el) { return [clean(el.textContent), ""]; }],
    [".stack100__seg", function (el) {
      var row = el.closest(".stack100__row"); return [clean(el.getAttribute("title") || el.textContent), row ? txtOf(row, ".stack100__label") : ""];
    }],
    [".screens .screens__cell", function (el) {
      var all = $$(".screens__cell", el.parentNode), i = all.indexOf(el);
      return [(lang === "en" ? "Screen " : "Tela ") + (i + 1) + (lang === "en" ? " of " : " de ") + all.length, el.classList.contains("is-removed") ? (lang === "en" ? "Removed or merged in the proposal" : "Removida ou unida na proposta") : (lang === "en" ? "Kept in the proposal" : "Mantida na proposta")];
    }],
    ["svg .svg-node", function (el) { var t = el.querySelector("title"); var p = clean(t ? t.textContent : el.textContent).split(":"); return [p[0], p.slice(1).join(":")]; }],
    [".journey__step", function (el) { return [txtOf(el, "h4, h3"), txtOf(el, "p")]; }],
    [".affinity__note", function (el) { return [clean(el.textContent), ""]; }],
    [".quad__cell", function (el) { var h = txtOf(el, "h4, h3, strong"); return [h || clean(el.textContent).slice(0, 80), h ? clean(el.textContent).replace(h, "").slice(0, 140) : ""]; }],
    ["svg circle", function (el) {
      var t = el.querySelector("title"); if (t) { var p = clean(t.textContent).split(":"); return [p[0], p.slice(1).join(":")]; }
      var g = el.closest(".svg-move"); if (g) return [txtOf(g, "text"), ""];
      var n = el.nextElementSibling; while (n && n.tagName.toLowerCase() !== "text") n = n.nextElementSibling;
      return [n ? clean(n.textContent) : "", ""];
    }]
  ];

  var hot = null;
  var place = function (x, y) {
    var r = tip.getBoundingClientRect(), vw = window.innerWidth;
    var left = Math.min(Math.max(8, x + 14), vw - r.width - 8), top = y - r.height - 14;
    if (top < 8) top = y + 18;
    tip.style.left = left + "px"; tip.style.top = top + "px";
  };
  var show = function (mark, x, y) {
    var d = mark._tip(); if (!d || !d[0]) return;
    tip.innerHTML = "<b></b><span></span>"; tip.firstChild.textContent = d[0]; tip.lastChild.textContent = d[1] || "";
    if (hot && hot !== mark) hide();
    hot = mark; mark.classList.add("is-hot"); mark._box.classList.add("has-hot");
    tip.classList.add("on");
    if (x == null) { var b = mark.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top; }
    place(x, y);
  };
  var hide = function () {
    if (hot) { hot.classList.remove("is-hot"); hot._box.classList.remove("has-hot"); hot = null; }
    tip.classList.remove("on");
  };
  window.addEventListener("scroll", function () { if (hot && document.activeElement !== hot) hide(); }, { passive: true });

  $$(".figure__chart, .case3 .journey, .case3 .affinity, .case3 .screens, .case3 .quad").forEach(function (box) {
    if (box.closest(".figure__chart") && box.closest(".figure__chart") !== box) return; // handled by its figure
    var marks = [];
    MARKS.forEach(function (mk) {
      $$(mk[0], box).forEach(function (el) {
        if (el._tip) return;
        if (el.tagName.toLowerCase() === "circle" && parseFloat(el.getAttribute("r") || "0") < 3) return;
        el._tip = function () { return mk[1](el); };
        el._box = box;
        marks.push(el);
      });
    });
    if (!marks.length) return;

    // entrance, staggered by order
    box.classList.add("ch-anim");
    $$(".hbar__fill, .compare__bar, .diverge__yes, .diverge__no, .stack100__seg, .funnel__bar, .screens__cell, .affinity__note, .journey__step, .quad__cell, svg circle, svg .svg-move, svg .svg-node", box)
      .forEach(function (el, i) { el.style.setProperty("--d", Math.min(i * 45, 900) + "ms"); });
    if (!hasIO || reduce) box.classList.add("ch-in");
    else {
      var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { box.classList.add("ch-in"); o.disconnect(); } }, { threshold: 0.25 });
      o.observe(box);
    }

    // interaction
    marks.forEach(function (el) {
      el.classList.add("ix");
      el.setAttribute("tabindex", "0");
      var d = el._tip(); if (d && d[0]) el.setAttribute("aria-label", d[0] + (d[1] ? ". " + d[1] : ""));
      el.addEventListener("mouseenter", function (e) { show(el, e.clientX, e.clientY); });
      el.addEventListener("mousemove", function (e) { if (hot === el) place(e.clientX, e.clientY); });
      el.addEventListener("mouseleave", hide);
      el.addEventListener("focus", function () { show(el); });
      el.addEventListener("blur", hide);
      el.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (hot === el) hide(); else show(el, t.clientX, t.clientY); }, { passive: true });
    });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });

  /* ---------------- 4. Stage track (case pages) ---------------- */
  var links = $$(".case3__track a[data-stage]");
  var steps = $$(".case3 .step[data-stage]");
  if (links.length && steps.length) {
    var order = links.map(function (a) { return a.getAttribute("data-stage"); });
    var last = "";
    var trackEl = document.querySelector(".case3__track");
    var update = function () {
      var sideMode = trackEl.classList.contains("case3__track--side");
      var ruler = trackEl.classList.contains("case3__track--ruler") || (sideMode && getComputedStyle(trackEl).position === "fixed");
      if (ruler) {
        // vertical ruler: appears once the case body starts, its rail fills with overall reading progress
        var fTop = steps[0].getBoundingClientRect().top, lBot = steps[steps.length - 1].getBoundingClientRect().bottom, vh = window.innerHeight;
        trackEl.classList.toggle("is-visible", fTop < vh * 0.6 && lBot > vh * 0.25);
        var prog = Math.min(1, Math.max(0, (vh * 0.4 - fTop) / Math.max(1, lBot - fTop)));
        trackEl.style.setProperty("--prog", prog.toFixed(3));
      } else {
        root.classList.toggle("track-stuck", trackEl.offsetParent !== null && trackEl.getBoundingClientRect().top <= 0.5 && window.scrollY > 50); // a hidden track (desktop) never counts as stuck
        if (sideMode) { var t0 = steps[0].getBoundingClientRect().top, b0 = steps[steps.length - 1].getBoundingClientRect().bottom;
          trackEl.style.setProperty("--prog", Math.min(1, Math.max(0, (window.innerHeight * 0.4 - t0) / Math.max(1, b0 - t0))).toFixed(3)); }
      }
      var dotsMode = trackEl.classList.contains("case3__track--dots");
      var line = 140, cur = steps[0].getAttribute("data-stage");
      steps.forEach(function (s) { if (s.getBoundingClientRect().top <= line) cur = s.getAttribute("data-stage"); });
      var ci = order.indexOf(cur);
      links.forEach(function (a, i) {
        var st = order[i], mine = steps.filter(function (s) { return s.getAttribute("data-stage") === st; });
        a.classList.toggle("is-done", i < ci);
        a.classList.toggle("is-on", i === ci);
        if (i === ci) {
          a.setAttribute("aria-current", "step");
          var top = mine[0].getBoundingClientRect().top, bot = mine[mine.length - 1].getBoundingClientRect().bottom;
          var f = Math.min(1, Math.max(0, (line - top) / Math.max(1, bot - top)));
          a.style.setProperty("--fill", (f * 100).toFixed(1) + "%");
          if (dotsMode) trackEl.style.setProperty("--prog", Math.min(1, (i + f) / Math.max(1, links.length - 1)).toFixed(3));
        } else { a.removeAttribute("aria-current"); a.style.removeProperty("--fill"); }
      });
      if (cur !== last) {
        if (sideMode) { var mt = trackEl.querySelector(".case3__mtxt"); if (mt) mt.innerHTML = '<b>' + String(ci + 1).padStart(2, "0") + "/" + String(links.length).padStart(2, "0") + "</b> " + links[ci].querySelector(".case3__tl").lastChild.textContent.trim(); }
        if (ruler && !sideMode && last) { trackEl.classList.add("is-flash"); clearTimeout(trackEl._fl); trackEl._fl = setTimeout(function () { trackEl.classList.remove("is-flash"); }, 1800); }
        last = cur;
        var on = links[ci];
        if (on && on.parentNode.parentNode.scrollWidth > on.parentNode.parentNode.clientWidth) {
          var ol = on.parentNode.parentNode; ol.scrollTo({ left: on.parentNode.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
        }
      }
    };
    var ticking = false;
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        var t = document.querySelector(a.getAttribute("href")); if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", a.getAttribute("href"));
        var h = t.querySelector("h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      });
    });
  }
})();

/* Process steps as tabs: one step open at a time, arrows/Home/End to move */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("[data-steps]"), function (box) {
    var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    box.classList.add("is-live");
    function sel(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute("aria-controls")); p.hidden = !on; if (on) { p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); }
      });
      box.style.setProperty("--st", String(i / (tabs.length - 1)));
      if (focus) tabs[i].focus();
      // on phones the tabs scroll sideways: keep the chosen one in view and update the dots
      var bar = box.querySelector(".steps__bar");
      if (bar && bar.scrollWidth > bar.clientWidth + 2) {
        var t = tabs[i], left = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2;
        bar.scrollTo({ left: Math.max(0, left), behavior: reduceMotion() ? "auto" : "smooth" });
      }
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
    }
    function reduceMotion() { return window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
    // scroll affordance: edge fades + "deslize" hint + step dots (only shown when the row actually overflows)
    var barEl = box.querySelector(".steps__bar"), dots = [];
    if (barEl) {
      var hint = document.createElement("div");
      hint.className = "steps__hint"; hint.setAttribute("aria-hidden", "true");
      hint.innerHTML = '<span class="steps__swipe">' + (lang === "en" ? "Swipe to see the " + tabs.length + " steps" : "Deslize para ver as " + tabs.length + " etapas") + ' <span class="steps__swipe-arrow">→</span></span><span class="steps__dots"></span>';
      var dotsHost = hint.querySelector(".steps__dots");
      tabs.forEach(function (_, k) { var d = document.createElement("i"); dotsHost.appendChild(d); dots.push(d); });
      barEl.parentNode.insertBefore(hint, barEl.nextSibling);
      var edges = function () {
        var over = barEl.scrollWidth > barEl.clientWidth + 2;
        box.classList.toggle("is-scrollable", over);
        box.classList.toggle("at-start", barEl.scrollLeft < 4);
        box.classList.toggle("at-end", barEl.scrollLeft + barEl.clientWidth > barEl.scrollWidth - 4);
        if (barEl.scrollLeft > 24) box.classList.add("was-swiped");
      };
      barEl.addEventListener("scroll", edges, { passive: true });
      window.addEventListener("resize", edges);
      setTimeout(edges, 0);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(i); });
      t.addEventListener("keydown", function (e) {
        var j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (j == null) return; e.preventDefault(); sel((j + tabs.length) % tabs.length, true);
      });
    });
    sel(0);
  });
})();


/* "Como abordo um problema": one step at a time, arrows + dots (dots jump to a step), swipe on touch.
   Without JS every step stays listed. */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("[data-stepper]"), function (box) {
    var slides = Array.prototype.slice.call(box.querySelectorAll(".stp__slide")), dots = box.querySelectorAll(".stp__dot"), n = slides.length, i = 0;
    if (!n) return;
    box.classList.add("is-live");
    box.querySelector(".stp__ctl").hidden = false;
    function show(j, dir) {
      var back = dir != null ? dir < 0 : j < i;
      i = (j + n) % n;
      slides.forEach(function (s, k) {
        var on = k === i; s.classList.toggle("is-current", on); s.setAttribute("aria-hidden", String(!on)); s.inert = !on; s.classList.toggle("is-back", back);
        if (on) { s.classList.remove("is-in"); void s.offsetWidth; s.classList.add("is-in"); }
      });
      Array.prototype.forEach.call(dots, function (d, k) { var on = k === i; d.classList.toggle("is-on", on); if (on) d.setAttribute("aria-current", "step"); else d.removeAttribute("aria-current"); });
    }
    Array.prototype.forEach.call(box.querySelectorAll("[data-d]"), function (b) { b.addEventListener("click", function () { show(i + +b.getAttribute("data-d"), +b.getAttribute("data-d")); }); });
    Array.prototype.forEach.call(dots, function (d) { d.addEventListener("click", function () { show(+d.getAttribute("data-go")); }); });
    box.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); show(i + 1, 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); show(i - 1, -1); } });
    var sx = null, sy = 0;
    box.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") { sx = e.clientX; sy = e.clientY; } });
    box.addEventListener("pointerup", function (e) { if (sx == null) return; var dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
    show(0);
    slides[0].classList.remove("is-in");
  });
})();
