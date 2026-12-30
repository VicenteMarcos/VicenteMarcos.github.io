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
  var OLV_DK = [72, 214, 204], FRB_DK = [185, 212, 77];
  function toneArr(c) { // the colour as drawn: contrast colours swap to their dark-page versions; blues are lifted
    if (dark && c.k === "hi") return OLV_DK;
    if (dark && c.k === "act") return FRB_DK;
    if (dark && c.dk) return c.dk; // tonal variants of olive / amarelo ouro carry their own dark-page colour
    if (!dark || c.raw) return c;
    var l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255, k = l < 0.4 ? 0.78 : 0.1;
    return [c[0] + (214 - c[0]) * k, c[1] + (228 - c[1]) * k, c[2] + (240 - c[2]) * k];
  }
  // instead of transparency, data marks fade by moving their colour toward the page background (always fully opaque)
  function toBg(c, w) { var t = toneArr(c), b = dark ? [22, 26, 44] : [239, 239, 243], o = [lerp(t[0], b[0], w), lerp(t[1], b[1], w), lerp(t[2], b[2], w)]; o.raw = true; return o; }
  function toInk(c, w) { var t = toneArr(c), b = dark ? [236, 238, 246] : [22, 26, 44], o = [lerp(t[0], b[0], w), lerp(t[1], b[1], w), lerp(t[2], b[2], w)]; o.raw = true; return o; } /* o oposto do fundo: claro no tema escuro, escuro no claro */
  var PT_FADE = 0.6; // data points never move more than 60% toward the page colour, so every point stays minimally visible
  function desat(o, k) { var g = 0.299 * o[0] + 0.587 * o[1] + 0.114 * o[2], d = [lerp(o[0], g, k), lerp(o[1], g, k), lerp(o[2], g, k)]; d.raw = true; return d; }
  function tone(c) { var t = toneArr(c); return "rgb(" + Math.round(t[0]) + "," + Math.round(t[1]) + "," + Math.round(t[2]) + ")"; }

  var S = {
    pt: {
      steps: ["Caos", "Dados", "Síntese", "Fluxo", "Design", "Resultados"],
      desc: [
        "24 participantes ilustrativos: a posição vem do questionário, a forma vem do tema da entrevista.",
        "Os mesmos pontos viram notas, agrupadas pelo tema da entrevista. A cor mostra a faixa de satisfação; a média de cada tema vem do questionário.",
        "As notas viram etapas e conexões de um fluxo, com uma decisão e um caminho de volta.",
        "E o fluxo vira design. O gráfico dentro da tela é feito dos mesmos números.",
        ""
      ],
      between: "Entre {a} e {b}",
      stepOf: "Etapa {n} de 6: {s}",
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
      steps: ["Chaos", "Data", "Synthesis", "Flow", "Design", "Results"],
      desc: [
        "24 illustrative participants: position comes from the survey, shape from the interview theme.",
        "The same points become notes, grouped by interview theme. Colour shows the satisfaction range; each theme's mean comes from the survey.",
        "The notes become the steps and connections of a flow, with a decision and a way back.",
        "And the flow becomes a screen. The chart inside it is made of the same numbers.",
        ""
      ],
      between: "Between {a} and {b}",
      stepOf: "Step {n} of 6: {s}",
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

  /* (f) Resultados: after launch, the business result is measured. Default: D, a revenue waterfall that counts up to the total (?measure / ?wf pick the other studied takes). */
  /* última etapa: a receita nova, decomposta pelas melhorias que a geraram */
  var MTXT = lang === "pt"
    ? ["Depois do lançamento, a receita nova é decomposta pelas melhorias que a geraram.", "impacto na receita"]
    : ["After launch, the new revenue is broken down by the improvements that drove it.", "revenue impact"];
  S.desc[4] = MTXT[0];

  var nf = new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var nf1 = new Intl.NumberFormat(lang === "pt" ? "pt-BR" : "en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function f2(v) { return nf.format(v).replace("-", "−"); }
  function f1(v) { return nf1.format(v); }
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }

  /* ---------------- palette & geometry ---------------- */
  var INK = [31, 35, 63], VIOLET = [49, 58, 153], LAV = [116, 134, 215], LAV2 = [185, 194, 225], SIENNA = [172, 184, 227], PEACH = [184, 194, 229], SUN = [184, 194, 229], PAPER = [248, 248, 250];
  var OLV = [18, 155, 146], FRB = [139, 164, 5]; OLV.k = "hi"; FRB.k = "act"; // verde-oliva = dado em destaque · amarelo ouro = ação
  // tonal ladders of the three base colours (dark → light); olive and amarelo ouro variants carry their dark-page colour
  function tn(c, d) { c.dk = d; return c; }
  // seven tones per base colour, from very dark to very light; each carries its own dark-page version
  function ladder(a, b, da, db) { var out = []; for (var q = 0; q < 7; q++) { var f = q / 6; out.push(tn([lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)], [lerp(da[0], db[0], f), lerp(da[1], db[1], f), lerp(da[2], db[2], f)])); } return out; }
  var SHADES = [
    ladder([49, 58, 153], [210, 215, 236], [78, 94, 179], [224, 228, 247]),
    ladder([3, 112, 105], [189, 235, 230], [6, 135, 128], [194, 243, 238]),
    ladder([104, 123, 0], [221, 235, 180], [143, 167, 37], [225, 240, 186])
  ];
  /* pontos de dados: no claro, tons mais profundos (contraste de 3:1 ou mais com a página); no escuro, os mesmos de sempre */
  var TONS = [
    ladder([49, 58, 153], [150, 165, 235], [78, 94, 179], [224, 228, 247]),
    ladder([3, 112, 105], [40, 180, 168], [6, 135, 128], [194, 243, 238]),
    ladder([84, 101, 0], [160, 184, 20], [143, 167, 37], [225, 240, 186])
  ];

  var GROUP_C = [OLV, LAV, FRB]; // high · mid · low satisfaction (low = where to act)
  var TEAL = [185, 194, 225], CORAL = [172, 177, 199], OCHRE = [129, 133, 152];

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
      var gi = group(d.y), c = TONS[gi === 0 ? 1 : gi === 1 ? 0 : 2][(i * 5) % 4 + (dark ? 3 : 0)], px = X(d.x), py = Y(d.y); // the group hue, in any of six tones (the palest is left out so every point stays visible)
      var g = reduce ? 1 : 1 + 0.55 * Math.exp(-Math.pow((px - sx) / 22, 2)) + 0.06 * Math.sin(NOW / 900 + i * 1.3);
      var th = d.th === 0 || i % 5 !== 0 ? 0 : d.th; /* como no caos: quase todos são círculos; os formatos de tema aparecem na etapa seguinte */
      if (th === 0) return sp(px, py, 9 * g, 9 * g, 4.5 * g, 0, c, 1);
      if (th === 1) return sp(px, py, 8.5 * g, 8.5 * g, 1.5, 0, c, 1);
      return sp(px, py, 8 * g, 8 * g, 1.5, 45, c, 1);
    });
  }

  var NOTE = (function () { var r = rng(81), out = []; for (var i = 0; i < N; i++) out.push({ x: r(), y: r(), rot: (r() - 0.5) * 70, p: r() * 6.28, f: 0.4 + r() * 0.5 }); return out; })();
  var NOTE_C = [OLV, LAV, FRB];
  var synthT0 = Infinity, synthG = 0;
  var HUBS = [[320, 132], [168, 364], [472, 364]]; // one hub per theme: an affinity network
  function layoutSynth() {
    // each note orbits the hub of its theme and is tied to it by a thread (drawn under the notes)
    var out = new Array(N), buckets = [[], [], []];
    data.map(function (_, i) { return i; }).sort(function (p, q) { return data[q].y - data[p].y; }).forEach(function (i) { buckets[data[i].th].push(i); });
    synthG = 1;
    buckets.forEach(function (b, g) {
      var n = b.length, rr = n <= 5 ? 66 : n <= 12 ? 96 : 112, dir = g === 1 ? 1 : -1, H = HUBS[g];
      b.forEach(function (i, k) {
        var a = k / Math.max(1, n) * 6.2832 + (reduce ? 0 : NOW / 6000 * dir) + g * 0.6;
        var wob = reduce ? 0 : Math.sin(NOW / 900 + i * 1.7) * 3;
        out[i] = sp(H[0] + Math.cos(a) * (rr + wob), H[1] + Math.sin(a) * (rr + wob), 18, 18, 9, 0, toBg(TONS[g === 0 ? 1 : g === 1 ? 0 : 2][(k * 5) % 4 + (dark ? 3 : 0)], dark ? 0.3 : 0.08), 1); // evidence: small, lighter, in the theme's range of tones
      });
    });
    return out;
  }

  var NODES = [
    sp(70, 190, 26, 26, 13, 0, INK),          // start
    sp(178, 190, 70, 92, 10, 0, SHADES[0][3]),  // screen A · light blue
    sp(305, 190, 70, 92, 10, 0, SHADES[1][4]),  // screen B · pale olive
    sp(432, 190, 46, 46, 4, 45, FRB),   // decision · amarelo ouro: the point where the person acts
    sp(560, 190, 70, 92, 10, 0, SHADES[0][2]),  // screen C · mid blue
    sp(432, 382, 70, 92, 10, 0, SHADES[2][5]),  // help screen · pale amarelo ouro (the detour)
    sp(560, 382, 26, 26, 13, 0, OLV)          // end · the result, in verde-oliva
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
        out[i] = sp(p[0], p[1], 6, 6, 3, 0, back ? TONS[2][1 + j2 % 4] : TONS[j2 % 3 === 1 ? 1 : 0][(j2 * 2) % 5], 1); // people moving through: blue and olive tones forward, amarelo ouro on the way back
      }
    });
    return out;
  }

  var UI = [
    sp(282, 100, 112, 14, 3, 0, INK), sp(300, 122, 150, 6, 3, 0, INK, 0.3), sp(400, 106, 28, 28, 14, 0, SUN),
    sp(251, 147, 52, 18, 9, 0, VIOLET), sp(309, 147, 52, 18, 9, 0, INK, 0.1), sp(367, 147, 52, 18, 9, 0, INK, 0.1),
    sp(320, 334, 190, 36, 10, 0, INK, 0.06), sp(320, 376, 190, 36, 10, 0, INK, 0.06),
    sp(320, 426, 190, 38, 19, 0, FRB),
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
        out[i] = sp(cx, 288 - h / 2, 8, h, 2, 0, (reduce ? i === maxI : bar === hi) ? OLV : VIOLET, 1); bar++;
      } else {
        var u = UI[ui], c = u.c, op = u.o, w = u.w, h2 = u.h;
        if (ui >= 3 && ui <= 5) { var on = ui - 3 === tab; c = on ? FRB : INK; op = on ? 1 : 0.1; }
        if (ui >= 9 && ui <= 11) { var on2 = ui - 9 === dotA; c = on2 ? FRB : INK; op = on2 ? 1 : 0.25; w = on2 ? 14 : 6; }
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
        a: r() * Math.PI * 2, rr: 0.74 + r() * 0.44, size: (2 + Math.pow(r(), 2.2) * 8) * 0.7, fx: 0.7 + r() * 0.9, fy: 0.7 + r() * 0.9, sh: (function (u) { return u < 0.85 ? 0 : u < 0.93 ? 1 : 2; })(r()), // mostly circles
        cu: r(), get c() { var u = this.cu; return TONS[u < 0.5 ? 0 : u < 0.75 ? 1 : 2][Math.floor(u * 28) % 4 + (dark ? 3 : 0)]; }, /* recalculada: acompanha a troca de tema */ // base hue × tone: no near-page tones (the three palest in light, the three deepest in dark)
        su: r(), sv: r(), fu: r(), fv: r(), ph: r() * 6.28
      });
    }
    return out;
  })();
  /* tamanho dos pontos só na fase Caos: três faixas com cauda longa — 10% pequenos, 80% médios e 10% grandes;
     entre os grandes, poucos chegam um pouco mais longe (até ~11) */
  function CZ(P) { return CZ0(P) * 0.7; } /* elementos menores na etapa Caos (70% do tamanho anterior) */
  function CZ0(P) {
    var s = P.size, u = P.su;
    if (u < 0.1) return s;                                   /* pequenos */
    if (u < 0.9) return s * 1.35 + 0.6;                       /* médios */
    var tl = (u - 0.9) / 0.1; return s * 1.2 + 0.8 + 2.2 * Math.pow(tl, 2.5); /* grandes, com cauda longa */
  }
  var introP = reduce ? 1 : 0, introT0 = 0;
  // "chaos": raw data scattered over the whole canvas, drifting on its own
  /* Chaos spread ("A", the default): the field bleeds past the page's useful width (fading smoothly outside the column) and has no clean top or bottom edge;
     a share of points leaks up and down with a thinning tail. K[j] fades the ones that drift far from the core. */
  var K = [], CH = (function () {
    var r = rng(97), out = [];
    function g() { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    var CL = []; for (var c = 0; c < 7; c++) CL.push({ x: r(), y: 0.15 + r() * 0.7, s: 0.05 + r() * 0.09, sy: 0.12 + r() * 0.18 });
    for (var j = 0; j < N + AMB; j++) out.push({ g1: g(), g2: g(), u: r(), v: r(), t: r(), cl: CL[Math.floor(r() * CL.length)], e: r() });
    return out;
  })();

  function chaosBase(j) {
    var p = POP[j], m = 14;
    if (vb.pl == null) { K[j] = 1; return [vb.x + m + p.su * (vb.w - 2 * m), vb.y + m + p.sv * (vb.h - 2 * m)]; }
    var c = CH[j], L = vb.pl - 24, R = vb.pr + 24, Wd = R - L, T = vb.y, Hh = vb.h, cx = (L + R) / 2, cy = T + Hh / 2, x, y, k = 1;
    // full bleed, ragged top and bottom; outside the content column the points fade out gradually
      x = L + c.u * Wd; y = T + c.v * Hh;
      if (c.t < 0.22) y = T - Math.min(-Math.log(1 - c.e), 1.2) * 24; else if (c.t > 0.86) y = T + Hh + Math.min(-Math.log(1 - c.e), 1.6) * 36; // capped tails: never reach the buttons above or the step bar below
      var out1 = y < T ? (T - y) / 140 : y > T + Hh ? (y - T - Hh) / 120 : 0, kv = clamp(1 - out1, 0.15, 1);
      // horizontal: full strength inside the column, then a smooth ease down to the faint level of the (b) Dados field
      var cl = vb.x + 24, cr = vb.x + vb.w - 24, dx = x < cl ? cl - x : x > cr ? x - cr : 0, sm = clamp(dx / 90, 0, 1); sm = sm * sm * (3 - 2 * sm); // a short ramp: faint soon after the column edge
      k = kv * (1 - sm * 0.8);
    K[j] = k; return [x, y];
  }
  /* Chaos as currents: every point is carried by three drifting eddies plus a soft wobble, leaving a long trail;
     the cursor stirs its own eddy. Positions are simulated (FX/FY), seeded from chaosBase, and wrap inside the bleed area. */
  var FX = [], FY = [], FVX = [], FVY = [], TRL = [], LF = [], LT = [], flowLast = 0;
  function kAt(x, y) { // same fade as chaosBase A: full inside the column, fainter above/below and past its sides
    var T = vb.y, Hh = vb.h, out1 = y < T ? (T - y) / 140 : y > T + Hh ? (y - T - Hh) / 120 : 0, kv = clamp(1 - out1, 0.15, 1);
    var cl = vb.x + 24, cr = vb.x + vb.w - 24, dx = x < cl ? cl - x : x > cr ? x - cr : 0, sm = clamp(dx / 90, 0, 1); sm = sm * sm * (3 - 2 * sm);
    return kv * (1 - sm * 0.8);
  }
  function seedFlow(j) { // start already gathered toward the middle (the pull keeps it that way)
    var b0 = chaosBase(j), cx0 = vb.x + vb.w / 2, cy0 = vb.y + vb.h / 2, u = POP[j].fu, sq = 0.45 + 0.55 * u * u;
    FX[j] = cx0 + (b0[0] - cx0) * sq; FY[j] = cy0 + (b0[1] - cy0) * (0.5 + 0.5 * u); TRL[j] = [];
    LT[j] = 5 + POP[j].fv * 7; LF[j] = LT[j] * (0.2 + 0.8 * POP[j].su); // staggered, so points don't all reappear at once
  }
  function sizeF(j) { // each point grows and shrinks slowly as it moves, never past its own size
    if (reduce) return 1; var P = POP[j]; return 0.1 + 0.9 * (0.5 + 0.5 * Math.sin(NOW / (1700 * P.fx) + P.ph * 3));
  }
  function swirlV(x, y, cx, cy, str, core) { var dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy + core * core; return [-dy / d2 * str, dx / d2 * str]; }
  var FAST = {}; // the two racers: medium-to-large points, picked once
  (function () { var c = []; for (var i = 0; i < N; i++) if (POP[i].size >= 3) c.push(i); c.sort(function (a, b) { return POP[b].fu - POP[a].fu; }); c.slice(0, 2).forEach(function (i) { FAST[i] = 1; }); })();
  var flowTick = 0;
  function flowStep(now) {
    var dt = flowLast ? Math.min(0.05, (now - flowLast) / 1000) : 0; flowLast = now; flowTick++;
    var L = (vb.pl == null ? vb.x : vb.pl) - 24, R = (vb.pr == null ? vb.x + vb.w : vb.pr) + 24, T = vb.y + 6, B = vb.y + vb.h + 30; // nothing climbs above the stage: the text sits just over it
    var V = [[vb.x + vb.w * 0.25 + Math.sin(now / 3000) * 60, vb.y + vb.h * 0.45, 1], [vb.x + vb.w * 0.62, vb.y + vb.h * 0.35 + Math.cos(now / 2600) * 50, -1], [vb.x + vb.w * 0.82 + Math.sin(now / 2200) * 40, vb.y + vb.h * 0.7, 1]];
    for (var j = 0; j < N + AMB; j++) {
      if (FX[j] == null) { seedFlow(j); }
      if (reduce || !dt) continue;
      var x = FX[j], y = FY[j], vx = Math.sin(y / 110 + now / 1600) * 12, vy = Math.cos(x / 130 + now / 1900) * 12;
      for (var v = 0; v < 3; v++) { var sw = swirlV(x, y, V[v][0], V[v][1], 9000 * V[v][2], 90); vx += sw[0]; vy += sw[1]; }
      var flee = 0; // the cursor no longer stirs the chaos
      var pcx = vb.x + vb.w / 2, pcy = vb.y + vb.h / 2;
      // inertia: each point eases toward the field's velocity, so its path bends in arcs instead of turning on the spot
      // more inertia while fleeing: very soft curves
      var ia = 1 - Math.exp(-dt * (1.1 - 0.5 * flee)), pvx = FVX[j] == null ? vx : FVX[j], pvy = FVY[j] == null ? vy : FVY[j];
      vx = pvx + (vx - pvx) * ia; vy = pvy + (vy - pvy) * ia;
      var spd = Math.hypot(vx, vy), cap = 140 + 300 * flee; if (spd > cap) { vx *= cap / spd; vy *= cap / spd; }
      FVX[j] = vx; FVY[j] = vy;
      var P1 = POP[j], spf = 0.35 + 1.3 * (0.5 + 0.5 * Math.sin(now / (2600 * P1.fy) + P1.ph * 1.7)); // each point speeds up and slows down on its own rhythm
      if (FAST[j]) spf = 6.5; // two points race at a constant, very high speed along their whole path: the chaos
      x += vx * dt * spf; y += vy * dt * spf;
      var jump = false;
      LF[j] -= dt;
      if (LF[j] <= 0 || x < L || x > R || y < T || y > B) { // each point lives a few seconds, then reappears around the middle: denser centre, emptier corners
        var ga = Math.random() * 6.2832, gr = Math.sqrt(-2 * Math.log(1 - Math.random() * 0.995));
        x = clamp(pcx + Math.cos(ga) * gr * vb.w * 0.3, L, R); y = clamp(pcy + Math.sin(ga) * gr * vb.h * 0.26, T, B);
        jump = true; FVX[j] = FVY[j] = null; LT[j] = LF[j] = 5 + Math.random() * 7;
      }
      FX[j] = x; FY[j] = y;
      var tr = TRL[j]; if (jump) tr.length = 0; if (flowTick % 3 === 0 || !tr.length) tr.push(x, y); // a sample every third frame: longer trails, lighter paths
      var mx = (j < N ? 140 : 70) * 2; // trail length in samples (a sample every third frame): long tails
      while (tr.length > mx) tr.splice(0, 2);
    }
  }
  function ringPos(j) {
    if (FX[j] == null) { seedFlow(j); }
    var age = LT[j] - LF[j], env = reduce ? 1 : clamp(Math.min(age, LF[j]) / 0.7, 0, 1); // fade in after reappearing, fade out before
    K[j] = kAt(FX[j], FY[j]) * env; // each point keeps its own tone; it only shifts toward the background past the column edges and when it reappears
    return [FX[j], FY[j]];
  }
  var NOW = 0, measT0 = 0; // measT0: when the (f) count starts, so it always begins from zero on arrival
  // circle · square · diamond, sized so the three read as the same "weight"
  function shape(cx, cy, z, sh, c, o, spin) {
    if (sh === 0) return sp(cx, cy, z * 2, z * 2, z, 0, c, o);
    if (sh === 1) return sp(cx, cy, z * 1.8, z * 1.8, Math.max(1, z * 0.22), spin || 0, c, o);
    return sp(cx, cy, z * 1.7, z * 1.7, Math.max(1, z * 0.2), 45 + (spin || 0), c, o);
  }
  function spinOf(j) { // (a) only: squares and diamonds turn slowly on their own axis, each at its own pace and direction
    if (reduce) return 0; var P = POP[j], dir = P.fu < 0.5 ? -1 : 1; var r = (NOW / (40 + 60 * P.fv) * dir + P.ph * 57) % 90; return r < 0 ? r + 90 : r; // squares look the same every 90°, so wrapping is invisible and the hand-off to (b) never spins far
  }
  function layoutRing() {
    var out = [];
    for (var j = 0; j < N; j++) {
      var q = ringPos(j, NOW), z = CZ(POP[j]) * (0.2 + 0.8 * ease(introP)) * sizeF(j), sh = data[j].th === 0 || j % 5 !== 0 ? 0 : data[j].th; // no caos e em (b) Dados, quase todos são círculos (só 1 em cada 5 mostra o formato do seu tema, que todos assumem na etapa seguinte)
      out.push(shape(q[0], q[1], z, sh, toBg(POP[j].c, Math.min(dark ? PT_FADE : 0.45, 1 - (dark ? 0.85 : 0.97) * (K[j] == null ? 1 : K[j]))), 1, spinOf(j)));
    }
    return out;
  }
  /* ---------------- (f) measurement layouts ---------------- */

            // B: revenue ↑, conversion ↑, support tickets ↓, cancellations ↓
   // C: actual, target (0–1)
  var WF = [0.46, 0.12, 0.08, 0.06, 0.05];
  // dark mode: a ladder of distinct blues (light enough that tone() barely shifts them): base · four improvements, each a step lighter · total
  var WF_BASE_DK = [67, 80, 148]; WF_BASE_DK.raw = true; // first bar: deepest blue of the ladder (kept as is, not lifted by tone())
  var WF_TOT = OLV, WF_TOT_DK = OLV; // total = dado em destaque (verde-oliva)
  var WF_DK = [WF_BASE_DK, [116, 134, 215], [135, 152, 222], [157, 172, 231], [180, 193, 243], WF_TOT_DK];                         // D: baseline + four improvements

  var COH_B = [1, 0.6, 0.42, 0.32, 0.26, 0.22], COH_A = [1, 0.78, 0.66, 0.58, 0.53, 0.5];

  function layoutMeasure() {
    var out = new Array(N), o = order(), pul = reduce ? 0 : Math.sin(NOW / 520);
    o.forEach(function (i, k) {
      var s2;
      // revenue waterfall: baseline + improvements = total, counted up part by part
      var col = Math.floor(k / 4), pd = k % 4, cxD = 130 + col * 76, base = 0, hD;
      if (col === 0) hD = WF[0]; else if (col < 5) { for (var w2 = 0; w2 < col; w2++) base += WF[w2]; hD = WF[col]; } else hD = WF.reduce(function (p, q) { return p + q; }, 0);
      var el5 = NOW - measT0, cyc = reduce ? 0.8 : el5 < 0 ? 0 : (el5 % 6400) / 6400, colC = dark ? WF_DK[col] : col === 0 ? LAV : col === 5 ? WF_TOT : VIOLET;
      var bx = cxD, by = 400 - base * 360 - hD * 180, bw = 44, bh = hD * 360, bo = 1, py = 400 - (base + hD) * 360 - 16, pw = 34, po = col === 5 ? 1 : 0.6, ext = null;
      // each part counts up and the total grows with it
        var st = col * 0.11, pr = reduce ? 1 : ease(clamp((cyc - st) / 0.1, 0, 1)) * (cyc > 0.93 ? 1 - ease(clamp((cyc - 0.93) / 0.06, 0, 1)) : 1);
        if (col === 5 && !reduce) { var acc = 0; for (var c5 = 0; c5 < 5; c5++) acc += WF[c5] * ease(clamp((cyc - c5 * 0.11) / 0.1, 0, 1)); pr = acc / hD * (cyc > 0.93 ? 1 - ease(clamp((cyc - 0.93) / 0.06, 0, 1)) : 1); }
        bh = hD * 360 * pr; by = 400 - base * 360 - bh / 2;
        po *= pr; py = (400 - base * 360 - bh) - 16; pw = 34 * (Math.max(0.3, pr));
        if (pr < 0.02) { bo = 0; po = 0; }
      s2 = ext ? ext : pd === 0 ? sp(bx, by, bw, Math.max(0.5, bh), 4, 0, colC, bo)
        : pd === 1 ? sp(bx, py, pw, 10, 5, 0, col >= 1 && col <= 4 ? FRB : colC, po)
        : pd === 2 ? sp(cxD, 426, 40, 8, 4, 0, INK, 0.3)
        : sp(cxD, 444, 10, 10, col === 3 ? 2 : 5, col === 3 ? 45 : 0, col >= 1 && col <= 4 ? FRB : dark ? WF_DK[col] : col === 0 ? LAV : WF_TOT, 0.8);
      out[i] = s2;
    });
    return out;
  }
  var LAYOUTS = [layoutRing, layoutData, layoutSynth, layoutFlow, layoutScreen, layoutMeasure];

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

  /* Reflexo inclinado: em vez de cor chapada, cada forma recebe um degradê acetinado da própria cor
     (mais clara em cima, corte de reflexo na diagonal, um pouco mais escura na base). Textos e linhas ficam lisos. */
  var fxDefs = null, fxCache = {}, fxN = 0, fxUid = "hxsat" + Math.floor(Math.random() * 1e6), FX_SKIP = { text: 1, tspan: 1, line: 1, polyline: 1, stop: 1 };
  var setA = Element.prototype.setAttribute;
  function fxMix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function fxRgb(c) { return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")"; }
  function fxFill(v) {
    if (typeof v !== "string" || document.documentElement.classList.contains("a11y-contrast")) return v;
    var m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(v), c;
    if (m) c = [+m[1], +m[2], +m[3]]; else { m = /^#([0-9a-f]{6})$/i.exec(v); if (!m) return v; var x = parseInt(m[1], 16); c = [x >> 16, (x >> 8) & 255, x & 255]; }
    var bg = dark ? [22, 26, 44] : [239, 239, 243], l = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
    var chroma = Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]);
    if ((!dark && l > 0.86) || (dark && l < 0.3 && chroma < 56) || Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]) < 40) return v; /* panels and page-coloured marks stay flat */
    var key = (dark ? "d" : "l") + Math.round(c[0] / 3) + "_" + Math.round(c[1] / 3) + "_" + Math.round(c[2] / 3);
    if (fxCache[key]) return fxCache[key];
    if (!fxDefs) { fxDefs = document.createElementNS(NS, "defs"); svg.insertBefore(fxDefs, svg.firstChild); }
    var g = document.createElementNS(NS, "linearGradient"), id = fxUid + (fxN++);
    setA.call(g, "id", id); setA.call(g, "x1", "0"); setA.call(g, "y1", "0"); setA.call(g, "x2", "0.6"); setA.call(g, "y2", "1");
    (dark ? [[0, fxMix(c, [255, 255, 255], 0.4)], [0.47, fxMix(c, [255, 255, 255], 0.14)], [0.53, c], [1, fxMix(c, [0, 0, 0], 0.14)]] /* no dark o reflexo precisa de mais contraste para aparecer */
      : [[0, fxMix(c, [255, 255, 255], 0.28)], [0.47, fxMix(c, [255, 255, 255], 0.09)], [0.53, c], [1, fxMix(c, [0, 0, 0], 0.07)]]).forEach(function (s) {
      var st = document.createElementNS(NS, "stop"); setA.call(st, "offset", s[0]); setA.call(st, "stop-color", fxRgb(s[1])); g.appendChild(st);
    });
    fxDefs.appendChild(g);
    return (fxCache[key] = "url(#" + id + ")");
  }
  function isPt(e) { var p = e.parentNode; return !!(e.classList && (e.classList.contains("hx-el") || (p && p.getAttribute && p.getAttribute("class") === "hx-amb"))); }
  function isAmb(e) { var p = e.parentNode; return !!(p && p.getAttribute && p.getAttribute("class") === "hx-amb"); }
  var fxEls = [];
  function fxSet(n, v) {
    if (n !== "fill" || FX_SKIP[this.localName]) return setA.call(this, n, v);
    if (!this._fxT) { this._fxT = 1; fxEls.push(this); }
    this._raw = v;
    var out = this._small && !isPt(this) ? v : fxFill(v); this._sat = out !== v; /* formas pequenas ficam lisas, menos os pontos de dados e de fundo: esses sempre têm o reflexo */
    return setA.call(this, n, out);
  }

  /* Movimento: luz, sombra e opacidade de cada forma reagem à sua velocidade, recalculadas a cada quadro.
     A sombra fica para trás do deslocamento e se alonga com a velocidade, a frente ganha um brilho fino
     e a opacidade cai um pouco; parada, a sombra assenta logo abaixo da forma. */
  var mvMeta = new WeakMap(), mvOff = false, mvK = 1, mvKw = 0, mvTick = 0;
  function mvF(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function fxMotion() {
    var list = fxEls, i, e;
    if (document.documentElement.classList.contains("a11y-contrast")) {
      if (!mvOff) { for (i = 0; i < list.length; i++) { list[i].style.filter = ""; list[i]._mv = ""; } mvOff = true; }
      return;
    }
    mvOff = false;
    var R = svg.getBoundingClientRect(); if (!R.width) return;
    if (mvKw !== R.width) { mvKw = R.width; mvK = (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal.width : R.width) / R.width; }
    var k = mvK; /* px de tela → unidades do SVG */
    var sh = dark ? "0,6,12" : "64,76,88", sha = dark ? 0.45 : 0.12, hia = dark ? 0.22 : 0.25, rects = [];
    if (++mvTick % 120 === 0) fxEls = fxEls.filter(function (x) { return x.isConnected; }); /* limpa formas removidas de vez em quando */
    list = fxEls;
    for (i = 0; i < list.length; i++) rects.push(list[i].getBoundingClientRect()); /* lê tudo antes de escrever */
    for (i = 0; i < list.length; i++) {
      e = list[i]; var r = rects[i], m = mvMeta.get(e), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var small = Math.max(r.width, r.height) < 14, pt = isPt(e);
      if (pt) { small = false; if (isAmb(e)) { if (e._mv) { e.style.filter = ""; e._mv = ""; } continue; } } /* pontos de dados: reflexo e sombra de movimento como as outras formas; os de fundo, só o reflexo (são muitos) */
      else if (small !== !!e._small) { e._small = small; if (e._raw != null) { var o = small ? e._raw : fxFill(e._raw); e._sat = o !== e._raw; setA.call(e, "fill", o); } }
      if (small || !e._sat || !r.width) { if (e._mv) { e.style.filter = ""; e._mv = ""; } if (m) mvMeta.delete(e); continue; }
      if (!m) { m = { x: cx, y: cy, vx: 0, vy: 0 }; mvMeta.set(e, m); }
      if (reduce) { m.vx = m.vy = 0; } else { m.vx = m.vx * 0.8 + (cx - m.x) * 0.2; m.vy = m.vy * 0.8 + (cy - m.y) * 0.2; }
      m.x = cx; m.y = cy;
      var v = Math.sqrt(m.vx * m.vx + m.vy * m.vy), vs = Math.min(1, v / 8), mx = v ? m.vx / v : 0, my = v ? m.vy / v : 0;
      var fl = (vs > 0.02 ? "brightness(" + (1 + 0.03 * vs).toFixed(3) + ") opacity(" + (1 - 0.08 * vs).toFixed(3) + ") drop-shadow(" + mvF(mx * vs * k) + "px " + mvF(my * vs * k) + "px 0 rgba(255, 255, 255," + (hia * vs).toFixed(3) + ")) " : "") +
        "drop-shadow(" + mvF(-mx * 3 * vs * k) + "px " + mvF((1 - my * 3 * vs) * k) + "px " + mvF((1.5 + 2 * vs) * k) + "px rgba(" + sh + "," + (sha * (1 - 0.35 * vs)).toFixed(3) + "))"; /* no pico de velocidade a sombra fica mais clara, não mais forte */
      if (e._mv !== fl) { e.style.filter = fl; e._mv = fl; }
    }
  }

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    e.setAttribute = fxSet;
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
  for (var k = 0; k < 6; k++) { under.push(el("g", { "class": "hx-l hx-u" + k }, svg)); }
  var elems = el("g", { "class": "hx-elems" }, svg);
  for (k = 0; k < 6; k++) { over.push(el("g", { "class": "hx-l hx-o" + k }, svg)); }
  // data marks always sit behind the other drawings (axes, trend line, links, connectors, bars' baseline...):
  // those layers move above the marks; the phone body of (e) stays below its interface pieces
  [1, 2, 3, 5].forEach(function (q) { svg.insertBefore(under[q], over[0]); });
  // data connectors (residual stems, quote leaders, synthesis spokes and hubs) sit with the marks, behind every other drawing
  var conn = [];
  for (k = 0; k < 6; k++) { var cg = el("g", { "class": "hx-l hx-c" + k }); svg.insertBefore(cg, elems); conn.push(cg); }

  // state 0 · scatter: trails of the currents
  // each trail fades along its length: a gradient from the tail (transparent) to the head (full), re-aimed every frame
  var trG = el("g", { "class": "hx-trails" }); svg.insertBefore(trG, ambG); // trails sit under every point, background ones included
  var trDefs = el("defs", {}, svg), trails = [], trGrad = [], trUid = "hxtg" + Math.floor(Math.random() * 1e6);
  // connecting lines change in brightness along their length: a gradient between two solid tones, in page coordinates
  var lgN = 0;
  function lgrad(x1, y1, x2, y2, c0, c1) {
    var gd = el("linearGradient", { id: trUid + "l" + (lgN++), gradientUnits: "userSpaceOnUse", x1: x1, y1: y1, x2: x2, y2: y2 }, trDefs);
    var a = el("stop", { offset: "0" }, gd), b = el("stop", { offset: "1" }, gd);
    if (c0) a.setAttribute("class", c0); if (c1) b.setAttribute("class", c1);
    return { g: gd, a: a, b: b, url: "url(#" + gd.getAttribute("id") + ")" };
  }
  for (var tj = 0; tj < N + AMB; tj++) {
    var tg = el("linearGradient", { id: trUid + tj, gradientUnits: "userSpaceOnUse" }, trDefs);
    var s0 = el("stop", { offset: "0", "stop-opacity": "0" }, tg), s1 = el("stop", { offset: "1", "stop-opacity": "1" }, tg);
    trGrad.push([tg, s0, s1]);
    trails.push(el("path", { "class": "hx-trail", fill: "none", "stroke-width": Math.min(1.8, 0.8 + POP[tj].sv * 0.5).toFixed(2), "vector-effect": "non-scaling-stroke", "stroke-dasharray": "5 4", stroke: "url(#" + trUid + tj + ")" }, trG)); // dashed tails (Proposta 54, opção 3)
  }
  var u0 = under[1];
  // axes: strongest at the origin, fading toward their ends
  var gax = lgrad(PX0, PY1, PX1, PY1, "hx-gs-strong", "hx-gs-faint"), gay = lgrad(PX0, PY1, PX0, PY0 - 12, "hx-gs-strong", "hx-gs-faint");
  el("path", { d: "M" + PX0 + " " + PY1 + " H" + PX1, "class": "hx-axis", style: "stroke:" + gax.url }, u0);
  el("path", { d: "M" + PX0 + " " + PY1 + " V" + (PY0 - 12), "class": "hx-axis", style: "stroke:" + gay.url }, u0);
  [0, 2.5, 5, 7.5, 10].forEach(function (v) {
    if (v) el("path", { d: "M" + PX0 + " " + Y(v) + " H" + PX1, "class": "hx-grid" }, u0);
    if (v % 5) return;
    // generic axes: tick marks only, no numbers
    el("path", { d: "M" + X(v) + " " + PY1 + " v8 M" + PX0 + " " + Y(v) + " h-8", "class": "hx-axis" }, u0);
  });
  var scan = el("path", { "class": "hx-scan" }, u0);
  var resid = el("path", { "class": "hx-resid" }, conn[1]);
  var line = el("path", { "class": "hx-fit" }, u0);
  // the model is shown as a generic annotation (skeleton lines), not as an equation with parameters
  var eq = txt(0, 0, "", "hx-eq", null), r2t = txt(0, 0, "", "hx-eq", null);
  el("rect", { x: PX1 - 150, y: PY0 - 40, width: 150, height: 8, rx: 4, "class": "hx-q-l" }, over[1]);
  el("rect", { x: PX1 - 96, y: PY0 - 22, width: 96, height: 6, rx: 3, "class": "hx-q-l hx-q-l--s" }, over[1]);

  // qualitative layer: legend (shape = theme) and three quote cards tied to points

  var qcards = [0, 1, 2].map(function (g) {
    var gr = el("g", { "class": "hx-q" }, over[1]);
    var qg = lgrad(0, 0, 1, 1, "hx-gs-strong", "hx-gs-faint"), ln = el("path", { "class": "hx-q-line", style: "stroke:" + qg.url }, conn[1]);
    var ring = el("circle", { r: 9, "class": "hx-q-ring" }, gr);
    var box = el("rect", { height: 46, rx: 11, "class": "hx-q-box" }, gr);
    var bar = el("rect", { width: 4, height: 46, rx: 2, "class": "hx-q-bar" }, gr);
    var qt = txt(0, 0, "“", "hx-quote hx-quote--mark", gr);
    var l1 = el("rect", { height: 5, rx: 2.5, "class": "hx-q-l" }, gr), l2 = el("rect", { height: 5, rx: 2.5, "class": "hx-q-l hx-q-l--s" }, gr);
    return { g: gr, ln: ln, qg: qg, ring: ring, box: box, bar: bar, qt: qt, l1: l1, l2: l2, key: "", w: 128 };
  });
  var SLOTS = [[PX1, PY0 + 6, 1], [PX1, PY0 + 60, 1], [PX0 + 16, PY1 - 100, 0]]; // x anchor, top y, right-aligned?

  // state 1 · synthesis
  var u1 = under[2];

  var synthSep = el("path", { d: "M" + HUBS[0].join(" ") + " L" + HUBS[1].join(" ") + " L" + HUBS[2].join(" ") + " Z", "class": "hx-sep hx-sep--net", opacity: 0 }, conn[2]);
  var synthLinks = [], synthHubs = [];
  var synthGr = [];
  for (var sl = 0; sl < N; sl++) { var sg = lgrad(0, 0, 1, 1); synthGr.push(sg); synthLinks.push(el("line", { "class": "hx-link", "stroke-width": 1.5, style: "stroke:" + sg.url }, conn[2])); }
  HUBS.forEach(function (h) { synthHubs.push(el("circle", { cx: h[0], cy: h[1], r: 0 }, conn[2])); });
  var HUBP = HUBS.map(function () { return window.mvPt3D.init({}); });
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
    var fg = lgrad(p[0][0], p[0][1], p[p.length - 1][0], p[p.length - 1][1], "hx-gs-mid", "hx-gs-faint");
    el("path", { d: "M" + p.map(function (q) { return q.join(" "); }).join(" L"), "class": "hx-conn", style: "stroke:" + fg.url }, conn[3]);
  });
  [[126, 180, 225], [270, 190, 0], [399, 190, 0], [525, 190, 0], [560, 369, 90], [432, 336, 90], [305, 236, -90]].forEach(function (a) {
    el("path", { d: "M-7 -5 L0 0 L-7 5", transform: "translate(" + a[0] + " " + a[1] + ") rotate(" + a[2] + ")", "class": "hx-arrow" }, u2);
  });
  [[178, 190], [305, 190], [560, 190], [432, 382]].forEach(function (c, ci) {
    el("path", { d: "M" + (c[0] - 22) + " " + (c[1] - 26) + " h30 M" + (c[0] - 22) + " " + (c[1] - 14) + " h44 M" + (c[0] - 22) + " " + (c[1] - 4) + " h36 M" + (c[0] - 22) + " " + (c[1] + 26) + " h44", "class": "hx-ink hx-ink--" + ci }, over[3]);
  });

  // state 3 · screen
  var u3 = under[4];
  el("rect", { x: 205, y: 44, width: 230, height: 446, rx: 32, "class": "hx-phone" }, u3);
  el("rect", { x: 292, y: 58, width: 56, height: 8, rx: 4, "class": "hx-notch" }, u3);
  el("rect", { x: 225, y: 166, width: 190, height: 136, rx: 16, "class": "hx-card" }, u3);
  el("rect", { x: 239, y: 178, width: 46, height: 12, rx: 3, "class": "hx-ui-strong" }, over[4]);
  el("rect", { x: 291, y: 181, width: 40, height: 6, rx: 3, "class": "hx-ui-soft" }, over[4]);
  el("rect", { x: 292, y: 423, width: 56, height: 6, rx: 3, "class": "hx-ui-onbtn" }, over[4]);
  [[237, 334], [237, 376]].forEach(function (c) {
    el("circle", { cx: c[0] + 6, cy: c[1], r: 7, "class": "hx-ink-c" }, over[4]);
    el("path", { d: "M" + (c[0] + 22) + " " + (c[1] - 3) + " h86 M" + (c[0] + 22) + " " + (c[1] + 5) + " h54", "class": "hx-ink-l" }, over[4]);
  });

  // state 5 · measurement (decor for the chosen take)
  var u5 = under[5], o5 = over[5];
  el("path", { d: "M96 400 H560", "class": "hx-axis" }, u5);

  // elements
  var nodes = [];
  for (var i = 0; i < N; i++) {
    nodes.push(el("rect", { "class": "hx-el", "data-i": i, stroke: "transparent", "stroke-width": 16 }, elems));
  }
  /* Pontos de dados em 3D (mesmo desenho da área da foto na página Sobre): esferas, cubos e octaedros que giram,
     cada um com a própria luz (foco perto da borda, girando em volta da peça) e luz e sombra no próprio tom da cor.
     São desenhados num canvas atrás do SVG, pixel a pixel; os retângulos do SVG continuam lá, invisíveis, para o
     arrastar, o hover e as transições entre as etapas. Os pontos principais ficam em 3D só na etapa (a) Caos e voltam
     a ser formas planas quando viram dados nas etapas seguintes; os pontos de fundo ficam em 3D em todas as etapas. */
  var cv3 = document.createElement("canvas"); cv3.className = "hx__3d"; cv3.setAttribute("aria-hidden", "true"); svg.parentNode.insertBefore(cv3, svg);
  var g3 = cv3.getContext("2d"), D3 = [], D3a = [], cvS = 1, cvD = 1;
  var PT = window.mvPt3D; POP.forEach(function (p) { PT.init(p); }); /* desenho 3D compartilhado com a página Sobre (pt3d.js) */
  function draw3(p, x, y, z, sh, c) { PT.draw(g3, cvD, p, (x - vb.x) * cvS, (y - vb.y) * cvS, z * cvS, sh, c, NOW, dark, reduce); } /* x, y, z em unidades do SVG */
  var tip = el("g", { "class": "hx-tip", opacity: 0 }, svg);
  var tipBg = el("rect", { rx: 6, height: 26, "class": "hx-tip-bg" }, tip);
  var tipT = txt(0, 0, "", "hx-tip-t", tip, "middle");

  var startBtn = host.querySelector(".hx__start");
  var startWrap = host.querySelector(".hx__start-wrap");
  function resize() {
    var bx = svg.getBoundingClientRect();
    if (!bx.width || !bx.height) return;
    var core = innerWidth > 760 ? { x: -10, y: -5, w: 660, h: 515 } : { x: 45, y: -5, w: 560, h: 515 }, sc = Math.min(bx.width / core.w, bx.height / core.h);
    vb.w = bx.width / sc; vb.h = bx.height / sc;
    vb.x = core.x + core.w / 2 - vb.w / 2; vb.y = core.y + core.h / 2 - vb.h / 2;
    var pw = document.documentElement.clientWidth || window.innerWidth; // page edges in viewBox units, so chaos can bleed past the column
    vb.pl = vb.x - bx.left / sc; vb.pr = vb.x + vb.w + (pw - bx.right) / sc;
    if (innerWidth <= 760) { vb.pl = vb.x + 36; vb.pr = vb.x + vb.w - 36; } // no celular nada passa da margem do site: os pontos soltos ficam dentro da coluna
    svg.setAttribute("viewBox", [vb.x, vb.y, vb.w, vb.h].map(function (v) { return v.toFixed(1); }).join(" "));
    cvD = Math.min(2, window.devicePixelRatio || 1); cvS = bx.width / vb.w; cv3.width = Math.round(bx.width * cvD); cv3.height = Math.round(bx.height * cvD); g3.setTransform(cvD, 0, 0, cvD, 0, 0);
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
  var lastSpecs = null, lastOps = [1, 0, 0, 0, 0, 0], lastAmb = 0, LAST = 5;
  /* a animação segue sozinha, em ciclo, mesmo sem rolagem. Na página inicial ela só espera o bloco aparecer (story.js) e usa as fases de mvSteps */
  function waiting() { return !!window.mvStory && !window.mvStory.on; }
  function nextStep() { var k = Math.round(t), q = window.mvSteps, i = q ? q.indexOf(k) : -1; return i < 0 ? (k >= LAST ? 0 : k + 1) : q[(i + 1) % q.length]; }
  function goTo(target, user) {
    if (desc) desc.setAttribute("aria-live", user ? "polite" : "off"); // the automatic cycle is not read out by screen readers
    if (user && !reduce && !playing) { playing = true; syncPlay(); }
    target = clamp(target, 0, LAST);
    if (target >= 1 && !started) { started = true; syncPlay(); }
    var dist = Math.abs(target - t);
    if (reduce || dist < 0.001) { t = target; tw = null; settle(); return; }
    synthT0 = Infinity; // the affinity board regroups from scratch on every visit
    if (target === LAST) measT0 = performance.now() + 900;
    // go straight from what is on screen now to the target state, never through the states in between
    tw = { from: t, to: target, t0: performance.now(), dur: 1500 + (t < 0.5 ? 400 : 0), delay: null,
      snap: lastSpecs ? lastSpecs.slice() : null, op0: lastOps.slice(), amb0: lastAmb };
  }

  function syncPlay() {
    if (!playBtn) return;
    var on = playing && started;
    playBtn.querySelector(".hx__play-t").textContent = on ? S.pause : S.play;
    playBtn.classList.toggle("is-paused", !on);
  }
  function settle() {
    var k = Math.round(t);
    holdStart = performance.now(); holdUntil = holdStart + (k === 0 ? 3200 : k === 1 ? 4200 : k === 2 ? 3600 : k === 5 ? 5600 : 3000);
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

  function drawQuotes(fit_) {
    // for each theme, the participant whose survey score deviates most from the line
    qcards.forEach(function (c, g) {
      var best = -1, bv = -1;
      data.forEach(function (d, i) { if (d.th !== g) return; var rr = Math.abs(d.y - (fit_.a + fit_.b * d.x)); if (rr > bv) { bv = rr; best = i; } });
      if (best < 0) { c.g.setAttribute("opacity", 0); c.ln.setAttribute("opacity", 0); return; }
      c.g.setAttribute("opacity", 1); c.ln.setAttribute("opacity", 1);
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
      c.ln.setAttribute("d", "M" + ex.toFixed(1) + " " + ey.toFixed(1) + " L" + px.toFixed(1) + " " + py.toFixed(1)); c.qg.g.setAttribute("x1", ex.toFixed(1)); c.qg.g.setAttribute("y1", ey.toFixed(1)); c.qg.g.setAttribute("x2", px.toFixed(1)); c.qg.g.setAttribute("y2", py.toFixed(1));
      c.ring.setAttribute("cx", px.toFixed(1)); c.ring.setAttribute("cy", py.toFixed(1));
      c.ring.setAttribute("r", reduce ? 11 : (11 + 2.5 * Math.sin(NOW / 420 + g * 2)).toFixed(1));
    });
  }

  /* ---------------- render ---------------- */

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
    flowStep(now);
    if (!tw && (focusPause || drag >= 0 || !visible || document.hidden || waiting())) { holdUntil += dt; holdStart += dt; }
    // state tween
    if (tw) {
      var f = clamp((now - tw.t0) / tw.dur, 0, 1);
      t = lerp(tw.from, tw.to, ease(f));
      if (f >= 1) { t = tw.to; tw = null; settle(); }
    } else if (!waiting() && playing && started && visible && !document.hidden && drag < 0 && !focusPause && now > holdUntil) {
      if (window.mvStory) window.mvStory.auto = now;
      goTo(nextStep(), false);
    }

    var k0 = Math.min(Math.floor(t), LAST - 1), fr = t - k0, A, B, ops = [], ambF;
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
      for (var s0 = 0; s0 <= LAST; s0++) {
        var tgt = s0 === tw.to ? 1 : 0, o0 = tw.op0[s0];
        var pp = tgt > o0 ? clamp((raw - 0.35) / 0.65, 0, 1) : clamp(raw / 0.55, 0, 1); // old fades out first, new fades in late
        ops.push(lerp(o0, tgt, sine(pp)));
      }
      ambF = lerp(tw.amb0, ease(clamp(tw.to, 0, 1)), sine(raw));
    } else {
      A = LAYOUTS[k0](); B = LAYOUTS[k0 + 1]();
      for (var s1 = 0; s1 <= LAST; s1++) ops.push(clamp(1 - Math.abs(t - s1) * 1.7, 0, 1));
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
      if (ptr && !reduce && drag < 0 && j !== hover && t > 0.5) { // in (a) the currents already carry the cursor's push
        var dx = cx - ptr[0], dy = cy - ptr[1], d2 = dx * dx + dy * dy, dd = Math.sqrt(d2) || 1;
        var m = 16 * Math.exp(-d2 / (2 * 46 * 46));
        tx = dx / dd * m; ty = dy / dd * m;
      }
      off[j][0] += (tx - off[j][0]) * 0.16; off[j][1] += (ty - off[j][1]) * 0.16;
      var w = lerp(a.w, b.w, fr), h = lerp(a.h, b.h, fr), r = lerp(a.r, b.r, fr), rot = lerp(a.rot, b.rot, fr);
      if (!reduce && t > 1 && t < 3) { /* (c) Síntese: each small note grows and shrinks on its own rhythm (about 60-135%) */
        var s2 = clamp(1 - Math.abs(t - 2), 0, 1), Pn = POP[j], nf = 1 + s2 * (0.38 * Math.sin(NOW / (520 * Pn.fx) + Pn.ph * 2.3) - 0.02);
        w *= nf; h *= nf; r *= nf;
      }
      var ta = toneArr(a.c), tb = toneArr(b.c), cc = [lerp(ta[0], tb[0], fr), lerp(ta[1], tb[1], fr), lerp(ta[2], tb[2], fr)], oo = lerp(a.o, b.o, fr);
      cc.raw = true; // already toned per end, so contrast colours blend cleanly in both themes
      cur.push(sp(cx, cy, w, h, r, rot, cc, oo));
      cx += off[j][0]; cy += off[j][1];
      D3[j] = [cx, cy, w / 2, cc, w, h, r];
      var n = nodes[j];
      if (j === hover && isData()) { w += 6; h += 6; r += 3; }
      n.setAttribute("x", (cx - w / 2).toFixed(1));
      n.setAttribute("y", (cy - h / 2).toFixed(1));
      n.setAttribute("width", w.toFixed(1));
      n.setAttribute("height", h.toFixed(1));
      n.setAttribute("rx", Math.min(r, w / 2, h / 2).toFixed(1));
      n.setAttribute("transform", rot ? "rotate(" + rot.toFixed(1) + " " + cx.toFixed(1) + " " + cy.toFixed(1) + ")" : "");
      // no transparency: a mark that used to be see-through is drawn in the solid colour it showed over what lies beneath
      // (the page, or the phone screen in the screen state)
      if (oo >= 0.995 || oo <= 0.01) { n.setAttribute("fill", tone(cc)); n.setAttribute("fill-opacity", oo <= 0.01 ? "0" : "1"); }
      else {
        var pg0 = dark ? [22, 26, 44] : [239, 239, 243], sc0 = dark ? [42, 47, 77] : [255, 255, 255], f4 = ops[4] || 0;
        var bgm = [lerp(pg0[0], sc0[0], f4), lerp(pg0[1], sc0[1], f4), lerp(pg0[2], sc0[2], f4)], tc = toneArr(cc);
        n.setAttribute("fill", "rgb(" + Math.round(lerp(bgm[0], tc[0], oo)) + "," + Math.round(lerp(bgm[1], tc[1], oo)) + "," + Math.round(lerp(bgm[2], tc[2], oo)) + ")");
        n.setAttribute("fill-opacity", "1");
      }
    }
    lastSpecs = cur; lastOps = ops; lastAmb = ambF;

    // layer opacities
    for (var s = 0; s <= LAST; s++) {
      var op = ops[s].toFixed(2);
      under[s].setAttribute("opacity", op); over[s].setAttribute("opacity", op); conn[s].setAttribute("opacity", op);
      under[s].style.visibility = over[s].style.visibility = conn[s].style.visibility = op > 0 ? "visible" : "hidden";
      if (s === 0) { trG.setAttribute("opacity", op); trG.style.visibility = op > 0 ? "visible" : "hidden"; }
    }

    // population field
    var fe = ambF, w3d = clamp((ops[0] || 0) + (ops[1] || 0), 0, 1), flat = w3d < 1; /* w3d: peso do 3D (só no caos e nos dados); flat: o desenho plano em SVG está visível */
    for (var q = 0; q < AMB; q++) {
      var P = POP[N + q], rp = ringPos(N + q, now);
      var ax = rp[0], ay = rp[1], o2 = off[N + q];
      if (ptr && !reduce && fe > 0.5) {
        var ddx = ax - ptr[0], ddy = ay - ptr[1], dd2 = ddx * ddx + ddy * ddy, dds = Math.sqrt(dd2) || 1, mm = 22 * Math.exp(-dd2 / (2 * 60 * 60));
        o2[0] += (ddx / dds * mm - o2[0]) * 0.12; o2[1] += (ddy / dds * mm - o2[1]) * 0.12;
      } else { o2[0] *= 0.9; o2[1] *= 0.9; }
      var c2 = amb[q];
      var zz = lerp(CZ(P) * sizeF(N + q), P.size * 0.55, fe) * (0.2 + 0.8 * ease(introP)), sq = shape(ax + o2[0], ay + o2[1], zz, P.sh, P.c, 1, spinOf(N + q) * (1 - fe));
      var c2c = toBg(P.c, Math.min(dark ? PT_FADE : 0.5, 1 - lerp(dark ? 0.8 : 0.94, 0.16, fe) * (K[N + q] == null ? 1 : K[N + q])));
      D3a[q] = [sq.cx, sq.cy, zz, c2c];
      if (!flat) continue; /* não atualiza o SVG enquanto ele está escondido atrás do canvas */
      c2.setAttribute("x", (sq.cx - sq.w / 2).toFixed(1)); c2.setAttribute("y", (sq.cy - sq.h / 2).toFixed(1));
      c2.setAttribute("width", sq.w.toFixed(1)); c2.setAttribute("height", sq.h.toFixed(1)); c2.setAttribute("rx", sq.r.toFixed(1));
      c2.setAttribute("transform", sq.rot ? "rotate(" + sq.rot.toFixed(1) + " " + sq.cx.toFixed(1) + " " + sq.cy.toFixed(1) + ")" : "");
      c2.setAttribute("fill", tone(c2c));
      c2.setAttribute("fill-opacity", "1");
    }
    /* 3D: gira as peças, move o foco de luz e desenha (fundo em todas as etapas; pontos principais só na etapa Caos) */
    if (!reduce && dt) { var ds = Math.min(0.05, dt / 1000); for (var r3 = 0; r3 < N + AMB; r3++) PT.step(POP[r3], ds); }
    g3.clearRect(0, 0, cv3.width, cv3.height);
    ambG.style.opacity = (1 - w3d).toFixed(3);
    if (w3d > 0.01) { g3.globalAlpha = w3d; for (var a3 = 0; a3 < Math.min(AMB, ambLim); a3++) { var A3 = D3a[a3]; if (A3) draw3(POP[N + a3], A3[0], A3[1], A3[2], POP[N + a3].sh, A3[3]); } g3.globalAlpha = 1; }
    for (var m3 = 0; m3 < N; m3++) { /* todo ponto de dados (forma pequena e quadrada: círculo, quadrado ou losango) é desenhado em 3D; quando vira barra, cartão ou tela, volta a ser forma plana */
      var M3 = D3[m3]; if (!M3) continue;
      var pw3 = M3[4], ph3 = M3[5], w3 = w3d * clamp(1 - Math.abs(pw3 - ph3) / 3, 0, 1) * clamp((34 - Math.max(pw3, ph3)) / 8, 0, 1);
      nodes[m3].style.opacity = w3 > 0.01 ? (1 - w3).toFixed(3) : "";
      if (w3 <= 0.01) continue;
      var circ = M3[6] >= Math.min(pw3, ph3) / 2 - 0.6, sh3 = circ ? 0 : (data[m3].th === 2 ? 2 : 1);
      g3.globalAlpha = w3; draw3(POP[m3], M3[0], M3[1], circ ? pw3 / 2 : (sh3 === 1 ? pw3 / 1.8 : pw3 / 1.7), sh3, toneArr(M3[3])); g3.globalAlpha = 1;
    }
    synthSep.setAttribute("opacity", synthG.toFixed(2));
    if (ops[0] > 0.01) for (var tq = 0; tq < N + AMB; tq++) {
      var tp = TRL[tq], dd = "";
      if (tp && tp.length > 6) { // the smaller the point right now, the shorter (and thinner) its trail
        var szf = clamp(POP[tq].size * sizeF(tq) / 5, 0.2, 1), keep = Math.max(4, Math.round(tp.length / 2 * Math.min(1, szf * 1.8))) * 2; // whole recorded path for mid and large points: longer tails
        tp = tp.slice(tp.length - keep);
        trails[tq].setAttribute("stroke-width", clamp(POP[tq].size * sizeF(tq) * 0.15, 0.1, 0.8).toFixed(2)); // tail width follows the point: bigger point, thicker (and longer) tail
      }
      if (tp && tp.length > 6) { // a smooth curve through the samples: each sample is a control point, the midpoints are on the curve
        dd = "M" + tp[0].toFixed(1) + " " + tp[1].toFixed(1);
        for (var tk = 2; tk < tp.length - 2; tk += 2) {
          var mxp = (tp[tk] + tp[tk + 2]) / 2, myp = (tp[tk + 1] + tp[tk + 3]) / 2;
          dd += "Q" + tp[tk].toFixed(1) + " " + tp[tk + 1].toFixed(1) + " " + mxp.toFixed(1) + " " + myp.toFixed(1);
        }
        dd += "L" + tp[tp.length - 2].toFixed(1) + " " + tp[tp.length - 1].toFixed(1);
      }
      trails[tq].setAttribute("d", dd);
      var gq = trGrad[tq], kq = K[tq] == null ? 1 : K[tq];
      // the trail is always a step closer to the background than its point, even at the tip (point: 1 - 0.85k / 1 - 0.8k)
      var tcol = tone(desat(toInk(POP[tq].c, 0.45), 0.75)); /* rastros invertidos: claros no tema escuro e escuros no claro, bem menos saturados que os pontos */
      if (tp && tp.length > 6) { gq[0].setAttribute("x1", tp[0].toFixed(1)); gq[0].setAttribute("y1", tp[1].toFixed(1)); gq[0].setAttribute("x2", tp[tp.length - 2].toFixed(1)); gq[0].setAttribute("y2", tp[tp.length - 1].toFixed(1)); }
      if (gq[1].getAttribute("stop-color") !== tcol) { gq[1].setAttribute("stop-color", tcol); gq[2].setAttribute("stop-color", tcol); }
      trails[tq].setAttribute("stroke-opacity", (clamp(kq * 1.25, 0, 1) * (0.06 + 0.34 * Math.pow(((tq + 1) * 0.6180339887) % 1, 1.4))).toFixed(3)); /* rastros sutis: cada um tem a sua intensidade, entre 6% e 40%, e a maioria fica perto do mínimo */ /* a trail appears and goes by opacity, not by sinking into the background */
    }
    if (ops[2] > 0.01) { // threads from each note to its theme hub, and the hubs themselves
      /* each hub grows and shrinks on its own rhythm; the bigger it is, the more of its notes are connected to it */
      var hubS = [0, 1, 2].map(function (g) { return reduce ? 0 : Math.sin(NOW / (430 + 90 * g) + g * 2.1); });
      var hubN = [0, 0, 0], hubRank = [];
      for (var hk = 0; hk < N; hk++) { var th0 = data[hk].th, rk = 0; hubN[th0]++; for (var hm = 0; hm < N; hm++) if (data[hm].th === th0 && POP[hm].su < POP[hk].su) rk++; hubRank[hk] = rk; } /* notes join their hub in a shuffled order, not round the circle */
      for (var lk = 0; lk < N; lk++) { var hb = HUBS[data[lk].th], cn = cur[lk], ln2 = synthLinks[lk];
        ln2.setAttribute("x1", cn.cx.toFixed(1)); ln2.setAttribute("y1", cn.cy.toFixed(1)); ln2.setAttribute("x2", hb[0]); ln2.setAttribute("y2", hb[1]);
        var gl = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(NOW / 650 - lk * 0.9); // each thread brightens and dims in turn
        var sgk = synthGr[lk]; sgk.g.setAttribute("x1", cn.cx.toFixed(1)); sgk.g.setAttribute("y1", cn.cy.toFixed(1)); sgk.g.setAttribute("x2", hb[0]); sgk.g.setAttribute("y2", hb[1]);
        // faint at the small note, bright at the hub; the hub end still brightens and dims in turn
        /* connections follow the sizes, frame by frame: a bigger hub reaches more notes, a bigger note holds on more easily;
           each note has its own threshold, so threads attach and let go one by one; a thread's weight grows with both sizes */
        var thg = data[lk].th, hubF = 0.5 + 0.5 * hubS[thg], Pl = POP[lk];
        var noteF = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(NOW / (520 * Pl.fx) + Pl.ph * 2.3);
        var score = 0.7 * hubF + 0.3 * noteF, thr = 0.08 + 0.84 * (hubRank[lk] + 0.5) / Math.max(1, hubN[thg]);
        var cv = clamp((score - thr) / 0.12 + 0.5, 0, 1); cv = cv * cv * (3 - 2 * cv);
        ln2.setAttribute("stroke-width", (0.75 + 1.25 * cv * (0.4 + 0.6 * (0.6 * hubF + 0.4 * noteF))).toFixed(2));
        sgk.a.setAttribute("stop-color", tone(toBg(NOTE_C[thg], 0.6))); sgk.b.setAttribute("stop-color", tone(toBg(NOTE_C[thg], 0.6 - 0.35 * gl))); ln2.setAttribute("stroke-opacity", cv.toFixed(2)); } /* threads keep contrasting tones; they attach and let go by opacity */
      synthHubs.forEach(function (hc, g) { hc.setAttribute("r", (30 * (1 + 0.3 * hubS[g])).toFixed(1)); /* each hub grows and shrinks slowly on its own rhythm (24–36) */ hc.setAttribute("fill", tone(NOTE_C[g])); hc.setAttribute("fill-opacity", "1"); });
    }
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
    var read = [S.introRead, S.steps[1], S.themes.map(function (g, i2) { return g + " " + counts[i2]; }).join(" · "), S.flowRead, S.kpi + " " + f1(fit_.mean), MTXT[1]][kN];
    if (readout && readout.textContent !== read) readout.textContent = read;
    if (stepNo) {
      var sn = S.fig + " 0" + "abcdef"[kN] + " · " + S.steps[kN];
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

    fxMotion();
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
    var cur = tw ? tw.to : Math.round(t), nx = (cur + sideOf(e.clientX) + LAST + 1) % (LAST + 1);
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
