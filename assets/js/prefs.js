/* Volta do segundo plano: o navegador pode ter descartado os desenhos (canvas) para poupar memória. Avisa quem desenha para refazer. */
window.mvBack = (function () {
  "use strict";
  var fns = [];
  function go() { if (!document.hidden) fns.forEach(function (f) { f(); }); }
  document.addEventListener("visibilitychange", go); document.addEventListener("resume", go); addEventListener("pageshow", go); addEventListener("focus", go);
  return function (f) { fns.push(f); };
})();
/* Altura de tela estável para os efeitos de rolagem. No celular, as barras do navegador (endereço em cima, sistema embaixo)
   aparecem e somem durante a rolagem e mudam innerHeight a cada vez; se os efeitos seguissem essa mudança, a página saltaria.
   sm: altura com as barras à vista · lg: altura com as barras escondidas · on: avisa só em mudanças de verdade (girar a tela, redimensionar). */
window.mvView = (function () {
  "use strict";
  var touch = !!(window.matchMedia && matchMedia("(hover:none) and (pointer:coarse)").matches), cs = 0, cl = 0, w0 = innerWidth, h0 = innerHeight, fns = [];
  function probe(v) {
    var host = document.body || document.documentElement, d = document.createElement("div"), h;
    d.style.cssText = "position:absolute;top:0;left:0;width:0;visibility:hidden;pointer-events:none;height:" + v; host.appendChild(d); h = d.offsetHeight; host.removeChild(d); return h;
  }
  function read() { if (!cs) { cs = probe("100svh") || innerHeight; cl = Math.max(cs, probe("100lvh") || innerHeight); } }
  addEventListener("resize", function () {
    if (innerWidth < 2 || innerHeight < 2) return; /* aba em segundo plano pode informar tamanho zero */
    if (touch && innerWidth === w0 && Math.abs(innerHeight - h0) < h0 * 0.35) return; /* só a barra do navegador ou o teclado */
    w0 = innerWidth; h0 = innerHeight; cs = cl = 0; fns.forEach(function (f) { f(); });
  });
  return {
    sm: function () { if (!touch) return innerHeight; read(); return cs; },
    lg: function () { if (!touch) return innerHeight; read(); return cl; },
    on: function (f) { fns.push(f); }
  };
})();
/* Reader preferences: dark mode and accessibility settings.
   Loaded in <head> (not deferred) so the chosen theme and text size apply before the first paint.
   Choices are kept in this browser only (localStorage); nothing is sent anywhere. */
