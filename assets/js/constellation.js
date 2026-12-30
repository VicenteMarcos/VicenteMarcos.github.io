/* About page portrait: the same data points as the home hero's (a) "Caos" stage, drifting around the photo.
   Circles, squares and diamonds in tones of the three base colours (blue, olive, amarelo ouro); they ride slow
   currents, speed up and slow down, grow and shrink, squares and diamonds turn on their own axis, and each
   leaves a thin trail that is always closer to the background than its point. While the pointer hovers the
   area, the points near it gather closer (a tap does the same for a moment on touch screens).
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

  /* sinais de percentual (%): botões que abrem fotos pessoais. Seguem a mesma corrente dos pontos, mais devagar,
     ficam fora da foto e dentro da área nítida, e param enquanto o ponteiro ou o foco está neles. */
  var M = [].map.call(host.querySelectorAll(".pfoto"), function (el, k) { return { el: el, k: k, x: 0, y: 0, vx: null, vy: null, put: false }; });
  /* 3D: cada ponto gira no próprio eixo e tem a própria luz, cujo foco gira em volta da peça e vai do centro à borda */
  P.forEach(function (p) {
    var R = Math.random;
    p.ax = R() * 6.28; p.ay = R() * 6.28; p.az = R() * 6.28; p.wx = (R() - 0.5) * 2; p.wy = (R() - 0.5) * 2; p.wz = (R() - 0.5) * 2;
    p.la = R() * 6.2832; p.lw = (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.9); p.lf2 = 0.6 + R() * 0.8; p.lp = R() * 6.28; p.to = [R() * 97, R() * 97, R() * 97]; /* deslocamento da textura: cada ponto tem a sua */
  });
  var CUBE = { v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], f: [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]] };
  var OCT = { v: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], f: [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]] };
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function rot3(q, ax, ay, az) { var x = q[0], y = q[1], z = q[2], c, s2, t; c = Math.cos(ax); s2 = Math.sin(ax); t = y * c - z * s2; z = y * s2 + z * c; y = t; c = Math.cos(ay); s2 = Math.sin(ay); t = x * c + z * s2; z = -x * s2 + z * c; x = t; c = Math.cos(az); s2 = Math.sin(az); t = x * c - y * s2; y = x * s2 + y * c; x = t; return [x, y, z]; }
  function tone(c, w) { var dk = dark(), t = dk ? c.d : c.l, b = dk ? [22, 26, 44] : [239, 239, 243]; return [lerp(t[0], b[0], w), lerp(t[1], b[1], w), lerp(t[2], b[2], w)]; }
  function shd(c, k) { var t = k >= 0 ? [255, 255, 255] : [8, 10, 24], a = Math.abs(k); return "rgb(" + Math.round(lerp(c[0], t[0], a)) + "," + Math.round(lerp(c[1], t[1], a)) + "," + Math.round(lerp(c[2], t[2], a)) + ")"; }
  /* luz e sombra no próprio tom de cada ponto (sem misturar branco ou preto, para a cor não acinzentar):
     o lado iluminado clareia dentro da mesma cor, a sombra fica mais funda e mais saturada, e o reflexo é colorido */
  function rgb2hsl(c) { var r = c[0] / 255, gg = c[1] / 255, b = c[2] / 255, mx2 = Math.max(r, gg, b), mn = Math.min(r, gg, b), h = 0, s2 = 0, l = (mx2 + mn) / 2; if (mx2 !== mn) { var d = mx2 - mn; s2 = l > 0.5 ? d / (2 - mx2 - mn) : d / (mx2 + mn); h = mx2 === r ? (gg - b) / d + (gg < b ? 6 : 0) : mx2 === gg ? (b - r) / d + 2 : (r - gg) / d + 4; h /= 6; } return [h, s2, l]; }
  function hue(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  function hsl2rgb(h, s2, l) { if (s2 <= 0) return [l * 255, l * 255, l * 255]; var q = l < 0.5 ? l * (1 + s2) : l + s2 - l * s2, p = 2 * l - q; return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255]; }
  function tint(H, v, sp) { /* v: -1 sombra .. 0 cor do ponto .. +1 luz; sp: reflexo */
    var h = H[0], s2 = H[1], l = H[2], dk1 = dark();
    if (dk1) { s2 = Math.min(1, s2 * 1.25 + 0.08); l = Math.min(l, 0.72); } /* tema escuro: cores mais cheias, sem lavar para o branco */
    if (v >= 0) { l = l + ((dk1 ? 0.8 : 0.9) - l) * v * (dk1 ? 0.32 : 0.5); s2 = Math.min(1, s2 + v * 0.06); } else { var dk2 = dark(); l = l * (1 + v * (dk2 ? 0.42 : 0.24)); s2 = Math.min(1, s2 - v * (dk2 ? 0.22 : 0.14)); } /* no tema claro, sombra mais sutil */
    l = l + (0.96 - l) * sp * (dk1 ? 0.7 : 1);
    return hsl2rgb(h, clamp(s2, 0, 1), clamp(l, 0, 1));
  }
  /* esferas e sólidos calculados pixel a pixel (luz difusa, reflexo e borda suavizada), sem textura */
  function rmat(ax, ay, az) { return [rot3([1, 0, 0], ax, ay, az), rot3([0, 1, 0], ax, ay, az), rot3([0, 0, 1], ax, ay, az)]; }
  var SPR = document.createElement("canvas"), SPG = SPR.getContext("2d"), PIX = 0.1; /* tamanho de um pixel na escala da peça */
  /* cor final de um pixel: normal (vista), ponto (vista), matriz da peça, luz, matiz do ponto */
  var PX = [0, 0, 0];
  function shadePx(nx, ny, nz, px, py, pz, M, to, L, Hh, hx, hy, hz) {
    var ex = M[0], ey = M[1], ez = M[2];
    var wx = nx, wy = ny, wz = nz; /* superfície lisa, sem textura */
    var nl = wx * L[0] + wy * L[1] + wz * L[2], dif = (nl + 0.25) / 1.25;
    var sp = Math.pow(Math.max(0, wx * hx + wy * hy + wz * hz), 18) * 0.42 * (nl > 0 ? 1 : 0);
    var o = tint(Hh, clamp(dif * 1.3 - 0.55, -1, 1), sp);
    PX[0] = o[0]; PX[1] = o[1]; PX[2] = o[2];
  }
  function halfv(L) { var hx = L[0], hy = L[1], hz = L[2] + 1, hl = Math.hypot(hx, hy, hz); return [hx / hl, hy / hl, hz / hl]; }
  function sprite(S) { if (SPR.width !== S || SPR.height !== S) { SPR.width = S; SPR.height = S; } return SPG.createImageData(S, S); }
  function sphere3(x, y, r, c, L, M, to) {
    var D0 = Math.min(2, window.devicePixelRatio || 1), R = r * D0, S = Math.ceil(R * 2) + 2, ce = S / 2, img = (PIX = 1 / R, sprite(S)), D = img.data, Hh = rgb2hsl(c), Hv = halfv(L);
    for (var j = 0; j < S; j++) for (var i = 0; i < S; i++) {
      var dx = (i + 0.5 - ce) / R, dy = (j + 0.5 - ce) / R, d2 = dx * dx + dy * dy, d = Math.sqrt(d2), cov = clamp((1 - d) * R + 0.5, 0, 1);
      if (cov <= 0) continue;
      if (d > 1) { dx /= d; dy /= d; d2 = 1; }
      var nz = Math.sqrt(Math.max(0, 1 - d2));
      shadePx(dx, dy, nz, dx, dy, nz, M, to, L, Hh, Hv[0], Hv[1], Hv[2]);
      var k = (i + j * S) * 4; D[k] = PX[0]; D[k + 1] = PX[1]; D[k + 2] = PX[2]; D[k + 3] = 255 * cov;
    }
    SPG.putImageData(img, 0, 0); g.drawImage(SPR, 0, 0, S, S, x - ce / D0, y - ce / D0, S / D0, S / D0);
  }
  function solid3(S0, x, y, r, ax, ay, az, c, L, to) {
    var M = rmat(ax, ay, az), Vt = S0.v.map(function (q) { return rot3(q, ax, ay, az); }), ext = S0 === CUBE ? 1.74 : 1.02;
    var D0 = Math.min(2, window.devicePixelRatio || 1), R = r * D0, S = Math.ceil(R * ext * 2) + 2, ce = S / 2, img = (PIX = 1 / R, sprite(S)), D = img.data, Hh = rgb2hsl(c), Hv = halfv(L);
    S0.f.forEach(function (f) {
      var a = Vt[f[0]], b = Vt[f[1]], dd = Vt[f[2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [dd[0] - a[0], dd[1] - a[1], dd[2] - a[2]], n = nrm([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
      if (n[2] <= 0.001) return;
      var P = f.map(function (k) { return [ce + Vt[k][0] * R, ce + Vt[k][1] * R]; }), area = 0, mnx = S, mny = S, mxx = 0, mxy = 0;
      for (var e = 0; e < P.length; e++) { var p0 = P[e], p1 = P[(e + 1) % P.length]; area += p0[0] * p1[1] - p1[0] * p0[1]; mnx = Math.min(mnx, p0[0]); mny = Math.min(mny, p0[1]); mxx = Math.max(mxx, p0[0]); mxy = Math.max(mxy, p0[1]); }
      var sg = area > 0 ? 1 : -1, E = [];
      for (e = 0; e < P.length; e++) { var q0 = P[e], q1 = P[(e + 1) % P.length], ex2 = q1[0] - q0[0], ey2 = q1[1] - q0[1], el = Math.hypot(ex2, ey2) || 1; E.push([q0[0], q0[1], ex2 / el * sg, ey2 / el * sg]); }
      for (var j = Math.max(0, Math.floor(mny) - 1); j < Math.min(S, Math.ceil(mxy) + 1); j++) for (var i = Math.max(0, Math.floor(mnx) - 1); i < Math.min(S, Math.ceil(mxx) + 1); i++) {
        var cx2 = i + 0.5, cy2 = j + 0.5, md = 1e9;
        for (var k2 = 0; k2 < E.length; k2++) { var E1 = E[k2], sd = (cx2 - E1[0]) * E1[3] * -1 + (cy2 - E1[1]) * E1[2]; if (sd < md) md = sd; }
        var cov = clamp(md + 0.5, 0, 1); if (cov <= 0) continue;
        var X = (cx2 - ce) / R, Y = (cy2 - ce) / R, Z = a[2] - (n[0] * (X - a[0]) + n[1] * (Y - a[1])) / n[2];
        shadePx(n[0], n[1], n[2], X, Y, Z, M, to, L, Hh, Hv[0], Hv[1], Hv[2]);
        var kk = (i + j * S) * 4, A0 = D[kk + 3] / 255, nA = cov * (1 - A0);
        if (A0 + nA <= 0) continue;
        D[kk] = (D[kk] * A0 + PX[0] * nA) / (A0 + nA); D[kk + 1] = (D[kk + 1] * A0 + PX[1] * nA) / (A0 + nA); D[kk + 2] = (D[kk + 2] * A0 + PX[2] * nA) / (A0 + nA); D[kk + 3] = 255 * (A0 + nA);
      }
    });
    SPG.putImageData(img, 0, 0); g.drawImage(SPR, 0, 0, S, S, x - ce / D0, y - ce / D0, S / D0, S / D0);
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
    M.forEach(function (m) { var a = -0.5 + m.k * 2.4, R = hole + 64 * sc; m.x = clamp(cx + Math.cos(a) * R * 1.7, W * 0.24, W * 0.76); m.y = clamp(cy + Math.sin(a) * R * 0.6, 28, H - 28); m.vx = m.vy = null; m.put = true; place(m); });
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
      p.x = x; p.y = y; p.la += p.lw * dt; p.ax += p.wx * dt * 0.9; p.ay += p.wy * dt * 0.9; p.az += p.wz * dt * 0.6;
      if (tick % 3 === 0 || !p.tr.length) p.tr.push(x, y);
      var rastro = (p.long ? 40 : 20) * 2; while (p.tr.length > rastro) p.tr.splice(0, 2);
    }
  }

  function place(m) { m.el.style.transform = "translate(" + (cv.offsetLeft + m.x - 24).toFixed(1) + "px," + (cv.offsetTop + m.y - 24).toFixed(1) + "px)"; }
  function stepMarks(now, dt) {
    /* a mesma conta dos pontos (corrente + redemoinhos + inércia + ritmo de aceleração), um pouco mais devagar;
       em vez de renascer, o símbolo é empurrado de volta quando se aproxima da foto ou das bordas */
    var V = [
      [cx - hole * 1.6 + Math.sin(now / 3000) * 40 * sc, cy - hole * 0.4, 1],
      [cx + hole * 0.3, cy - hole * 1.5 + Math.cos(now / 2600) * 34 * sc, -1],
      [cx + hole * 1.5 + Math.sin(now / 2200) * 28 * sc, cy + hole * 1.1, 1]
    ];
    var x0 = W * 0.22, x1 = W * 0.78, y0 = 22, y1 = H - 22;
    for (var j = 0; j < M.length; j++) {
      var m = M[j]; if (!m.put) continue;
      if (m.el.matches(":hover") || m.el.matches(":focus-visible") || m.el.getAttribute("aria-expanded") === "true") { m.vx = m.vy = 0; continue; }
      var x = m.x, y = m.y;
      var vx = Math.sin(y / (110 * sc) + now / 1600) * 12 * sc, vy = Math.cos(x / (130 * sc) + now / 1900) * 12 * sc;
      for (var v = 0; v < 3; v++) { var sw = swirl(x, y, V[v][0], V[v][1], 9000 * sc * sc * V[v][2], 90 * sc); vx += sw[0]; vy += sw[1]; }
      var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, keep = hole + 26 * sc;
      if (d < keep + 20) { var k2 = (keep + 20 - d) * 3.2; vx += dx / d * k2; vy += dy / d * k2; }
      if (x < x0) vx += (x0 - x) * 3; if (x > x1) vx -= (x - x1) * 3; if (y < y0) vy += (y0 - y) * 3; if (y > y1) vy -= (y - y1) * 3;
      var ia = 1 - Math.exp(-dt * 1.1), pvx = m.vx == null ? vx : m.vx, pvy = m.vy == null ? vy : m.vy;
      vx = pvx + (vx - pvx) * ia; vy = pvy + (vy - pvy) * ia;
      var spd = Math.hypot(vx, vy), cap = 140 * sc; if (spd > cap) { vx *= cap / spd; vy *= cap / spd; }
      m.vx = vx; m.vy = vy;
      var spf = 0.35 + 1.3 * (0.5 + 0.5 * Math.sin(now / (2600 * (0.8 + 0.35 * m.k)) + m.k * 1.7));
      /* sem dificultar o clique: desacelera à medida que o ponteiro se aproxima */
      var near = 1; if (inside) { var pd = Math.hypot(mx - x, my - y); near = clamp((pd - 24) / 140, 0.06, 1); }
      var f = 0.6 * spf * near; /* um pouco mais devagar que os pontos */
      m.x = clamp(x + vx * dt * f, 16, W - 16); m.y = clamp(y + vy * dt * f, 16, H - 16);
      place(m);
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
    for (var i = 0; i < N; i++) {
      var q = P[i], z = q.size * sizeF(q) * sc, esc = dark(), c = tone(q.c, esc ? 1 - (q.long ? 0.85 : 0.8) * q.K : 0.05); /* no claro, quase a cor cheia; a entrada é por transparência, sem pontos brancos no caminho */
      g.globalAlpha = esc ? 1 : q.K;
      var el = reduce ? 0.4 : 0.1 + 0.6 * (0.5 + 0.5 * Math.sin(NOW / 1000 * q.lf2 + q.lp)) /* foco perto da borda */, Lq = nrm([Math.cos(q.la), Math.sin(q.la), el]), R3 = Math.max(0.8, z * 1.15);
      if (q.sh === 0) sphere3(q.x, q.y, R3, c, Lq, rmat(q.ax * 0.6, q.ay * 0.6, q.az * 0.4), q.to); /* a esfera também gira, levando a textura junto */
      else if (q.sh === 1) solid3(CUBE, q.x, q.y, R3 * 0.72, -0.62 + q.ax * 0.15, 0.78 + q.ay * 0.4, q.az * 0.5, c, Lq, q.to);
      else solid3(OCT, q.x, q.y, R3 * 1.05, 0.5, q.ay * 0.6, 0.2, c, Lq, q.to);
    }
    g.globalAlpha = 1;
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
    if (!reduce && dt) { step(now, dt); stepMarks(now, dt); }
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
  /* janela da foto pessoal: <dialog> nativo (prende o foco, fecha com Esc, no botão ou fora da foto) */
  var en = (document.documentElement.lang || "").slice(0, 2) === "en", dlg = null;
  function openPhoto(btn) {
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "pf-dlg";
      dlg.innerHTML = '<figure class="pf-dlg__fig"><img class="pf-dlg__img" alt=""><figcaption class="pf-dlg__cap"></figcaption></figure>' +
        '<button type="button" class="pf-dlg__x" aria-label="' + (en ? "Close photo" : "Fechar foto") + '"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
      document.body.appendChild(dlg);
      dlg.querySelector(".pf-dlg__x").addEventListener("click", function () { dlg.close(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener("close", function () { document.documentElement.classList.remove("pf-open"); M.forEach(function (m) { m.el.setAttribute("aria-expanded", "false"); }); kick(); });
    }
    var im = dlg.querySelector(".pf-dlg__img"), cap = btn.getAttribute("data-foto-cap") || "";
    im.src = btn.getAttribute("data-foto"); im.alt = btn.getAttribute("data-foto-alt") || "";
    im.width = +btn.getAttribute("data-foto-w") || 0; im.height = +btn.getAttribute("data-foto-h") || 0;
    dlg.querySelector(".pf-dlg__cap").textContent = cap; dlg.setAttribute("aria-label", cap || (en ? "Personal photo" : "Foto pessoal"));
    btn.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("pf-open");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  M.forEach(function (m) { m.el.setAttribute("aria-expanded", "false"); m.el.addEventListener("click", function () { openPhoto(m.el); }); });

  var img = host.querySelector(".portrait__img");
  function start() { ready = false; size(); kick(); }
  if (img.complete) start(); else img.addEventListener("load", start);
  start();
})();
