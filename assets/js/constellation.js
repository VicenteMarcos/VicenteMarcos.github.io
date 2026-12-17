/* About page portrait: the same data points as the home hero's (a) "Caos" stage, drifting around the photo.
   Circles, squares and diamonds in tones of the three base colours (blue, olive, amarelo ouro); they ride slow
   currents, speed up and slow down, grow and shrink, squares and diamonds turn on their own axis, and each
   leaves a thin trail that is always closer to the background than its point. While the pointer hovers the
   area, the points near it gather closer and connect with thin lines (a tap does the same for a moment on touch screens).
   Decorative only (aria-hidden). */
(function () {
  "use strict";
  var host = document.querySelector("[data-constellation]");
  if (!host) return;
  var cv = host.querySelector("canvas"), g = cv.getContext("2d");
  var reduce = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function dark() { return !!(window.mvPrefs && window.mvPrefs.dark()); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // seven tones per base colour (dark → light), each with its dark-page version — same ladders as the hero
  function ladder(a, b, da, db) {
    var out = [];
    for (var q = 0; q < 7; q++) { var f = q / 6; out.push({ l: [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)], d: [lerp(da[0], db[0], f), lerp(da[1], db[1], f), lerp(da[2], db[2], f)] }); }
    return out;
  }
  var SHADES = [
    ladder([49, 58, 153], [122, 134, 214], [78, 94, 179], [224, 228, 247]),
    ladder([3, 112, 105], [24, 154, 144], [6, 135, 128], [194, 243, 238]),
    ladder([84, 101, 0], [136, 158, 12], [143, 167, 37], [225, 240, 186])
  ];
  // marks fade by moving toward the page colour, never by transparency
  function col(c, w) {
    var dk = dark(), t = dk ? c.d : c.l, b = dk ? [22, 26, 44] : [239, 239, 243];
    return "rgb(" + Math.round(lerp(t[0], b[0], w)) + "," + Math.round(lerp(t[1], b[1], w)) + "," + Math.round(lerp(t[2], b[2], w)) + ")";
  }

  var seed = 23; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var N = 120, P = [];
  for (var i = 0; i < N; i++) {
    var hu = rnd(), h = hu < 0.5 ? 0 : hu < 0.75 ? 1 : 2, u = rnd();
    P.push({
      h: h, c: SHADES[h][Math.floor(rnd() * 6)], size: (2 + Math.pow(rnd(), 2.2) * 8) * 0.7,
      sh: u < 0.72 ? 0 : u < 0.86 ? 1 : 2, fx: 0.7 + rnd() * 0.9, fy: 0.7 + rnd() * 0.9,
      sv: rnd(), fu: rnd(), fv: rnd(), ph: rnd() * 6.28, long: i < 24,
      x: 0, y: 0, vx: null, vy: null, lt: 0, lf: 0, tr: []
    });
  }

  var mx = 0, my = 0, inside = false, tapUntil = 0, hov = 0;
  var W = 0, H = 0, cx = 0, cy = 0, hole = 0, sc = 1, visible = true, raf = 0, last = 0, tick = 0, NOW = 0, ready = false;

  function spawn(p, first) {
    // reappear in a ring around the photo: denser near it, sparser toward the edges
    for (var t = 0; t < 12; t++) { // the area is wide and low: try again when the place falls outside it, so points never line up along an edge
      var a = rnd() * 6.2832, gr = Math.abs(Math.sqrt(-2 * Math.log(1 - Math.random() * 0.995)) * Math.cos(Math.random() * 6.2832));
      var R = hole + 8 + gr * W * 0.15;
      p.x = cx + Math.cos(a) * R; p.y = cy + Math.sin(a) * R;
      if (p.x > 4 && p.x < W - 4 && p.y > 4 && p.y < H - 4) break;
    }
    p.x = clamp(p.x, 4, W - 4); p.y = clamp(p.y, 4, H - 4);
    p.vx = p.vy = null; p.tr.length = 0;
    p.lt = 5 + Math.random() * 7; p.lf = first ? p.lt * (0.2 + 0.8 * rnd()) : p.lt;
  }
  function size() {
    // layout sizes (the scroll effects scale this area, and that must not change the measure)
    var d = Math.min(2, window.devicePixelRatio || 1), w = cv.offsetWidth, h = cv.offsetHeight; if (!w || !h) return;
    if (w === W && h === H && cv.width === Math.round(w * d)) { ready = true; return; }
    W = w; H = h;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    var img = host.querySelector(".portrait__img");
    cx = img.offsetLeft - cv.offsetLeft + img.offsetWidth / 2; cy = img.offsetTop - cv.offsetTop + img.offsetHeight / 2; hole = img.offsetWidth / 2 + 10;
    sc = clamp(Math.max(W, H) / 640, 0.7, 1.6);
    P.forEach(function (p) { spawn(p, true); });
    ready = true;
  }

  function sizeF(p) { return reduce ? 1 : 0.1 + 0.9 * (0.5 + 0.5 * Math.sin(NOW / (1700 * p.fx) + p.ph * 3)); }
  function spinOf(p) { if (reduce) return 0; var dir = p.fu < 0.5 ? -1 : 1; var r = (NOW / (40 + 60 * p.fv) * dir + p.ph * 57) % 90; return r < 0 ? r + 90 : r; }
  function swirl(x, y, vx0, vy0, str, core) { var dx = x - vx0, dy = y - vy0, d2 = dx * dx + dy * dy + core * core; return [-dy / d2 * str, dx / d2 * str]; }

  function step(now, dt) {
    var V = [
      [cx - hole * 1.6 + Math.sin(now / 3000) * 40 * sc, cy - hole * 0.4, 1],
      [cx + hole * 0.3, cy - hole * 1.5 + Math.cos(now / 2600) * 34 * sc, -1],
      [cx + hole * 1.5 + Math.sin(now / 2200) * 28 * sc, cy + hole * 1.1, 1]
    ];
    for (var j = 0; j < N; j++) {
      var p = P[j], x = p.x, y = p.y;
      var vx = Math.sin(y / (110 * sc) + now / 1600) * 12 * sc, vy = Math.cos(x / (130 * sc) + now / 1900) * 12 * sc;
      for (var v = 0; v < 3; v++) { var sw = swirl(x, y, V[v][0], V[v][1], 9000 * sc * sc * V[v][2], 90 * sc); vx += sw[0]; vy += sw[1]; }
      // inertia: paths bend in soft arcs instead of turning on the spot
      var ia = 1 - Math.exp(-dt * 1.1), pvx = p.vx == null ? vx : p.vx, pvy = p.vy == null ? vy : p.vy;
      vx = pvx + (vx - pvx) * ia; vy = pvy + (vy - pvy) * ia;
      var spd = Math.hypot(vx, vy), cap = 140 * sc; if (spd > cap) { vx *= cap / spd; vy *= cap / spd; }
      p.vx = vx; p.vy = vy;
      var spf = 0.35 + 1.3 * (0.5 + 0.5 * Math.sin(now / (2600 * p.fy) + p.ph * 1.7)); // each point speeds up and slows down on its own rhythm
      x += vx * dt * spf; y += vy * dt * spf;
      if (hov > 0.01) { // while hovered, nearby points gather around the pointer (never onto one spot), then drift apart again
        var gx = mx - x, gy = my - y, gd = Math.hypot(gx, gy), GR = 230 * sc, GM = (22 + 40 * p.fu) * sc;
        if (gd < GR && gd > GM) { var gk = hov * 2.2 * (1 - gd / GR) * (1 - GM / gd) * dt; x += gx * gk; y += gy * gk; p.lf = Math.max(p.lf, 0.8); }
      }
      p.lf -= dt;
      if (p.lf <= 0 || x < -20 || x > W + 20 || y < -20 || y > H + 20 || Math.hypot(x - cx, y - cy) < hole + 4) { spawn(p, false); continue; }
      p.x = x; p.y = y;
      if (tick % 3 === 0 || !p.tr.length) p.tr.push(x, y);
      var mx = (p.long ? 40 : 20) * 2; while (p.tr.length > mx) p.tr.splice(0, 2);
    }
  }

  function draw() {
    g.clearRect(0, 0, W, H);
    // trails first, always behind every point
    for (var j = 0; j < N; j++) {
      var p = P[j], age = p.lt - p.lf, K = reduce ? 1 : clamp(Math.min(age, p.lf) / 0.7, 0, 1);
      p.K = K;
      var tp = p.tr; if (reduce || tp.length <= 6) continue;
      var szf = clamp(p.size * sizeF(p) / 7, 0.08, 1), keep = Math.max(4, Math.round(tp.length / 2 * szf)) * 2;
      tp = tp.slice(tp.length - keep); if (tp.length <= 6) continue;
      var tc = col(p.c, 1 - (p.long ? 0.85 : 0.8) * K * 0.16), gr = g.createLinearGradient(tp[0], tp[1], tp[tp.length - 2], tp[tp.length - 1]);
      gr.addColorStop(0, tc.replace("rgb(", "rgba(").replace(")", ",0)")); gr.addColorStop(1, tc);
      g.strokeStyle = gr; g.lineWidth = 1 + p.sv * szf; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath(); g.moveTo(tp[0], tp[1]);
      for (var k = 2; k < tp.length - 2; k += 2) g.quadraticCurveTo(tp[k], tp[k + 1], (tp[k] + tp[k + 2]) / 2, (tp[k + 1] + tp[k + 3]) / 2);
      g.lineTo(tp[tp.length - 2], tp[tp.length - 1]); g.stroke();
    }
    if (hov > 0.01) links();
    for (var i = 0; i < N; i++) {
      var q = P[i], z = q.size * sizeF(q) * sc, esc = dark(), c = col(q.c, esc ? 1 - (q.long ? 0.85 : 0.8) * q.K : 0.05); /* no claro, quase a cor cheia; a entrada é por transparência, sem pontos brancos no caminho */
      g.fillStyle = c; g.globalAlpha = esc ? 1 : q.K;
      if (q.sh === 0) { g.beginPath(); g.arc(q.x, q.y, z, 0, 6.2832); g.fill(); continue; }
      var s = q.sh === 1 ? z * 1.8 : z * 1.7, rr = Math.max(1, z * (q.sh === 1 ? 0.22 : 0.2)), rot = (q.sh === 2 ? 45 : 0) + spinOf(q);
      g.save(); g.translate(q.x, q.y); g.rotate(rot * Math.PI / 180);
      g.beginPath();
      if (g.roundRect) g.roundRect(-s / 2, -s / 2, s, s, rr); else g.rect(-s / 2, -s / 2, s, s);
      g.fill(); g.restore();
    }
    g.globalAlpha = 1;
  }

  // hover: points near the pointer connect to each other; links fade with distance and when the pointer leaves
  // hero tones for the threads (Síntese stage): blue, olive, amarelo ouro, each with its dark-page version
  var LINK_C = [{ l: [116, 134, 215], d: [125, 143, 216] }, { l: [18, 155, 146], d: [72, 214, 204] }, { l: [139, 164, 5], d: [185, 212, 77] }];
  // dark page: threads vary between two light tones of each colour (never toward dark shades)
  var LINK_DK = [[[53, 59, 86], [58, 66, 102]], [[44, 64, 62], [52, 72, 70]], [[57, 57, 66], [66, 66, 76]]];
  // light page: between the identity colour and a deeper shade of it (always well above the background in contrast)
  var LINK_LT = [[[219, 221, 228], [209, 212, 222]], [[201, 228, 224], [188, 220, 216]], [[224, 224, 238], [214, 214, 231]]];
  function mixRGB(a, b, f) { return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
  function links() {
    var RC = 170 * sc, LK = 96 * sc, near = [], dk = dark();
    for (var i = 0; i < N; i++) { var p = P[i], d = Math.hypot(p.x - mx, p.y - my); if (d < RC && p.K > 0.2) near.push([p, d, i]); }
    g.lineCap = "round"; g.lineWidth = 1;
    for (var a = 0; a < near.length; a++) for (var b = a + 1; b < near.length; b++) {
      var A = near[a][0], B = near[b][0], dd = Math.hypot(A.x - B.x, A.y - B.y); if (dd > LK) continue;
      var k = hov * (1 - dd / LK) * (1 - Math.max(near[a][1], near[b][1]) / RC); if (k <= 0.02) continue;
      // as in the hero: faint at one end, brighter at the other, and each thread brightens and dims in turn
      var gl = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(NOW / 650 - (near[a][2] * 7 + near[b][2] * 3) * 0.9), c = LINK_C[A.h];
      // contrasting tones only, never toward the page colour: dark page → two light tones, light page → two strong tones.
      // A thread appears by getting thicker, not by fading into the background.
      if (k < 0.12) continue;
      var T = dk ? LINK_DK[A.h] : LINK_LT[A.h], cA = mixRGB(T[0], T[1], 0.2), cB = mixRGB(T[0], T[1], gl);
      var gr = g.createLinearGradient(A.x, A.y, B.x, B.y);
      gr.addColorStop(0, "rgb(" + cA.map(Math.round).join(",") + ")"); gr.addColorStop(1, "rgb(" + cB.map(Math.round).join(",") + ")");
      g.lineWidth = 0.5 + 0.3 * Math.min(1, (k - 0.12) * 1.8);
      g.strokeStyle = gr; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
    }
  }
  function local(e) { var r = cv.getBoundingClientRect(), k = W / r.width || 1; mx = (e.clientX - r.left) * k; my = (e.clientY - r.top) * k; }
  host.addEventListener("pointermove", function (e) { local(e); inside = true; kick(); });
  host.addEventListener("pointerleave", function () { inside = false; kick(); });
  host.addEventListener("pointerdown", function (e) { local(e); inside = true; if (e.pointerType !== "mouse") tapUntil = performance.now() + 1800; kick(); });
  host.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") inside = false; });

  function frame(now) {
    raf = 0; NOW = now;
    if (!ready) size();
    if (!ready) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; tick++;
    if (!reduce && dt) step(now, dt);
    var want = (inside || now < tapUntil) ? 1 : 0;
    hov = reduce ? want : hov + (want - hov) * (dt ? 1 - Math.exp(-dt * 6) : 1);
    draw();
    if ((!reduce || Math.abs(want - hov) > 0.01) && visible) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) { last = 0; kick(); } }).observe(host);
  }
  document.addEventListener("visibilitychange", function () { last = 0; if (!document.hidden) kick(); });
  window.addEventListener("resize", function () { ready = false; size(); kick(); });
  window.addEventListener("prefschange", function () { if (window.mvPrefs) reduce = window.mvPrefs.reduce(); kick(); });
  var img = host.querySelector(".portrait__img");
  function start() { ready = false; size(); kick(); }
  if (img.complete) start(); else img.addEventListener("load", start);
  start();
})();
