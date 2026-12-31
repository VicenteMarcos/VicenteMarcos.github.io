/* Cópia local do site no aparelho. Quando o navegador descarta a aba em segundo plano e recarrega a página na volta,
   estilos, scripts, fontes e imagens vêm daqui, mesmo que a rede ainda não tenha voltado. Só guarda arquivos deste site.
   Páginas: rede primeiro (conteúdo sempre atual), cópia local se a rede falhar ou demorar.
   Demais arquivos: cópia local na hora, e a rede atualiza a cópia por trás. */
"use strict";
var C = "mv-1", TIPOS = /\.(css|js|woff2|webp|png|svg)$/, ESPERA = 4000;
function guarda(req, res) {
  if (!res || !res.ok || res.type !== "basic") return Promise.resolve();
  var copia = res.clone(), u = new URL(req.url || req, location.href);
  return caches.open(C).then(function (c) {
    /* uma versão por arquivo: a nova (?v=) substitui a anterior */
    return c.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { var x = new URL(k.url); return x.pathname === u.pathname && x.search !== u.search; }).map(function (k) { return c.delete(k); }));
    }).then(function () { return c.put(u.href, copia); });
  }).catch(function () {}); /* sem espaço: segue sem a cópia */
}
function pagina(u) { u = new URL(u, location.href); u.search = ""; u.hash = ""; return u.href.replace(/\/index\.html$/, "/"); }
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* primeira visita: a página manda a lista do que já carregou */
self.addEventListener("message", function (e) {
  if (!e.data || !Array.isArray(e.data.guardar)) return;
  e.waitUntil(Promise.all(e.data.guardar.map(function (h) {
    var u = new URL(h, location.href); if (u.origin !== location.origin) return;
    var doc = !TIPOS.test(u.pathname), k = doc ? pagina(u) : u.href;
    return caches.match(k).then(function (t) { return t && !doc ? null : fetch(k).then(function (r) { return guarda(k, r); }); }).catch(function () {});
  })));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range")) return;
  if (r.mode === "navigate") {
    if (/\.(pdf|xml|txt)$/.test(u.pathname)) return;
    /* confere sempre com o servidor: sem isso, o navegador reaproveita a página por até 10 min depois de uma publicação */
    var rede = fetch(new Request(r, { cache: "no-cache" })).then(function (res) { e.waitUntil(guarda(pagina(r.url), res)); return res; });
    e.respondWith(caches.match(pagina(r.url)).then(function (copia) {
      if (!copia) return rede;
      return Promise.race([rede.catch(function () { return copia; }), new Promise(function (ok) { setTimeout(ok, ESPERA, copia); })]).then(function (x) { return x.clone(); });
    }));
    rede.catch(function () {});
    return;
  }
  if (!TIPOS.test(u.pathname)) return;
  e.respondWith(caches.match(r.url).then(function (copia) {
    var nova = fetch(r).then(function (res) { e.waitUntil(guarda(r, res)); return res; });
    if (!copia) return nova;
    nova.catch(function () {}); return copia;
  }));
});
