/* Pontos de dados em 3D — um só desenho para o site inteiro (hero da página inicial, área da foto e linha do tempo da Sobre,
   topo dos cases e página 404). Todo ponto de dados é uma esfera. A luz é a mesma para todos: dois focos parados, um teal pela esquerda e um lima pela direita, que
   tingem as bordas; entre eles fica uma faixa de sombra no próprio tom da cor. A esfera é calculada pixel a pixel, com a
   borda suavizada. Também guarda o estilo dos rastros, igual em todo o site. */
(function () {
  "use strict";
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function rgb2hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2; if (mx !== mn) { var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hue(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  function hsl2rgb(h, s, l) { if (s <= 0) return [l * 255, l * 255, l * 255]; var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255]; }
  /* intensidade do efeito, de 0 a 1 (1 = normal): TOM, quanto a cor dos focos tinge; VIVA, o reforço de saturação.
     O hero baixa as duas na síntese, para os pontos conversarem com as formas planas das etapas seguintes */
  var TOM = 1, VIVA = 1;
  function forca(t, v) { TOM = t; VIVA = v; }
  /* cor de base ajustada ao tema; no escuro, cores cheias, sem lavar para o branco */
  function base(c, dk) { var H = rgb2hsl(c); if (dk) { H[1] = Math.min(1, H[1] * (1 + 0.25 * VIVA) + 0.08 * VIVA); H[2] = Math.min(H[2], 0.72); } return H; }
  /* v: -1 sombra .. 0 cor do ponto .. +1 luz; sp: reflexo. A mesma iluminação nos dois temas */
  function tint(H, v, sp) {
    var s = H[1], l = H[2];
    if (v >= 0) { l = l + (0.86 - l) * v * 0.3; s = Math.min(1, s + v * 0.06 * VIVA); }
    else { l = l * (1 + v * 0.14); s = Math.min(1, s - v * 0.08 * VIVA); }
    l = l + (0.96 - l) * sp * 0.55;
    return hsl2rgb(H[0], clamp(s, 0, 1), clamp(l, 0, 1));
  }
  /* os dois focos de luz, iguais para todos os pontos: direção (d), meio caminho até quem olha (h), força e cor */
  function foco(x, y, z, k, c) { var d = nrm([x, y, z]); return { d: d, h: nrm([d[0], d[1], d[2] + 1]), k: k, c: c }; }
  var FOCOS = [foco(-0.95, -0.35, 0.25, 0.95, [40, 224, 210]), foco(0.95, 0.35, 0.25, 0.95, [206, 240, 60])];
  /* o que a luz faz numa face ou pixel virado para (nx, ny, nz), sem depender da cor do ponto:
     grava em o[i..] luz ou sombra (-1 a 1), reflexo, quanto tinge e a cor que tinge */
  function luz(nx, ny, nz, o, i) {
    var w = 0, sp = 0, cr = 0, cg = 0, cb = 0, ct = 0;
    for (var n = 0; n < 2; n++) {
      var F = FOCOS[n], nl = nx * F.d[0] + ny * F.d[1] + nz * F.d[2], u = (nl + 0.05) / 1.05, e = 0; if (u <= 0) continue;
      if (nl > 0) { var h = nx * F.h[0] + ny * F.h[1] + nz * F.h[2]; e = h > 0 ? Math.pow(h, 18) * 0.42 * F.k : 0; }
      var k = u * u * 0.42 * F.k + e * 0.5; w += u * F.k; sp += e; cr += F.c[0] * k; cg += F.c[1] * k; cb += F.c[2] * k; ct += k;
    }
    o[i] = clamp(w * 1.55 - 0.85, -1, 1); o[i + 1] = Math.min(1, sp) * 0.7; o[i + 2] = Math.min(0.62, ct);
    o[i + 3] = ct ? cr / ct : 0; o[i + 4] = ct ? cg / ct : 0; o[i + 5] = ct ? cb / ct : 0;
  }
  /* cor final: sombra e luz no tom do ponto, e por cima a cor dos focos */
  function pinta(H, o, i) {
    var v = o[i], m = o[i + 2] * TOM, c = tint(v < 0 ? [H[0], H[1], H[2] * (1 + v * 0.26)] : H, v * 0.85, o[i + 1]);
    return [c[0] + (o[i + 3] - c[0]) * m, c[1] + (o[i + 4] - c[1]) * m, c[2] + (o[i + 5] - c[2]) * m];
  }
  /* como os focos não mudam, a luz da esfera é calculada uma vez por tamanho (de 1/8 em 1/8 de pixel) e reaproveitada */
  var MAPA = new Map();
  function mapa(q) {
    var o = MAPA.get(q); if (o) return o;
    var R = q / 8, S = Math.ceil(R * 2) + 2, ce = S / 2, a = new Float32Array(S * S * 7), k = 0;
    for (var j = 0; j < S; j++) for (var i = 0; i < S; i++, k += 7) {
      var dx = (i + 0.5 - ce) / R, dy = (j + 0.5 - ce) / R, d = Math.sqrt(dx * dx + dy * dy), cov = clamp((1 - d) * R + 0.5, 0, 1); if (!cov) continue;
      if (d > 1) { dx /= d; dy /= d; d = 1; }
      luz(dx, dy, Math.sqrt(1 - d * d), a, k); a[k + 6] = cov;
    }
    if (MAPA.size > 160) MAPA.clear();
    MAPA.set(q, o = { S: S, a: a }); return o;
  }
  /* uma tela auxiliar por tamanho de esfera, reaproveitada a cada quadro */
  var SPR = {};
  function sprite(S) {
    var o = SPR[S]; if (o) return o;
    var cv = document.createElement("canvas"); cv.width = cv.height = S; var g = cv.getContext("2d");
    return SPR[S] = { cv: cv, g: g, img: g.createImageData(S, S) };
  }

  var F1 = new Float32Array(6);
  function sphere(g, dpr, x, y, r, c, dk) {
    var H = base(c, dk), R = r * dpr;
    if (R < 1.4) { luz(0, 0, 1, F1, 0); var o0 = pinta(H, F1, 0); g.fillStyle = "rgb(" + (o0[0] | 0) + "," + (o0[1] | 0) + "," + (o0[2] | 0) + ")"; g.beginPath(); g.arc(x, y, Math.max(0.5, r), 0, 6.2832); g.fill(); return; }
    var M = mapa(Math.round(R * 8)), S = M.S, a = M.a, aux = sprite(S), D = aux.img.data, h = H[0], h1 = h + 1 / 3, h3 = h - 1 / 3;
    for (var k = 0, n = 0, N = S * S * 7; n < N; n += 7, k += 4) {
      if (!a[n + 6]) { D[k + 3] = 0; continue; } /* fora da esfera */
      /* o mesmo cálculo de pinta() e tint(), escrito aqui sem criar listas: roda milhares de vezes por quadro */
      var v = a[n], m = a[n + 2] * TOM, s = H[1], l = H[2], cr, cg, cb;
      if (v >= 0) { v *= 0.85; l += (0.86 - l) * v * 0.3; s += v * 0.06 * VIVA; }
      else { l *= 1 + v * 0.26; v *= 0.85; l *= 1 + v * 0.14; s -= v * 0.08 * VIVA; }
      s = clamp(s, 0, 1); l = clamp(l + (0.96 - l) * a[n + 1] * 0.55, 0, 1);
      if (s <= 0) cr = cg = cb = l * 255;
      else { var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; cr = hue(p, q, h1) * 255; cg = hue(p, q, h) * 255; cb = hue(p, q, h3) * 255; }
      D[k] = cr + (a[n + 3] - cr) * m; D[k + 1] = cg + (a[n + 4] - cg) * m; D[k + 2] = cb + (a[n + 5] - cb) * m; D[k + 3] = 255 * a[n + 6];
    }
    aux.g.putImageData(aux.img, 0, 0); g.drawImage(aux.cv, x - S / 2 / dpr, y - S / 2 / dpr, S / dpr, S / dpr);
  }
  /* desenha um ponto: x, y = centro; z = raio do círculo equivalente (em pixels do canvas); c = cor; dk = tema escuro */
  function draw(g, dpr, x, y, z, c, dk) { sphere(g, dpr, x, y, Math.max(0.6, z * 1.15), c, dk); }
  /* barra ou bloco com a mesma luz das esferas: iluminado como um cilindro em pé, com o teal na borda esquerda e o lima na direita.
     x, y = canto de cima, à esquerda; a, b = largura e altura; r = raio dos cantos; rot = giro da forma, em graus (a luz não gira junto) */
  function barra(g, x, y, a, b, r, c, dk, rot) {
    var H = base(c, dk), t = (rot || 0) * Math.PI / 180, cx = x + a / 2, m = (Math.abs(a * Math.cos(t)) + Math.abs(b * Math.sin(t))) / 2, gr = g.createLinearGradient(cx - m, 0, cx + m, 0);
    for (var i = 0; i <= 8; i++) { var u = i / 4 - 1; luz(u, 0, Math.sqrt(1 - u * u), F1, 0); var o = pinta(H, F1, 0); gr.addColorStop(i / 8, "rgb(" + Math.round(o[0]) + "," + Math.round(o[1]) + "," + Math.round(o[2]) + ")"); }
    r = Math.min(r, a / 2, b / 2); g.save();
    if (t) { g.translate(cx, y + b / 2); g.rotate(t); g.translate(-cx, -y - b / 2); }
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + a, y, x + a, y + b, r); g.arcTo(x + a, y + b, x, y + b, r); g.arcTo(x, y + b, x, y, r); g.arcTo(x, y, x + a, y, r); g.closePath();
    g.restore(); g.fillStyle = gr; g.fill();
  }
  /* rastro: tracejado, num tom claro no escuro e escuro no claro, pouco saturado; cada ponto tem a sua intensidade (6% a 40%) */
  var TRAIL_DASH = [5, 4];
  function trailAlpha(i) { return 0.06 + 0.34 * Math.pow(((i + 1) * 0.6180339887) % 1, 1.4); }
  /* tema claro: clareia os tons médios de uma escada de cor. f = posição na escada, de 0 (o mais escuro, que não muda) a 1 (o mais claro) */
  function meio(c, f) { var w = 0.08 * Math.sin(Math.PI * 0.8 * Math.min(1, f)); return [c[0] + (255 - c[0]) * w, c[1] + (255 - c[1]) * w, c[2] + (255 - c[2]) * w]; }
  window.mvPt3D = { forca: forca, draw: draw, barra: barra, meio: meio, trailAlpha: trailAlpha, TRAIL_DASH: TRAIL_DASH };
})();
