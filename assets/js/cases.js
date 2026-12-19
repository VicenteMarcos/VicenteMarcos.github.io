/* Página inicial · Cases: título e divisória ficam fixos sob o menu e os blocos de case rolam por baixo.
   Ao chegar ao título, cada case dissolve, perde o foco e recua. Com "Pausar animações" ou prefers-reduced-motion,
   o título continua fixo e o case só é cortado, sem efeito. */
(function () {
  "use strict";
  var R = document.documentElement, S = document.getElementById("projetos"); if (!S) return;
  var head = S.querySelector(".section-head"), G = S.querySelector(".project-grid"), title = head && head.querySelector("h2"); if (!title || !G) return;
  var P = [].slice.call(G.querySelectorAll(".pc")), M = P.map(function (p) { return p.querySelector(".pc__media"); }), tag = document.querySelector(".hx__tagline");
  var mq = matchMedia("(prefers-reduced-motion: reduce)"), phone = false, still = false, queued = false, mine = false;
  var st = document.createElement("style");
  st.textContent =
    "#projetos.section{padding-top:0!important;padding-bottom:40px!important;overflow-x:clip}#projetos::before{display:none}" +
    "#projetos .section-head{position:sticky;top:88px;z-index:3;margin:0!important;padding:28px 0 20px!important;opacity:1!important;transform:none!important;pointer-events:none}" +
    "#projetos .section-head::before{content:\"\"!important;display:block!important;position:absolute!important;top:0;left:calc(50% - 50vw);width:100vw;height:1px;background:var(--thumb-line)!important;transform:none!important;opacity:var(--cs-line,1)!important}" +
    "#projetos #projetos-title{font-size:var(--cases-fs,44px)!important;margin:0;width:max-content;transform-origin:0 50%}" +
    /* a área da lista cresce para todos os lados, para a máscara não cortar o cartão que aparece ao passar o mouse */
    "#projetos .project-grid{margin:28px -60px -60px!important;padding:60px}#projetos .pc{transition:none}#projetos .pc a{scroll-margin:260px 0 80px}" +
    "@media (max-width:760px){#projetos .section-head{top:80px;padding:16px 0 12px!important}#projetos .project-grid{margin:20px -24px -40px!important;padding:24px 24px 40px}}";
  document.head.appendChild(st);

  /* máscara toda opaca: a lista já nasce com máscara, porque há navegador que demora a aplicar a primeira quando ela surge no meio da rolagem */
  var OPEN = "linear-gradient(to bottom,rgba(0,0,0,0) -3px,rgba(0,0,0,0.5) -2px,rgba(0,0,0,1) -1px)";

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function set(e, o) { for (var k in o) if (e.style[k] !== o[k]) e.style[k] = o[k]; }

  function soft(v) { v *= phone ? 1.8 : 2.5; return v > 0.02 ? "blur(" + v.toFixed(2) + "px)" : ""; }

  function small(v) { return v > 0.002 ? (1 - v * 0.2).toFixed(4) : ""; }
  /* o thumbnail encolhe e cresce um pouco mais rápido que o resto do bloco (soma-se à escala do case);
     k: quanto falta para o tamanho normal — 1 à espera ou recuado por completo, 0 em repouso */
  function thumb(i, k) { if (M[i]) set(M[i], { scale: k > 0.002 ? (1 - k * (phone ? 0.14 : 0.12)).toFixed(4) : "", transformOrigin: k > 0.002 ? "50% 100%" : "" }); }
  function setup() {
    phone = innerWidth <= 760; still = R.classList.contains("a11y-motion") || mq.matches;
    /* computador: "Cases" um pouco menor que a frase de apresentação ("Transformo dados em resultados") · celular: 32 px, o maior texto da seção */
    var t = tag && parseFloat(getComputedStyle(tag).fontSize); if (t) R.style.setProperty("--cases-fs", phone ? "2rem" : Math.max(36, Math.min(40, Math.floor(t * 0.92))) + "px");
    draw();
  }

  function draw() {
    queued = false;
    var sr = S.getBoundingClientRect(); if (sr.top > innerHeight + 200 || sr.bottom < -200) return;
    /* chegada: os cases nascem menores e crescem até o tamanho normal, do gatilho do snap (título a 1/3 da tela,
       de baixo para cima) até o encaixe sob o menu — acompanha a rolagem, então dura o mesmo que o snap e volta ao subir */
    var stick = parseFloat(getComputedStyle(head).top) || 88, from = window.mvView.lg() * 2 / 3 - title.offsetTop;
    var g = still ? 1 : cl((from - sr.top) / Math.max(1, from - stick));
    /* a palavra "Cases" faz o inverso da saída para o contato (contato.js): surge, ganha foco e avança — mesma opacidade, desfoque e escala */
    if (g < 0.999) { var k0 = 1 - ease(g); mine = true; set(title, { opacity: (1 - k0).toFixed(3), filter: "blur(" + (k0 * 10).toFixed(2) + "px)", scale: (1 - k0 * 0.3).toFixed(4) }); }
    else if (document.querySelector("[data-ct]") && !still && G.getBoundingClientRect().bottom - head.getBoundingClientRect().bottom < 190) {
      /* fim da seção: "Cases" e a divisória dissolvem e recuam antes da próxima seção, se houver uma entre os cases e o contato */
      var kz = ease(1 - (G.getBoundingClientRect().bottom - head.getBoundingClientRect().bottom - 30) / 160); mine = true; head.style.setProperty("--cs-line", (1 - kz).toFixed(3));
      set(title, { opacity: (1 - kz).toFixed(3), filter: "blur(" + (kz * 10).toFixed(2) + "px)", scale: (1 - kz * 0.3).toFixed(4) });
    }
    else if (mine) { mine = false; head.style.removeProperty("--cs-line"); set(title, { opacity: "", filter: "", scale: "" }); }
    set(G, { scale: g < 0.999 ? (0.84 + 0.16 * g).toFixed(4) : "", transformOrigin: g < 0.999 ? "50% " + (phone ? 24 : 60) + "px" : "" });
    if (g < 0.999) { set(G, { maskImage: OPEN, webkitMaskImage: OPEN });
      /* até o gatilho os cases ficam levemente desfocados; o primeiro ganha foco na primeira metade do snap, os de baixo esperam a vez */
      P.forEach(function (p, i) { thumb(i, i ? 1 : 1 - g); var bl = soft(i ? 1 : 1 - ease(g / 0.5)); set(p, { filter: bl && p.getBoundingClientRect().top < innerHeight + 60 ? bl : "", scale: i ? small(1) : "", translate: "", opacity: "", transformOrigin: i ? "50% 0" : "" }); }); return; }
    var H = head.getBoundingClientRect().bottom, gt = G.getBoundingClientRect().top, gap = phone ? 44 : 88, ov = phone ? 21 : 41; /* ov: quanto o cartão do hover passa do thumbnail */
    /* cada case sobe nítido até a distância padrão do título (gap, a mesma do primeiro em repouso); os efeitos só começam ali.
       hold: o bloco é mais alto que a tela, então ele segue em tamanho normal até o fim dele subir a 85% da altura visível — dá para ler tudo;
       nessa espera só uma faixa estreita se dissolve sob o título. go: quanto rolou depois da espera
       run: quanto o case já rolou depois desse ponto · free: respiro vazio sob o título · f: até onde vai a dissolução */
    var act = -1, info = P.map(function (p, i) {
      var h = p.offsetHeight, top = p.parentNode.getBoundingClientRect().bottom - h, run = Math.max(0, H + gap - top), hold = Math.max(0, H + gap + h - window.mvView.sm() * 0.85), go = Math.max(0, run - hold);
      if (run > 0.5) act = i;
      return { h: h, top: top, run: run, hold: hold, go: go, f: Math.min(phone ? 250 : 340, gap - ov + Math.min(ov, run * 2) + go * 1.6) };
    });
    /* dissolver: máscara só sobre o case que está saindo; o de baixo fica inteiro até chegar a vez dele */
    var m = OPEN; if (act < 0 && !still) act = 0; /* em repouso a dissolução já encosta no cartão do primeiro case: o degradê aparece desde o primeiro pixel de rolagem */
    if (act >= 0) {
      var base = H - gt, A = info[act], free = still ? 0 : Math.min(10, A.run * 0.8) + Math.min(phone ? 26 : 54, A.go * 0.8), far = still ? 0 : A.f;
      /* enquanto o thumbnail passa pelo título, o degradê se alonga aos poucos; ele encolhe antes de a imagem acabar, para os textos seguirem legíveis */
      if (!still && M[act]) {
        var E = phone ? 125 : 240, mb = M[act].getBoundingClientRect().bottom - H;
        far = Math.max(far, Math.min(phone ? 250 : 340, far + E * ease(A.run / (E * 0.9)) * ease((mb - far) / (E * 1.3))));
      }
      var nx = P[act + 1] ? P[act + 1].getBoundingClientRect().top - H - ov : 1e6;
      /* curva em S com vários pontos: o degradê começa e termina sem linha aparente */
      var al = function (y) { return far > free ? ease(Math.pow(cl((y - free) / (far - free)), 0.8)) : y < far ? 0 : 1; };
      var st2 = [0, 0.1, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9, 1].map(function (t) { var y = free + (far - free) * t; return [y, t === 0 ? 0 : t === 1 ? 1 : al(y)]; }).filter(function (q) { return q[0] < nx; }); if (nx < far) st2.push([nx, al(nx)], [nx, 1]);
      m = "linear-gradient(to bottom," + st2.map(function (q) { return "rgba(0,0,0," + q[1].toFixed(3) + ") " + (base + q[0]).toFixed(1) + "px"; }).join(",") + ")";
    }
    set(G, { maskImage: m, webkitMaskImage: m });
    P.forEach(function (p, i) {
      var c = info[i], h = c.h, o = still || c.go <= 0 ? 0 : cl((H + c.f - c.top - c.hold) / Math.max(160, h * 0.92 + c.f - c.hold)), k = o * (2 - o); /* encolhe de forma visível desde o começo do recuo */
      if (k < 0.002) { /* à espera: levemente desfocado e menor até o case de cima começar a sair; daí ganha foco e tamanho aos poucos */
        var w = still || !i ? 0 : 1 - ease(info[i - 1].go / 220);
        thumb(i, w);
        set(p, { filter: soft(w), scale: small(w), translate: "", opacity: "", transformOrigin: w > 0.002 ? "50% 0" : "" }); return; }
      thumb(i, k);
      /* o recuo começa junto com a dissolução; o desfoque vem depois, para o texto seguir legível */
      var b = ease((o - (phone ? 0.5 : 0.28)) / (phone ? 0.42 : 0.6));
      set(p, {
        filter: b > 0.002 ? "blur(" + (b * 10).toFixed(2) + "px)" : "", scale: (1 - k * (phone ? 0.24 : 0.16)).toFixed(4), translate: "0 " + (o * h * (phone ? 0.04 : 0.12)).toFixed(1) + "px",
        opacity: (1 - ease((o - (phone ? 0.5 : 0.36)) / (phone ? 0.48 : 0.6))).toFixed(3), transformOrigin: "50% " + (phone ? "70%" : "40%")
      });
    });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", ask, { passive: true }); addEventListener("cases:title", draw);
  ["prefschange", "load"].forEach(function (e) { addEventListener(e, function (v) { if (v.detail && v.detail.modo) ask(); else setup(); }); }); /* trocar só o modo não refaz as medidas: a posição da rolagem se mantém */ window.mvView.on(setup);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  setup();
})();
