/* Home hero: 24 illustrative numbers that turn into a synthesis, a flow and a screen.
   Progressive enhancement: without JS the static collage stays in place. */
(function () {
  "use strict";

  var host = document.querySelector("[data-morph]");
  if (!host || !document.createElementNS || !window.requestAnimationFrame) return;

  var NS = "http://www.w3.org/2000/svg";
  var lang = (document.documentElement.lang || "en").slice(0, 2);
  var reduce = window.mvPrefs ? window.mvPrefs.reduce() : !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var dark = !!(window.mvPrefs && window.mvPrefs.dark());
  // dark mode: navy/ink marks would vanish on the dark page, so lift dark colours toward a pale blue
  function tone(c) {
    if (!dark) return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")";
    var l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255, k = l < 0.4 ? 0.78 : 0.1;
    return "rgb(" + Math.round(c[0] + (214 - c[0]) * k) + "," + Math.round(c[1] + (228 - c[1]) * k) + "," + Math.round(c[2] + (240 - c[2]) * k) + ")";
  }

  var S = {
    pt: {
      steps: ["Caos", "Dados", "Síntese", "Fluxo", "Design"],
      desc: [
        "24 participantes ilustrativos: a posição vem do questionário, a forma vem do tema da entrevista.",
        "Os mesmos pontos viram notas, agrupadas pelo tema da entrevista. A cor mostra a faixa de satisfação; a média de cada tema vem do questionário.",
        "As notas viram etapas e conexões de um fluxo, com uma decisão e um caminho de volta.",
        "E o fluxo vira design. O gráfico dentro da tela é feito dos mesmos números."
      ],
      between: "Entre {a} e {b}",
      stepOf: "Etapa {n} de 5: {s}",
      groups: ["alto", "médio", "baixo"],
      themes: ["clareza", "confiança", "tempo"],
      legend: "tema da entrevista:",
      mean: "média",
      quotes: [["Não ficou claro o que fazer depois.", "Entendi tudo de primeira."], ["Fiquei com medo de errar.", "Me senti seguro para continuar."], ["Demorou demais, quase desisti.", "Foi rápido, nem percebi."]],
      axisX: "esforço percebido →",
      axisY: "↑ satisfação",
      yes: "sim", no: "não",
      kpi: "média",
      cta: "Continuar",
      notes: "{n} notas",
      flowRead: "7 etapas · 1 decisão",
      pause: "Pausar", play: "Reproduzir", fig: "Fig.",
      intro: "Introdução",
      introDesc: "240 pontos ilustrativos, espalhados como os dados reais costumam chegar: sem ordem. Daqui sai uma amostra de 24 que vira design.",
      introRead: "população 240 · amostra 24",
      label: "Transformação ilustrativa: {s}. {d}"
    },
    en: {
      steps: ["Chaos", "Data", "Synthesis", "Flow", "Design"],
      desc: [
        "24 illustrative participants: position comes from the survey, shape from the interview theme.",
        "The same points become notes, grouped by interview theme. Colour shows the satisfaction range; each theme's mean comes from the survey.",
        "The notes become the steps and connections of a flow, with a decision and a way back.",
        "And the flow becomes a screen. The chart inside it is made of the same numbers."
      ],
      between: "Between {a} and {b}",
      stepOf: "Step {n} of 5: {s}",
      groups: ["high", "mid", "low"],
      themes: ["clarity", "trust", "time"],
      legend: "interview theme:",
      mean: "mean",
      quotes: [["I wasn't sure what to do next.", "I got it straight away."], ["I was afraid of getting it wrong.", "I felt safe to carry on."], ["It took too long, I nearly gave up.", "It was quick, I barely noticed."]],
      axisX: "perceived effort →",
      axisY: "↑ satisfaction",
      yes: "yes", no: "no",
      kpi: "mean",
      cta: "Continue",
      notes: "{n} notes",
      flowRead: "7 steps · 1 decision",
      pause: "Pause", play: "Play", fig: "Fig.",
      intro: "Introduction",
      introDesc: "240 illustrative points, scattered the way real data tends to arrive: without order. A sample of 24 is drawn from here and becomes design.",
      introRead: "population 240 · sample 24",
      label: "Illustrative transformation: {s}. {d}"
    }
  }[lang === "pt" ? "pt" : "en"];

  var nf = new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var nf1 = new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function f2(v) { return nf.format(v).replace("-", "−"); }
  function f1(v) { return nf1.format(v); }
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* ---------------- palette & geometry ---------------- */
  var INK = [16, 39, 59], VIOLET = [11, 72, 117], LAV = [95, 143, 183], LAV2 = [175, 198, 216], SIENNA = [158, 189, 214], PEACH = [172, 198, 219], SUN = [172, 198, 219], PAPER = [250, 248, 245];
  var GROUP_C = [VIOLET, LAV, SIENNA];
  var TEAL = [175, 198, 216], CORAL = [163, 180, 195], OCHRE = [121, 136, 149];
  var RING_C = [VIOLET, TEAL, SIENNA, CORAL, SUN, LAV, OCHRE];
  var AMB = 216, ambLim = 216;
  var vb = { x: -10, y: -5, w: 660, h: 515 };
  var N = 24, W = 640, H = 520;
  var PX0 = 78, PX1 = 600, PY0 = 60, PY1 = 440;
  function X(v) { return PX0 + (v / 10) * (PX1 - PX0); }
  function Y(v) { return PY1 - (v / 10) * (PY1 - PY0); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, f) { return a + (b - a) * f; }
  function ease(f) { return f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; }

  /* ---------------- illustrative data ---------------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeData(seed) {
    var r = rng(seed), slope = seed === 7 ? -0.62 : -0.25 - r() * 0.6, icpt = 8.6 + r() * 0.8, out = [];
    for (var i = 0; i < N; i++) {
      var x = 0.6 + i * (8.8 / (N - 1)) + (r() - 0.5) * 0.5;
      var n = (r() + r() + r() - 1.5) * 1.6;
      var y = clamp(icpt + slope * x + n, 0.4, 9.6), u = r();
      var w = y >= 6.5 ? [0.25, 0.8] : y < 3.5 ? [0.4, 0.5] : [0.38, 0.68]; // cumulative: clarity, trust, (rest) time
      out.push({ x: clamp(x, 0.3, 9.7), y: y, th: u < w[0] ? 0 : u < w[1] ? 1 : 2 });
    }
    return out;
  }
  var data = makeData(7);
  var dataFrom = null, dataTo = null, dataT0 = 0;

  function fit() {
    var n = data.length, sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0;
    data.forEach(function (d) { sx += d.x; sy += d.y; sxx += d.x * d.x; sxy += d.x * d.y; syy += d.y * d.y; });
    var vx = sxx - sx * sx / n, vy = syy - sy * sy / n, cxy = sxy - sx * sy / n;
    var b = vx ? cxy / vx : 0, a = (sy - b * sx) / n;
    var r2 = vx && vy ? (cxy * cxy) / (vx * vy) : 0;
    return { a: a, b: b, r2: r2, mean: sy / n };
  }
  function group(y) { return y >= 6.5 ? 0 : y >= 3.5 ? 1 : 2; }
  function order() { // indices sorted by x
    return data.map(function (_, i) { return i; }).sort(function (p, q) { return data[p].x - data[q].x; });
  }

  /* ---------------- per-state layouts ---------------- */
  // spec: cx, cy, w, h, r (corner), rot, c (rgb), o (opacity)
  function sp(cx, cy, w, h, r, rot, c, o) { return { cx: cx, cy: cy, w: w, h: h, r: r, rot: rot || 0, c: c, o: o == null ? 1 : o }; }

  function scanX() { return PX0 + ((NOW / 3200) % 1) * (PX1 - PX0); }
  function layoutData() {
    // shape = interview theme (circle · square · diamond), colour = survey satisfaction range
    // a reading scan sweeps left to right; the points it passes swell for a moment, as if being read
    var sx = scanX();
    return data.map(function (d, i) {
      var c = GROUP_C[group(d.y)], px = X(d.x), py = Y(d.y);
      var g = reduce ? 1 : 1 + 0.55 * Math.exp(-Math.pow((px - sx) / 22, 2)) + 0.06 * Math.sin(NOW / 900 + i * 1.3);
      if (d.th === 0) return sp(px, py, 12 * g, 12 * g, 6 * g, 0, c, 1);
      if (d.th === 1) return sp(px, py, 11 * g, 11 * g, 1.5, 0, c, 1);
      return sp(px, py, 10.5 * g, 10.5 * g, 1.5, 45, c, 1);
    });
  }

  var COLS = [150, 320, 490];
  var NOTE = (function () { var r = rng(81), out = []; for (var i = 0; i < N; i++) out.push({ x: r(), y: r(), rot: (r() - 0.5) * 70, p: r() * 6.28, f: 0.4 + r() * 0.5 }); return out; })();
  var NOTE_C = [VIOLET, LAV, PEACH];
  var synthT0 = Infinity, synthG = 0;
  function layoutSynth() {
    // notes arrive loose and tilted, then sort themselves into three colour columns, like an affinity board
    var out = new Array(N), buckets = [[], [], []];
    data.map(function (_, i) { return i; }).sort(function (p, q) { return data[q].y - data[p].y; }).forEach(function (i) { buckets[data[i].th].push(i); });
    var gAll = 1; // straight from the scatter into the affinity board
    synthG = gAll;
    var rank = 0;
    buckets.forEach(function (b, g) {
      var per = b.length > 18 ? 4 : 3, sz = per === 4 ? 34 : 40, gap = per === 4 ? 38 : 48;
      b.forEach(function (i, k) {
        var n = NOTE[i];
        var lx = 96 + n.x * 448 + (reduce ? 0 : Math.sin(NOW / 1000 * n.f + n.p) * 8), ly = 84 + n.y * 360 + (reduce ? 0 : Math.cos(NOW / 1000 * n.f * 0.8 + n.p) * 8);
        var lr = n.rot + (reduce ? 0 : Math.sin(NOW / 1600 + n.p) * 3);
        var cx = COLS[g] + ((k % per) - (per - 1) / 2) * gap, cy = 120 + Math.floor(k / per) * gap, cr = ((i * 37) % 11) - 5;
        var lift = 0;
        if (!reduce) {
          cr += Math.sin(NOW / 1300 + i * 1.7) * 3; cy += Math.sin(NOW / 1050 + i * 2.3) * 1.6;
          var cyc = NOW / 700, act = Math.floor(cyc) % N; // one note per beat is picked up and set down again
          if (act === (i * 7) % N) lift = Math.sin(Math.PI * (cyc % 1));
          cy -= lift * 9; cr += lift * 8;
        }
        var f = reduce ? 1 : ease(clamp((gAll - (n.x * 0.35)) / 0.65, 0, 1)); // a left-to-right wave across the board
        var ls = 1 + lift * 0.2;
        out[i] = sp(lerp(lx, cx, f), lerp(ly, cy, f), lerp(34, sz * ls, f), lerp(34, sz * ls, f), 4, lerp(lr, cr, f), NOTE_C[g], 0.95);
        rank++;
      });
    });
    return out;
  }

  var NODES = [
    sp(70, 190, 26, 26, 13, 0, INK),          // start
    sp(178, 190, 70, 92, 10, 0, [175, 198, 216]),  // screen A · light blue
    sp(305, 190, 70, 92, 10, 0, [143, 175, 203]),  // screen B · mid blue
    sp(432, 190, 46, 46, 4, 45, [47, 106, 153]),   // decision · deeper blue, so it stands out
    sp(560, 190, 70, 92, 10, 0, [203, 218, 231]),  // screen C · pale blue
    sp(432, 382, 70, 92, 10, 0, [163, 175, 186]),  // help screen · cool grey
    sp(560, 382, 26, 26, 13, 0, INK)          // end
  ];
  var PATHS = [
    [[83, 190], [143, 190]], [[213, 190], [270, 190]], [[340, 190], [399, 190]], [[465, 190], [525, 190]],
    [[560, 236], [560, 369]], [[432, 223], [432, 336]], [[397, 382], [305, 382], [305, 236]]
  ];
  var DOTS = (function () {
    var segs = [], total = 0;
    PATHS.forEach(function (p) { for (var k = 1; k < p.length; k++) { var L = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); segs.push([p[k - 1], p[k], L]); total += L; } });
    var out = [], n = N - NODES.length;
    for (var j = 0; j < n; j++) {
      var d = (j + 0.5) / n * total;
      for (var s = 0; s < segs.length; s++) {
        if (d <= segs[s][2]) { var f = d / segs[s][2]; out.push([lerp(segs[s][0][0], segs[s][1][0], f), lerp(segs[s][0][1], segs[s][1][1], f)]); break; }
        d -= segs[s][2];
      }
    }
    return out;
  })();
  var NODE_K = [0, 4, 8, 12, 16, 19, 23];
  var MAIN = [[70, 190], [178, 190], [305, 190], [432, 190], [560, 190], [560, 382]];
  var BACK = [[432, 190], [432, 382], [305, 382], [305, 190]];
  function along(pl, f) {
    var segs = [], tot = 0, k;
    for (k = 1; k < pl.length; k++) { var L = Math.hypot(pl[k][0] - pl[k - 1][0], pl[k][1] - pl[k - 1][1]); segs.push(L); tot += L; }
    var d = f * tot;
    for (k = 0; k < segs.length; k++) { if (d <= segs[k]) { var q = d / segs[k]; return [lerp(pl[k][0], pl[k + 1][0], q), lerp(pl[k][1], pl[k + 1][1], q)]; } d -= segs[k]; }
    return pl[pl.length - 1];
  }
  function layoutFlow() {
    var out = new Array(N), o = order(), dot = 0;
    o.forEach(function (i, k) {
      var ni = NODE_K.indexOf(k);
      if (ni >= 0) { var n = NODES[ni]; out[i] = sp(n.cx, n.cy, n.w, n.h, n.r, n.rot, n.c, 1); }
      else {
        var j2 = dot++, back = j2 % 4 === 3, f = ((j2 * 0.61803) + (reduce ? 0 : NOW / 1000 * 0.055)) % 1;
        var p = back ? along(BACK, f) : along(MAIN, f);
        out[i] = sp(p[0], p[1], 6, 6, 3, 0, VIOLET, 0.9);
      }
    });
    return out;
  }

  var UI = [
    sp(282, 100, 112, 14, 3, 0, INK), sp(300, 122, 150, 6, 3, 0, INK, 0.3), sp(400, 106, 28, 28, 14, 0, SUN),
    sp(251, 147, 52, 18, 9, 0, VIOLET), sp(309, 147, 52, 18, 9, 0, INK, 0.1), sp(367, 147, 52, 18, 9, 0, INK, 0.1),
    sp(320, 334, 190, 36, 10, 0, INK, 0.06), sp(320, 376, 190, 36, 10, 0, INK, 0.06),
    sp(320, 426, 190, 38, 19, 0, INK),
    sp(306, 462, 6, 6, 3, 0, VIOLET), sp(320, 462, 6, 6, 3, 0, INK, 0.25), sp(334, 462, 6, 6, 3, 0, INK, 0.25)
  ];
  function layoutScreen() {
    var out = new Array(N), o = order(), bar = 0, ui = 0, maxY = -1, maxI = -1;
    var tab = reduce ? 0 : Math.floor(NOW / 1600) % 3, dotA = reduce ? 0 : Math.floor(NOW / 1100) % 3;
    var hi = reduce ? -1 : Math.floor(NOW / 1400) % 12;
    o.forEach(function (i, k) { if (k % 2 === 0 && data[i].y > maxY) { maxY = data[i].y; maxI = i; } });
    o.forEach(function (i, k) {
      if (k % 2 === 0) {
        var h = (8 + data[i].y * 7.4) * (reduce ? 1 : 1 + 0.16 * Math.sin(NOW / 650 - bar * 0.7)), cx = 246 + bar * 13.6;
        out[i] = sp(cx, 288 - h / 2, 8, h, 2, 0, (reduce ? i === maxI : bar === hi) ? SUN : VIOLET, 1); bar++;
      } else {
        var u = UI[ui], c = u.c, op = u.o, w = u.w, h2 = u.h;
        if (ui >= 3 && ui <= 5) { var on = ui - 3 === tab; c = on ? VIOLET : INK; op = on ? 1 : 0.1; }
        if (ui >= 9 && ui <= 11) { var on2 = ui - 9 === dotA; c = on2 ? VIOLET : INK; op = on2 ? 1 : 0.25; w = on2 ? 14 : 6; }
        if (ui === 8 && !reduce) { var pz = 1 + 0.03 * Math.max(0, Math.sin(NOW / 420)); w *= pz; h2 *= pz; }
        if (ui === 2 && !reduce) { var bz = 1 + 0.12 * Math.sin(NOW / 500); w *= bz; h2 *= bz; }
        out[i] = sp(u.cx, u.cy, w, h2, u.r, u.rot, c, op); ui++;
      }
    });
    return out;
  }
  // population: every dot (24 sample + 96 ambient) has a ring slot, a start spot and a field spot
  var POP = (function () {
    var r = rng(41), out = [];
    for (var j = 0; j < N + AMB; j++) {
      out.push({
        a: r() * Math.PI * 2, rr: 0.74 + r() * 0.44, size: 2 + Math.pow(r(), 2.2) * 8, fx: 0.7 + r() * 0.9, fy: 0.7 + r() * 0.9, sh: (function (u) { return u < 0.72 ? 0 : u < 0.86 ? 1 : 2; })(r()), // mostly circles
        c: RING_C[Math.floor(r() * RING_C.length)],
        su: r(), sv: r(), fu: r(), fv: r(), ph: r() * 6.28
      });
    }
    return out;
  })();
  var introP = reduce ? 1 : 0, introT0 = 0;
  // "chaos": raw data scattered over the whole canvas, drifting on its own
  function chaosBase(j) {
    var p = POP[j], m = 14, x = vb.x + m + p.su * (vb.w - 2 * m), y = vb.y + m + p.sv * (vb.h - 2 * m);
    return [x, y];
  }
  function ringPos(j, now) {
    var p = POP[j], b = chaosBase(j), cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2;
    var x = b[0] + (reduce ? 0 : Math.sin(now / (1500 * p.fx) + p.ph) * 14 + Math.sin(now / (3700 * p.fy) + p.ph * 2) * 11);
    var y = b[1] + (reduce ? 0 : Math.cos(now / (1700 * p.fy) + p.ph) * 14 + Math.cos(now / (4300 * p.fx) + p.ph * 3) * 11);
    return [x, y]; // already scattered from the first frame; the dots only grow in
  }
  var NOW = 0;
  // circle · square · diamond, sized so the three read as the same "weight"
  function shape(cx, cy, z, sh, c, o) {
    if (sh === 0) return sp(cx, cy, z * 2, z * 2, z, 0, c, o);
    if (sh === 1) return sp(cx, cy, z * 1.8, z * 1.8, Math.max(1, z * 0.22), 0, c, o);
    return sp(cx, cy, z * 1.7, z * 1.7, Math.max(1, z * 0.2), 45, c, o);
  }
  function layoutRing() {
    var out = [];
    for (var j = 0; j < N; j++) {
      var q = ringPos(j, NOW), z = POP[j].size * (0.2 + 0.8 * ease(introP)) * (reduce ? 1 : 1 + 0.22 * Math.sin(NOW / 800 + POP[j].ph * 3)), sh = data[j].th; // same shape the point keeps in (b) Dados
      out.push(shape(q[0], q[1], z, sh, POP[j].c, 0.78));
    }
    return out;
  }
  var LAYOUTS = [layoutRing, layoutData, layoutSynth, layoutFlow, layoutScreen];

  /* ---------------- DOM ---------------- */
  var svg = host.querySelector(".hx__svg");
  var range = host.querySelector(".hx__range");
  var chips = Array.prototype.slice.call(host.querySelectorAll("[data-step]"));
  var curEl = host.querySelector(".hx__ph-cur");
  var playBtn = host.querySelector("[data-act='play']");
  var shuffleBtn = host.querySelector("[data-act='shuffle']");
  var stepNo = host.querySelector(".hx__stepno");
  var desc = host.querySelector(".hx__desc");
  var readout = host.querySelector(".hx__readout");
  if (!svg) return;

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(x, y, s, cls, parent, anchor) {
    var t = el("text", { x: x, y: y, "class": cls, "text-anchor": anchor || "start" }, parent);
    t.textContent = s;
    return t;
  }

  var ambG = el("g", { "class": "hx-amb" }, svg), amb = [];

  for (var aj = 0; aj < AMB; aj++) amb.push(el("rect", {}, ambG));
  var under = [], over = [];
  for (var k = 0; k < 5; k++) { under.push(el("g", { "class": "hx-l hx-u" + k }, svg)); }
  var elems = el("g", { "class": "hx-elems" }, svg);
  for (k = 0; k < 5; k++) { over.push(el("g", { "class": "hx-l hx-o" + k }, svg)); }

  // state 0 · scatter
  var u0 = under[1];
  el("path", { d: "M" + PX0 + " " + PY1 + " H" + PX1 + " M" + PX0 + " " + PY1 + " V" + (PY0 - 12), "class": "hx-axis" }, u0);
  [0, 2.5, 5, 7.5, 10].forEach(function (v) {
    if (v) el("path", { d: "M" + PX0 + " " + Y(v) + " H" + PX1, "class": "hx-grid" }, u0);
    if (v % 5) return;
    // generic axes: tick marks only, no numbers
    el("path", { d: "M" + X(v) + " " + PY1 + " v8 M" + PX0 + " " + Y(v) + " h-8", "class": "hx-axis" }, u0);
  });
  var scan = el("path", { "class": "hx-scan" }, u0);
  var resid = el("path", { "class": "hx-resid" }, u0);
  var line = el("path", { "class": "hx-fit" }, u0);
  // the model is shown as a generic annotation (skeleton lines), not as an equation with parameters
  var eq = txt(0, 0, "", "hx-eq", null), r2t = txt(0, 0, "", "hx-eq", null);
  el("rect", { x: PX1 - 150, y: PY0 - 40, width: 150, height: 8, rx: 4, "class": "hx-q-l" }, over[1]);
  el("rect", { x: PX1 - 96, y: PY0 - 22, width: 96, height: 6, rx: 3, "class": "hx-q-l hx-q-l--s" }, over[1]);

  // qualitative layer: legend (shape = theme) and three quote cards tied to points
  var legShapes = [];
  var qcards = [0, 1, 2].map(function (g) {
    var gr = el("g", { "class": "hx-q" }, over[1]);
    var ln = el("path", { "class": "hx-q-line" }, gr);
    var ring = el("circle", { r: 11, "class": "hx-q-ring" }, gr);
    var box = el("rect", { height: 46, rx: 8, "class": "hx-q-box" }, gr);
    var bar = el("rect", { width: 4, height: 46, rx: 2, "class": "hx-q-bar" }, gr);
    var qt = txt(0, 0, "“", "hx-quote hx-quote--mark", gr);
    var l1 = el("rect", { height: 5, rx: 2.5, "class": "hx-q-l" }, gr), l2 = el("rect", { height: 5, rx: 2.5, "class": "hx-q-l hx-q-l--s" }, gr);
    return { g: gr, ln: ln, ring: ring, box: box, bar: bar, qt: qt, l1: l1, l2: l2, key: "", w: 128 };
  });
  var SLOTS = [[PX1, PY0 + 6, 1], [PX1, PY0 + 60, 1], [PX0 + 16, PY1 - 100, 0]]; // x anchor, top y, right-aligned?

  // state 1 · synthesis
  var u1 = under[2];
  var means = [];
  var synthSep = el("path", { d: "M235 96 V460 M405 96 V460", "class": "hx-sep", opacity: 0 }, u1);
  var noteLines = [];
  for (var nl = 0; nl < N; nl++) {
    var ng = el("g", { "class": "hx-note-l" }, over[2]);
    el("rect", { x: -10, y: -6, width: 20, height: 2.6, rx: 1.3 }, ng); el("rect", { x: -10, y: 0, width: 14, height: 2.6, rx: 1.3 }, ng);
    noteLines.push(ng);
  }
  var heads = [].map(function (cx, g) {
    var gr = el("g", {}, over[2]);
    var big = txt(cx, 132, "", "hx-num", gr, "middle");
    if (g === 0) el("circle", { cx: cx, cy: 88, r: 10, "class": "hx-glyph" }, gr);
    else if (g === 1) el("rect", { x: cx - 9, y: 79, width: 18, height: 18, rx: 2, "class": "hx-glyph" }, gr);
    else el("rect", { x: cx - 8, y: 80, width: 16, height: 16, rx: 2, transform: "rotate(45 " + cx + " 88)", "class": "hx-glyph" }, gr);
    el("path", { d: "M" + (cx - 52) + " 150 H" + (cx + 52), "class": "hx-leader" }, gr);
    return big;
  });

  // state 2 · flow
  var u2 = under[3];
  PATHS.forEach(function (p) {
    el("path", { d: "M" + p.map(function (q) { return q.join(" "); }).join(" L"), "class": "hx-conn" }, u2);
  });
  [[126, 180, 225], [270, 190, 0], [399, 190, 0], [525, 190, 0], [560, 369, 90], [432, 336, 90], [305, 236, -90]].forEach(function (a) {
    el("path", { d: "M-7 -5 L0 0 L-7 5", transform: "translate(" + a[0] + " " + a[1] + ") rotate(" + a[2] + ")", "class": "hx-arrow" }, u2);
  });
  [[178, 190], [305, 190], [560, 190], [432, 382]].forEach(function (c) {
    el("path", { d: "M" + (c[0] - 22) + " " + (c[1] - 26) + " h30 M" + (c[0] - 22) + " " + (c[1] - 14) + " h44 M" + (c[0] - 22) + " " + (c[1] - 4) + " h36 M" + (c[0] - 22) + " " + (c[1] + 26) + " h44", "class": "hx-ink" }, over[3]);
  });

  // state 3 · screen
  var u3 = under[4];
  el("rect", { x: 205, y: 44, width: 230, height: 446, rx: 32, "class": "hx-phone" }, u3);
  el("rect", { x: 292, y: 58, width: 56, height: 8, rx: 4, "class": "hx-notch" }, u3);
  el("rect", { x: 225, y: 166, width: 190, height: 136, rx: 14, "class": "hx-card" }, u3);
  el("rect", { x: 239, y: 178, width: 46, height: 12, rx: 3, "class": "hx-ui-strong" }, over[4]);
  el("rect", { x: 291, y: 181, width: 40, height: 6, rx: 3, "class": "hx-ui-soft" }, over[4]);
  el("rect", { x: 292, y: 423, width: 56, height: 6, rx: 3, "class": "hx-ui-onbtn" }, over[4]);
  [[237, 334], [237, 376]].forEach(function (c) {
    el("circle", { cx: c[0] + 6, cy: c[1], r: 7, "class": "hx-ink-c" }, over[4]);
    el("path", { d: "M" + (c[0] + 22) + " " + (c[1] - 3) + " h86 M" + (c[0] + 22) + " " + (c[1] + 5) + " h54", "class": "hx-ink-l" }, over[4]);
  });

  // elements
  var nodes = [];
  for (var i = 0; i < N; i++) {
    nodes.push(el("rect", { "class": "hx-el", "data-i": i, stroke: "transparent", "stroke-width": 16 }, elems));
  }
  var tip = el("g", { "class": "hx-tip", opacity: 0 }, svg);
  var tipBg = el("rect", { rx: 4, height: 26, "class": "hx-tip-bg" }, tip);
  var tipT = txt(0, 0, "", "hx-tip-t", tip, "middle");

  var startBtn = host.querySelector(".hx__start");
  var startWrap = host.querySelector(".hx__start-wrap");
  function resize() {
    var bx = svg.getBoundingClientRect();
    if (!bx.width || !bx.height) return;
    var core = { x: -10, y: -5, w: 660, h: 515 }, sc = Math.min(bx.width / core.w, bx.height / core.h);
    vb.w = bx.width / sc; vb.h = bx.height / sc;
    vb.x = core.x + core.w / 2 - vb.w / 2; vb.y = core.y + core.h / 2 - vb.h / 2;
    svg.setAttribute("viewBox", [vb.x, vb.y, vb.w, vb.h].map(function (v) { return v.toFixed(1); }).join(" "));
    // fewer background dots on small screens, so the field stays airy
    var lim = bx.width < 600 ? 100 : bx.width < 1000 ? 160 : AMB; ambLim = lim;
    amb.forEach(function (c, q) { c.style.display = q < lim ? "" : "none"; });
  }
  host.classList.add("is-live");
  var fb = host.querySelector(".hx__fallback");
  if (fb) fb.parentNode.removeChild(fb);
  var ctl = host.querySelector(".hx__controls");
  if (ctl) ctl.hidden = false;

  /* ---------------- state ---------------- */
  var t = 0, tw = null, playing = !reduce, holdUntil = 0, holdStart = 0, focusPause = false, lastNow = 0, visible = true, settled = -1, started = !reduce;
  var drag = -1, hover = -1, ptr = null, off = [], scrubbing = false;
  function sine(f) { return -(Math.cos(Math.PI * f) - 1) / 2; }
  for (i = 0; i < N + AMB; i++) off.push([0, 0]);

  function isData() { return Math.abs(t - 1) < 0.02; }
  var lastSpecs = null, lastOps = [1, 0, 0, 0, 0], lastAmb = 0;
  function goTo(target, user) {
    if (user && !reduce && !playing) { playing = true; syncPlay(); }
    target = clamp(target, 0, 4);
    if (target >= 1 && !started) { started = true; syncPlay(); }
    var dist = Math.abs(target - t);
    if (reduce || dist < 0.001) { t = target; tw = null; settle(); return; }
    synthT0 = Infinity; // the affinity board regroups from scratch on every visit
    // go straight from what is on screen now to the target state, never through the states in between
    tw = { from: t, to: target, t0: performance.now(), dur: 1500 + (t < 0.5 ? 400 : 0), delay: null,
      snap: lastSpecs ? lastSpecs.slice() : null, op0: lastOps.slice(), amb0: lastAmb };
  }
  function stopAuto() {
    if (!playing) return;
    playing = false; syncPlay();
  }
  function syncPlay() {
    if (!playBtn) return;
    var on = playing && started;
    playBtn.querySelector(".hx__play-t").textContent = on ? S.pause : S.play;
    playBtn.classList.toggle("is-paused", !on);
  }
  function settle() {
    var k = Math.round(t);
    holdStart = performance.now(); holdUntil = holdStart + (k === 0 ? 3200 : k === 1 ? 4200 : k === 2 ? 3600 : 3000);
    if (k === 2 && Math.abs(t - 2) < 0.01 && synthT0 === Infinity) synthT0 = holdStart;
    if (Math.abs(t - k) < 0.01 && k !== settled) {
      settled = k;
      var dk = k ? S.desc[k - 1] : S.introDesc, nk = S.steps[k];
      if (desc) desc.textContent = dk;
      svg.setAttribute("aria-label", fill(S.label, { s: nk, d: dk }));
    }
  }

  /* ---------------- qualitative layer ---------------- */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { qcards.forEach(function (c) { c.key = ""; }); });
  function txtLen(n) { try { return n.getComputedTextLength(); } catch (e) { return 0; } }
  function drawQuotes(fit_) {
    // for each theme, the participant whose survey score deviates most from the line
    qcards.forEach(function (c, g) {
      var best = -1, bv = -1;
      data.forEach(function (d, i) { if (d.th !== g) return; var rr = Math.abs(d.y - (fit_.a + fit_.b * d.x)); if (rr > bv) { bv = rr; best = i; } });
      if (best < 0) { c.g.setAttribute("opacity", 0); return; }
      c.g.setAttribute("opacity", 1);
      var d = data[best], pos = d.y >= fit_.a + fit_.b * d.x ? 1 : 0, key = best + ":" + pos + ":" + group(d.y);
      if (c.key !== key) {
        c.key = key;
        var col = GROUP_C[group(d.y)];
        c.bar.setAttribute("fill", tone(col));
        c.w1 = 62 + ((best * 13) % 30); c.w2 = 34 + ((best * 7) % 24);
      }
      var sl = SLOTS[g], bx = sl[2] ? sl[0] - c.w : sl[0], by = sl[1];
      c.box.setAttribute("x", bx.toFixed(1)); c.box.setAttribute("y", by); c.box.setAttribute("width", c.w);
      c.bar.setAttribute("x", bx.toFixed(1)); c.bar.setAttribute("y", by);
      c.qt.setAttribute("x", (bx + 14).toFixed(1)); c.qt.setAttribute("y", by + 34);
      c.l1.setAttribute("x", (bx + 38).toFixed(1)); c.l1.setAttribute("y", by + 17); c.l1.setAttribute("width", c.w1);
      c.l2.setAttribute("x", (bx + 38).toFixed(1)); c.l2.setAttribute("y", by + 29); c.l2.setAttribute("width", c.w2);
      var px = X(d.x), py = Y(d.y);
      var ex = clamp(px, bx, bx + c.w), ey = clamp(py, by, by + 46);
      c.ln.setAttribute("d", "M" + ex.toFixed(1) + " " + ey.toFixed(1) + " L" + px.toFixed(1) + " " + py.toFixed(1));
      c.ring.setAttribute("cx", px.toFixed(1)); c.ring.setAttribute("cy", py.toFixed(1));
      c.ring.setAttribute("r", reduce ? 11 : (11 + 2.5 * Math.sin(NOW / 420 + g * 2)).toFixed(1));
    });
  }

  /* ---------------- render ---------------- */
  function mix(a, b, f) { return "rgb(" + Math.round(lerp(a[0], b[0], f)) + "," + Math.round(lerp(a[1], b[1], f)) + "," + Math.round(lerp(a[2], b[2], f)) + ")"; }

  function render(now) {
    NOW = now;
    if (introP < 1) { if (!introT0) introT0 = now; introP = clamp((now - introT0) / 900, 0, 1); }
    // data tween (shuffle)
    if (dataTo) {
      var df = clamp((now - dataT0) / 700, 0, 1), de = ease(df);
      data = dataTo.map(function (d, j) { return { x: lerp(dataFrom[j].x, d.x, de), y: lerp(dataFrom[j].y, d.y, de), th: d.th }; });
      if (df >= 1) { data = dataTo; dataTo = null; }
    }
    var dt = lastNow ? now - lastNow : 0; lastNow = now;
    if (!tw && (focusPause || drag >= 0 || !visible || document.hidden)) { holdUntil += dt; holdStart += dt; }
    // state tween
    if (tw) {
      var f = clamp((now - tw.t0) / tw.dur, 0, 1);
      t = lerp(tw.from, tw.to, ease(f));
      if (f >= 1) { t = tw.to; tw = null; settle(); }
    } else if (playing && started && visible && !document.hidden && drag < 0 && !focusPause && now > holdUntil) {
      goTo(Math.round(t) >= 4 ? 0 : Math.round(t) + 1, false);
    }

    var k0 = Math.min(Math.floor(t), 3), fr = t - k0, A, B, ops = [], ambF;
    var frs = null, arcs = null;
    if (tw && tw.snap) {
      var raw = clamp((now - tw.t0) / tw.dur, 0, 1);
      A = tw.snap; B = LAYOUTS[tw.to]();
      if (!tw.delay) { // a left-to-right wave over the target layout, with a little jitter
        var xs = B.map(function (b) { return b.cx; }), mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
        tw.delay = B.map(function (b, j) { return (b.cx - mn) / ((mx - mn) || 1) * 0.26 + ((j * 37) % 7) / 7 * 0.08; });
      }
      frs = tw.delay.map(function (d) { return ease(clamp((raw - d) / 0.66, 0, 1)); });
      arcs = A.map(function (a, j) { return (((j * 53) % 9) - 4) * 6; });
      for (var s0 = 0; s0 < 5; s0++) {
        var tgt = s0 === tw.to ? 1 : 0, o0 = tw.op0[s0];
        var pp = tgt > o0 ? clamp((raw - 0.35) / 0.65, 0, 1) : clamp(raw / 0.55, 0, 1); // old fades out first, new fades in late
        ops.push(lerp(o0, tgt, sine(pp)));
      }
      ambF = lerp(tw.amb0, ease(clamp(tw.to, 0, 1)), sine(raw));
    } else {
      A = LAYOUTS[k0](); B = LAYOUTS[k0 + 1]();
      for (var s1 = 0; s1 < 5; s1++) ops.push(clamp(1 - Math.abs(t - s1) * 1.7, 0, 1));
      ambF = ease(clamp(t, 0, 1));
    }
    var cur = [];
    var fit_ = fit();

    // repel near the mouse (not while dragging, not with reduced motion)
    for (var j = 0; j < N; j++) {
      var tx = 0, ty = 0;
      var a = A[j], b = B[j];
      if (frs) fr = frs[j];
      var cx = lerp(a.cx, b.cx, fr), cy = lerp(a.cy, b.cy, fr);
      if (arcs && !reduce) { // travel along a soft curve instead of a straight line
        var mdx = b.cx - a.cx, mdy = b.cy - a.cy, ml = Math.sqrt(mdx * mdx + mdy * mdy);
        if (ml > 20) { var bend = Math.sin(Math.PI * fr) * arcs[j] * Math.min(1, ml / 200); cx += -mdy / ml * bend; cy += mdx / ml * bend; }
      }
      if (ptr && !reduce && drag < 0 && j !== hover) {
        var dx = cx - ptr[0], dy = cy - ptr[1], d2 = dx * dx + dy * dy, dd = Math.sqrt(d2) || 1;
        var m = 16 * Math.exp(-d2 / (2 * 46 * 46));
        tx = dx / dd * m; ty = dy / dd * m;
      }
      off[j][0] += (tx - off[j][0]) * 0.16; off[j][1] += (ty - off[j][1]) * 0.16;
      var w = lerp(a.w, b.w, fr), h = lerp(a.h, b.h, fr), r = lerp(a.r, b.r, fr), rot = lerp(a.rot, b.rot, fr);
      var cc = [lerp(a.c[0], b.c[0], fr), lerp(a.c[1], b.c[1], fr), lerp(a.c[2], b.c[2], fr)], oo = lerp(a.o, b.o, fr);
      cur.push(sp(cx, cy, w, h, r, rot, cc, oo));
      cx += off[j][0]; cy += off[j][1];
      var n = nodes[j];
      if (j === hover && isData()) { w += 6; h += 6; r += 3; }
      n.setAttribute("x", (cx - w / 2).toFixed(1));
      n.setAttribute("y", (cy - h / 2).toFixed(1));
      n.setAttribute("width", w.toFixed(1));
      n.setAttribute("height", h.toFixed(1));
      n.setAttribute("rx", Math.min(r, w / 2, h / 2).toFixed(1));
      n.setAttribute("transform", rot ? "rotate(" + rot.toFixed(1) + " " + cx.toFixed(1) + " " + cy.toFixed(1) + ")" : "");
      n.setAttribute("fill", tone(cc));
      n.setAttribute("fill-opacity", oo.toFixed(2));
    }
    lastSpecs = cur; lastOps = ops; lastAmb = ambF;

    // layer opacities
    for (var s = 0; s < 5; s++) {
      var op = ops[s].toFixed(2);
      under[s].setAttribute("opacity", op); over[s].setAttribute("opacity", op);
      under[s].style.visibility = over[s].style.visibility = op > 0 ? "visible" : "hidden";
    }

    // population field
    var fe = ambF;
    for (var q = 0; q < AMB; q++) {
      var P = POP[N + q], rp = ringPos(N + q, now);
      var ax = rp[0], ay = rp[1], o2 = off[N + q];
      if (ptr && !reduce) {
        var ddx = ax - ptr[0], ddy = ay - ptr[1], dd2 = ddx * ddx + ddy * ddy, dds = Math.sqrt(dd2) || 1, mm = 22 * Math.exp(-dd2 / (2 * 60 * 60));
        o2[0] += (ddx / dds * mm - o2[0]) * 0.12; o2[1] += (ddy / dds * mm - o2[1]) * 0.12;
      } else { o2[0] *= 0.9; o2[1] *= 0.9; }
      var c2 = amb[q];
      var zz = lerp(P.size, P.size * 0.55, fe) * (0.2 + 0.8 * ease(introP)), sq = shape(ax + o2[0], ay + o2[1], zz, P.sh, P.c, 1);
      c2.setAttribute("x", (sq.cx - sq.w / 2).toFixed(1)); c2.setAttribute("y", (sq.cy - sq.h / 2).toFixed(1));
      c2.setAttribute("width", sq.w.toFixed(1)); c2.setAttribute("height", sq.h.toFixed(1)); c2.setAttribute("rx", sq.r.toFixed(1));
      c2.setAttribute("transform", sq.rot ? "rotate(45 " + sq.cx.toFixed(1) + " " + sq.cy.toFixed(1) + ")" : "");
      c2.setAttribute("fill", tone(P.c));
      c2.setAttribute("fill-opacity", lerp(0.72, 0.14, fe).toFixed(2));
    }
    synthSep.setAttribute("opacity", synthG.toFixed(2));
    if (ops[1] > 0.01 && !reduce) { var scx = scanX().toFixed(1); scan.setAttribute("d", "M" + scx + " " + (PY0 - 6) + " V" + PY1); } else scan.setAttribute("d", "");
    // two "text" lines ride on each note in the synthesis
    if (ops[2] > 0.01) for (var nn = 0; nn < N; nn++) {
      var sx = cur[nn]; noteLines[nn].setAttribute("transform", "translate(" + sx.cx.toFixed(1) + " " + sx.cy.toFixed(1) + ") rotate(" + sx.rot.toFixed(1) + ") scale(" + (sx.w / 34).toFixed(2) + ")");
    }

    if (startWrap) {
      var so = clamp(1 - t * 2.5, 0, 1);
      startWrap.style.opacity = so.toFixed(2);
      var hid = so < 0.05;
      if (startWrap.hidden !== hid) startWrap.hidden = hid;
    }

    // live numbers
    line.setAttribute("d", "M" + X(0.2) + " " + Y(clamp(fit_.a + fit_.b * 0.2, -1, 11)).toFixed(1) + " L" + X(9.8) + " " + Y(clamp(fit_.a + fit_.b * 9.8, -1, 11)).toFixed(1));
    resid.setAttribute("d", data.map(function (d) { return "M" + X(d.x).toFixed(1) + " " + Y(d.y).toFixed(1) + " V" + Y(fit_.a + fit_.b * d.x).toFixed(1); }).join(""));
    var sign = fit_.b < 0 ? " − " : " + ";
    eq.textContent = "ŷ = " + f2(fit_.a) + sign + f2(Math.abs(fit_.b)) + "x";
    r2t.textContent = "R² = " + f2(fit_.r2);
    var counts = [0, 0, 0], sums = [0, 0, 0];
    data.forEach(function (d) { counts[d.th]++; sums[d.th] += d.y; });
    heads.forEach(function (h, g) { h.textContent = String(counts[g]); });
    if (under[1].style.visibility !== "hidden") drawQuotes(fit_);

    var kN = Math.round(t), exact = Math.abs(t - kN) < 0.01;
    var read = [S.introRead, S.steps[1], S.themes.map(function (g, i2) { return g + " " + counts[i2]; }).join(" · "), S.flowRead, S.kpi + " " + f1(fit_.mean)][kN];
    if (readout && readout.textContent !== read) readout.textContent = read;
    if (stepNo) {
      var sn = S.fig + " 0" + "abcde"[kN] + " · " + S.steps[kN];
      if (stepNo.textContent !== sn) stepNo.textContent = sn;
    }
    // phase rail: past phases full, the current one fills while it is on screen, the next ones empty
    var curK = tw ? tw.to : kN, hp = tw || reduce || !playing ? 0 : clamp((now - holdStart) / Math.max(1, holdUntil - holdStart), 0, 1);
    chips.forEach(function (c, ci) {
      var on = ci === curK;
      if (c.classList.contains("is-on") !== on) { c.classList.toggle("is-on", on); if (on) c.setAttribute("aria-current", "step"); else c.removeAttribute("aria-current"); }
      var fv = ci < curK ? 1 : on ? hp : 0;
      c.style.setProperty("--f", fv.toFixed(3));
    });
    // option 04: the name of the current phase sits to the right of the dots
    if (curEl && curEl.dataset.k !== String(curK) && chips[curK]) {
      var lbl = chips[curK].querySelector(".hx__ph-t");
      if (lbl) { curEl.innerHTML = lbl.innerHTML; curEl.dataset.k = String(curK); }
    }
    svg.classList.toggle("is-data", isData());
    host.classList.toggle("is-started", t > 0.02);

    // tooltip
    // the coordinate tooltip on hover was removed (points: circles = quantitative data, quadrilaterals = qualitative)
    var ti = -1;
    if (ti >= 0 && isData()) {
      var p = data[ti], tx2 = clamp(X(p.x), vb.x + 70, vb.x + vb.w - 70), ty2 = Y(p.y) - 22;
      if (ty2 < 24) ty2 = Y(p.y) + 34;
      tipT.textContent = "x " + f1(p.x) + " · y " + f1(p.y);
      tipT.setAttribute("x", tx2); tipT.setAttribute("y", ty2 + 4);
      var tw2 = tipT.getComputedTextLength ? tipT.getComputedTextLength() + 18 : 110;
      tipBg.setAttribute("x", tx2 - tw2 / 2); tipBg.setAttribute("y", ty2 - 13); tipBg.setAttribute("width", tw2);
      tip.setAttribute("opacity", 1);
    } else tip.setAttribute("opacity", 0);

    if (visible) requestAnimationFrame(render); else running = false;
  }

  /* ---------------- input ---------------- */
  function svgPoint(e) {
    var m = svg.getScreenCTM();
    if (!m) return null;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var q = pt.matrixTransform(m.inverse());
    return [q.x, q.y];
  }
  svg.addEventListener("pointermove", function (e) {
    var q = svgPoint(e);
    if (e.pointerType === "mouse") ptr = q;
    if (drag >= 0 && q) {
      data[drag] = { th: data[drag].th, x: clamp((q[0] - PX0) / (PX1 - PX0) * 10, 0.2, 9.8), y: clamp((PY1 - q[1]) / (PY1 - PY0) * 10, 0.2, 9.8) };
    }
  });
  svg.addEventListener("pointerleave", function () { ptr = null; if (drag < 0) hover = -1; });
  svg.addEventListener("pointerover", function (e) {
    var i2 = e.target.getAttribute && e.target.getAttribute("data-i");
    if (i2 != null && drag < 0) hover = +i2;
  });
  svg.addEventListener("pointerout", function (e) {
    if (e.target.getAttribute && e.target.getAttribute("data-i") != null && drag < 0) hover = -1;
  });
  svg.addEventListener("pointerdown", function (e) {
    var i2 = e.target.getAttribute && e.target.getAttribute("data-i");
    down = { x: e.clientX, y: e.clientY, onPoint: false };
    if (i2 == null) return;
    if (!isData() || tw || dataTo) return; // outside (b) Dados a tap just steps through the phases (see click below)
    e.preventDefault();
    down.onPoint = true;
    drag = +i2; hover = drag;
    svg.setPointerCapture && svg.setPointerCapture(e.pointerId);
    svg.classList.add("is-dragging");
  });
  function endDrag(e) {
    if (drag < 0) return;
    drag = -1;
    holdUntil = performance.now() + 4000; // give time to read the new line, then carry on
    svg.classList.remove("is-dragging");
    if (e.pointerType !== "mouse") hover = -1;
  }
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  // tap / click on the left half → previous phase, right half → next phase (wraps around)
  var down = null;
  function sideOf(clientX) { var r = svg.getBoundingClientRect(); return clientX - r.left < r.width / 2 ? -1 : 1; }
  svg.addEventListener("click", function (e) {
    var d = down; down = null;
    if (d && (d.onPoint || Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10)) return; // a drag, not a tap
    var cur = tw ? tw.to : Math.round(t), nx = (cur + sideOf(e.clientX) + 5) % 5;
    goTo(nx, true);
  });
  svg.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || drag >= 0) return;
    var onPoint = isData() && e.target.getAttribute && e.target.getAttribute("data-i") != null;
    svg.style.cursor = onPoint ? "" : sideOf(e.clientX) < 0 ? "w-resize" : "e-resize";
  });

  chips.forEach(function (c) {
    c.addEventListener("click", function () { goTo(+c.getAttribute("data-step"), true); });
  });
  // keyboard users: the animation waits while focus is on the phase names
  host.addEventListener("focusin", function (e) { var fv = false; try { fv = e.target.matches(":focus-visible"); } catch (x) {} focusPause = fv; });
  host.addEventListener("focusout", function (e) { if (!host.contains(e.relatedTarget)) focusPause = false; });

  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(svg); else window.addEventListener("resize", resize);

  var running = false;
  function start() { if (!running) { running = true; requestAnimationFrame(render); } }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
    }).observe(host);
  }
  syncPlay();
  // reader preferences changed (menu): theme colours and "reduce motion" apply right away
  window.addEventListener("prefschange", function () {
    dark = !!(window.mvPrefs && window.mvPrefs.dark());
    qcards.forEach(function (c) { c.key = ""; });
    var r = window.mvPrefs ? window.mvPrefs.reduce() : reduce;
    if (r !== reduce) { reduce = r; if (reduce) { introP = 1; playing = false; } else { playing = true; started = true; holdUntil = performance.now() + 1500; } syncPlay(); }
    start();
  });
  settle();
  start();
})();
