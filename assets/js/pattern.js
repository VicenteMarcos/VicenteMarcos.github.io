/* Statement band and contact band background: an outline pattern where small data charts slowly turn into interface elements.
   Each module runs its own slow cycle (12s data · 10s morph · 12s design · 10s back), offset in time, so only a
   few change at once. Decorative only: hidden from assistive tech, paused off-screen, in background tabs and when
   the reader asks for less motion (system setting or the site's accessibility panel). */
(function () {
  "use strict";
  var bands = document.querySelectorAll(".statement--band"); // the contact band is now still (gradient + grain)
  if (!bands.length) return;
  var NS = "http://www.w3.org/2000/svg", BW = 72, BH = 64;
  var PAL = { a: "#8fb0c9", b: "#5a87ab", w: "#d9e2ea" };
  var K = 0.42, SMIN = 0.3, SMAX = 1.05, GAP = 4;
  var HOLD_A = 12000, MORPH = 10000, HOLD_B = 12000, CYCLE = HOLD_A + MORPH + HOLD_B + MORPH;
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function S(x, y, w, h, r, c, o, rot) { return { x: x, y: y, w: w, h: h, r: r, c: c, o: o, rot: rot || 0 }; }
  function seg(x1, y1, x2, y2, c, o) { var L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; return S((x1 + x2) / 2 - L / 2, (y1 + y2) / 2 - .75, L, 1.5, .75, c || "b", o || .22, a); }
  function ln(x, y, w, o) { return S(x, y, w, 3, 1.5, "w", o || .13); }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  /* 20 data visuals and 20 interface elements, drawn in a 72 × 64 box. "f" = screen frame, "bg" = band colour (hole). */
  var DATA = [
    function () { var p = range(4).map(function (i) { return [12 + i * 16, 16 + rnd() * 32]; }); return p.slice(1).map(function (q, i) { return seg(p[i][0], p[i][1], q[0], q[1]); }).concat(p.map(function (q) { return S(q[0] - 2.5, q[1] - 2.5, 5, 5, 2.5, "a", .3); })); },
    function () { return range(5).map(function (i) { var h = 8 + rnd() * 36; return S(12 + i * 10, 52 - h, 7, h, 1.5, "b", .2); }); },
    function () { return range(3).map(function (i) { return S(12, 16 + i * 12, 14 + rnd() * 38, 7, 1.5, "b", .2); }); },
    function () { return range(7).map(function () { var z = 3 + rnd() * 3; return S(12 + rnd() * 46, 12 + rnd() * 38, z, z, z / 2, rnd() > .5 ? "a" : "w", .22); }); },
    function () { return [S(12, 40, 34, 3, 1.5, "a", .2)]; },
    function () { return [S(20, 12, 34, 34, 17, "a", .18), S(28, 20, 18, 18, 9, "bg", 1)]; },
    function () { return range(9).map(function (i) { return S(16 + (i % 3) * 14, 10 + Math.floor(i / 3) * 14, 12, 12, 2, "b", .06 + rnd() * .22); }); },
    function () { return range(6).map(function (i) { return S(10 + (i % 2) * 27, 14 + Math.floor(i / 2) * 12, 25, 9, 1.5, i < 2 ? "a" : "w", i < 2 ? .18 : .08); }); },
    function () { return [6, 14, 24, 32, 26, 16, 8].map(function (h, i) { return S(12 + i * 7, 50 - h - rnd() * 4, 6, h, 1, "b", .18); }); },
    function () { var a = rnd() * 20 + 14, b = rnd() * 14 + 10; return [S(10, 24, a, 12, 2, "a", .22), S(10 + a, 24, b, 12, 0, "b", .18), S(10 + a + b, 24, 52 - a - b, 12, 2, "w", .08)]; },
    function () { var h = 10 + rnd() * 10; return range(13).map(function (i) { h = Math.max(6, Math.min(38, h + (rnd() - .45) * 8)); return S(10 + i * 4, 50 - h, 4, h, 0, "b", .12); }); },
    function () { var a = []; range(4).forEach(function (i) { var h = 10 + rnd() * 28; a.push(S(15 + i * 13, 50 - h, 1.5, h, .75, "b", .2), S(12.75 + i * 13, 47 - h, 6, 6, 3, "a", .28)); }); return a; },
    function () { var a = []; range(3).forEach(function (i) { var y = 14 + i * 13, x = 14 + rnd() * 10, w = 16 + rnd() * 14; a.push(S(10, y + 3.25, 52, 1.5, .75, "w", .12), S(x, y, w, 8, 1.5, "b", .2), S(x + w * .45, y, 1.5, 8, .75, "a", .35)); }); return a; },
    function () { var a = []; range(2).forEach(function (i) { var y = 18 + i * 18; a.push(S(10, y, 52, 10, 2, "w", .07), S(10, y + 3, 18 + rnd() * 30, 4, 2, "b", .24), S(44 + rnd() * 12, y - 1, 1.5, 12, .75, "a", .4)); }); return a; },
    function () { var on = 6 + Math.floor(rnd() * 10); return range(20).map(function (i) { return S(14 + (i % 5) * 9, 12 + Math.floor(i / 5) * 9, 7, 7, 1.5, i < on ? "a" : "w", i < on ? .22 : .06); }); },
    function () { return [S(10, 31.25, 52, 1.5, .75, "w", .14)].concat(range(5).map(function (i) { var z = i % 2 ? 4 : 6; return S(12 + i * 12 - z / 2 + 2, 32 - z / 2, z, z, z / 2, i === 2 ? "a" : "b", .3); })); },
    function () { var a = []; range(3).forEach(function (i) { var y = 16 + i * 13, x1 = 12 + rnd() * 16, x2 = x1 + 10 + rnd() * 24; a.push(S(x1, y + 2.25, x2 - x1, 1.5, .75, "w", .14), S(x1 - 3, y, 6, 6, 3, "b", .3), S(x2 - 3, y, 6, 6, 3, "a", .3)); }); return a; },
    function () { return [52, 40, 28, 18].map(function (w, i) { return S(36 - w / 2, 14 + i * 10, w, 8, 2, i ? "b" : "a", .2 - i * .02); }); },
    function () { var out = []; ["a", "b"].forEach(function (col, j) { var p = range(5).map(function (i) { return [12 + i * 12, 18 + j * 10 + rnd() * 18]; }); p.slice(1).forEach(function (q, i) { out.push(seg(p[i][0], p[i][1], q[0], q[1], col, .22)); }); }); return out; },
    function () { var a = []; range(3).forEach(function (i) { var y = 16 + i * 13, n = 8 + rnd() * 14, p = 8 + rnd() * 16; a.push(S(36 - n, y, n, 8, 1.5, "w", .1), S(36, y, p, 8, 1.5, "b", .22), S(35.25, y - 2, 1.5, 12, .75, "a", .3)); }); return a; }
  ];
  var NUMBER = 4, NUMS = ["62%", "4/10", "n=402", "38", "+59", "7,1", "24%", "3x"];
  var DES = [
    function () { return [S(22, 4, 28, 56, 5, "f", 1), ln(26, 9, 12, .2), S(26, 15, 20, 12, 2, "b", .13), ln(26, 31, 20), ln(26, 37, 15), S(26, 48, 20, 6, 3, "a", .2)]; },
    function () { return [S(4, 10, 64, 44, 4, "f", 1), S(4, 10, 64, 5, 2, "w", .06), S(8, 19, 10, 31, 2, "w", .05), S(22, 19, 42, 14, 2, "b", .12), ln(22, 37, 34), ln(22, 43, 26)]; },
    function () { return [S(12, 6, 48, 52, 6, "f", 1), S(12, 6, 48, 22, 6, "b", .12), ln(17, 33, 32, .16), ln(17, 40, 24), S(17, 48, 16, 6, 3, "a", .18)]; },
    function () { return [S(10, 14, 52, 36, 6, "f", 1), ln(16, 20, 26, .18), ln(16, 27, 40), ln(16, 33, 30), S(42, 41, 16, 6, 3, "a", .22), S(24, 41, 14, 6, 3, "w", .08)]; },
    function () { var a = [S(12, 4, 48, 56, 6, "f", 1)]; range(4).forEach(function (i) { a.push(S(17, 10 + i * 12, 7, 7, 3.5, "b", .18), ln(28, 12 + i * 12, 22 - (i % 2) * 6)); }); return a; },
    function () { return [S(12, 4, 48, 56, 6, "f", 1), ln(17, 9, 14, .16), S(17, 14, 38, 8, 3, "w", .07), ln(17, 26, 14, .16), S(17, 31, 38, 8, 3, "w", .07), S(17, 45, 20, 8, 4, "a", .22)]; },
    function () { return [S(10, 18, 52, 12, 6, "a", .18), ln(26, 22.5, 20, .22), S(10, 36, 52, 12, 6, "w", .07), ln(26, 40.5, 20, .14)]; },
    function () { var a = []; range(3).forEach(function (i) { var on = rnd() > .4; a.push(ln(10, 15 + i * 15, 26, .14), S(42, 11 + i * 15, 20, 11, 5.5, on ? "b" : "w", on ? .22 : .08), S(on ? 52 : 43.5, 12.5 + i * 15, 8, 8, 4, "w", .26)); }); return a; },
    function () { return [S(6, 12, 60, 14, 7, "w", .06), S(7, 13, 20, 12, 6, "a", .18), ln(31, 17.5, 12), ln(48, 17.5, 12), S(6, 32, 60, 22, 4, "f", 1), ln(11, 38, 40), ln(11, 45, 28)]; },
    function () { return [S(6, 16, 60, 32, 16, "f", 1), S(10, 20, 24, 24, 12, "b", .2), ln(38, 25, 22, .18), ln(38, 32, 14)]; },
    function () { return [S(4, 22, 64, 20, 4, "f", 1), S(9, 29, 10, 6, 3, "a", .22), ln(28, 30.5, 8), ln(40, 30.5, 8), ln(52, 30.5, 8)]; },
    function () { return [S(6, 24, 60, 16, 8, "w", .07), S(11, 29, 6, 6, 3, "b", .25), ln(21, 30.5, 26, .12)]; },
    function () { return [S(6, 20, 60, 24, 6, "f", 1), S(6, 20, 3, 24, 1.5, "a", .3), S(13, 28, 8, 8, 4, "a", .22), ln(25, 27, 32, .16), ln(25, 34, 22)]; },
    function () { return [S(12, 14, 48, 22, 5, "f", 1), S(32, 32, 8, 8, 1, "f", 1, 45), ln(18, 20, 30, .16), ln(18, 27, 20), S(33, 48, 6, 6, 3, "a", .3)]; },
    function () { return [S(8, 20, 56, 3, 1.5, "w", .1), S(8, 20, 34, 3, 1.5, "a", .26), S(37, 16.5, 10, 10, 5, "w", .3), S(8, 40, 56, 3, 1.5, "w", .1), S(8, 40, 18, 3, 1.5, "b", .26), S(21, 36.5, 10, 10, 5, "w", .3)]; },
    function () { var a = []; range(3).forEach(function (i) { var on = rnd() > .45; a.push(S(10, 14 + i * 14, 9, 9, 2, on ? "a" : "w", on ? .26 : .1), ln(24, 17 + i * 14, 24 + rnd() * 14)); }); return a; },
    function () { return [S(6, 26, 12, 12, 6, "w", .06), S(20, 26, 12, 12, 6, "a", .24), S(34, 26, 12, 12, 6, "w", .06), S(48, 26, 12, 12, 6, "w", .06), ln(9, 30.5, 6, .14), ln(51, 30.5, 6, .14)]; },
    function () { return [S(12, 6, 48, 12, 4, "w", .08), ln(16, 10.5, 22), S(50, 9.5, 5, 5, 1, "b", .3, 45), S(12, 22, 48, 36, 5, "f", 1), S(14, 25, 44, 9, 3, "b", .12), ln(17, 28, 26), ln(17, 39, 20), ln(17, 49, 28)]; },
    function () { return [S(10, 22, 20, 20, 10, "b", .22), S(22, 22, 20, 20, 10, "a", .2), S(34, 22, 20, 20, 10, "b", .18), S(46, 25, 16, 14, 7, "w", .08)]; },
    function () { return [S(8, 16, 24, 10, 5, "a", .14), S(35, 16, 30, 10, 5, "b", .14), S(8, 30, 32, 10, 5, "b", .14), S(43, 30, 18, 10, 5, "a", .14), S(8, 44, 20, 10, 5, "w", .08)]; }
  ];

  function lerp(a, b, t) { return a + (b - a) * t; }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function mix(a, b, t) { if (a === b) return a; var A = hex(a), B = hex(b); return "rgb(" + A.map(function (v, i) { return Math.round(lerp(v, B[i], t)); }).join(",") + ")"; }
  function ease(t) { return .5 - Math.cos(Math.PI * t) / 2; }
  /* each module has its own timing (q = {ha, m, hb, cyc}); without q the default cycle is used */
  function phase(ms, q) { var ha = q ? q.ha : HOLD_A, mo = q ? q.m : MORPH, hb = q ? q.hb : HOLD_B, cy = q ? q.cyc : CYCLE; var m = ((ms % cy) + cy) % cy; if (m < ha) return 0; if (m < ha + mo) return (m - ha) / mo; if (m < ha + mo + hb) return 1; return 1 - (m - ha - mo - hb) / mo; }
  // outline style: frames become faint white strokes, band-coloured holes disappear
  function strokeCol(c) { return c === "f" ? PAL.w : PAL[c] || PAL.w; }
  function strokeOp(q) { return q.c === "bg" ? 0 : q.c === "f" ? .12 * K * 1.6 : Math.min(.16, q.o * K * 1.4); }  // the brightest marks are capped low

  function setup(band, seed0) {
  var svg, items = [], texts = [], built = 0;
  function build() {
    var VW = Math.round(band.clientWidth), VH = Math.round(band.clientHeight);
    if (!VW || !VH) return;
    built = VW;
    if (svg) svg.remove();
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pattern"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    svg.setAttribute("viewBox", "0 0 " + VW + " " + VH); svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
    band.insertBefore(svg, band.firstChild);
    items = []; texts = []; seed = seed0;
    var boxes = [], pd = -1, pb = -1, tries = 0;
    while (tries++ < 9000) {
      var s = SMIN + Math.pow(rnd(), 1.8) * (SMAX - SMIN), w = BW * s, h = BH * s, ox = -w * .3 + rnd() * (VW - w * .4), oy = -h * .3 + rnd() * (VH - h * .4);
      if (boxes.some(function (q) { return ox < q.x + q.w + GAP && ox + w + GAP > q.x && oy < q.y + q.h + GAP && oy + h + GAP > q.y; })) continue;
      boxes.push({ x: ox, y: oy, w: w, h: h });
      var dk, bk; do dk = Math.floor(rnd() * DATA.length); while (dk === pd); pd = dk;
      do bk = Math.floor(rnd() * DES.length); while (bk === pb); pb = bk;
      var A = DATA[dk](), B = DES[bk](), n = Math.max(A.length, B.length);
      // the change starts on the right edge and spreads outward, over about a minute
      var tq = { ha: 4000 + rnd() * 7000, m: 3500 + rnd() * 3000, hb: 4000 + rnd() * 7000 }; tq.cyc = tq.ha + tq.m * 2 + tq.hb;
      var d = rnd() * tq.cyc;   // every module starts its cycle at its own moment, with its own durations
      var sc = (function (s, ox, oy) { return function (q) { return S(q.x * s + ox, q.y * s + oy, q.w * s, q.h * s, q.r * s, q.c, q.o, q.rot); }; })(s, ox, oy);
      for (var i = 0; i < n; i++) {
        var a = A[i] || S(B[i].x + B[i].w / 2, B[i].y + B[i].h / 2, 0, 0, 0, B[i].c, 0, B[i].rot);
        var b = B[i] || S(A[i].x + A[i].w / 2, A[i].y + A[i].h / 2, 0, 0, 0, A[i].c, 0, A[i].rot);
        var e = document.createElementNS(NS, "rect"); e.setAttribute("fill", "none"); e.setAttribute("stroke-width", ".75"); svg.appendChild(e);
        items.push({ e: e, a: sc(a), b: sc(b), d: d + rnd() * 1600, q: tq, t: -1 });   // shapes inside a module are staggered slightly
      }
      if (dk === NUMBER) {
        var tx = document.createElementNS(NS, "text"); tx.textContent = NUMS[Math.floor(rnd() * NUMS.length)];
        tx.setAttribute("x", ox + 12 * s); tx.setAttribute("y", oy + 34 * s); tx.setAttribute("font-size", 16 * s); tx.setAttribute("font-weight", "700");
        tx.setAttribute("fill", "none"); tx.setAttribute("stroke", PAL.a); tx.setAttribute("stroke-width", ".6"); svg.appendChild(tx);
        texts.push({ e: tx, d: d, q: tq });
      }
    }
  }
  function draw(T, all) {
    items.forEach(function (it) {
      var t = ease(phase(T - it.d, it.q));
      if (!all && t === it.t) return; it.t = t;
      var a = it.a, b = it.b, e = it.e, w = lerp(a.w, b.w, t), h = lerp(a.h, b.h, t), x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t), rot = lerp(a.rot, b.rot, t);
      e.setAttribute("x", x); e.setAttribute("y", y); e.setAttribute("width", Math.max(0, w)); e.setAttribute("height", Math.max(0, h));
      e.setAttribute("rx", Math.max(0, Math.min(lerp(a.r, b.r, t), w / 2, h / 2)));
      if (Math.abs(rot) > .01) e.setAttribute("transform", "rotate(" + rot + " " + (x + w / 2) + " " + (y + h / 2) + ")"); else e.removeAttribute("transform");
      e.setAttribute("stroke", mix(strokeCol(a.c), strokeCol(b.c), t)); e.setAttribute("stroke-opacity", lerp(strokeOp(a), strokeOp(b), t));
    });
    texts.forEach(function (q) { q.e.setAttribute("stroke-opacity", (.36 * K * (1 - Math.min(1, ease(phase(T - q.d, q.q)) * 1.8))).toFixed(3)); });
  }

  var reduce = function () { return window.mvPrefs ? window.mvPrefs.reduce() : matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var running = false, visible = false, start = 0, elapsed = 0, raf = 0;
  // the original circles and squares of the band drift gently, each on its own slow loop
  var drift = Array.prototype.map.call(band.querySelectorAll(".field--band circle, .field--band rect"), function (e, i) {
    var r = Math.sin(i * 12.9898) * 43758.5453; r -= Math.floor(r);
    var r2 = Math.sin(i * 78.233) * 12345.678; r2 -= Math.floor(r2);
    return { e: e, base: e.getAttribute("transform") || "", ax: 8 + r * 10, ay: 6 + r2 * 8, px: 7000 + r * 6000, py: 8000 + r2 * 6000, ph: r * 6.283, ph2: r2 * 6.283 };
  });
  function float(T) {
    drift.forEach(function (q) {
      var x = q.ax * Math.sin(T / q.px * 6.283 + q.ph), y = q.ay * Math.sin(T / q.py * 6.283 + q.ph2);
      q.e.setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")" + (q.base ? " " + q.base : ""));
    });
  }
  function frame(now) { var T = elapsed + (now - start); draw(T); float(T); raf = requestAnimationFrame(frame); }
  function play() { if (running || !visible || document.hidden || reduce()) return; running = true; start = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { if (!running) return; running = false; elapsed += performance.now() - start; cancelAnimationFrame(raf); }
  function init() {
    build();
    if (reduce()) { items.forEach(function (i) { i.d = 0; i.q = null; }); texts.forEach(function (i) { i.d = 0; i.q = null; }); draw(HOLD_A + MORPH + 1000, true); drift.forEach(function (q) { if (q.base) q.e.setAttribute("transform", q.base); else q.e.removeAttribute("transform"); }); }
    else draw(elapsed, true);
  }
  init();
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { es.forEach(function (en) { visible = en.isIntersecting; visible ? play() : stop(); }); }).observe(band);
  else { visible = true; play(); }
  document.addEventListener("visibilitychange", function () { document.hidden ? stop() : play(); });
  window.addEventListener("prefschange", function () { stop(); elapsed = 0; init(); play(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (Math.abs(band.clientWidth - built) > 40) { var r = running; stop(); init(); if (r) play(); } }, 200); });
  }
  Array.prototype.forEach.call(bands, function (b, i) { setup(b, 7 + i * 101); });
})();
