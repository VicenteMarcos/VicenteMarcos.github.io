/* "Por onde passei": a river of data points runs down the timeline as you read.
   Most recent stage first, with the widest scatter; the river narrows to a single file at the oldest.
   Spheres in 3D (same as the other data points). Decorative: the timeline itself is plain HTML. */
(function () {
  "use strict";
  var reduce = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  window.addEventListener("prefschange", function () { if (window.mvPrefs) reduce = window.mvPrefs.reduce(); });
  function isDark() { return !!(window.mvPrefs && window.mvPrefs.dark()); }
  // identity palette: tonal ladders of blue (base), olive and amarelo ouro, each tone with its dark-page version (same as the home hero)
  function ladder(a, b, da, db) { var out = []; for (var q = 0; q < 7; q++) { var f = q / 6; out.push({ l: [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)], d: [lerp(da[0], db[0], f), lerp(da[1], db[1], f), lerp(da[2], db[2], f)] }); } return out; }
  var SHADES = [
    ladder([49, 58, 153], [122, 134, 214], [78, 94, 179], [224, 228, 247]),
    ladder([3, 112, 105], [24, 154, 144], [6, 135, 128], [194, 243, 238]),
    ladder([84, 101, 0], [136, 158, 12], [143, 167, 37], [225, 240, 186])
  ];
  // marks fade by moving toward the page colour, never by transparency
  function col(c, w, dk) { var s = dk ? c.d : c.l, b = dk ? [22, 26, 44] : [239, 239, 243]; return "rgb(" + Math.round(lerp(s[0], b[0], w)) + "," + Math.round(lerp(s[1], b[1], w)) + "," + Math.round(lerp(s[2], b[2], w)) + ")"; }
  /* pontos de dados em 3D, iguais aos da página inicial e da área da foto: esferas com luz própria (foco perto da borda,
     girando em volta de cada ponto) e luz e sombra no próprio tom da cor, desenhadas pixel a pixel */
  function colA(c, w, dk) { var s0 = dk ? c.d : c.l, b = dk ? [22, 26, 44] : [239, 239, 243]; return [lerp(s0[0], b[0], w), lerp(s0[1], b[1], w), lerp(s0[2], b[2], w)]; }
  var g = null, DPR = 1, PT = window.mvPt3D, tlLast = 0, GP = [];
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6d2b79f5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, f) { return a + (b - a) * f; }
  function ease(f) { f = clamp(f, 0, 1); return f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; }

  Array.prototype.forEach.call(document.querySelectorAll("[data-timeline]"), function (host) {
    var cv = host.querySelector(".tl__canvas"), items = Array.prototype.slice.call(host.querySelectorAll(".tl__item")), mainN = items.length; /* todos os marcos com o mesmo ponto, trilho e rio de pontos, inclusive Compassiva e graduação */
    if (!cv || !cv.getContext || !items.length) return;
    g = cv.getContext("2d"); var W = 0, H = 0, lx = 0, ys = [], p = 0, tp = 0, visible = true, running = false, lastK = -1;
    var r = rng(2), Q = [];
    for (var i = 0; i < 240; i++) Q.push({ sh: PT.shapeOf(Math.random()), o: r(), s: r() * 6.28, w: (r() + r()) - 1, z: 1.5 + r() * 3.6, c: (function (u) { return SHADES[u < 0.5 ? 0 : u < 0.75 ? 1 : 2][Math.floor(r() * 6)]; })(r()) });
    Q.forEach(function (q) { PT.init(q); });
    host.classList.add("is-live");

    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1), list = host.querySelector(".tl__items");
      W = parseFloat(getComputedStyle(list).paddingLeft) || 140; H = list.offsetHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + "px"; cv.style.height = H + "px";
      g.setTransform(dpr, 0, 0, dpr, 0, 0); DPR = dpr;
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
      var dT = tlLast ? Math.min(.05, (now - tlLast) / 1000) : 0; tlLast = now; if (!reduce) Q.forEach(function (q) { PT.step(q, dT); });
      var t = reduce ? 0 : now / 1000, dk = isDark(), NAVY = dk ? "#b5c2f3" : "#3f4caf", LIGHT = dk ? "#353e68" : "#ccccd5";
      p = reduce ? tp : p + (tp - p) * .12;
      g.clearRect(0, 0, W, H);
      var top = ys[0] - 70, bot = ys[mainN - 1], last = ys[ys.length - 1], span = bot - top, hy = head(), maxA = W * .46;
      // rail
      g.fillStyle = dk ? "rgba(228, 230, 241,.14)" : "rgba(31, 35, 63,.1)"; g.fillRect(lx - 1, ys[0], 2, bot - ys[0]);
      // the river runs the whole length: widest scatter at the top (most recent), a single file at the bottom (oldest).
      // Points above the reading position are in colour; the stretch still to read stays pale.
      var rtop = ys[0] - 40, rspan = bot - rtop;
      Q.forEach(function (d) {
        var y = rtop + ((d.o + t * .018) % 1) * (rspan + 20);
        var calm = clamp((y - rtop) / rspan, 0, 1), amp = lerp(maxA, 1.5, Math.pow(calm, .8));
        var x = lx + d.w * amp + Math.sin(d.s + t * .9) * Math.min(6, amp * .15);
        var read = y <= hy + 4, fade = clamp((hy + 30 - y) / 30, 0, 1);
        // read stretch in the identity colours; the stretch still to read sits close to the background (tone, not opacity)
        // each point keeps its own tone (as in the hero's Caos stage: 1 - 0.8 toward the page); unread points sit closer to the page
        PT.draw(g, DPR, d, x, y, lerp(d.z, 2.2, calm) / 1.15 * 0.7, d.sh, colA(d.c, read ? lerp(.5, dk ? .2 : .04, fade) : (dk ? .6 : .55), dk), t * 1000, dk, reduce);
      });
      // earlier experience: same continuous rail, but grey and quieter (small grey nodes, a few slow grey points, no palette)
      if (last > bot) {
        var sEnd = last, GREY = dk ? [111, 130, 148] : [150, 156, 162];
        g.fillStyle = dk ? "rgba(228, 230, 241,.10)" : "rgba(31, 35, 63,.08)"; g.fillRect(lx - 1, bot, 2, sEnd - bot);
        for (var j = 0; j < 14; j++) { var yy = bot + 20 + ((j * 0.137 + t * .01) % 1) * (sEnd - bot - 10), xx = lx + Math.sin(j * 2.3 + t * .6) * 5;
          var gp = GP[j] || (GP[j] = PT.init({ sh: 0 })); if (!reduce) PT.step(gp, dT); /* mesmo ponto 3D do resto do site, em cinza */
          g.globalAlpha = dk ? .7 : .75; PT.draw(g, DPR, gp, xx, yy, 1.6, 0, GREY, t * 1000, dk, reduce); g.globalAlpha = 1; }
      }
      // stage nodes
      // rings that fill as you read: unread = hollow ring, read = filled, current = filled + pulsing halo
      var RING = dk ? "#7486d7" : "#8d9ee4", BG = dk ? "#161a2c" : "#efeff3", kC = clamp(Math.round(p), -1, items.length - 1);
      ys.forEach(function (y, i) {
        var on = p >= i - .5;
        g.fillStyle = BG; g.beginPath(); g.arc(lx, y, 7, 0, 6.2832); g.fill();
        var pre = i >= mainN, FILL = pre ? (dk ? "#757fa3" : "#999ba3") : NAVY, RG = pre ? FILL : RING;
        if (on) { g.fillStyle = FILL; g.beginPath(); g.arc(lx, y, 7, 0, 6.2832); g.fill(); }
        else { g.strokeStyle = RG; g.lineWidth = 2; g.beginPath(); g.arc(lx, y, 6, 0, 6.2832); g.stroke(); }
        if (i === kC && !reduce) { var ph = (t % 2) / 2; g.save(); g.globalAlpha = .45 * (1 - ph); g.strokeStyle = FILL; g.lineWidth = 2; g.beginPath(); g.arc(lx, y, 7 + 7 * ph, 0, 6.2832); g.stroke(); g.restore(); }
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
