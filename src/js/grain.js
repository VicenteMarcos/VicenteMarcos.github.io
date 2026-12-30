/* Page background grain: a fine noise in a darker shade of the page colour.
   Its strength breathes in short pulses over a soft fluid base, and drops of different sizes fall at different moments in different areas, each opening a wide, blurry ring
   that spreads suddenly, slows down and dissolves.
   Fixed behind all content, never takes clicks; still for reduced motion. */
(function () {
  "use strict";
  if (!window.requestAnimationFrame || !document.createElement("canvas").getContext) return;
  var MW = 64, MH = 36, TILE = 256, GS = 0.75;
  var root = document.documentElement;
  var cv = document.createElement("canvas");
  cv.className = "pg-grain"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext("2d");
  var mk = document.createElement("canvas"); mk.width = MW; mk.height = MH;
  var mg = mk.getContext("2d"), md = mg.createImageData(MW, MH);
  // the grain's own colour field: a few shades of the page colour, blended smoothly across the screen (always darker than the page)
  var CW = 32, CH = 18, ck = document.createElement("canvas"); ck.width = CW; ck.height = CH;
  var cg = ck.getContext("2d"), cd = cg.createImageData(CW, CH);
  // monochrome: a single shade of the page colour (light: a touch darker than the paper; dark: a touch lighter than the navy)
  var SHADES = { light: [[199, 199, 205], [199, 199, 205], [199, 199, 205], [199, 199, 205]], dark: [[46, 52, 85], [46, 52, 85], [46, 52, 85], [46, 52, 85]] };

  function rng(s) { return function () { s |= 0; s = s + 0x6d2b79f5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(11), PERM = new Uint8Array(512), VAL = new Float32Array(256);
  (function () { var p = [], i, j, k; for (i = 0; i < 256; i++) { p.push(i); VAL[i] = R(); } for (i = 255; i > 0; i--) { j = Math.floor(R() * (i + 1)); k = p[i]; p[i] = p[j]; p[j] = k; } for (i = 0; i < 512; i++) PERM[i] = p[i & 255]; })();
  function fade(t) { return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function vn(x, y, z) {
    var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = fade(x - X), fy = fade(y - Y), fz = fade(z - Z);
    function h(i, j, k) { return VAL[PERM[(PERM[(PERM[(X + i) & 255] + Y + j) & 255] + Z + k) & 255]]; }
    return lerp(lerp(lerp(h(0, 0, 0), h(1, 0, 0), fx), lerp(h(0, 1, 0), h(1, 1, 0), fx), fy), lerp(lerp(h(0, 0, 1), h(1, 0, 1), fx), lerp(h(0, 1, 1), h(1, 1, 1), fx), fy), fz);
  }
  function fbm(x, y, z) { return vn(x, y, z) * 0.55 + vn(x * 2.1, y * 2.1, z * 1.3) * 0.3 + vn(x * 4.3, y * 4.3, z * 1.7) * 0.15; }

  function isDark() { return root.getAttribute("data-theme") === "dark"; }
  var tile = null, pat = null, tileDark = null;
  function makeTile() { // grain in a darker shade of the page background
    var dark = isDark(), c = dark ? [8, 10, 20] : [199, 199, 205]; // just a shade off the page colour
    tile = document.createElement("canvas"); tile.width = tile.height = TILE;
    var tg = tile.getContext("2d"), id = tg.createImageData(TILE, TILE), d = id.data, r = rng(3);
    for (var i = 0; i < TILE * TILE; i++) { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = (0.16 + 0.84 * Math.pow(r(), 2.2)) * 255; } // every grain dot keeps some colour, so it never melts into the page
    tg.putImageData(id, 0, 0); pat = g.createPattern(tile, "repeat"); tileDark = dark;
  }

  function size() {
    var d = 2; // always render at 2× (finer grain on 1× screens too)
    cv.width = Math.round(window.innerWidth * d); cv.height = Math.round(window.mvView.lg() * d);
    pat = null;
  }
  size(); window.mvView.on(size);
  /* volta do segundo plano: o navegador pode ter apagado o desenho e a textura; refaz os dois */
  function redo() { tile = null; pat = null; drawnStill = false; last = 0; }
  window.mvBack(redo); cv.addEventListener("contextrestored", redo);


  function reduced() { return window.mvPrefs ? window.mvPrefs.reduce() : window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  var last = 0, drawnStill = false, drops = [], nextDrop = 0, recent = [];
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    var still = reduced();
    if (still && drawnStill && tileDark === isDark()) return;
    if (!still && now - last < 33) return; // ~30 fps is plenty for a slow texture
    last = now;
    if (!tile || tileDark !== isDark()) makeTile();
    if (!pat) pat = g.createPattern(tile, "repeat");
    // "Respiração forte, gota sutil" (P45 · 5): the whole grain breathes in short pulses; now and then one large, soft drop opens a wide, blurry ring
    var t = still ? 0 : now * 0.96, a = md.data, i, x, y, LIFE = 14000;
    // drops fall at different moments in different areas of the screen: the screen is split into a 3 × 3 grid and each new drop
    // lands in a cell none of the last four used; every drop has its own size and strength
    if (!still && (!nextDrop || t > nextDrop)) {
      nextDrop = t + 3500 + Math.random() * 3000;
      var free = [], cq; for (cq = 0; cq < 9; cq++) if (recent.indexOf(cq) < 0) free.push(cq);
      var cell = free[Math.floor(Math.random() * free.length)]; recent.push(cell); if (recent.length > 4) recent.shift();
      var sz = 0.6 + Math.random() * 0.7;
      drops.push({ x: (cell % 3 + 0.15 + Math.random() * 0.7) / 3, y: (Math.floor(cell / 3) + 0.15 + Math.random() * 0.7) / 3, t0: t, n: 7 + Math.floor(Math.random() * 5), ph: Math.random() * 6.28, s: sz, k: 0.75 + Math.random() * 0.5 });
    }
    drops = drops.filter(function (d) { return t - d.t0 < LIFE; });
    var breath = still ? 0 : 0.34 * Math.sin(t / 3600 * 6.283);
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) {
      i = y * MW + x;
      var v = 0.26 + 0.3 * fbm(x / 14, y / 14, t / 9000) + breath;
      for (var dq = 0; dq < drops.length; dq++) {
        // a wide, loosely defined crown: the front opens suddenly and slows down; one soft band with faint ripples, barely scalloped
        var dr = drops[dq], age = (t - dr.t0) / LIFE, ddx = x / MW - dr.x, ddy = (y / MH - dr.y) * 0.56, rr = Math.sqrt(ddx * ddx + ddy * ddy);
        var front = 0.9 * dr.s * (1 - Math.pow(1 - age, 6)), w = (0.2 + 0.14 * age) * dr.s, dd = rr - front;
        var env = Math.exp(-(dd / w) * (dd / w)), wave = 0.75 + 0.25 * Math.cos(dd * 10);
        var crown = 1 + 0.15 * Math.cos(dr.n * Math.atan2(ddy, ddx) + dr.ph) * Math.exp(-age * 2.2);
        v += env * wave * crown * 0.6 * dr.k * Math.pow(1 - age, 1.6);
        v += Math.exp(-(rr / 0.08) * (rr / 0.08)) * Math.max(0, 1 - age * 6) * 0.3; // the impact itself
      }
      a[i * 4 + 3] = Math.round(Math.max(0.2, Math.min(1, v)) * 255); // a floor: the grain never vanishes into the page colour
    }
    mg.putImageData(md, 0, 0);
    var W = cv.width, H = cv.height;
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = true; g.drawImage(mk, 0, 0, W, H);
    g.globalCompositeOperation = "source-in";
    var ox = still ? 0 : (t * 0.004) % TILE, oy = still ? 0 : (t * 0.003) % TILE;
    g.save(); g.scale(GS, GS); g.translate(-ox, -oy); g.globalAlpha = 0.9; g.fillStyle = pat; g.fillRect(0, 0, W / GS + TILE, H / GS + TILE); g.restore(); // GS < 1: smaller grain
    // recolour the grain with the smooth shade field (source-atop keeps the grain's shape and only changes its colour)
    var SH = SHADES[isDark() ? "dark" : "light"], cdd = cd.data;
    for (y = 0; y < CH; y++) for (x = 0; x < CW; x++) {
      var q = (y * CW + x) * 4, u = Math.max(0, Math.min(2.999, (fbm(x / 9 + 3.1, y / 9 + 7.7, t / 22000) - 0.22) / 0.56 * 3)), k0 = Math.min(2, Math.floor(u)), f = fade(u - k0), A0 = SH[k0], A1 = SH[k0 + 1];
      cdd[q] = lerp(A0[0], A1[0], f); cdd[q + 1] = lerp(A0[1], A1[1], f); cdd[q + 2] = lerp(A0[2], A1[2], f); cdd[q + 3] = 255;
    }
    cg.putImageData(cd, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = "source-atop"; g.drawImage(ck, 0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    drawnStill = still;
  }
  requestAnimationFrame(frame);
})();
