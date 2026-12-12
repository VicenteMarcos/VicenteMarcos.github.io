/* Page background grain: a fine noise in a darker shade of the page colour.
   Its strength moves like water: drops fall at random and open rings that spread and dissolve over a soft fluid base;
   it also gathers where the cursor passes, then fades.
   Fixed behind all content, never takes clicks; still for reduced motion. */
(function () {
  "use strict";
  if (!window.requestAnimationFrame || !document.createElement("canvas").getContext) return;
  var MW = 64, MH = 36, TILE = 256;
  var root = document.documentElement;
  var cv = document.createElement("canvas");
  cv.className = "pg-grain"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var g = cv.getContext("2d");
  var mk = document.createElement("canvas"); mk.width = MW; mk.height = MH;
  var mg = mk.getContext("2d"), md = mg.createImageData(MW, MH), heat = new Float32Array(MW * MH);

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
    var dark = isDark(), c = dark ? [9, 19, 29] : [224, 219, 212]; // just a shade off the page colour
    tile = document.createElement("canvas"); tile.width = tile.height = TILE;
    var tg = tile.getContext("2d"), id = tg.createImageData(TILE, TILE), d = id.data, r = rng(3);
    for (var i = 0; i < TILE * TILE; i++) { d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = Math.pow(r(), 2.2) * 255; }
    tg.putImageData(id, 0, 0); pat = g.createPattern(tile, "repeat"); tileDark = dark;
  }

  function size() {
    var d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(window.innerWidth * d); cv.height = Math.round(window.innerHeight * d);
    pat = null;
  }
  size(); window.addEventListener("resize", size);

  var ptr = null;
  window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") ptr = [e.clientX / window.innerWidth, e.clientY / window.innerHeight]; }, { passive: true });
  document.addEventListener("pointerleave", function () { ptr = null; });
  window.addEventListener("blur", function () { ptr = null; });

  function reduced() { return window.mvPrefs ? window.mvPrefs.reduce() : window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  var last = 0, drawnStill = false, drops = [], nextDrop = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    var still = reduced();
    if (still && drawnStill && tileDark === isDark()) return;
    if (!still && now - last < 33) return; // ~30 fps is plenty for a slow texture
    last = now;
    if (!tile || tileDark !== isDark()) makeTile();
    if (!pat) pat = g.createPattern(tile, "repeat");
    var t = still ? 0 : now * 0.4, a = md.data, i, x, y;
    if (!still && (!nextDrop || t > nextDrop)) { nextDrop = t + 1800 + Math.random() * 1400; drops.push({ x: Math.random(), y: Math.random(), t0: t }); }
    drops = drops.filter(function (d) { return t - d.t0 < 9000; });
    if (ptr && !still) { var mx = ptr[0] * MW, my = ptr[1] * MH; for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) { var d2 = (x - mx) * (x - mx) + (y - my) * (y - my); heat[y * MW + x] = Math.min(1, heat[y * MW + x] + Math.exp(-d2 / 30) * 0.08); } }
    for (y = 0; y < MH; y++) for (x = 0; x < MW; x++) {
      i = y * MW + x; heat[i] *= 0.985;
      // drops: each one opens a ring that spreads and dissolves over a soft, fluid base
      var v = 0.15 + 0.25 * fbm(x / 14, y / 14, t / 9000);
      for (var dq = 0; dq < drops.length; dq++) {
        var dr = drops[dq], age = (t - dr.t0) / 9000, ddx = x / MW - dr.x, ddy = (y / MH - dr.y) * 0.56, rr = Math.sqrt(ddx * ddx + ddy * ddy), front = age * 0.45;
        v += Math.max(0, Math.sin((rr - front) * 40)) * Math.exp(-Math.pow((rr - front) / 0.06, 2)) * (1 - age) * 0.9;
      }
      a[i * 4 + 3] = Math.round(Math.min(1, v + heat[i]) * 255);
    }
    mg.putImageData(md, 0, 0);
    var W = cv.width, H = cv.height;
    g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = true; g.drawImage(mk, 0, 0, W, H);
    g.globalCompositeOperation = "source-in";
    var ox = still ? 0 : (t * 0.004) % TILE, oy = still ? 0 : (t * 0.003) % TILE;
    g.save(); g.translate(-ox, -oy); g.globalAlpha = 0.9; g.fillStyle = pat; g.fillRect(0, 0, W + TILE, H + TILE); g.restore();
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    drawnStill = still;
  }
  requestAnimationFrame(frame);
})();
