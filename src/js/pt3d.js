/* Pontos de dados em 3D — um só desenho para o site inteiro (hero da página inicial, área da foto e linha do tempo da Sobre).
   Esferas, cubos e octaedros que giram no próprio eixo; cada ponto tem a própria luz, com o foco perto da borda, girando em
   volta da peça e indo do centro à borda; luz e sombra ficam no próprio tom da cor (sem misturar branco ou preto), e a
   esfera é calculada pixel a pixel, com a borda suavizada. Também guarda o estilo dos rastros, igual em todo o site. */
(function () {
  "use strict";
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var CUBE = { v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], f: [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]] };
  var OCT = { v: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], f: [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]] };
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function rot3(q, ax, ay, az) { var x = q[0], y = q[1], z = q[2], c, s, t; c = Math.cos(ax); s = Math.sin(ax); t = y * c - z * s; z = y * s + z * c; y = t; c = Math.cos(ay); s = Math.sin(ay); t = x * c + z * s; z = -x * s + z * c; x = t; c = Math.cos(az); s = Math.sin(az); t = x * c - y * s; y = x * s + y * c; x = t; return [x, y, z]; }
  function rgb2hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2; if (mx !== mn) { var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hue(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  function hsl2rgb(h, s, l) { if (s <= 0) return [l * 255, l * 255, l * 255]; var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255]; }
  /* cor de base ajustada ao tema; no escuro, cores cheias, sem lavar para o branco */
  function base(c, dk) { var H = rgb2hsl(c); if (dk) { H[1] = Math.min(1, H[1] * 1.25 + 0.08); H[2] = Math.min(H[2], 0.72); } return H; }
  /* v: -1 sombra .. 0 cor do ponto .. +1 luz; sp: reflexo. A mesma iluminação nos dois temas */
  function tint(H, v, sp) {
    var s = H[1], l = H[2];
    if (v >= 0) { l = l + (0.86 - l) * v * 0.3; s = Math.min(1, s + v * 0.06); }
    else { l = l * (1 + v * 0.14); s = Math.min(1, s - v * 0.08); }
    l = l + (0.96 - l) * sp * 0.55;
    return hsl2rgb(H[0], clamp(s, 0, 1), clamp(l, 0, 1));
  }
  /* iluminação sutil: luz e sombra a 70%, brilho a 60% */
  function lit(H, nx, ny, nz, L, Hv) {
    var nl = nx * L[0] + ny * L[1] + nz * L[2], sp = 0;
    if (nl > 0) { sp = nx * Hv[0] + ny * Hv[1] + nz * Hv[2]; sp = sp > 0 ? Math.pow(sp, 18) * 0.42 : 0; }
    return tint(H, clamp((nl + 0.25) / 1.25 * 1.3 - 0.55, -1, 1) * 0.7, sp * 0.6);
  }
  /* uma tela auxiliar por tamanho de esfera, reaproveitada a cada quadro */
  var SPR = {};
  function sprite(S) {
    var o = SPR[S]; if (o) return o;
    var cv = document.createElement("canvas"); cv.width = cv.height = S; var g = cv.getContext("2d");
    return SPR[S] = { cv: cv, g: g, img: g.createImageData(S, S) };
  }

  /* estado 3D de um ponto: giro e luz próprios */
  function init(p) { var R = Math.random; p.ax = R() * 6.28; p.ay = R() * 6.28; p.az = R() * 6.28; p.wx = (R() - 0.5) * 2; p.wy = (R() - 0.5) * 2; p.wz = (R() - 0.5) * 2; p.la = R() * 6.2832; p.lw = (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.9); p.lf2 = 0.6 + R() * 0.8; p.lp = R() * 6.28; return p; }
  function step(p, dt) { p.la += p.lw * dt; p.ax += p.wx * dt * 0.9; p.ay += p.wy * dt * 0.9; p.az += p.wz * dt * 0.6; }
  function light(p, now, reduce) { var el = reduce ? 0.4 : 0.1 + 0.6 * (0.5 + 0.5 * Math.sin(now / 1000 * p.lf2 + p.lp)), L = nrm([Math.cos(p.la), Math.sin(p.la), el]), hx = L[0], hy = L[1], hz = L[2] + 1, hl = Math.hypot(hx, hy, hz); return [L, [hx / hl, hy / hl, hz / hl]]; }

  function sphere(g, dpr, x, y, r, c, LL, dk) {
    var H = base(c, dk), R = r * dpr, L = LL[0], Hv = LL[1];
    if (R < 1.4) { var o0 = lit(H, 0, 0, 1, L, Hv); g.fillStyle = "rgb(" + (o0[0] | 0) + "," + (o0[1] | 0) + "," + (o0[2] | 0) + ")"; g.beginPath(); g.arc(x, y, Math.max(0.5, r), 0, 6.2832); g.fill(); return; }
    var S = Math.ceil(R * 2) + 2, ce = S / 2, aux = sprite(S), D = aux.img.data, h = H[0], h1 = h + 1 / 3, h3 = h - 1 / 3, far = (1 + 0.5 / R) * (1 + 0.5 / R), k = 0;
    for (var j = 0; j < S; j++) {
      var dy0 = (j + 0.5 - ce) / R;
      for (var i = 0; i < S; i++, k += 4) {
        var dx = (i + 0.5 - ce) / R, dy = dy0, d2 = dx * dx + dy * dy;
        if (d2 >= far) { D[k + 3] = 0; continue; } /* fora da esfera */
        var d = Math.sqrt(d2), cov = clamp((1 - d) * R + 0.5, 0, 1);
        if (d > 1) { dx /= d; dy /= d; d2 = 1; }
        /* o mesmo cálculo de lit() e tint(), escrito aqui sem criar listas: roda milhares de vezes por quadro */
        var nz = Math.sqrt(1 - d2), nl = dx * L[0] + dy * L[1] + nz * L[2], sp = 0, s = H[1], l = H[2];
        if (nl > 0) { sp = dx * Hv[0] + dy * Hv[1] + nz * Hv[2]; sp = sp > 0 ? Math.pow(sp, 18) * 0.42 : 0; }
        var v = clamp((nl + 0.25) / 1.25 * 1.3 - 0.55, -1, 1) * 0.7;
        if (v >= 0) { l = l + (0.86 - l) * v * 0.3; s = s + v * 0.06; }
        else { l = l * (1 + v * 0.14); s = s - v * 0.08; }
        l = clamp(l + (0.96 - l) * (sp * 0.6) * 0.55, 0, 1); s = clamp(s, 0, 1);
        if (s <= 0) D[k] = D[k + 1] = D[k + 2] = l * 255;
        else { var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; D[k] = hue(p, q, h1) * 255; D[k + 1] = hue(p, q, h) * 255; D[k + 2] = hue(p, q, h3) * 255; }
        D[k + 3] = 255 * cov;
      }
    }
    aux.g.putImageData(aux.img, 0, 0); g.drawImage(aux.cv, x - ce / dpr, y - ce / dpr, S / dpr, S / dpr);
  }
  function solid(g, S0, x, y, r, ax, ay, az, c, LL, dk) {
    var Vt = S0.v.map(function (q) { return rot3(q, ax, ay, az); }), H = base(c, dk);
    var F = S0.f.map(function (f) { var a = Vt[f[0]], b = Vt[f[1]], d = Vt[f[2]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], z = 0; f.forEach(function (k) { z += Vt[k][2]; }); return { f: f, n: nrm([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]), z: z / f.length }; });
    F.sort(function (a, b) { return a.z - b.z; });
    F.forEach(function (fc) {
      var n = fc.n; if (n[2] <= 0) return;
      var o = lit(H, n[0], n[1], n[2], LL[0], LL[1]), cs = "rgb(" + Math.round(o[0]) + "," + Math.round(o[1]) + "," + Math.round(o[2]) + ")";
      g.beginPath(); fc.f.forEach(function (i, j) { var q = Vt[i]; if (j) g.lineTo(x + q[0] * r, y + q[1] * r); else g.moveTo(x + q[0] * r, y + q[1] * r); }); g.closePath();
      g.fillStyle = cs; g.fill(); g.strokeStyle = cs; g.lineWidth = 0.5; g.stroke();
    });
  }
  /* desenha um ponto: sh 0 esfera, 1 cubo, 2 octaedro; z = raio do círculo equivalente (em pixels do canvas) */
  function draw(g, dpr, p, x, y, z, sh, c, now, dk, reduce) {
    var LL = light(p, now, reduce), R3 = Math.max(0.6, z * 1.15);
    if (sh === 0) sphere(g, dpr, x, y, R3, c, LL, dk);
    else if (sh === 1) solid(g, CUBE, x, y, R3 * 0.72, -0.62 + p.ax * 0.15, 0.78 + p.ay * 0.4, p.az * 0.5, c, LL, dk);
    else solid(g, OCT, x, y, R3 * 1.05, 0.5, p.ay * 0.6, 0.2, c, LL, dk);
  }
  /* formato de cada ponto: mesma proporção em todo o site (a maioria esferas) */
  function shapeOf(u) { return u < 0.85 ? 0 : u < 0.93 ? 1 : 2; }
  /* rastro: tracejado, num tom claro no escuro e escuro no claro, pouco saturado; cada ponto tem a sua intensidade (6% a 40%) */
  var TRAIL_DASH = [5, 4];
  function trailAlpha(i) { return 0.06 + 0.34 * Math.pow(((i + 1) * 0.6180339887) % 1, 1.4); }
  window.mvPt3D = { init: init, step: step, draw: draw, shapeOf: shapeOf, trailAlpha: trailAlpha, TRAIL_DASH: TRAIL_DASH };
})();
