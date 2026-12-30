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
      sh: window.mvPt3D.shapeOf(u), fx: 0.7 + rnd() * 0.9, fy: 0.7 + rnd() * 0.9,
      sv: rnd(), fu: rnd(), fv: rnd(), ph: rnd() * 6.28, long: i < 24,
      x: 0, y: 0, vx: null, vy: null, lt: 0, lf: 0, tr: []
    });
  }

  /* sinais de percentual (%): botões que abrem fotos pessoais. Seguem a mesma corrente dos pontos, mais devagar,
     ficam fora da foto e dentro da área nítida, e param enquanto o ponteiro ou o foco está neles. */
  var M = [].map.call(host.querySelectorAll(".pfoto"), function (el, k) { return { el: el, k: k, x: 0, y: 0, vx: null, vy: null, put: false }; });
  /* cada símbolo pulsa no seu próprio ritmo e fase (o halo acompanha o seu símbolo) */
  M.forEach(function (m) { var T = (2.7 + Math.random() * 1.2).toFixed(2), d = (-Math.random() * T).toFixed(2); m.el.style.setProperty("--pf-t", T + "s"); m.el.style.setProperty("--pf-d", d + "s"); m.el.style.setProperty("--pf-fd", (-Math.random() * 6).toFixed(2) + "s"); });
  /* o halo de cada símbolo é um elemento à parte, atrás da camada dos pontos (não cobre nem os pontos nem o ícone) e segue o seu símbolo */
  M.forEach(function (m) { var h = document.createElement("span"); h.className = "pfoto-halo"; h.setAttribute("aria-hidden", "true"); h.appendChild(document.createElement("i"));
    h.style.setProperty("--pf-t", m.el.style.getPropertyValue("--pf-t")); h.style.setProperty("--pf-d", m.el.style.getPropertyValue("--pf-d"));
    host.insertBefore(h, host.querySelector("canvas")); m.halo = h; });
  /* 3D: cada ponto gira no próprio eixo e tem a própria luz, cujo foco gira em volta da peça e vai do centro à borda */
  var PT = window.mvPt3D; P.forEach(function (p) { PT.init(p); }); /* desenho 3D compartilhado com o hero (pt3d.js) */

  function tone(c, w) { var dk = dark(), t = dk ? c.d : c.l, b = dk ? [22, 26, 44] : [239, 239, 243]; return [lerp(t[0], b[0], w), lerp(t[1], b[1], w), lerp(t[2], b[2], w)]; }
  var mx = 0, my = 0, inside = false, tapUntil = 0, hov = 0;
  var OA = null, W = 0, H = 0, cx = 0, cy = 0, hole = 0, sc = 1, visible = true, raf = 0, last = 0, tick = 0, NOW = 0, ready = false;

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
    M.forEach(function (m) { var a = -0.5 + m.k * 6.2832 / M.length, R = hole + 64 * sc; m.x = clamp(cx + Math.cos(a) * R * 1.7, W * 0.24, W * 0.76); m.y = clamp(cy + Math.sin(a) * R * 0.6, 28, H - 28); m.vx = m.vy = null; m.put = true; place(m); });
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
      p.x = x; p.y = y; PT.step(p, dt);
      if (tick % 3 === 0 || !p.tr.length) p.tr.push(x, y);
      var rastro = (p.long ? 40 : 20) * 2; while (p.tr.length > rastro) p.tr.splice(0, 2);
    }
  }

  function place(m) { var X = cv.offsetLeft + m.x, Y = cv.offsetTop + m.y; m.el.style.transform = "translate(" + (X - 24).toFixed(1) + "px," + (Y - 24).toFixed(1) + "px)"; if (m.halo) m.halo.style.transform = "translate(" + (X - 36).toFixed(1) + "px," + (Y - 36).toFixed(1) + "px)"; }
  function stepMarks(now, dt) {
    /* a mesma conta dos pontos (corrente + redemoinhos + inércia + ritmo de aceleração), um pouco mais devagar;
       em vez de renascer, o símbolo é empurrado de volta quando se aproxima da foto ou das bordas */
    var V = [
      [cx - hole * 1.6 + Math.sin(now / 3000) * 40 * sc, cy - hole * 0.4, 1],
      [cx + hole * 0.3, cy - hole * 1.5 + Math.cos(now / 2600) * 34 * sc, -1],
      [cx + hole * 1.5 + Math.sin(now / 2200) * 28 * sc, cy + hole * 1.1, 1]
    ];
    var x0 = W * 0.1, x1 = W * 0.9, y0 = 22, y1 = H - 22; /* área maior: os símbolos podem ir até perto das bordas */
    /* um só relógio de órbita para todos: cada símbolo ocupa a sua fatia do círculo (espaçados por igual) e só oscila um pouco
       em volta dela, então quase nunca se encontram; as trajetórias são diferentes (raio, achatamento e oscilação de cada um) */
    var nMin = 1; if (inside) M.forEach(function (q) { if (q.put) nMin = Math.min(nMin, clamp((Math.hypot(mx - q.x, my - q.y) - 24) / 140, 0.15, 1)); });
    var spf = 0.55 + 0.9 * (0.5 + 0.5 * Math.sin(now / 2900));
    if (OA == null) OA = M.length && M[0].put ? Math.atan2(M[0].y - cy, M[0].x - cx) : 0;
    OA += dt * 0.2 * spf * nMin;
    for (var j = 0; j < M.length; j++) {
      var m = M[j]; if (!m.put) continue;
      if (m.el.matches(":hover") || m.el.matches(":focus-visible") || m.el.getAttribute("aria-expanded") === "true") { m.vx = m.vy = 0; continue; }
      var x = m.x, y = m.y;
      /* órbita guiada por um ângulo que nunca para de avançar: o símbolo persegue um alvo que gira em volta da foto,
         numa elipse que cabe na área (raio que respira devagar, cada símbolo no seu) — assim ele nunca fica preso num equilíbrio */
      /* cada um na sua fatia do círculo, mas com uma oscilação larga e própria (±50°) e um raio que vai e volta entre perto da foto
         e a borda da área, em ritmos diferentes no eixo x e no y: as trajetórias não se repetem e os símbolos se espalham pela região */
      m.a = OA + m.k * 6.2832 / M.length + (Math.sin(now / (5200 + 1700 * m.k) + m.k * 2.1) * 0.6 + Math.sin(now / (2300 + 800 * m.k) + m.k) * 0.28) * Math.min(1, 3 / M.length); /* com mais símbolos, a fatia é menor e a oscilação também */
      var keep = hole + 26 * sc, mn = keep + 8,
        ux = 0.5 + 0.5 * Math.sin(now / (3700 + 1100 * m.k) + m.k * 1.3), uy = 0.5 + 0.5 * Math.sin(now / (4900 + 700 * m.k) + m.k * 2.6 + 1),
        rx = mn + Math.max(0, Math.min(cx - x0, x1 - cx) - mn) * (0.25 + 0.75 * ux), ry = mn + Math.max(0, Math.min(cy - y0, y1 - cy) - mn) * (0.25 + 0.75 * uy),
        ca = Math.cos(m.a), sa = Math.sin(m.a), sq = function (v) { return (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 0.55); }, /* curva "quadrada": nas diagonais o alvo vai até os cantos */
        tx = cx + sq(ca) * rx, ty = cy + sq(sa) * ry;
      if (Math.hypot(tx - cx, ty - cy) < keep + 8) { var kk = (keep + 8) / (Math.hypot(tx - cx, ty - cy) || 1); tx = cx + (tx - cx) * kk; ty = cy + (ty - cy) * kk; } /* nunca sobre a foto */
      var vx = (tx - x) * 2.4 + Math.sin(y / (110 * sc) + now / 1600) * 6 * sc, vy = (ty - y) * 2.4 + Math.cos(x / (130 * sc) + now / 1900) * 6 * sc; /* + um tremor leve, como o dos pontos */
      for (var o2 = 0; o2 < M.length; o2++) { var q2 = M[o2]; if (q2 === m || !q2.put) continue; var ex = x - q2.x, ey = y - q2.y, ed = Math.hypot(ex, ey) || 1, D = 130 * sc;
        if (ed < D) { var kr = (D - ed) * 3; vx += ex / ed * kr; vy += ey / ed * kr; } } /* se dois se aproximam, se afastam */
      var ia = 1 - Math.exp(-dt * 3), pvx = m.vx == null ? vx : m.vx, pvy = m.vy == null ? vy : m.vy;
      vx = pvx + (vx - pvx) * ia; vy = pvy + (vy - pvy) * ia;
      var spd = Math.hypot(vx, vy), cap = 160 * sc; if (spd > cap) { vx *= cap / spd; vy *= cap / spd; }
      m.vx = vx; m.vy = vy;
      m.x = clamp(x + vx * dt, 16, W - 16); m.y = clamp(y + vy * dt, 16, H - 16);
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
      /* rastro igual ao do hero: tracejado, num tom claro no escuro e escuro no claro, pouco saturado, intensidade própria (6% a 40%) */
      var dk3 = dark(), b3 = dk3 ? p.c.d : p.c.l, ik = dk3 ? [236, 238, 246] : [22, 26, 44], t3 = [lerp(b3[0], ik[0], 0.45), lerp(b3[1], ik[1], 0.45), lerp(b3[2], ik[2], 0.45)], gy = 0.299 * t3[0] + 0.587 * t3[1] + 0.114 * t3[2];
      var tcs = Math.round(lerp(t3[0], gy, 0.75)) + "," + Math.round(lerp(t3[1], gy, 0.75)) + "," + Math.round(lerp(t3[2], gy, 0.75)), ta = PT.trailAlpha(j) * clamp(K * 1.25, 0, 1);
      var gr = g.createLinearGradient(tp[0], tp[1], tp[tp.length - 2], tp[tp.length - 1]); gr.addColorStop(0, "rgba(" + tcs + ",0)"); gr.addColorStop(1, "rgba(" + tcs + "," + ta.toFixed(3) + ")");
      g.strokeStyle = gr; g.lineWidth = clamp(p.size * sizeF(p) * 0.15, 0.1, 0.8); g.lineCap = "butt"; g.lineJoin = "round"; g.setLineDash(PT.TRAIL_DASH);
      g.beginPath(); g.moveTo(tp[0], tp[1]);
      for (var k = 2; k < tp.length - 2; k += 2) g.quadraticCurveTo(tp[k], tp[k + 1], (tp[k] + tp[k + 2]) / 2, (tp[k + 1] + tp[k + 3]) / 2);
      g.lineTo(tp[tp.length - 2], tp[tp.length - 1]); g.stroke(); g.setLineDash([]);
    }
    for (var i = 0; i < N; i++) {
      var q = P[i], z = q.size * sizeF(q) * sc * 0.7 /* pontos menores, como no Caos da página inicial */, esc = dark(), c = tone(q.c, esc ? 1 - (q.long ? 0.85 : 0.8) * q.K : 0.05); /* no claro, quase a cor cheia; a entrada é por transparência, sem pontos brancos no caminho */
      g.globalAlpha = esc ? 1 : q.K;
      PT.draw(g, Math.min(2, window.devicePixelRatio || 1), q, q.x, q.y, z, q.sh, c, NOW, esc, reduce);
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
      dlg.innerHTML = '<figure class="pf-dlg__fig"><div class="pf-dlg__frame"><img class="pf-dlg__img" alt=""></div><figcaption class="pf-dlg__txt"><strong class="pf-dlg__cap"></strong><p class="pf-dlg__desc"></p></figcaption></figure>' +
        '<button type="button" class="pf-dlg__x" aria-label="' + (en ? "Close photo" : "Fechar foto") + '"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
      document.body.appendChild(dlg);
      dlg.querySelector(".pf-dlg__x").addEventListener("click", function () { shut(); });
      dlg.addEventListener("click", function (e) { if (e.target === dlg) shut(); });
      dlg.addEventListener("cancel", function (e) { e.preventDefault(); shut(); }); /* Esc também fecha com a animação */
      dlg.addEventListener("close", function () { document.documentElement.classList.remove("pf-open"); M.forEach(function (m) { m.el.setAttribute("aria-expanded", "false"); }); kick(); });
    }
    var im = dlg.querySelector(".pf-dlg__img"), cap = btn.getAttribute("data-foto-cap") || "";
    im.src = btn.getAttribute("data-foto"); im.alt = btn.getAttribute("data-foto-alt") || "";
    im.width = +btn.getAttribute("data-foto-w") || 0; im.height = +btn.getAttribute("data-foto-h") || 0;
    dlg.querySelector(".pf-dlg__cap").textContent = cap;
    var ds = dlg.querySelector(".pf-dlg__desc"), dt = btn.getAttribute("data-foto-desc") || ""; ds.textContent = dt; /* texto descritivo abaixo da foto */
    if (dt && dt === im.alt) ds.setAttribute("aria-hidden", "true"); else ds.removeAttribute("aria-hidden"); /* igual à descrição da imagem: não lê duas vezes */ dlg.setAttribute("aria-label", cap || (en ? "Personal photo" : "Foto pessoal"));
    btn.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("pf-open");
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    from = btn; var go = function () { im.style.opacity = ""; play(true); };
    if (im.complete && im.naturalWidth) go(); else { im.style.opacity = "0"; (im.decode ? im.decode() : Promise.reject()).then(go, function () { im.onload = go; if (im.complete) go(); }); } /* a foto só cresce do símbolo depois de carregada */
  }
  /* abertura: a foto nasce do símbolo clicado — sai dele como um círculo do tamanho do símbolo e se abre até o retângulo; o fundo desfoca junto.
     fechamento: o caminho inverso, de volta ao símbolo (que pode ter se movido) */
  var from = null, anim = [], closing = false;
  function quiet() { return reduce || !Element.prototype.animate; }
  function play(open, done) {
    anim.forEach(function (a) { a.cancel(); }); anim = [];
    if (quiet()) { if (done) done(); return; }
    var im = dlg.querySelector(".pf-dlg__frame"), r = im.getBoundingClientRect(), b = from.getBoundingClientRect(); /* a moldura cresce junto com a foto */
    if (!r.width) { if (done) done(); return; }
    var dx = b.left + b.width / 2 - (r.left + r.width / 2), dy = b.top + b.height / 2 - (r.top + r.height / 2), sc = Math.max(0.06, 48 / Math.max(r.width, r.height)),
      big = Math.hypot(r.width, r.height) / 2 + 2, small = Math.min(r.width, r.height) / 2,
      k0 = { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sc.toFixed(3) + ")", clipPath: "circle(" + small.toFixed(1) + "px at 50% 50%)", filter: "saturate(1.4) blur(6px)", opacity: 0.4 },
      k1 = { transform: "translate(0,0) scale(1)", clipPath: "circle(" + big.toFixed(1) + "px at 50% 50%)", filter: "saturate(1) blur(0px)", opacity: 1 },
      E = "cubic-bezier(.22,.9,.24,1)", T = open ? 620 : 420, o = { duration: T, easing: open ? E : "cubic-bezier(.5,0,.75,0)", fill: "both" };
    anim.push(im.animate(open ? [k0, k1] : [k1, k0], o));
    var rest = [dlg.querySelector(".pf-dlg__cap"), dlg.querySelector(".pf-dlg__desc"), dlg.querySelector(".pf-dlg__x")];
    rest.forEach(function (el, i) { anim.push(el.animate(open ? [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }] : [{ opacity: 1 }, { opacity: 0 }],
      { duration: open ? 320 : 160, delay: open ? 360 + i * 80 : 0, easing: E, fill: "both" })); });
    try { anim.push(dlg.animate(open ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: T * 0.6, delay: open ? 0 : T * 0.4, pseudoElement: "::backdrop", fill: "both" })); } catch (e) {}
    anim[0].onfinish = function () { if (open) anim.forEach(function (a) { a.cancel(); }); if (done) done(); };
  }
  function shut() {
    if (!dlg || !dlg.open || closing) return; closing = true;
    play(false, function () { closing = false; dlg.close(); anim.forEach(function (a) { a.cancel(); }); anim = []; });
  }
  M.forEach(function (m) { m.el.setAttribute("aria-expanded", "false"); m.el.addEventListener("click", function () { openPhoto(m.el); }); });

  var img = host.querySelector(".portrait__img");
  function start() { ready = false; size(); kick(); }
  if (img.complete) start(); else img.addEventListener("load", start);
  start();
})();
