/* Páginas inicial e Sobre · final da rolagem: depois do último bloco, o título da seção e a divisória dissolvem e recuam, e a faixa de contato
   toma a tela inteira, abrindo em círculo a partir do centro. Com "Pausar animações" ou prefers-reduced-motion,
   a faixa ocupa a tela inteira sem animação. */
(function () {
  "use strict";
  var R = document.documentElement, S = document.querySelector("[data-ct]") || document.getElementById("projetos"), C = document.getElementById("contato"); if (!S || !C) return;
  var head = S.querySelector(".section-head"), title = head && head.querySelector("h2"), G = S.querySelector(".project-grid,.ab-body"), Q = "#" + S.id; if (!title || !G) return;
  var last = G.querySelector(".tl__item:last-child") || G.lastElementChild, inner = [C.querySelector(".contact-band__grid"), C.querySelector(".footer-slim")];
  var mq = matchMedia("(prefers-reduced-motion: reduce)"), on = false, L = 0, vh = 0, vw = 0, queued = false, mine = false; /* mine: o título está sob este efeito (na chegada, quem cuida dele é cases.js) */
  var st = document.createElement("style");
  st.textContent =
    "#contato.contact-band{display:flex;flex-direction:column;min-height:100vh;min-height:100lvh;box-sizing:border-box;padding:96px 0 0!important}" +
    "#contato>.container{width:min(100% - 2.5rem,var(--container));margin-block:auto!important}#contato>.footer-slim{width:100%;flex:none;margin-top:40px!important}" +
    "@media (max-width:760px){#contato.contact-band{padding-top:88px!important}#contato>.container{width:calc(100% - 48px)}}" +
    ".ct-on " + Q + ".section{padding-bottom:0!important}.ct-on .ct-track{position:relative;z-index:5;pointer-events:none}.ct-on #contato{position:sticky;top:0;pointer-events:auto;will-change:clip-path}" +
    ".ct-space{display:none}.ct-on .ct-space{display:block}.ct-on " + Q + " .section-head h2{width:max-content;transform-origin:0 50%}" +
    /* sobre a faixa escura o menu fica mais opaco, para manter o contraste */
    "html.ct-full .pill-header.is-scrolled .pill-nav{background:color-mix(in srgb,var(--menu-bg) 90%,transparent)!important}html.ct-full .pill-header .lang-switch{background:transparent!important}" +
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
    head.style.removeProperty("--ct-line"); track.style.marginTop = ""; track.style.height = ""; space.style.height = "";
  }

  function setup() {
    clear(); on = !(R.classList.contains("a11y-motion") || mq.matches); R.classList.toggle("ct-on", on); if (!on) return;
    vh = window.mvView.lg(); vw = R.clientWidth; L = Math.round(vh * 1.1);
    var H = (parseFloat(getComputedStyle(head).top) || 88) + head.offsetHeight, ch = C.offsetHeight, early = last.offsetHeight * (vw <= 760 ? 0.4 : 0.66); if (S.id !== "projetos") early = Math.max(early, vw <= 760 ? 260 : 380); /* bloco baixo: evita um trecho vazio */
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
      set(C, { clipPath: "inset(100% 0 0 0)" }); R.classList.remove("ct-full"); head.style.setProperty("--ct-line", 1);
      if (mine) { mine = false; set(title, { opacity: "", filter: "", scale: "" }); dispatchEvent(new Event("cases:title")); } /* salto do fim para longe: devolve o título */
      return;
    }
    /* "Cases" e a divisória: dissolvem, perdem o foco e recuam */
    var k = ease(p / 0.42);
    if (k > 0.001) { mine = true; set(title, { opacity: (1 - k).toFixed(3), filter: "blur(" + (k * 10).toFixed(2) + "px)", scale: (1 - k * 0.3).toFixed(4) }); }
    else if (mine) { mine = false; set(title, { opacity: "", filter: "", scale: "" }); dispatchEvent(new Event("cases:title")); /* devolve o título para cases.js */ }
    head.style.setProperty("--ct-line", (1 - k).toFixed(3));
    /* a faixa abre em círculo; o conteúdo aparece quando há espaço para ele */
    var h = Math.max(vh, C.offsetHeight), q = ease((p - 0.12) / 0.83), show = ease((p - 0.5) / 0.4);
    set(C, { clipPath: p < 1 ? "circle(" + (q * Math.hypot(vw / 2, h * 0.55) * 1.02).toFixed(1) + "px at 50% " + (vh * 0.52).toFixed(1) + "px)" : "" });
    R.classList.toggle("ct-full", p > 0.6);
    inner.forEach(function (e, j) { set(e, { opacity: show < 1 ? show.toFixed(3) : "", translate: show < 1 ? "0 " + ((1 - show) * (24 + j * 8)).toFixed(1) + "px" : "" }); });
  }
  var ls = document.createElement("style"); ls.textContent = ".ct-on " + Q + " .section-head::before{opacity:var(--ct-line,1)!important}"; document.head.appendChild(ls);
  function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }
  function end() { if (on) scrollTo({ top: R.scrollHeight, behavior: "instant" }); else C.scrollIntoView(); }
  addEventListener("scroll", ask, { passive: true });
  ["prefschange", "load"].forEach(function (e) { addEventListener(e, setup); }); window.mvView.on(setup);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setup);
  new MutationObserver(setup).observe(R, { attributes: true, attributeFilter: ["data-text"] });
  /* teclado e links: chegar ao contato leva ao fim da animação */
  C.addEventListener("focusin", function (e) { if (on && e.target.matches(":focus-visible") && track.getBoundingClientRect().top > -L) scrollTo({ top: track.getBoundingClientRect().top + scrollY + L, behavior: "instant" }); });
  function hash() { if (location.hash === "#contato") setTimeout(end, 60); }
  addEventListener("hashchange", hash); addEventListener("load", hash);
  setup();
})();
