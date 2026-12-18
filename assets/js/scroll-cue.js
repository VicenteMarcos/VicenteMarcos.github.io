/* Indicação de rolagem (página inicial): um botão de vidro, como o menu, com uma seta que o atravessa. A mesma seta segue na tela seguinte, dentro do anel de rolagem (main.js).
   Tocar nela leva à frase e ao hero; some assim que a pessoa rola. Com "Pausar animações", fica parada. */
(function () {
  var R = document.documentElement, EN = (R.lang || "pt").indexOf("en") === 0;
  var css = ".cue{position:fixed;left:50%;bottom:24px;translate:-50% 0;z-index:30;display:flex;align-items:center;justify-content:center;width:56px;height:56px;padding:0;overflow:hidden;border:1px solid color-mix(in srgb,var(--ink) 38%,transparent);border-radius:50%;background:color-mix(in srgb,var(--menu-bg) 10%,transparent);-webkit-backdrop-filter:blur(12px) saturate(1.2);backdrop-filter:blur(12px) saturate(1.2);color:var(--ink);cursor:pointer;transition:opacity .4s,translate .4s;-webkit-tap-highlight-color:transparent}" +
    ".cue.off{opacity:0;translate:-50% 16px;pointer-events:none}" +
    ".cue:focus-visible{outline:2px solid var(--blue,#7486d7);outline-offset:4px}" +
    ".cue svg{display:block;animation:seta-passa 2.6s cubic-bezier(.7,0,.3,1) infinite}.cue.off svg{animation-play-state:paused}" + /* seta-passa: styles.css, a mesma do anel */
    "@media (hover:hover){.cue:hover{border-color:var(--ink)}}.a11y-motion .cue svg{animation:none}@media (prefers-reduced-motion:reduce){.cue svg{animation:none}}" +
    "@media (max-height:480px){.cue{bottom:12px;width:48px;height:48px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function init() {
    if (!document.querySelector("section.hx")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "cue"; b.setAttribute("aria-label", EN ? "Scroll down" : "Role para baixo");
    b.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7"/></svg>';
    document.body.appendChild(b);
    b.addEventListener("click", function () { /* até a frase e o hero inteiros: com a história ativa (story.js) isso acontece a 0,62 da altura da tela; sem ela, a frase fica logo abaixo do menu */
      var still = R.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches, t = document.querySelector(".hx__tagline"), p = document.querySelector(".sfx-pin");
      scrollTo({ top: Math.round(p || !t ? (p ? scrollY + p.getBoundingClientRect().top : 0) + (window.mvView ? window.mvView.sm() : innerHeight) * 0.62 : scrollY + t.getBoundingClientRect().top - 120), behavior: still ? "auto" : "smooth" });
    });
    function upd() { b.classList.toggle("off", scrollY > 24); }
    addEventListener("scroll", upd, { passive: true }); upd();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
