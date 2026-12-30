/* Topo · palco único (montagem): o topo fica parado na tela e a rolagem conta a história em etapas —
   primeira tela: nome, função e apresentação, no meio do palco → saem → segunda tela: só a frase e o hero, que ocupa a altura que sobra → o hero percorre as fases.
   Com "Pausar animações" ou prefers-reduced-motion, o topo fica estático. */
(function () {
  var R = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || R.classList.contains("a11y-motion");
  var css = ".sfx-pin{position:relative}.sfx-pin>section.hx{position:sticky}" +
    ".sfx-pin .container{position:relative}.sfx-pin .hx__blk{position:relative;will-change:transform,opacity}" +
    ":root:root:root .sfx-pin .hx .hx__head{position:absolute;left:0;right:0;top:0;min-height:0;margin:0;will-change:transform,opacity}"; /* a saudação fica por cima, sem ocupar lugar: o bloco usa a tela toda */
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var hx = document.querySelector("section.hx"); if (!hx || reduce) return;
    var H = hx.querySelector(".hx__head"), blk = hx.querySelector(".hx__blk"), stg = hx.querySelector(".hx__stage");
    var chips = [].slice.call(hx.querySelectorAll(".hx__ph")), MAP = window.mvSteps || [0, 1, 2, 3, 4, 5], STEPS = MAP.length;
    if (!H || !blk || !stg) return;
    /* palco */
    var pin = document.createElement("div"); pin.className = "sfx-pin"; hx.parentNode.insertBefore(pin, hx); pin.appendChild(hx);
    /* quantas meias-telas de rolagem a história usa */
    var UNITS = 3 + STEPS, PACE = window.mvPace; /* PACE: acelera a rolagem depois da metade do anel (main.js) */
    var per = 0, cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    /* o bloco (frase + hero) ocupa a tela entre o menu e a borda de baixo: fica no alto, logo abaixo do menu; o hero usa até 75% da altura que sobra no computador
       e, no celular, vai até a largura da coluna, dentro das margens do site */
    function layout() {
      var vh = window.mvView.sm(); per = Math.round(vh * 0.32); /* abertura curta: os Cases chegam em cerca de três telas */
      var nav = document.querySelector(".pill-nav"), navB = Math.max(nav ? nav.getBoundingClientRect().bottom : 64, innerWidth > 760 ? 76 : 0) /* no computador o menu desce um pouco quando vira pílula */, cv = stg.querySelector(".hx__canvas"),
        padTop = parseFloat(getComputedStyle(hx).paddingTop) || 0, W = document.documentElement.clientWidth, gapB = 8, gapT = Math.round(Math.min(160, vh * (W > 760 ? 0.125 : 0.16)) / 4) * 4; /* respiro entre o menu e a frase: 12,5% da altura da tela no computador, 16% no celular */
      var extra = blk.offsetHeight - cv.offsetHeight, room = vh - navB - gapT - gapB - extra, h = Math.max(120, Math.floor(Math.min(room, W > 760 ? Math.min(vh - navB - (vh > 700 ? 154 : 138), 760) * 0.75 : cv.offsetWidth * 0.96)));
      cv.style.height = h + "px";
      var top = Math.round(navB + gapT - padTop);
      hx.style.top = top + "px"; hx.style.setProperty("padding-bottom", Math.max(44, vh - top - padTop - blk.offsetHeight) + "px", "important"); /* o palco vai até a borda de baixo, para os Cases só entrarem no fim da história */
      pin.style.height = (hx.offsetHeight + per * (PACE ? PACE.len(UNITS) : UNITS)) + "px";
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
      var a1 = ease((u - 0.35) / 0.8), a2 = ease((u - 0.95) / 0.8), vh = window.mvView.sm(); /* a saudação sai antes de o bloco chegar, para os dois textos nunca se cruzarem */
      var hr = H.getBoundingClientRect(), cur = parseFloat((H.style.translate || "0 0").split(" ")[1]) || 0, y = vh / 2 - ((hr.top + hr.bottom) / 2 - cur) - vh * 0.16 * a1;
      css(H, { translate: "0 " + y.toFixed(1) + "px", opacity: a1 > 0.001 ? (1 - a1).toFixed(3) : "", pointerEvents: a1 > 0.5 ? "none" : "" });
      css(blk, { translate: a2 < 0.999 ? "0 " + (48 * (1 - a2)).toFixed(1) + "px" : "", opacity: a2 < 0.999 ? a2.toFixed(3) : "" });
      var k = Math.floor(u - 2.5);
      phase(Math.min(STEPS - 1, Math.max(0, k)), u > 1.1);
    }
    requestAnimationFrame(frame);
  });
})();
