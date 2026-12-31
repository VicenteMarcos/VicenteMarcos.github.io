/* Cases e página 404 · pontos de dados no topo da página: os mesmos pontos 3D do hero e da Sobre (pt3d.js), com a mesma luz, giro,
   movimento lento e rastro tracejado. Posições, tamanhos e formatos vêm do desenho em SVG que já está na página
   (e que continua valendo se o script não carregar). Sobre o título e o texto, os pontos ficam mais fracos, para não atrapalhar a leitura.
   Só decorativo (aria-hidden). Com "Pausar animações" ou prefers-reduced-motion, fica parado. */
(function () {
  "use strict";
  var svg = document.querySelector("svg.field--head,svg.field--nf"), PT = window.mvPt3D;
  if (!svg || !PT) return;
  var head = svg.parentNode, VB = svg.viewBox.baseVal, VW = VB.width, VH = VB.height, NF = svg.classList.contains("field--nf"), cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return;
  function dark() { return window.mvPrefs ? !!window.mvPrefs.dark() : document.documentElement.getAttribute("data-theme") === "dark"; }
  function still() { return window.mvPrefs ? window.mvPrefs.reduce() : matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  /* as mesmas três famílias de cor da Sobre (índigo, teal, lima): [claro de, claro até, escuro de, escuro até] */
  var FAM = [
    [[49, 58, 153], [122, 134, 214], [78, 94, 179], [224, 228, 247]],
    [[3, 112, 105], [24, 154, 144], [6, 135, 128], [194, 243, 238]],
    [[84, 101, 0], [136, 158, 12], [143, 167, 37], [225, 240, 186]]
  ];
  /* família de um ponto sem classe de cor (404): pelo tom do preenchimento */
  function fam(k, h) { if (/fx-o/.test(k)) return 1; if (/fx-f/.test(k)) return 2; var m = /^#(..)(..)(..)$/.exec(h || ""); if (!m) return 0; var c = [1, 2, 3].map(function (i) { return parseInt(m[i], 16); }); return c[2] >= c[1] && c[2] > c[0] + 12 && c[1] - c[0] < 40 ? 0 : c[2] < c[0] ? 2 : 1; }
  var seed = 41; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var P = [].map.call(svg.querySelectorAll("circle,rect"), function (e) {
    var a = function (n) { return +e.getAttribute(n) || 0; }, k = e.getAttribute("class") || "", ball = e.tagName === "circle", w = a("width"),
      sh = ball ? 0 : /rotate\(45/.test(e.getAttribute("transform") || "") ? 2 : 1;
    var p = { x: ball ? a("cx") : a("x") + w / 2, y: ball ? a("cy") : a("y") + w / 2, sh: sh,
      /* z que dá, no desenho 3D, o mesmo tamanho da forma plana */
      z: (ball ? a("r") : sh === 2 ? w * 0.707 / 1.05 : w / 2 / 0.72) / 1.15, r: ball ? a("r") : w * 0.6,
      f: FAM[fam(k, e.getAttribute("fill"))], q: Math.floor(rnd() * 6) / 6, op: a("fill-opacity") || 1, /* transparência própria de cada ponto, a do desenho original */
      a: 12 + rnd() * 12, u: 0.45 + rnd() * 0.35, v: 0.35 + rnd() * 0.3, i: rnd() * 6.283, j: rnd() * 6.283 };
    return PT.init(p) || p;
  });
  cv.className = "field " + (NF ? "field--nf" : "field--head") + " field--3d"; cv.setAttribute("aria-hidden", "true"); svg.replaceWith(cv);

  var W = 0, H = 0, S = 1, ox = 0, oy = 0, D = 1, T = [], V = P, raf = 0, vis = true, last = 0, clock = 0;
  function size() {
    W = cv.offsetWidth; H = cv.offsetHeight; if (!W || !H) return;
    D = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    S = Math.max(W / VW, H / VH); ox = (W - VW * S) / 2; oy = (H - VH * S) / 2; /* mesmo encaixe do SVG (slice) */
    V = P.filter(function (p) { var x = p.x * S + ox, y = p.y * S + oy; return x > 0 && x < W && y > 0 && y < H; }); /* os que o encaixe deixa de fora continuam de fora */
    /* onde há texto, linha por linha */
    var b = cv.getBoundingClientRect(); T = [];
    head.querySelectorAll("h1,p,a,dt,dd").forEach(function (e) { var n = document.createRange(); n.selectNodeContents(e); [].forEach.call(n.getClientRects(), function (c) { if (c.width && c.right > b.left) T.push([c.left - b.left, c.top - b.top, c.right - b.left, c.bottom - b.top]); }); });
  }
  /* mantém o ponto inteiro dentro da tela de desenho, freando perto da borda em vez de bater nela */
  function dentro(v, a, b) { var f = 18; if (v > b - f) return b - f + f * (1 - Math.exp(-(v - b + f) / f)); if (v < a + f) return a + f - f * (1 - Math.exp(-(a + f - v) / f)); return v; }
  function px(p, t) { var m = p.r * S * 1.5 + 2; return dentro(p.x * S + ox + p.a * Math.sin(t * p.u + p.i) + p.a * 0.35 * Math.sin(t * p.u * 2.3 + p.j), m, W - m); }
  function py(p, t) { var m = p.r * S * 1.5 + 2; return dentro(p.y * S + oy + p.a * Math.cos(t * p.v + p.j) + p.a * 0.35 * Math.cos(t * p.v * 2.1 + p.i), m, H - m); }
  function clear(x, y, r) { /* 1 longe do texto, 0,4 sobre ele */
    var d = 1e9; for (var i = 0; i < T.length; i++) { var c = T[i]; d = Math.min(d, Math.hypot(Math.max(c[0] - x, 0, x - c[2]), Math.max(c[1] - y, 0, y - c[3]))); }
    return lerp(0.4, 1, cl((d - r) / 24));
  }
  function draw(now, reduce) {
    var dk = dark(), bg = dk ? [22, 26, 44] : [239, 239, 243], w = dk ? 0.15 : 0.05;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    V.forEach(function (p) {
      var a = p.f[dk ? 2 : 0], b = p.f[dk ? 3 : 1]; p.c = [0, 1, 2].map(function (i) { return lerp(a[i], b[i], p.q); });
      p.X = px(p, clock); p.Y = py(p, clock); p.o = p.op * clear(p.X, p.Y, p.r * S);
    });
    if (!reduce) V.forEach(function (p, n) { /* rastro igual ao da Sobre: tracejado, pouco saturado */
      var ik = dk ? [236, 238, 246] : [22, 26, 44], t = p.c.map(function (v, i) { return lerp(v, ik[i], 0.45); }), gy = 0.299 * t[0] + 0.587 * t[1] + 0.114 * t[2],
        s = t.map(function (v) { return Math.round(lerp(v, gy, 0.75)); }).join(","), len = lerp(1.2, 2.6, cl(p.r / 9)), x0 = px(p, clock - len), y0 = py(p, clock - len);
      var gr = g.createLinearGradient(x0, y0, p.X, p.Y); gr.addColorStop(0, "rgba(" + s + ",0)"); gr.addColorStop(1, "rgba(" + s + "," + (PT.trailAlpha(n) * p.o).toFixed(3) + ")");
      g.strokeStyle = gr; g.lineWidth = Math.max(0.1, Math.min(0.8, p.r * 0.15)); g.setLineDash(PT.TRAIL_DASH); g.beginPath(); g.moveTo(x0, y0);
      for (var k = 1; k <= 14; k++) { var q = clock - len * (1 - k / 14); g.lineTo(px(p, q), py(p, q)); }
      g.stroke(); g.setLineDash([]);
    });
    V.forEach(function (p) {
      g.globalAlpha = p.o;
      PT.draw(g, D, p, p.X, p.Y, p.z * S, p.sh, p.c.map(function (v, i) { return lerp(v, bg[i], w); }), now, dk, reduce);
    });
    g.globalAlpha = 1;
  }
  function frame(now) {
    raf = 0; if (!W) size(); if (!W) return;
    var reduce = still(), dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (!reduce) { clock += dt; V.forEach(function (p) { PT.step(p, dt); }); }
    draw(now, reduce);
    if (vis && !reduce) raf = requestAnimationFrame(frame); else last = 0;
  }
  function kick() { if (!raf && vis) raf = requestAnimationFrame(frame); }
  function fit() { size(); kick(); }
  if ("ResizeObserver" in window) new ResizeObserver(fit).observe(head); else addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; kick(); }).observe(cv);
  addEventListener("prefschange", kick); new MutationObserver(kick).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  kick();
})();
