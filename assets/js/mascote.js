/* Mascote flutuante (por enquanto só visual: não tem ação). Fica no canto inferior direito,
   acompanha o cursor com o olhar, troca de tema junto com o site e respeita movimento reduzido. */
(function () {
  "use strict";
  var me = document.currentScript, base = me ? me.src : location.href;
  var EMBED = new URL("../../mascote/embed.html?v=" + (me && me.dataset.v || "1"), base).href;
  var R = document.documentElement;
  function tema() { return R.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  var css = ".mv-fab{position:fixed;right:8px;bottom:4px;z-index:45;width:84px;height:84px;pointer-events:auto;transition:transform .35s cubic-bezier(.2,.8,.2,1)}" +
    ".mv-fab:hover{transform:translateY(-4px)}" +
    ".mv-fab iframe{display:block;width:100%;height:100%;border:0;background:transparent;pointer-events:none}" +
    "@media (max-width:760px){.mv-fab{width:72px;height:72px;right:4px;bottom:4px}}" +
    "@media print{.mv-fab{display:none}}";
  function montar() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement("div"); box.className = "mv-fab"; box.setAttribute("aria-hidden", "true");
    var f = document.createElement("iframe"); f.title = ""; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
    f.style.colorScheme = tema();
    f.src = EMBED + "&zoom=1.03&offy=0&theme=" + tema();
    box.appendChild(f); document.body.appendChild(box);
    var sobre = false; box.addEventListener("pointerenter", function () { sobre = true; }); box.addEventListener("pointerleave", function () { sobre = false; });
    function envia(m) { try { f.contentWindow.postMessage(m, "*"); } catch (e) {} }
    addEventListener("pointermove", function (e) {
      var r = f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      envia({ mv: "ptr", x: Math.max(-1, Math.min(1, (e.clientX - cx) / (innerWidth * .45))), y: Math.max(-1, Math.min(1, (e.clientY - cy) / (innerHeight * .45))), over: sobre });
    }, { passive: true });
    new MutationObserver(function () { f.style.colorScheme = tema(); envia({ mv: "theme", v: tema() }); }).observe(R, { attributes: true, attributeFilter: ["data-theme"] });
    f.addEventListener("load", function () { envia({ mv: "theme", v: tema() }); });
  }
  /* carrega depois da página, para não atrasar o conteúdo */
  function depois() { (window.requestIdleCallback || function (fn) { setTimeout(fn, 600); })(montar, { timeout: 2500 }); }
  if (document.readyState === "complete") depois(); else addEventListener("load", depois);
})();
