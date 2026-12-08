/* "Por onde passei": a river of data points runs down the timeline as you read.
   Most recent stage first, with the widest scatter; the river narrows to a single file at the oldest.
   Circles only. Decorative: the timeline itself is plain HTML. */
(function () {
  "use strict";
  var reduce = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  window.addEventListener("prefschange", function () { if (window.mvPrefs) reduce = window.mvPrefs.reduce(); });
  function isDark() { return !!(window.mvPrefs && window.mvPrefs.dark()); }
  var NAVY = "#0b4875", LIGHT = "#afc6d8", PAL = ["#0b4875", "#5f8fb7", "#afc6d8", "#acc6db", "#a3b4c3", "#6a97bb"];
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6d2b79f5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, f) { return a + (b - a) * f; }
  function ease(f) { f = clamp(f, 0, 1); return f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; }

  Array.prototype.forEach.call(document.querySelectorAll("[data-timeline]"), function (host) {
    var cv = host.querySelector(".tl__canvas"), items = Array.prototype.slice.call(host.querySelectorAll(".tl__item"));
    if (!cv || !cv.getContext || !items.length) return;
    var g = cv.getContext("2d"), W = 0, H = 0, lx = 0, ys = [], p = 0, tp = 0, visible = true, running = false, lastK = -1;
    var r = rng(2), Q = [];
    for (var i = 0; i < 240; i++) Q.push({ o: r(), s: r() * 6.28, w: (r() + r()) - 1, z: 1.5 + r() * 3.6, c: PAL[Math.floor(r() * PAL.length)] });
    host.classList.add("is-live");

    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1), list = host.querySelector(".tl__items");
      W = parseFloat(getComputedStyle(list).paddingLeft) || 140; H = list.offsetHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      lx = Math.round(W * .5);
      ys = items.map(function (it) { return it.offsetTop + 14; });
    }
    function measure() {
      var top = host.getBoundingClientRect().top, line = window.innerHeight * .45 - top, k = 0, f = 0;
      ys.forEach(function (y, i) { if (y <= line) { k = i; f = i < ys.length - 1 ? clamp((line - y) / (ys[i + 1] - y), 0, 1) : 0; } });
      tp = ys.length && line < ys[0] ? clamp((line - (ys[0] - 120)) / 120, 0, 1) - 1 : k + f;
    }
    function head() { if (p < 0) return lerp(ys[0] - 60, ys[0], p + 1); var k = Math.min(Math.floor(p), ys.length - 1), f = p - k; return k >= ys.length - 1 ? ys[k] : lerp(ys[k], ys[k + 1], ease(f)); }

    function render(now) {
      var t = reduce ? 0 : now / 1000, dk = isDark(), NAVY = dk ? "#9cc2e2" : "#0b4875", LIGHT = dk ? "#2c4357" : "#afc6d8";
      p = reduce ? tp : p + (tp - p) * .12;
      g.clearRect(0, 0, W, H);
      var top = ys[0] - 70, bot = ys[ys.length - 1], span = bot - top, hy = head(), maxA = W * .46;
      // rail
      g.fillStyle = dk ? "rgba(223,232,239,.14)" : "rgba(16,39,59,.1)"; g.fillRect(lx - 1, ys[0], 2, bot - ys[0]);
      // the river runs the whole length: widest scatter at the top (most recent), a single file at the bottom (oldest).
      // Points above the reading position are in colour; the stretch still to read stays pale.
      var rtop = ys[0] - 40, rspan = bot - rtop;
      Q.forEach(function (d) {
        var y = rtop + ((d.o + t * .018) % 1) * (rspan + 20);
        var calm = clamp((y - rtop) / rspan, 0, 1), amp = lerp(maxA, 1.5, Math.pow(calm, .8));
        var x = lx + d.w * amp + Math.sin(d.s + t * .9) * Math.min(6, amp * .15);
        var read = y <= hy + 4, fade = clamp((hy + 30 - y) / 30, 0, 1);
        g.globalAlpha = lerp(.5, .9, fade);
        g.fillStyle = read ? (calm > .85 ? NAVY : (dk && d.c === "#0b4875" ? "#9cc2e2" : d.c)) : LIGHT;
        g.beginPath(); g.arc(x, y, lerp(d.z, 2.2, calm), 0, 6.2832); g.fill();
      });
      g.globalAlpha = 1;
      // stage nodes
      ys.forEach(function (y, i) {
        var on = p >= i - .5;
        g.fillStyle = on ? NAVY : LIGHT; g.beginPath(); g.arc(lx, y, on ? 6.5 : 5.5, 0, 6.2832); g.fill();
        if (on) { g.fillStyle = dk ? "#0e1c29" : "#faf8f5"; g.beginPath(); g.arc(lx, y, 2.2, 0, 6.2832); g.fill(); }
      });
      var kN = clamp(Math.round(p), -1, items.length - 1);
      if (kN !== lastK) { lastK = kN; items.forEach(function (it, i) { it.classList.toggle("is-on", i === kN); it.classList.toggle("is-past", i < kN); }); }
      if (visible) requestAnimationFrame(render); else running = false;
    }
    function start() { if (!running) { running = true; requestAnimationFrame(render); } }
    size(); measure(); p = tp;
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", function () { size(); measure(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { size(); measure(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) { measure(); start(); } }, { rootMargin: "200px" }).observe(host);
    start();
  });
})();
