/* Topo · palco único (montagem): o topo fica parado na tela e a rolagem conta a história em etapas —
   o nome sozinho no meio do palco → chega o texto de apresentação → chega o bloco (frase + hero) → o hero percorre as 6 fases.
   Com "Pausar animações" ou prefers-reduced-motion, o topo fica estático. */
(function () {
  var R = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || R.classList.contains("a11y-motion");
  var css = ".sfx-pin{position:relative}.sfx-pin>section.hx{position:sticky}" +
    ".sfx-blk{position:relative;will-change:transform,opacity}" +
    ".sfx-blk .hx__tagline{margin-top:0}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var hx = document.querySelector("section.hx"); if (!hx || reduce) return;
    var N = hx.querySelector(".hx__name"), T = hx.querySelector(".hx__bio"), tag = hx.querySelector(".hx__tagline"), stg = hx.querySelector(".hx__stage");
    var chips = [].slice.call(hx.querySelectorAll(".hx__ph")), MAP = window.mvSteps || [0, 1, 2, 3, 4, 5], STEPS = MAP.length, role = hx.querySelector(".hx__role");
    if (!N || !T || !tag || !stg) return;
    /* bloco único: a frase sai do cabeçalho e fica junto do hero */
    var blk = document.createElement("div"); blk.className = "sfx-blk";
    stg.parentNode.insertBefore(blk, stg); blk.appendChild(tag); blk.appendChild(stg);
    /* palco */
    var pin = document.createElement("div"); pin.className = "sfx-pin"; hx.parentNode.insertBefore(pin, hx); pin.appendChild(hx);
    /* quantas meias-telas de rolagem a história usa */
    var UNITS = 3 + STEPS, PACE = window.mvPace; /* PACE: acelera a rolagem depois da metade do anel (main.js) */
    var per = 0, cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    /* o palco fica parado exatamente onde o topo está em repouso (mesma distância do menu);
       só sobe se o hero não couber na tela, e nunca a ponto de o nome encostar no menu */
    function relTop(el) { var y = 0; while (el && el !== hx) { y += el.offsetTop; el = el.offsetParent; } return y; }
    function layout() {
      var vh = window.mvView.sm(); per = Math.round(vh * 0.32); /* abertura curta: os Cases chegam em cerca de três telas */
      var rest = pin.getBoundingClientRect().top + scrollY, nav = document.querySelector(".pill-nav"), navB = nav ? nav.getBoundingClientRect().bottom : 64;
      /* no fim da história tudo precisa caber na tela: se o hero não couber nem com o palco no ponto mais alto, ele diminui */
      var cv = stg.querySelector(".hx__canvas"), gapB = vh > 700 ? 24 : 16;
      if (cv) { cv.style.height = ""; var navB0 = nav ? nav.getBoundingClientRect().bottom : 64, pad0 = parseFloat(getComputedStyle(hx).paddingTop) || 0,
        tMin = navB0 + 24 - pad0, room = vh - gapB - (tMin + relTop(stg)) - (stg.offsetHeight - cv.offsetHeight);
        if (room < cv.offsetHeight) cv.style.height = Math.max(120, Math.floor(room)) + "px"; }
      var bottom = relTop(stg) + stg.offsetHeight + gapB, padTop = parseFloat(getComputedStyle(hx).paddingTop) || 0;
      var t = Math.min(rest, vh - bottom); t = Math.max(t, navB + 24 - padTop); hx.style.top = Math.round(Math.min(rest, t)) + "px"; pin.style.height = (hx.offsetHeight + per * (PACE ? PACE.len(UNITS) : UNITS)) + "px";
    }
    /* passagem: entre o fim do palco e o gatilho do snap de Cases (título a 1/3 da tela, de baixo para cima) a página continua no ritmo
       acelerado do fim do anel. A seção fica K px mais perto no layout; enquanto a pessoa rola, o topo sobe e os Cases chegam
       com esse extra. No gatilho o extra zera e a rolagem volta ao normal. */
    var CS = document.getElementById("projetos"), CB = CS && CS.querySelector(".container"), FAST = 2.5, K = 0, P0 = 0, P1 = 1;
    function pass() {
      if (!CB || !PACE) return; CS.style.marginTop = ""; K = 0;
      var h2 = CS.querySelector("h2"), top = CS.getBoundingClientRect().top + scrollY, pb = pin.getBoundingClientRect().bottom + scrollY;
      var a = top + (h2 ? h2.offsetTop : 0) - window.mvView.lg() * 2 / 3; P0 = pb - hx.offsetHeight - (parseFloat(hx.style.top) || 0);
      var D = a - P0; if (D < 60) return; P1 = P0 + D / FAST; K = Math.round(D - D / FAST); CS.style.marginTop = -K + "px";
    }
    function lift() {
      var q = K ? cl((scrollY - P0) / Math.max(1, P1 - P0)) : 1; if (PACE) PACE.lift = K * q;
      var c = q < 1 ? "0 " + (K * (1 - q)).toFixed(1) + "px" : "", t = K && q > 0 ? "0 " + (-K * q).toFixed(1) + "px" : "";
      if (CB && CB.style.translate !== c) CB.style.translate = c; if (hx.style.translate !== t) hx.style.translate = t;
    }
    function fit() { layout(); pass(); }
    fit(); window.mvView.on(fit); addEventListener("load", fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    /* largura da linha mais larga do nome, sem a escala aplicada (no celular o nome ocupa duas linhas) */
    var rng = document.createRange();
    function nameW() { /* agrupa os pedaços de texto por linha (tolerância de meia linha) e mede a linha mais larga */
      var sc = parseFloat(N.style.scale) || 1, lines = [], w = 0, tw = document.createTreeWalker(N, NodeFilter.SHOW_TEXT), t;
      while ((t = tw.nextNode())) { if (!t.nodeValue.trim()) continue; rng.selectNodeContents(t); [].forEach.call(rng.getClientRects(), function (r) { if (r.width < 1) return; var mid = (r.top + r.bottom) / 2, L = null; lines.forEach(function (l) { if (Math.abs(l.mid - mid) < r.height / 2) L = l; }); if (!L) { L = { mid: mid, a: r.left, b: r.right }; lines.push(L); } L.a = Math.min(L.a, r.left); L.b = Math.max(L.b, r.right); }); }
      lines.forEach(function (l) { w = Math.max(w, l.b - l.a); }); return (w || N.offsetWidth * sc) / sc; }
    var ease = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    function css(el, o) { for (var k in o) el.style[k] = o[k]; }
    /* fases: o hero avança sozinho, em ciclo (hero.js). Cada etapa de rolagem avança ou volta uma fase a partir da que está na tela, então a ordem
       nunca se quebra. on: o bloco já apareceu · auto: quando o ciclo avançou por conta própria pela última vez */
    var lastStep = 0, story = window.mvStory = { on: false, auto: 0 };
    function go(i) { var c = chips[MAP[i]]; if (c && !c.classList.contains("is-on")) c.click(); }
    function phase(k, shown) {
      story.on = shown; if (!shown) { lastStep = 0; go(0); return; } /* escondido: volta ao caos, para a história começar do início */
      if (k === lastStep) return; var d = k - lastStep, cur = 0; lastStep = k;
      if (d === 1 && performance.now() - story.auto < 700) return; /* acabou de avançar sozinho: não pula duas fases seguidas */
      MAP.forEach(function (m, i) { if (chips[m] && chips[m].classList.contains("is-on")) cur = i; });
      go(((cur + d) % STEPS + STEPS) % STEPS);
    }
    var longe = false;
    function frame() {
      requestAnimationFrame(frame);
      var pr = pin.getBoundingClientRect(), fora = pr.bottom < -200; if (fora && longe) return; longe = fora; /* já passou: um último quadro e descansa */
      lift();
      var span = Math.max(1, pin.offsetHeight - hx.offsetHeight), u = PACE ? PACE.u(-pr.top / span, UNITS) : cl(-pr.top / span) * UNITS; /* u: quantas "telas" já se passaram */
      var nDy = 0, tDy = 0, nOp = 1, tOp = 1, nSc = 1, bDy = 0, bSc = 1, bOp = 1, k = 0;
      { /* montagem: o nome sozinho → chega o texto → chega o bloco → o hero conta o processo */
        var a1 = ease((u - 0.4) / 0.9), at = ease((u - 1.15) / 0.5), a2 = ease((u - 1.55) / 0.8); /* o texto só surge depois que o nome saiu do lugar dele */
        var nr = N.getBoundingClientRect(), curN = parseFloat((N.style.translate || "0 0").split(" ")[1]) || 0;
        var startN = window.mvView.sm() / 2 - ((nr.top + nr.bottom) / 2 - curN); /* no início, o nome fica no centro da tela (vertical); na horizontal ele já é centralizado */
        var big = Math.max(1, Math.min(innerWidth > 760 ? 1.6 : 1.3, (document.documentElement.clientWidth - 48) / Math.max(1, nameW()))); /* o nome começa maior (até 1,6× no computador, 1,3× no celular), sem nunca passar da largura da tela */
        nDy = startN * (1 - a1); nSc = big - (big - 1) * a1;
        tOp = at; tDy = 24 * (1 - at);
        bOp = a2; bDy = 48 * (1 - a2);
        k = Math.floor(u - 2.5);
      }
      css(N, { translate: Math.abs(nDy) > 0.5 ? "0 " + nDy.toFixed(1) + "px" : "", opacity: nOp < 0.999 ? Math.max(0, nOp).toFixed(3) : "", scale: Math.abs(nSc - 1) > 0.001 ? nSc.toFixed(4) : "" });
      if (role) css(role, { translate: "0 " + (nDy + (nSc - 1) * N.offsetHeight / 2).toFixed(1) + "px" }); /* a função acompanha o nome desde a primeira tela */
      css(T, { translate: Math.abs(tDy) > 0.5 ? "0 " + tDy.toFixed(1) + "px" : "", opacity: tOp < 0.999 ? Math.max(0, tOp).toFixed(3) : "" });
      css(blk, { translate: Math.abs(bDy) > 0.5 ? "0 " + bDy.toFixed(1) + "px" : "", scale: Math.abs(bSc - 1) > 0.001 ? bSc.toFixed(4) : "", opacity: bOp < 0.999 ? Math.max(0, bOp).toFixed(3) : "", transformOrigin: "50% 50%" });
      phase(Math.min(STEPS - 1, Math.max(0, k)), u > 1.6);
    }
    requestAnimationFrame(frame);
  });
})();
