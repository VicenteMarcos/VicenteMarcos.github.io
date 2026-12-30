/* Página Sobre · mesma linguagem de rolagem da página inicial: o título e a divisória de cada seção ficam fixos sob o menu;
   os blocos chegam um pouco menores e desfocados, ganham foco e, depois que puderam ser lidos inteiros, dissolvem, perdem o foco e recuam.
   Ao fim da seção o título também dissolve. O contato nasce de três ilhas (contato.js). Ícones e retrato se movem um pouco mais rápido que o bloco.
   Com "Pausar animações" ou prefers-reduced-motion, os títulos continuam fixos e o conteúdo só é cortado, sem efeito. */
(function () {
  "use strict";
  var R = document.documentElement, main = document.getElementById("main"), hero = main && main.querySelector(".about-hero"), auto = main ? [].slice.call(main.querySelectorAll(".ab-auto")) : []; if (!hero && !auto.length) return; /* .ab-auto: seção avulsa em outra página */
  var $ = function (s, c) { return [].slice.call(c.querySelectorAll(s)); };
  var mq = matchMedia("(prefers-reduced-motion: reduce)"), phone = false, still = false, queued = false;
  var st = document.createElement("style");
  st.textContent =
    ".ab-sec.section{padding:0 0 72px!important;border-top:0!important;overflow-x:clip}" +
    ".ab-sec .section-head{display:block;position:sticky;top:88px;z-index:3;margin:0!important;padding:28px 0 20px!important;border:0!important;opacity:1!important;transform:none!important;pointer-events:none}" +
    ".ab-sec .section-head::before{content:\"\"!important;display:block!important;position:absolute!important;top:0;left:calc(50% - 50vw);width:100vw;height:1px;background:var(--thumb-line)!important;transform:none!important;opacity:var(--ab-line,1)!important}" +
    ".ab-sec .section-head h2{font-size:2.75rem!important;width:fit-content;transform-origin:0 50%}" +
    ".ab-body{position:relative;margin:64px -60px 0;padding:0 60px 24px}.ab-sub{margin:0 0 32px!important;color:var(--ink-2);max-width:62ch}" +
    ".ab-body>:is(.services,.tl,.jrail){margin-top:0!important}.ab-body .tl__item:first-child{padding-top:0}" +
    ".ab-b{transition:none!important}.ab-body :is(a,button,[tabindex]){scroll-margin:240px 0 80px}.about-hero__grid{position:relative}" +
    "@media (max-width:760px){.ab-sec.section{padding-bottom:44px!important}.ab-sec .section-head{top:80px;padding:16px 0 12px!important}.ab-sec .section-head h2{font-size:1.75rem!important}" +
    ".ab-body{margin:36px -24px 0;padding:0 24px 16px}.ab-sub{margin-bottom:24px!important}}";
  document.head.appendChild(st);

  function live(e) { e.classList.remove("rv", "reveal"); e.classList.add("ab-b"); return e; } /* a entrada passa a ser feita aqui */
  function block(e, q) { live(e); return { e: e, fast: q ? (typeof q === "string" ? e.querySelector(q) : q) : null }; }

  var SEC = (hero ? $(".section", main).filter(function (s) { return s !== hero && s.querySelector(".section-head"); }) : auto).map(function (s) {
    var head = s.querySelector(".section-head"), body = document.createElement("div"), p = head.querySelector("p"), n;
    s.classList.add("ab-sec"); head.classList.remove("rv"); body.className = "ab-body";
    while ((n = head.nextSibling)) body.appendChild(n);
    head.parentNode.appendChild(body); if (p) { p.className = "ab-sub"; body.insertBefore(p, body.firstChild); }
    return { s: s, head: head, title: head.querySelector("h2"), root: body, mask: body, own: false,
      B: $(".ab-sub,.tl__item", body).map(function (e) { return block(e, e.classList.contains("tl__item") ? ".tl__badge" : ".service__icon"); }) };
  });
  if (!SEC.length) return;
  SEC[SEC.length - 1].last = true; SEC[SEC.length - 1].s.setAttribute("data-ct", ""); if (!SEC[SEC.length - 1].s.id) SEC[SEC.length - 1].s.id = "formacao";
  /* o topo da página: sem título fixo; cada parágrafo e o retrato saem por conta própria sob o menu */
  if (hero) {
  var grid = hero.querySelector(".about-hero__grid"), text = grid.querySelector("[data-mask]") || grid.firstElementChild, face = grid.querySelector(".ab-foto");
  var HB = $(".about-hero__title,.about-hero__lead,.ab-facts,.ab-cta", grid).map(function (e) { return block(e); });
  if (face) { HB.push(block(face, ".portrait__img")); HB[HB.length - 1].face = true; }
  SEC.unshift({ s: hero, root: grid, mask: text, B: HB, top: true });
  }

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function set(e, o) { for (var k in o) if (e.style[k] !== o[k]) e.style[k] = o[k]; }
  function off(e, root) { var y = 0; while (e && e !== root) { y += e.offsetTop; e = e.offsetParent; } return y; } /* posição sem contar escala nem deslocamento */

  function setup() { phone = innerWidth <= 760; still = R.classList.contains("a11y-motion") || mq.matches; draw(); }

  function section(S) {
    var sr = S.s.getBoundingClientRect(), lg = window.mvView.lg(), sm = window.mvView.sm(); if (sr.top > lg + 200 || sr.bottom < -200) return;
    var hr = S.head && S.head.getBoundingClientRect(), H = hr ? hr.bottom : phone ? 68 : 76, gap = S.top ? 28 : parseFloat(getComputedStyle(S.root).marginTop) || (phone ? 36 : 64), /* mesma distância que o primeiro bloco tem em repouso */ rr = S.root.getBoundingClientRect();
    if (S.title) {
      /* o título ganha foco ao chegar e faz o inverso quando a seção termina (na última, quem cuida da saída é contato.js) */
      var a = still ? 0 : 1 - ease((lg * 0.95 - hr.top) / (lg * 0.4)), z = still || S.last ? 0 : ease(1 - (rr.bottom - H) / (phone ? 110 : 150)), k = Math.max(a, z);
      if (k > 0.001) { S.own = true; set(S.title, { opacity: (1 - Math.max(z, a * 0.6)).toFixed(3), filter: z > 0.001 ? "blur(" + (z * 10).toFixed(2) + "px)" : "", scale: (1 - Math.max(z * 0.3, a * 0.08)).toFixed(4) }); }
      else if (S.own) { S.own = false; set(S.title, { opacity: "", filter: "", scale: "" }); }
      if (!S.last) S.head.style.setProperty("--ab-line", (1 - z).toFixed(3));
    }
    /* run: quanto o bloco já rolou depois da distância padrão do título · hold: espera até o fim do bloco subir a 85% da tela · go: o que rolou depois disso */
    var act = null, I = S.B.map(function (b) {
      var h = b.e.offsetHeight, top = rr.top + off(b.e, S.root), run = Math.max(0, H + gap - top), hold = Math.max(0, H + gap + h - sm * 0.85), go = Math.max(0, run - hold);
      var c = { h: h, top: top, run: run, hold: hold, go: go, f: Math.min(phone ? 250 : 340, Math.min(gap, run) + go * 1.6, gap + h * 0.6 + 40) };
      if (run > 0.5 && !b.face && (!act || top > act.top + 1)) act = c;
      return c;
    });
    var m = "";
    if (act) {
      var mr = S.mask === S.root ? rr.top : rr.top + off(S.mask, S.root), base = H - mr, nx = 1e6;
      I.forEach(function (c, i) { if (!S.B[i].face && c.top >= act.top + act.h - 1) nx = Math.min(nx, c.top - H); });
      /* degradê sutil desde o começo da rolagem: a faixa de transição já nasce larga (e cresce aos poucos) e segue uma curva suave em vários pontos, sem borda definida */
      var free = still ? 0 : Math.min(10, act.run * 0.8) + Math.min(phone ? 26 : 54, act.go * 0.8), far = still ? 0 : Math.max(act.f, free + (phone ? 88 : 140) * ease(act.run / 24));
      var al = function (y) { return far > free ? ease(Math.pow(cl((y - free) / (far - free)), 0.85)) : y < far ? 0 : 1; };
      var q = [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1].map(function (t) { var y = free + (far - free) * t; return [y, al(y)]; }).filter(function (p) { return p[0] < nx; });
      if (nx < far && nx > 0) q.push([nx, al(nx)], [nx, 1]); else if (nx <= 0) q = [[0, 0], [0, 1]];
      m = "linear-gradient(to bottom," + q.map(function (p) { return "rgba(0,0,0," + p[1].toFixed(3) + ") " + (base + p[0]).toFixed(1) + "px"; }).join(",") + ")";
    }
    set(S.mask, { maskImage: m, webkitMaskImage: m });
    S.B.forEach(function (b, i) {
      var c = I[i], o = still || c.go <= 0 ? 0 : cl((c.go + c.f - Math.min(gap, c.run)) / Math.max(160, c.h * 0.92 + c.f - c.hold)), k = o * (2 - o), txt = !S.top, ox = txt || S.top && !b.face ? "0 " : "50% "; /* txt: alinhado à esquerda, sem mudar de tamanho ao entrar */
      if (k < 0.002) {
        /* chegada: menor e desfocado na borda de baixo; nítido quando o topo do bloco passa de 70% da tela. Lado a lado, um depois do outro */
        var w = still || (S.top && !(b.face && phone)) ? 0 : 1 - ease((lg * 0.96 - c.top - (b.e.offsetLeft / Math.max(1, rr.width)) * (phone ? 0 : 90)) / (lg * (txt ? 0.12 : 0.26)));
        var soft = S.top ? 1 : 0.3, bl = S.top ? w * 1.8 : 0; /* texto: chega só um pouco menor e nítido desde o início, para ler logo */
        set(b.e, { filter: bl > 0.02 ? "blur(" + bl.toFixed(2) + "px)" : "", scale: w > 0.002 && !txt ? (1 - w * 0.2 * soft).toFixed(4) : "", translate: "", opacity: txt && w > 0.002 ? (1 - w * 0.5).toFixed(3) : "", transformOrigin: w > 0.002 ? ox + "0" : "" });
        if (b.fast) set(b.fast, { scale: w > 0.002 ? (1 - w * 0.12).toFixed(4) : "" });
        return;
      }
      var v = ease((o - (phone ? 0.5 : 0.28)) / (phone ? 0.42 : 0.6));
      set(b.e, {
        filter: v > 0.002 ? "blur(" + (v * 10).toFixed(2) + "px)" : "", scale: (1 - k * (txt ? 0.06 : phone ? 0.24 : 0.16)).toFixed(4), translate: "0 " + (o * c.h * (phone ? 0.04 : 0.12)).toFixed(1) + "px",
        opacity: (1 - ease((o - (phone ? 0.5 : 0.36)) / (phone ? 0.48 : 0.6))).toFixed(3), transformOrigin: ox + (phone ? "70%" : "40%")
      });
      if (b.fast) set(b.fast, { scale: (1 - k * 0.14).toFixed(4) });
    });
  }
  function draw() { queued = false; SEC.forEach(section); }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  addEventListener("scroll", ask, { passive: true }); addEventListener("cases:title", ask);
  ["prefschange", "load"].forEach(function (e) { addEventListener(e, function (v) { if (v.detail && v.detail.modo) ask(); else setup(); }); }); /* trocar só o modo não refaz as medidas: a posição da rolagem se mantém */ window.mvView.on(setup);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  new MutationObserver(setup).observe(R, { attributes: true, attributeFilter: ["data-text"] });
  /* abrir "Ver detalhes" muda a altura: avisa quem mede a página */
  main.addEventListener("toggle", function () { dispatchEvent(new Event("resize")); draw(); }, true);
  setup();
})();
