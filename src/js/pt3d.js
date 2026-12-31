/* Pontos de dados — a configuração única do site inteiro (hero da página inicial, área da foto e linha do tempo da Sobre,
   topo dos cases e página 404), com os valores de cada tema:
   · forma: todo ponto é uma esfera, calculada pixel a pixel, com a borda suavizada;
   · cor: as escadas de índigo, teal e lima (TONS), quatro tons de cada por tema;
   · luz: dois focos parados, um teal pela esquerda e um lima pela direita, com uma faixa de sombra no próprio tom entre eles;
   · acetinado: um reflexo inclinado por cima, a 70% no tema claro e a 35% no escuro (acet);
   · rastro: tracejado e pouco saturado. */
(function () {
  "use strict";
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function rgb2hsl(c) { var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2; if (mx !== mn) { var d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hue(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }
  function hsl2rgb(h, s, l) { if (s <= 0) return [l * 255, l * 255, l * 255]; var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; return [hue(p, q, h + 1 / 3) * 255, hue(p, q, h) * 255, hue(p, q, h - 1 / 3) * 255]; }
  /* as três escadas de cor, do tom mais escuro ao mais claro (sete degraus); cada degrau tem a versão do tema claro (l) e a do escuro (d) */
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function escada(a, b, da, db) { var o = []; for (var q = 0; q < 7; q++) o.push({ l: mix(a, b, q / 6), d: mix(da, db, q / 6) }); return o; }
  var ESCADAS = [
    escada([49, 58, 153], [150, 165, 235], [78, 94, 179], [224, 228, 247]),
    escada([3, 112, 105], [40, 180, 168], [6, 135, 128], [194, 243, 238]),
    escada([84, 101, 0], [160, 184, 20], [143, 167, 37], [225, 240, 186])
  ];
  /* os quatro tons usados nos pontos: os mais fechados no tema claro, os mais abertos no escuro, sempre longe da cor da página */
  var TONS = ESCADAS.map(function (e) { return [0, 1, 2, 3].map(function (n) { return { l: e[n].l, d: e[n + 3].d }; }); });
  /* cor de um ponto pronta para desenhar: o tom do tema, puxado w (0 a 1) em direção à cor da página */
  function cor(t, w, dk) { return mix(dk ? t.d : t.l, dk ? [22, 26, 44] : [239, 239, 243], w); }
  /* reforço de saturação: quase inteiro no tema escuro, para as cores ficarem vivas; baixo no claro, para combinar com o acetinado */
  var VIVA = 1;
  function tema(dk) { VIVA = dk ? 0.85 : 0.25; }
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
    var v = o[i], m = o[i + 2], c = tint(v < 0 ? [H[0], H[1], H[2] * (1 + v * 0.26)] : H, v * 0.85, o[i + 1]);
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
    tema(dk); var H = base(c, dk), R = r * dpr;
    if (R < 1.4) { luz(0, 0, 1, F1, 0); var o0 = pinta(H, F1, 0); g.fillStyle = "rgb(" + (o0[0] | 0) + "," + (o0[1] | 0) + "," + (o0[2] | 0) + ")"; g.beginPath(); g.arc(x, y, Math.max(0.5, r), 0, 6.2832); g.fill(); return; }
    var M = mapa(Math.round(R * 8)), S = M.S, a = M.a, aux = sprite(S), D = aux.img.data, h = H[0], h1 = h + 1 / 3, h3 = h - 1 / 3;
    for (var k = 0, n = 0, N = S * S * 7; n < N; n += 7, k += 4) {
      if (!a[n + 6]) { D[k + 3] = 0; continue; } /* fora da esfera */
      /* o mesmo cálculo de pinta() e tint(), escrito aqui sem criar listas: roda milhares de vezes por quadro */
      var v = a[n], m = a[n + 2], s = H[1], l = H[2], cr, cg, cb;
      if (v >= 0) { v *= 0.85; l += (0.86 - l) * v * 0.3; s += v * 0.06 * VIVA; }
      else { l *= 1 + v * 0.26; v *= 0.85; l *= 1 + v * 0.14; s -= v * 0.08 * VIVA; }
      s = clamp(s, 0, 1); l = clamp(l + (0.96 - l) * a[n + 1] * 0.55, 0, 1);
      if (s <= 0) cr = cg = cb = l * 255;
      else { var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; cr = hue(p, q, h1) * 255; cg = hue(p, q, h) * 255; cb = hue(p, q, h3) * 255; }
      D[k] = cr + (a[n + 3] - cr) * m; D[k + 1] = cg + (a[n + 4] - cg) * m; D[k + 2] = cb + (a[n + 5] - cb) * m; D[k + 3] = 255 * a[n + 6];
    }
    aux.g.putImageData(aux.img, 0, 0); g.drawImage(aux.cv, x - S / 2 / dpr, y - S / 2 / dpr, S / dpr, S / dpr);
  }
  /* só a esfera com os dois focos: x, y = centro; z = raio do círculo equivalente (em pixels do canvas); c = cor; dk = tema escuro */
  function draw(g, dpr, x, y, z, c, dk) { sphere(g, dpr, x, y, Math.max(0.6, z * 1.15), c, dk); }
  /* acetinado: opacidade em cada tema (menor no escuro, porque o reflexo branco deixa as cores opacas) e paradas do degradê de uma cor */
  function acet(dk) { return dk ? 0.35 : 0.7; }
  function paradas(c, dk) {
    var B = [255, 255, 255], P = [0, 0, 0];
    return dk ? [[0, mix(c, B, 0.4)], [0.47, mix(c, B, 0.14)], [0.53, c], [1, mix(c, P, 0.14)]] /* no escuro o reflexo precisa de mais contraste para aparecer */
      : [[0, mix(c, B, 0.28)], [0.47, mix(c, B, 0.09)], [0.53, c], [1, mix(c, P, 0.07)]];
  }
  function css(c) { return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")"; }
  /* o ponto completo: a esfera com os dois focos e, por cima, o acetinado. Respeita o globalAlpha de quem chama */
  function ponto(g, dpr, x, y, z, c, dk) {
    var a = g.globalAlpha, R = Math.max(0.6, z * 1.15), f; sphere(g, dpr, x, y, R, c, dk);
    if (R < 1) f = css(c); else { f = g.createLinearGradient(x - R, y - R, x + 0.2 * R, y + R); paradas(c, dk).forEach(function (s) { f.addColorStop(s[0], css(s[1])); }); }
    g.globalAlpha = a * acet(dk); g.fillStyle = f; g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill(); g.globalAlpha = a;
  }
  /* barra ou bloco com a mesma luz das esferas: iluminado como um cilindro em pé, com o teal na borda esquerda e o lima na direita.
     x, y = canto de cima, à esquerda; a, b = largura e altura; r = raio dos cantos; rot = giro da forma, em graus (a luz não gira junto) */
  function barra(g, x, y, a, b, r, c, dk, rot) {
    tema(dk); var H = base(c, dk), t = (rot || 0) * Math.PI / 180, cx = x + a / 2, m = (Math.abs(a * Math.cos(t)) + Math.abs(b * Math.sin(t))) / 2, gr = g.createLinearGradient(cx - m, 0, cx + m, 0);
    for (var i = 0; i <= 8; i++) { var u = i / 4 - 1; luz(u, 0, Math.sqrt(1 - u * u), F1, 0); var o = pinta(H, F1, 0); gr.addColorStop(i / 8, "rgb(" + Math.round(o[0]) + "," + Math.round(o[1]) + "," + Math.round(o[2]) + ")"); }
    r = Math.min(r, a / 2, b / 2); g.save();
    if (t) { g.translate(cx, y + b / 2); g.rotate(t); g.translate(-cx, -y - b / 2); }
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + a, y, x + a, y + b, r); g.arcTo(x + a, y + b, x, y + b, r); g.arcTo(x, y + b, x, y, r); g.arcTo(x, y, x + a, y, r); g.closePath();
    g.restore(); g.fillStyle = gr; g.fill();
  }
  /* rastro: tracejado, num tom claro no escuro e escuro no claro, pouco saturado; cada ponto tem a sua intensidade (6% a 40%) */
  var TRAIL_DASH = [5, 4];
  function trailAlpha(i) { return 0.06 + 0.34 * Math.pow(((i + 1) * 0.6180339887) % 1, 1.4); }
  window.mvPt3D = { ESCADAS: ESCADAS, TONS: TONS, cor: cor, acet: acet, paradas: paradas, luz: draw, ponto: ponto, barra: barra, trailAlpha: trailAlpha, TRAIL_DASH: TRAIL_DASH };
})();