(function () {
  "use strict";
  var KEY = "mv-prefs", root = document.documentElement;
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* private mode: keep for this visit */ } }
  var prefs = load();
  function escuro() { return prefs.theme !== "light"; } /* escuro é o padrão; o claro só quando a pessoa escolhe */
  // Link compartilhado (?tema=claro): abre sempre no modo claro nesta visita, sem apagar a escolha salva
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("tema") === "claro" || q.get("theme") === "light") {
      prefs.theme = "light";
      q.delete("tema"); q.delete("theme");
      var rest = q.toString();
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    }
  } catch (e) { /* navegador antigo: segue com a preferência salva */ }
  var sysReduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  function apply() {
    var dark = escuro();
    root.setAttribute("data-theme", dark ? "dark" : "light");
    root.setAttribute("data-text", String(prefs.text || 1));
    root.classList.toggle("a11y-contrast", !!prefs.contrast);
    root.classList.toggle("a11y-motion", !!prefs.motion);
    root.classList.toggle("a11y-links", !!prefs.links);
    root.classList.toggle("a11y-spacing", !!prefs.spacing);
    root.classList.toggle("a11y-font", !!prefs.font);
    root.classList.toggle("a11y-guide", !!prefs.guide);
    root.classList.toggle("a11y-cursor", !!prefs.cursor);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#161a2c" : "#efeff3");
  }
  apply();
  // Home: esconde a frase de abertura até a animação começar (só se houver movimento)
  if (!prefs.motion && !(sysReduce && sysReduce.matches)) { root.classList.add("hx-pre"); setTimeout(function () { root.classList.remove("hx-pre"); }, 5000); } /* se a animação não chegar a começar, a frase aparece mesmo assim */

  // shared with the animation scripts
  window.mvPrefs = {
    dark: escuro,
    reduce: function () { return !!prefs.motion || !!(sysReduce && sysReduce.matches); }
  };
  function changed() { save(); apply(); sync(); window.dispatchEvent(new CustomEvent("prefschange")); }

  var themeBtn, a11yBtn, panel, guideEl, guideOn = false;
  // reading guide: a soft band that follows the pointer to keep the eye on one line
  function moveGuide(e) { if (guideEl) guideEl.style.transform = "translateY(" + (e.clientY - 24) + "px)"; }
  function guide(on) {
    if (on === guideOn) return; guideOn = on;
    if (on) {
      if (!guideEl) { guideEl = document.createElement("div"); guideEl.className = "a11y-guide-bar"; guideEl.setAttribute("aria-hidden", "true"); document.body.appendChild(guideEl); }
      guideEl.hidden = false; document.addEventListener("pointermove", moveGuide, { passive: true });
    } else if (guideEl) { guideEl.hidden = true; document.removeEventListener("pointermove", moveGuide); }
  }
  function sync() {
    if (themeBtn) {
      var dark = escuro(), en = (root.lang || "").slice(0, 2) === "en";
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("title", dark ? (en ? "Light mode" : "Modo claro") : (en ? "Dark mode" : "Modo escuro"));
    }
    if (!panel) return;
    Array.prototype.forEach.call(panel.querySelectorAll('input[name="a11y-text"]'), function (r) { r.checked = String(prefs.text || 1) === r.value; });
    Array.prototype.forEach.call(panel.querySelectorAll("input[data-pref]"), function (c) { c.checked = !!prefs[c.getAttribute("data-pref")]; });
    var rs = panel.querySelector("[data-a11y-reset]"), dirty = (prefs.text || 1) !== 1 || ["contrast", "spacing", "font", "guide", "motion", "cursor", "links"].some(function (k) { return !!prefs[k]; });
    if (rs) rs.disabled = !dirty;
    guide(!!prefs.guide);
  }

  function init() {
    themeBtn = document.querySelector("[data-theme-toggle]");
    a11yBtn = document.querySelector("[data-a11y-toggle]");
    panel = document.getElementById("a11y-panel");
    sync();
    if (themeBtn) themeBtn.addEventListener("click", function () { prefs.theme = escuro() ? "light" : "dark"; changed(); });
    if (!a11yBtn || !panel) return;

    function open() {
      panel.hidden = false; a11yBtn.setAttribute("aria-expanded", "true");
      var first = panel.querySelector("input:checked") || panel.querySelector("input, button");
      if (first) first.focus();
    }
    function close(back) {
      if (panel.hidden) return;
      panel.hidden = true; a11yBtn.setAttribute("aria-expanded", "false");
      if (back) a11yBtn.focus();
    }
    a11yBtn.addEventListener("click", function () { if (panel.hidden) open(); else close(true); });
    panel.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "a11y-text") prefs.text = +t.value;
      else if (t.hasAttribute("data-pref")) prefs[t.getAttribute("data-pref")] = t.checked;
      changed();
    });
    var reset = panel.querySelector("[data-a11y-reset]");
    if (reset) reset.addEventListener("click", function () { var th = prefs.theme; prefs = th ? { theme: th } : {}; changed(); });
    var x = panel.querySelector("[data-a11y-close]");
    if (x) x.addEventListener("click", function () { close(true); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    document.addEventListener("click", function (e) { if (!panel.hidden && !panel.contains(e.target) && !a11yBtn.contains(e.target)) close(false); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();

/* Cópia local do site (sw.js): ao voltar do segundo plano, a página recarrega inteira mesmo sem rede. Só no site publicado. */
(function () {
  if (!("serviceWorker" in navigator) || !/^(vicentemarcos\.github\.io|localhost)$/.test(location.hostname)) return;
  addEventListener("load", function () {
    navigator.serviceWorker.register("/sw.js").then(function () { return navigator.serviceWorker.ready; }).then(function (r) {
      setTimeout(function () { /* depois da entrada, sem disputar a rede */
        var L = performance.getEntriesByType("resource").map(function (x) { return x.name; }).filter(function (x) { return x.indexOf(location.origin + "/") === 0; });
        if (r.active) r.active.postMessage({ guardar: [location.href].concat(L) });
      }, 1500);
    }).catch(function () {});
  });
})();
