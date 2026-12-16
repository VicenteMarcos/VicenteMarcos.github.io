/* Indicação de rolagem (página inicial): três setas que acendem em sequência, de cima para baixo.
   Tocar nelas avança uma etapa; somem assim que a pessoa rola. Com "Pausar animações", ficam paradas. */
(function () {
  var R = document.documentElement, EN = (R.lang || "pt").indexOf("en") === 0;
  var css = ".cue{position:fixed;left:50%;bottom:24px;translate:-50% 0;z-index:30;display:flex;padding:0;border:0;background:none;color:var(--ink);cursor:pointer;transition:opacity .4s,translate .4s;-webkit-tap-highlight-color:transparent}" +
    ".cue.off{opacity:0;translate:-50% 16px;pointer-events:none}" +
    ".cue:focus-visible{outline:2px solid var(--blue,#5f8fb7);outline-offset:4px;border-radius:8px}" +
    ".cue svg{display:block}.cue__c{opacity:.3;animation:cueCascade 1.5s ease-in-out infinite}" +
    ".cue__c:nth-child(2){animation-delay:.2s}.cue__c:nth-child(3){animation-delay:.4s}" +
    "@keyframes cueCascade{0%,100%{opacity:.3}40%{opacity:1}}" +
    ".a11y-motion .cue__c{animation:none;opacity:.6}@media (prefers-reduced-motion:reduce){.cue__c{animation:none;opacity:.6}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function init() {
    if (!document.querySelector("section.hx")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "cue"; b.setAttribute("aria-label", EN ? "Scroll down" : "Role para baixo");
    b.innerHTML = '<svg width="24" height="48" viewBox="0 0 24 48" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="cue__c" d="M6 8l6 6 6-6"/><path class="cue__c" d="M6 20l6 6 6-6"/><path class="cue__c" d="M6 32l6 6 6-6"/></svg>';
    document.body.appendChild(b);
    b.addEventListener("click", function () { var still = R.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches; scrollBy({ top: Math.round(innerHeight * 0.5), behavior: still ? "auto" : "smooth" }); });
    function upd() { b.classList.toggle("off", scrollY > 24); }
    addEventListener("scroll", upd, { passive: true }); upd();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
