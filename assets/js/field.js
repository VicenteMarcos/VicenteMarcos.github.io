
/* Home · fundo do topo em curvas de nível (contorno.js): um mapa em linhas finas atrás da saudação, do texto e do hero.
   Fica preso à tela durante toda a história do topo (saudação → texto → frase + hero → fases) e sai com o topo,
   quando os Cases chegam. Aqui ficam a posição, o recorte e a opacidade; o desenho é de mvCurvas. */
(function () {
  var R = document.documentElement;
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var hx = document.querySelector("section.hx"); if (!hx || !window.mvCurvas) return;
    var wrap = document.createElement("div"); wrap.className = "nfield contorno"; wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText = "position:fixed;left:0;right:0;top:0;height:100vh;height:100lvh;z-index:0;pointer-events:none";
    var pin = document.querySelector(".sfx-pin") || hx; pin.parentNode.insertBefore(wrap, pin);
    function edge() { var PC = window.mvPace, B = Math.round(pin.getBoundingClientRect().bottom - ((PC && PC.lift) || 0)), m = B >= window.mvView.lg() + 96 ? "none" : "linear-gradient(#000 " + (B - 96) + "px,transparent " + B + "px)";
      wrap.style.webkitMaskImage = m; wrap.style.maskImage = m; wrap.style.visibility = B > 0 ? "" : "hidden";
      /* intensidade: inteira na saudação; baixa enquanto ela sobe (u 0,3 → 1,25) e já está sutil (20% no escuro, 28% no claro) quando o texto chega,
         para não atrapalhar a leitura; some aos poucos enquanto os Cases tomam a tela (fim do palco subindo de 100% a 30% da altura) */
      var sp = Math.max(1, pin.offsetHeight - hx.offsetHeight), x0 = -pin.getBoundingClientRect().top / sp, u = PC ? PC.u(x0, 9) : Math.max(0, Math.min(1, x0)) * 9,
        ez = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
        min = R.getAttribute("data-theme") === "dark" ? 0.2 : 0.28, o = (1 - (1 - min) * ez((u - 0.3) / 0.95)) * ez((B - window.mvView.lg() * 0.3) / (window.mvView.lg() * 0.7));
      wrap.style.opacity = o < 0.999 ? o.toFixed(3) : ""; return o > 0.001 ? B : 0; }
    var m = window.mvCurvas({ caixa: wrap, alvo: window, inicio: 23, escuro: function () { return R.getAttribute("data-theme") === "dark"; }, vista: function () { return edge() > 0; } });
    if (!m) { wrap.remove(); return; }
    edge(); addEventListener("scroll", edge, { passive: true }); window.mvView.on(edge); new MutationObserver(edge).observe(R, { attributes: true, attributeFilter: ["data-theme"] });
  });
})();
