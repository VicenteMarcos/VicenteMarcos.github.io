/* Curvas de nível: um mapa de relevo desenhado só em linhas, que se transforma devagar atrás do conteúdo. Com o mouse ou o dedo,
   um morro sobe no ponto tocado e abre as curvas, em lima. Usado no contato (aqui) e no topo da página inicial (field.js).
   Só desenha à vista. Com "Pausar animações" ou prefers-reduced-motion: mapa parado, sem morro. Sem WebGL2, fica só o fundo da página.
   Ideia inspirada em ui.wensity.com/blocks/motion/animated-background-with-contour-lines; código próprio. */
(function () {
  "use strict";
  var R = document.documentElement, mq = matchMedia("(prefers-reduced-motion: reduce)");
  function still() { return R.classList.contains("a11y-motion") || mq.matches; }
  var CFG = { niveis: 13, traco: 1.0, cada: 5, escala: 1.55, torcao: 0.75, ritmo: 0.012, morro: 0.34, raio: 0.34, fps: 40 };
  var CORES = { escuro: [[0.553, 0.62, 0.894], [0.282, 0.839, 0.8], [0.725, 0.831, 0.302]], claro: [[0.192, 0.227, 0.6], [0.012, 0.44, 0.41], [0.36, 0.43, 0]] }; /* índigo · turquesa · lima */
  var VS = "#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = ["#version 300 es", "precision highp float;", "precision highp int;", "out vec4 cor;",
    "uniform vec2 uR,uM;uniform float uT,uF,uD,uN,uTr,uC,uE,uW,uMo,uRa;uniform vec3 c0,c1,c2;",
    "float alea(ivec2 c){uint h=uint(c.x)*1597334677u^uint(c.y)*3812015801u;h=(h^(h>>15))*2246822519u;h^=h>>13;return float(h&65535u)/65535.;}",
    "vec2 dir(ivec2 c){float a=alea(c)*6.2831853;return vec2(cos(a),sin(a));}",
    "float ruido(vec2 q){vec2 f=fract(q);ivec2 i=ivec2(floor(q));vec2 u=f*f*f*(f*(f*6.-15.)+10.);",
    " return mix(mix(dot(dir(i),f),dot(dir(i+ivec2(1,0)),f-vec2(1,0)),u.x),mix(dot(dir(i+ivec2(0,1)),f-vec2(0,1)),dot(dir(i+ivec2(1,1)),f-vec2(1,1)),u.x),u.y);}",
    "float relevo(vec2 q){float s=0.,a=1.;for(int k=0;k<3;k++){s+=a*ruido(q);q=q*mat2(1.6,1.2,-1.2,1.6)+7.3;a*=.36;}return s;}",
    /* distância em pixels até a curva mais próxima: o traço tem sempre a mesma espessura */
    "float curva(float v,float l){float g=max(fwidth(v),1e-5),d=abs(fract(v-.5)-.5)/g;return (1.-smoothstep(l-.6,l+.6,d))*smoothstep(1.,.35,g);}",
    "void main(){float m=min(uR.x,uR.y);vec2 q=(gl_FragCoord.xy-.5*uR)/m,s=q*uE+40.;",
    " vec2 t=vec2(ruido(s*.7+vec2(uT,3.1)),ruido(s*.7+vec2(8.4,-uT*.8)));",
    " float h=relevo(s+t*uW+vec2(uT*.6,uT*.35));",
    " vec2 d=q-uM;float g=exp(-dot(d,d)/(uRa*uRa))*uF;h+=g*uMo;",
    " float v=(h+1.)*uN,l=uTr*uD*.5,fina=curva(v,l),mestra=curva(v/uC,l*1.7);",
    /* atrás do texto as curvas baixam de tom */
    " vec2 e=(gl_FragCoord.xy/uR-.5)*(uR.x>uR.y?vec2(1.35,1.5):vec2(.45,1.35));float folga=mix(.3,1.,smoothstep(.3,.72,length(e)));folga=mix(folga,1.,g*.3);",
    " vec3 c=mix(c0,c1,smoothstep(-.25,.45,h)*.65);c=mix(c,c2,g*.85);",
    " float a=max(fina*.34,mestra*.62)*folga*(1.+g*.45);a+=smoothstep(.0,.7,h)*.06;",
    " a=clamp(a,0.,.9);cor=vec4(c*a,a);}"].join("\n");

  /* o: caixa (onde o canvas entra e que dá o tamanho), alvo (quem recebe o cursor), vista() e escuro() */
  window.mvCurvas = function (o) {
    var wrap = o.caixa, cv, gl, U, raf = 0, last = 0, T = o.inicio || 11, F = 0, alvo = 0, M = [0, 0], MT = [0, 0], solta = 0;
    function nova() {
      cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      gl = cv.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" }); if (!gl) return false;
      cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; });
      cv.addEventListener("webglcontextrestored", function () { if (monta()) { mede(); acorda(); } });
      if (!monta()) return false; wrap.replaceChildren(cv); return true;
    }
    function monta() {
      function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
      var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      U = {}; ["uR", "uM", "uT", "uF", "uD", "uN", "uTr", "uC", "uE", "uW", "uMo", "uRa", "c0", "c1", "c2"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
      gl.uniform1f(U.uN, CFG.niveis); gl.uniform1f(U.uTr, CFG.traco); gl.uniform1f(U.uC, CFG.cada); gl.uniform1f(U.uE, CFG.escala); gl.uniform1f(U.uW, CFG.torcao); gl.uniform1f(U.uMo, CFG.morro); gl.uniform1f(U.uRa, CFG.raio); cores();
      return true;
    }
    function cores() { CORES[o.escuro() ? "escuro" : "claro"].forEach(function (c, i) { gl.uniform3fv(U["c" + i], c); }); }
    function mede() {
      var d = Math.min(wrap.clientWidth > 760 ? 1.5 : 2, devicePixelRatio || 1), w = Math.round(wrap.clientWidth * d), h = Math.round(wrap.clientHeight * d); if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(U.uR, w, h); gl.uniform1f(U.uD, d);
    }
    function desenha() { gl.uniform1f(U.uT, T); gl.uniform1f(U.uF, F); gl.uniform2f(U.uM, M[0], M[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function vista() { return !document.hidden && !R.classList.contains("a11y-contrast") && o.vista(); }
    function passo(now) {
      raf = 0; if (!vista() || gl.isContextLost()) return;
      if (still()) { F = 0; desenha(); return; }
      raf = requestAnimationFrame(passo); if (now - last < 1000 / CFG.fps - 2) return;
      var dt = Math.min(0.08, (now - last) / 1000); last = now; T += dt * CFG.ritmo * 4;
      if (solta && now > solta) { alvo = 0; solta = 0; }
      F += (alvo - F) * (1 - Math.exp(-dt * 3.2)); var k = 1 - Math.exp(-dt * 6); M[0] += (MT[0] - M[0]) * k; M[1] += (MT[1] - M[1]) * k;
      desenha();
    }
    function acorda() { if (gl && !raf && vista()) { last = performance.now(); raf = requestAnimationFrame(passo); } }
    function ponto(e) {
      if (!gl || still()) return; var r = wrap.getBoundingClientRect(), m = Math.min(r.width, r.height);
      MT = [(e.clientX - r.left - r.width / 2) / m, -(e.clientY - r.top - r.height / 2) / m];
      if (F < 0.03) M = MT.slice(); alvo = 1; solta = e.pointerType === "mouse" ? 0 : performance.now() + 1400; acorda();
    }
    if (!window.WebGL2RenderingContext || !nova()) return null;
    o.alvo.addEventListener("pointermove", ponto, { passive: true }); o.alvo.addEventListener("pointerdown", ponto, { passive: true });
    (o.alvo === window ? R : o.alvo).addEventListener("pointerleave", function () { alvo = 0; });
    new ResizeObserver(function () { mede(); if (vista()) { if (still()) desenha(); else acorda(); } }).observe(wrap);
    new MutationObserver(function () { cores(); if (vista()) desenha(); }).observe(R, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("scroll", acorda, { passive: true }); addEventListener("prefschange", acorda);
    window.mvBack(function () { if (gl.isContextLost()) setTimeout(function () { if (gl.isContextLost() && nova()) { mede(); acorda(); } }, 400); else { mede(); acorda(); } });
    mede(); acorda();
    return { acorda: acorda };
  };

  /* Sobre: atrás dos pontos que giram em volta da foto, com a mesma opacidade sutil do topo da página inicial; dissolve antes da Experiência */
  (function () {
    var S = document.querySelector(".about-hero"), m, perto = true; if (!S) return;
    var w = document.createElement("div"); w.className = "contorno contorno--sobre"; w.setAttribute("aria-hidden", "true"); S.insertBefore(w, S.firstChild);
    m = window.mvCurvas({ caixa: w, alvo: S, inicio: 31, escuro: function () { return R.getAttribute("data-theme") === "dark"; }, vista: function () { return perto; } });
    if (!m) { w.remove(); return; }
    new IntersectionObserver(function (es) { perto = es[es.length - 1].isIntersecting; if (perto) m.acorda(); }).observe(w);
  })();

  /* Contato: a faixa é escura nos dois temas. Monta só quando ela está chegando; o degradê e o grão continuam por baixo */
  var C = document.getElementById("contato"), perto = false, mapa; if (!C) return;
  new IntersectionObserver(function (es) {
    perto = es[es.length - 1].isIntersecting; if (!perto) return; if (mapa) { mapa.acorda(); return; }
    var w = document.createElement("div"); w.className = "contorno"; w.setAttribute("aria-hidden", "true"); w.style.cssText = "position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden"; C.insertBefore(w, C.firstChild);
    mapa = window.mvCurvas({ caixa: w, alvo: C, escuro: function () { return true; }, vista: function () { return perto && C.style.clipPath.indexOf("inset") !== 0; } });
    if (!mapa) { w.remove(); this.disconnect(); }
  }, { rootMargin: "200px 0px" }).observe(C);
})();
