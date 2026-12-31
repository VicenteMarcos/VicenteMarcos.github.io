/* Páginas inicial, Sobre e cases · final da rolagem: depois do último bloco, o título da seção e a divisória dissolvem e recuam (nos cases, que não têm
   título fixo, o fim do texto sai), e a faixa de contato
   toma a tela inteira, nascendo de três ilhas topográficas: uma sobre a frase, uma sobre os contatos e uma sobre o rodapé.
   A borda é uma curva de nível do mesmo relevo das linhas da faixa (contorno.js); o nível desce com a rolagem, as ilhas crescem e se juntam. Com "Pausar animações" ou prefers-reduced-motion,
   a faixa ocupa a tela inteira sem animação. */
(function () {
  "use strict";
  var R = document.documentElement, S = document.querySelector("[data-ct]") || document.getElementById("projetos"), C = document.getElementById("contato"); if (!S || !C) return;
  var head = S.querySelector(".section-head"), title = head && head.querySelector("h2"), G = S.querySelector(".project-grid,.ab-body,.case3__body"); if ((head && !title) || !G) return;
  if (!S.id) S.id = "ct-fim"; var Q = "#" + S.id, F = S.id === "projetos" ? [] : [G]; /* F: o que sai antes de as ilhas passarem */
  function fade(v) { F.forEach(function (e) { set(e, { opacity: v }); }); }
  function line(v) { if (head) head.style.setProperty("--ct-line", v); }
  var last = G.querySelector(".tl__item:last-child") || G.lastElementChild, inner = [C.querySelector(".contact-band__grid"), C.querySelector(".footer-slim")];
  var mq = matchMedia("(prefers-reduced-motion: reduce)"), FA = 0, on = false, L = 0, vh = 0, vw = 0, queued = false, mine = false; /* mine: o título está sob este efeito (na chegada, quem cuida dele é cases.js) */
  var st = document.createElement("style");
  st.textContent =
    "#contato.contact-band{display:flex;flex-direction:column;min-height:100vh;min-height:100lvh;box-sizing:border-box;padding:96px 0 0!important}" +
    "#contato>.container{width:min(100% - 2.5rem,var(--container));margin-block:auto!important}#contato>.footer-slim{width:100%;flex:none;margin-top:40px!important}" +
    "@media (max-width:760px){#contato.contact-band{padding-top:88px!important}#contato>.container{width:calc(100% - 48px)}}" +
    ".ct-on " + Q + ".section{padding-bottom:0!important}.ct-on .ct-track{position:relative;z-index:5;pointer-events:none}.ct-on #contato{position:sticky;top:0;pointer-events:auto;will-change:clip-path}" +
    ".ct-space{display:none}.ct-on .ct-space{display:block}.ct-on " + Q + " .section-head h2{width:max-content;transform-origin:0 50%}" +
    /* sobre a faixa escura o menu fica mais opaco, para manter o contraste */
    "html.ct-full .pill-header .lang-switch{background:transparent!important}" +
    /* cases: o progresso de leitura sai quando a faixa cobre a tela */
    ".case3__track{transition:opacity .25s,visibility 0s}html.ct-full .case3__track{opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s}" +
    ".ct-track #contato :is(h2,.kicker,.cb-list,.cb-row){opacity:1!important;transform:none!important}";
  document.head.appendChild(st);
  var track = document.createElement("div"); track.className = "ct-track"; C.parentNode.insertBefore(track, C); track.appendChild(C);
  var space = document.createElement("div"); space.className = "ct-space"; G.parentNode.appendChild(space);

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function set(e, o) { for (var k in o) if (e.style[k] !== o[k]) e.style[k] = o[k]; }
  function clear() {
    R.classList.remove("ct-full");
    (mine ? [C, title] : [C]).concat(inner).forEach(function (e) { set(e, { clipPath: "", translate: "", scale: "", opacity: "", filter: "", borderRadius: "", transformOrigin: "" }); });
    if (mine) { mine = false; dispatchEvent(new Event("cases:title")); }
    fade(""); if (head) head.style.removeProperty("--ct-line"); track.style.marginTop = ""; track.style.height = ""; space.style.height = "";
  }

  /* ---- as ilhas ---- */
  var TEM = window.CSS && CSS.supports && CSS.supports("clip-path", 'path(evenodd,"M0 0L1 0L1 1Z")'), ilhas = null, cv = null, cx = null;
  /* mesmo ruído do mapa da faixa */
  function dir(x, y) { var h = (Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801 | 0)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519 | 0) >>> 0; h ^= h >>> 13; h = (h & 65535) / 65535 * 6.2831853; return [Math.cos(h), Math.sin(h)]; }
  function ruido(x, y) {
    var i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10), a = dir(i, j), b = dir(i + 1, j), c = dir(i, j + 1), d = dir(i + 1, j + 1);
    var p = a[0] * f + a[1] * g, q = b[0] * (f - 1) + b[1] * g, k = c[0] * f + c[1] * (g - 1), s = d[0] * (f - 1) + d[1] * (g - 1); p += (q - p) * u; k += (s - k) * u; return p + (k - p) * v;
  }
  function torce(x, y) { return [x + 0.22 * ruido(x * 1.5 + 3.3, y * 1.5 + 5.2), y + 0.22 * ruido(x * 1.5 + 9.7, y * 1.5 + 3.3)]; }
  /* relevo com um morro sobre cada parte do conteúdo; feito uma vez por tamanho de tela. Devolve nivel(área) e curva(nível) */
  function cria(w, h) {
    var m = Math.min(w, h), cel = Math.max(3, m / (w > h ? 112 : 74)), nx = Math.ceil(w / cel) + 5, ny = Math.ceil(h / cel) + 5, N = nx * ny, F = new Float32Array(N), A = [], i, j, b = C.getBoundingClientRect();
    var K = ["h2", ".cb-list", ".footer-slim"].map(function (q, n) {
      var e = C.querySelector(q); if (!e) return null; var t = e.getBoundingClientRect(), l = t.width * (n === 2 ? 0.6 : 1), c = torce((t.left - b.left + t.width / 2) / m, (t.top - b.top + t.height / 2) / m);
      return { x: c[0], y: c[1], a: l / 2 / m + 0.05, b: t.height / 2 / m + 0.05 };
    }).filter(Boolean);
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      if (!i || !j || i === nx - 1 || j === ny - 1) { F[j * nx + i] = -1e6; continue; } /* moldura: fecha as curvas fora da tela */
      var x = (i - 2) * cel / m, y = (j - 2) * cel / m, t = torce(x, y), g = 1 + 0.7 * ruido(x * 2.6 + 20, y * 2.6 + 4), s = 0;
      K.forEach(function (k) { s += Math.exp(-Math.cbrt(Math.pow(Math.abs(t[0] - k.x) / k.a, 3) + Math.pow(Math.abs(t[1] - k.y) / k.b, 3)) * 0.4 * g / 0.07); });
      F[j * nx + i] = s > 1e-300 ? 0.07 * Math.log(s) : -50; if (i & j & 1) A.push(F[j * nx + i]);
    }
    A.sort(function (p, q) { return q - p; });
    var prox = new Int32Array(N * 2), SEG = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [2, 0], [0, 1, 2, 3], [2, 1], [1, 3], [1, 0], [0, 3], []];
    return {
      nivel: function (a) { var t = cl(a) * (A.length - 1), i = Math.floor(t); return A[i] + (A[Math.min(i + 1, A.length - 1)] - A[i]) * (t - i); }, /* nível em que a faixa cobre a fração a da tela: crescimento regular */
      curva: function (L) { /* marching squares: contornos fechados e suaves */
        var s = "", P = [], E = [0, 0, 0, 0], i, j, z; prox.fill(-1);
        for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
          var a = j * nx + i, q = SEG[(F[a] > L ? 1 : 0) | (F[a + 1] > L ? 2 : 0) | (F[a + nx + 1] > L ? 4 : 0) | (F[a + nx] > L ? 8 : 0)]; if (!q.length) continue;
          E[0] = a; E[1] = N + a + 1; E[2] = a + nx; E[3] = N + a; for (z = 0; z < q.length; z += 2) { prox[E[q[z]]] = E[q[z + 1]]; P.push(E[q[z]]); }
        }
        function pt(e) { var v = e >= N, a = v ? e - N : e, t = cl((L - F[a]) / (F[v ? a + nx : a + 1] - F[a])), x = (a % nx - 2) * cel, y = ((a / nx | 0) - 2) * cel; return v ? [x, y + t * cel] : [x + t * cel, y]; }
        function meio(p, q) { return ((p[0] + q[0]) / 2).toFixed(1) + " " + ((p[1] + q[1]) / 2).toFixed(1); }
        P.forEach(function (e) {
          var V = [], l, n; while (e >= 0 && prox[e] >= 0) { V.push(pt(e)); n = prox[e]; prox[e] = -1; e = n; } l = V.length; if (l < 3) return;
          s += "M" + meio(V[l - 1], V[0]); for (n = 0; n < l; n++) s += "Q" + V[n][0].toFixed(1) + " " + V[n][1].toFixed(1) + " " + meio(V[n], V[(n + 1) % l]); s += "Z";
        });
        return s;
      }
    };
  }
  function semLinhas() { if (cv) cv.style.display = "none"; }
  /* recorte da faixa no instante p; do lado de fora, quatro curvas acompanham a borda */
  function abre(p, w, h) {
    var q = cl((p - 0.06) / 0.88), D = Math.min(2, devicePixelRatio || 1), L, d, j, sai, cor; if (q <= 0 || q >= 1) { semLinhas(); return q ? "" : "circle(0px at 50% 50%)"; }
    if (!ilhas) ilhas = cria(w, h); L = ilhas.nivel(Math.pow(q, 1.7)); d = ilhas.curva(L);
    if (!R.classList.contains("a11y-contrast")) {
      if (!cv) { cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:fixed;left:0;top:0;z-index:4;pointer-events:none"; document.body.appendChild(cv); cx = cv.getContext("2d"); }
      if (cv.width !== Math.round(w * D) || cv.height !== Math.round(h * D)) { cv.width = Math.round(w * D); cv.height = Math.round(h * D); cv.style.width = w + "px"; cv.style.height = h + "px"; }
      cv.style.display = "block"; cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, w, h); cor = R.getAttribute("data-theme") === "dark" ? ["#8d9ee4", "#48d6cc"] : ["#313a99", "#037069"]; sai = 1 - ease((q - 0.8) / 0.2);
      for (j = 1; j < 5; j++) { cx.globalAlpha = (0.75 - j * 0.15) * sai * cl(q * 12); cx.lineWidth = j === 4 ? 2 : 1.25; cx.strokeStyle = cor[j === 4 ? 1 : 0]; cx.stroke(new Path2D(ilhas.curva(L - j * (0.028 + 0.02 * j)))); }
      cx.globalAlpha = 0.9; cx.lineWidth = 3.5; cx.strokeStyle = cor[1]; cx.stroke(new Path2D(d));
    } else semLinhas();
    return 'path(evenodd,"' + d + '")';
  }

  function setup() {
    clear(); ilhas = null; semLinhas(); on = !(R.classList.contains("a11y-motion") || mq.matches); R.classList.toggle("ct-on", on); if (!on) return;
    vh = window.mvView.lg(); vw = R.clientWidth; L = Math.round(vh * 1.1);
    var H = head ? (parseFloat(getComputedStyle(head).top) || 88) + head.offsetHeight : 88, /* sem título fixo: só o menu cobre o topo */ ch = C.offsetHeight, early = last.offsetHeight * 0.4; if (S.id !== "projetos") early = Math.max(early, vw <= 760 ? 260 : 380); /* bloco baixo: evita um trecho vazio */
    FA = 0; if (S.classList.contains("ab-sec")) { early = Math.max(early, G.getBoundingClientRect().height * 0.5 + vh * (vw > 760 ? 0.3 : 0.3)); L = Math.round(vh * (vw > 760 ? 0.75 : 0.6)); if (vw > 760) FA = 0.3; } /* computador: as ilhas começam mais tarde e os cards ficam legíveis por mais tempo */
    else if (S.id === "projetos") { early += vh * (vw > 760 ? 0 : 0.3); L = Math.round(vh * (vw > 760 ? 0.95 : 0.8)); if (vw > 760) FA = 0.35; } /* computador: as ilhas começam mais tarde e o último case fica legível por mais tempo */ /* página inicial: as ilhas começam antes e crescem mais rápido, sem trecho vazio depois do último case */ /* Sobre: o último bloco (recomendações) é baixo; as ilhas começam antes e a transição é mais curta, sem trecho vazio */
    /* a faixa começa quando o último case já sumiu; os cases ganham o espaço de rolagem que a animação ocupa */
    var gs = G.style.scale; G.style.scale = ""; /* mede no tamanho final, mesmo se os cases ainda estiverem crescendo */
    var tail = G.parentNode.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom; G.style.scale = gs;
    space.style.height = Math.max(0, L + ch - H - early - tail) + "px"; track.style.height = L + ch + "px"; track.style.marginTop = -(L + ch) + "px";
    draw();
  }

  function draw() {
    queued = false; if (!on) return;
    var p = cl(-track.getBoundingClientRect().top / L);
    if (track.getBoundingClientRect().top > vh * 2) {
      set(C, { clipPath: "inset(100% 0 0 0)" }); semLinhas(); fade(""); R.classList.remove("ct-full"); menu(false); line(1);
      if (mine) { mine = false; set(title, { opacity: "", filter: "", scale: "" }); dispatchEvent(new Event("cases:title")); } /* salto do fim para longe: devolve o título */
      return;
    }
    /* "Cases" e a divisória: dissolvem, perdem o foco e recuam */
    var k = ease(p / 0.42);
    if (k > 0.001 && title) { mine = true; set(title, { opacity: (1 - k).toFixed(3), filter: "blur(" + (k * 10).toFixed(2) + "px)", scale: (1 - k * 0.3).toFixed(4) }); }
    else if (mine) { mine = false; set(title, { opacity: "", filter: "", scale: "" }); dispatchEvent(new Event("cases:title")); /* devolve o título para cases.js */ }
    line((1 - k).toFixed(3));
    fade(p > FA ? (1 - ease((p - FA) / 0.2)).toFixed(3) : ""); /* FA: no computador da Sobre, os cards ficam visíveis enquanto as ilhas começam */ /* Sobre e cases: o último bloco sai antes de as ilhas passarem por ele */
    /* a faixa abre; cada parte do conteúdo clareia junto com a ilha que nasce sobre ela (sem path(): círculo a partir do centro) */
    var h = Math.max(vh, C.offsetHeight), show = TEM ? ease((p - 0.16) / 0.3) : ease((p - 0.5) / 0.4);
    set(C, { clipPath: p >= 1 ? (semLinhas(), "") : TEM ? abre(p, vw, h) : "circle(" + (ease((p - 0.12) / 0.83) * Math.hypot(vw / 2, h * 0.55) * 1.02).toFixed(1) + "px at 50% " + (vh * 0.52).toFixed(1) + "px)" });
    R.classList.toggle("ct-full", p > 0.6); menu(p > 0.9); /* 0,9: a faixa passa por baixo do menu */
    inner.forEach(function (e) { set(e, { opacity: show < 1 ? show.toFixed(3) : "" }); });
  }
  var ls = document.createElement("style"); ls.textContent = ".ct-on " + Q + " .section-head::before{opacity:var(--ct-line,1)!important}"; document.head.appendChild(ls);
  function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  function end() { if (on) scrollTo({ top: R.scrollHeight, behavior: "instant" }); else C.scrollIntoView(); }
  addEventListener("scroll", ask, { passive: true });
  /* no tema claro, o menu usa as cores do escuro enquanto está sobre a faixa; sem a animação, vale quando a faixa chega nele rolando */
  function menu(v) { R.classList.toggle("ct-menu", v); }
  addEventListener("scroll", function () { if (!on) menu(C.getBoundingClientRect().top < 40); }, { passive: true });
  ["prefschange", "load"].forEach(function (e) { addEventListener(e, function (v) { if (v.detail && v.detail.modo) ask(); else setup(); }); }); /* trocar só o modo não refaz as medidas: a posição da rolagem se mantém */ window.mvView.on(setup);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  new MutationObserver(setup).observe(R, { attributes: true, attributeFilter: ["data-text"] });
  /* teclado e links: chegar ao contato leva ao fim da animação */
  C.addEventListener("focusin", function (e) { if (on && e.target.matches(":focus-visible") && track.getBoundingClientRect().top > -L) scrollTo({ top: track.getBoundingClientRect().top + scrollY + L, behavior: "instant" }); });
  function hash() { if (location.hash === "#contato") setTimeout(end, 60); }
  addEventListener("hashchange", hash); addEventListener("load", hash);
  setup();
})();
