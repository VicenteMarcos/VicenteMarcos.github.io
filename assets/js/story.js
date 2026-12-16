/* Topo · palco único (montagem): o topo fica parado na tela e a rolagem conta a história em etapas —
   o nome sozinho no meio do palco → chega o texto de apresentação → chega o bloco (frase + hero) → o hero percorre as 6 fases.
   Com "Pausar animações" ou prefers-reduced-motion, o topo fica estático. */
(function () {
  var R = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || R.classList.contains("a11y-motion");
  var EN = (R.lang || "pt").indexOf("en") === 0;
  var css = ".sfx-pin{position:relative}.sfx-pin>section.hx{position:sticky}" +
    ".sfx-blk{position:relative;will-change:transform,opacity}" +
    ".sfx-blk .hx__tagline{margin-top:0}" +
    ".sfx-hint{position:absolute;left:50%;bottom:20px;translate:-50% 0;z-index:5;font:700 12px/1 var(--sans,Lato),sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-2);transition:opacity .4s;pointer-events:none}.sfx-hint.off{opacity:0}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var hx = document.querySelector("section.hx"); if (!hx || reduce) return;
    var N = hx.querySelector(".hx__name"), T = hx.querySelector(".hx__bio"), tag = hx.querySelector(".hx__tagline"), stg = hx.querySelector(".hx__stage");
    var chips = [].slice.call(hx.querySelectorAll(".hx__ph")), play = hx.querySelector("[data-act='play']"), STEPS = chips.length || 6;
    if (!N || !T || !tag || !stg) return;
    /* bloco único: a frase sai do cabeçalho e fica junto do hero */
    var blk = document.createElement("div"); blk.className = "sfx-blk";
    stg.parentNode.insertBefore(blk, stg); blk.appendChild(tag); blk.appendChild(stg);
    /* palco */
    var pin = document.createElement("div"); pin.className = "sfx-pin"; hx.parentNode.insertBefore(pin, hx); pin.appendChild(hx);
    var hint = document.createElement("div"); hint.className = "sfx-hint"; hint.textContent = EN ? "Scroll to follow the story" : "Role para acompanhar a história"; hx.appendChild(hint);
    /* quantas meias-telas de rolagem a história usa */
    var UNITS = 3 + STEPS;
    var per = 0;
    function layout() { var h = hx.offsetHeight, vh = innerHeight, used = stg.offsetTop + stg.offsetHeight + 24; per = Math.round(vh * 0.5); pin.style.height = (h + per * UNITS) + "px"; hx.style.top = Math.min(0, vh - Math.min(h, used)) + "px"; }
    layout(); addEventListener("resize", layout);

    var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, ease = function (x) { x = cl(x); return x * x * (3 - 2 * x); };
    function css(el, o) { for (var k in o) el.style[k] = o[k]; }
    var lastStep = -1;
    function phase(k) { k = Math.max(0, Math.min(STEPS - 1, k)); if (k === lastStep) return; lastStep = k; if (chips[k]) { chips[k].click(); setTimeout(function () { if (play && !play.classList.contains("is-paused")) play.click(); }, 30); }
    }
    function frame() {
      var pr = pin.getBoundingClientRect(), span = Math.max(1, pin.offsetHeight - hx.offsetHeight), u = cl(-pr.top / span) * UNITS; /* u: quantas "telas" já se passaram */
      hint.classList.toggle("off", u > 0.3);
      var nDy = 0, tDy = 0, nOp = 1, tOp = 1, nSc = 1, bDy = 0, bSc = 1, bOp = 1, k = 0;
      { /* montagem: o nome sozinho → chega o texto → chega o bloco → o hero conta o processo */
        var a1 = ease(u - 0.5), a2 = ease(u - 1.5);
        var startN = (blk.offsetTop + blk.offsetHeight / 2) - (N.offsetTop + N.offsetHeight / 2); /* no início, o nome fica no meio do palco */
        nDy = startN * 0.5 * (1 - a1); nSc = 1.15 - 0.15 * a1;
        tOp = a1; tDy = 24 * (1 - a1);
        bOp = a2; bDy = 48 * (1 - a2);
        k = Math.floor(u - 2.5);
      }
      css(N, { translate: Math.abs(nDy) > 0.5 ? "0 " + nDy.toFixed(1) + "px" : "", opacity: nOp < 0.999 ? Math.max(0, nOp).toFixed(3) : "", scale: Math.abs(nSc - 1) > 0.001 ? nSc.toFixed(4) : "" });
      css(T, { translate: Math.abs(tDy) > 0.5 ? "0 " + tDy.toFixed(1) + "px" : "", opacity: tOp < 0.999 ? Math.max(0, tOp).toFixed(3) : "" });
      css(blk, { translate: Math.abs(bDy) > 0.5 ? "0 " + bDy.toFixed(1) + "px" : "", scale: Math.abs(bSc - 1) > 0.001 ? bSc.toFixed(4) : "", opacity: bOp < 0.999 ? Math.max(0, bOp).toFixed(3) : "", transformOrigin: "50% 50%" });
      phase(Math.min(STEPS - 1, Math.max(0, k)));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})();
