/* About page portrait: a constellation of data points (circles, squares, diamonds) around the photo.
   Points drift and link when close; the pointer (or a tap) pulls them into a cluster around it,
   like data grouping; when the pointer leaves they spread out again. Decorative only (aria-hidden). */
(function () {
  "use strict";
  var host = document.querySelector("[data-constellation]");
  if (!host) return;
  var cv = host.querySelector("canvas"), g = cv.getContext("2d");
  var reduce = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function dark() { return !!(window.mvPrefs && window.mvPrefs.dark()); }
  var LIGHT = ["#0b4875", "#5f8fb7", "#afc6d8", "#acc6db", "#a3b4c3", "#6a97bb"];
  var DARK = ["#9cc2e2", "#7aa6cc", "#4f7393", "#acc6db", "#a3b4c3", "#98c3e7"];
  var W = 0, H = 0, cx = 0, cy = 0, hole = 0, mx = 0, my = 0, inside = false, tapUntil = 0, visible = true, raf = 0;

  var seed = 23; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var P = [];
  for (var i = 0; i < 96; i++) P.push({ x: rnd(), y: rnd(), vx: 0, vy: 0, a: rnd() * 6.283, s: rnd(), t: rnd(), r: rnd(), z: 1.7 + rnd() * 3.4, ci: i % 6, k: i % 3 });

  function size() {
    var r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    var img = host.querySelector(".portrait__img").getBoundingClientRect();
    cx = img.left - r.left + img.width / 2; cy = img.top - r.top + img.height / 2; hole = img.width / 2 + 10;
    // keep resting points out from under the photo
    P.forEach(function (p) {
      var x = p.x * W, y = p.y * H, d2 = Math.hypot(x - cx, y - cy);
      if (d2 < hole + 8) { var ang = Math.atan2(y - cy, x - cx) || p.a, R = hole + 14 + p.r * Math.max(20, Math.min(W, H) / 2 - hole - 14);
        p.x = (cx + Math.cos(ang) * R) / W; p.y = (cy + Math.sin(ang) * R) / H; }
    });
  }

  function local(e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }
  host.addEventListener("pointermove", function (e) { local(e); inside = true; kick(); });
  host.addEventListener("pointerleave", function () { inside = false; });
  host.addEventListener("pointerdown", function (e) { local(e); inside = true; if (e.pointerType !== "mouse") tapUntil = performance.now() + 1800; kick(); });
  host.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") inside = false; });

  function shape(x, y, z, c, k) {
    g.fillStyle = c; g.beginPath();
    if (k === 0) g.arc(x, y, z, 0, 6.283);
    else if (k === 1) g.rect(x - z, y - z, z * 2, z * 2);
    else { g.moveTo(x, y - z * 1.25); g.lineTo(x + z * 1.25, y); g.lineTo(x, y + z * 1.25); g.lineTo(x - z * 1.25, y); }
    g.fill();
  }

  function frame(now) {
    raf = 0;
    var pal = dark() ? DARK : LIGHT, lineRGB = dark() ? "156,194,226" : "11,72,117";
    var pull = !reduce && (inside || now < tapUntil);
    g.clearRect(0, 0, W, H);
    var Q = P.map(function (p) {
      var bx = p.x * W, by = p.y * H;
      if (!reduce) { p.a += 0.004; bx += Math.cos(p.a + p.s * 6) * 12; by += Math.sin(p.a * 1.3 + p.t * 6) * 10; }
      if (pull) {
        var R = 22 + p.r * 70, tx = mx + Math.cos(p.a * 3 + p.s * 6) * R, ty = my + Math.sin(p.a * 3 + p.s * 6) * R;
        p.vx += (tx - bx - p.vx) * 0.06; p.vy += (ty - by - p.vy) * 0.06;
      } else { p.vx *= 0.94; p.vy *= 0.94; }
      return [bx + p.vx, by + p.vy, p];
    });
    g.lineWidth = 1;
    for (var i = 0; i < Q.length; i++) for (var j = i + 1; j < Q.length; j++) {
      var dx = Q[i][0] - Q[j][0], dy = Q[i][1] - Q[j][1], d2 = dx * dx + dy * dy;
      if (d2 < 3200) { g.strokeStyle = "rgba(" + lineRGB + "," + (0.2 * (1 - d2 / 3200)).toFixed(3) + ")"; g.beginPath(); g.moveTo(Q[i][0], Q[i][1]); g.lineTo(Q[j][0], Q[j][1]); g.stroke(); }
    }
    Q.forEach(function (q) { shape(q[0], q[1], q[2].z, pal[q[2].ci], q[2].k); });
    if (!reduce && visible) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }).observe(host);
  }
  window.addEventListener("resize", function () { size(); kick(); });
  window.addEventListener("prefschange", function () { if (window.mvPrefs) reduce = window.mvPrefs.reduce(); kick(); });
  var img = host.querySelector(".portrait__img");
  function start() { size(); kick(); }
  if (img.complete) start(); else img.addEventListener("load", start);
  start();
})();
