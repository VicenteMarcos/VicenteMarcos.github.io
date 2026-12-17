/* Home · fundo em campo de ruído (P64 opção 1 · paleta do site, sutil): manchas de cor em movimento lento atrás do topo,
   feitas com ruído fbm e distorção de domínio em WebGL, com grão fino por cima e bordas um pouco mais escuras.
   Fica preso à tela durante toda a história do topo (saudação → texto → frase + hero → fases) e sai com o topo,
   quando os Cases chegam. O desenho para fora da tela. Com "Pausar animações" ou reduced-motion: um quadro parado.
   Inspirado em ui.wensity.com/blocks/motion/animated-background-with-noise-field. */
(function () {
  var R = document.documentElement;
  var C = { pal: { l: ["#f3efea", "#8fb2d1", "#e2c587", "#b7cf93"], d: ["#0e1c29", "#24557f", "#6e5420", "#3f6a35"] }, speed: 0.15, scale: 1.8, warp: 0.65, amt: 0.55, grain: 0.07, vig: 0.25, mouse: 1 };
  var still = function () { return R.classList.contains("a11y-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches || (window.mvPrefs && window.mvPrefs.reduce && window.mvPrefs.reduce()); };

  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;",
    "uniform vec2 uR;uniform float uT,uScale,uWarp,uAmt,uVig,uStretch,uSpot;uniform vec2 uM;uniform float uMI;",
    "uniform vec3 c0,c1,c2,c3;",
    "vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453123);}",
    "float gn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);",
    " return mix(mix(dot(h2(i),f),dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)),dot(h2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}",
    "float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*gn(p);p*=2.02;a*=.5;}return s;}",
    "void main(){vec2 uv=gl_FragCoord.xy/uR;vec2 p=(gl_FragCoord.xy-.5*uR)/min(uR.x,uR.y);",
    " p.y*=uStretch;",
    /* o cursor puxa o campo com queda gaussiana */
    " vec2 d=p-uM;p-=d*uMI*.12*exp(-dot(d,d)*3.);",
    " p*=uScale;float t=uT;",
    " vec2 q=vec2(fbm(p+vec2(0.,t*.6)),fbm(p+vec2(5.2,1.3)-t*.5));",
    " vec2 r=vec2(fbm(p+4.*uWarp*q+vec2(1.7,9.2)+.15*t),fbm(p+4.*uWarp*q+vec2(8.3,2.8)+.126*t));",
    " float f=fbm(p+4.*uWarp*r);float pulse=fbm(p*.5+vec2(t*.2,-t*.15));",
    " vec3 col=c0;",
    " col=mix(col,c1,smoothstep(-.15,.45,f)*uAmt);",
    " col=mix(col,c2,smoothstep(.05,.6,length(q)+pulse*.4)*uAmt*.85);",
    " col=mix(col,c3,smoothstep(.15,.7,r.x+pulse*.3)*uAmt*.7);",
    " vec2 v=uv-.5;float vig=smoothstep(.85,.2,length(v*vec2(1.,1.2)));col=mix(col,col*.72,(1.-vig)*uVig);",
    " if(uSpot>0.){float s=smoothstep(.75,.05,length((uv-vec2(.5,.52))*vec2(1.25,1.9)));col=mix(c0,col,s);}",
    " gl_FragColor=vec4(col,1.);}"
  ].join("\n");

  function hex(h) { h = h.replace("#", ""); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; }
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var hx = document.querySelector("section.hx"); if (!hx) return;
    var wrap = document.createElement("div"); wrap.className = "nfield"; wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText = "position:fixed;left:0;right:0;top:0;height:100vh;height:100lvh;z-index:0;pointer-events:none";
    var cv = document.createElement("canvas"); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    var gr = document.createElement("div");
    gr.style.cssText = "position:absolute;inset:0;mix-blend-mode:overlay;opacity:" + C.grain + ";background-image:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
    wrap.appendChild(cv); wrap.appendChild(gr);
    /* camada fixa atrás do topo; termina (com borda suave) onde o palco do topo termina, e sai junto com ele */
    var pin = document.querySelector(".sfx-pin") || hx; pin.parentNode.insertBefore(wrap, pin);
    function edge() { var PC = window.mvPace, B = Math.round(pin.getBoundingClientRect().bottom - ((PC && PC.lift) || 0)), m = B >= window.mvView.lg() + 96 ? "none" : "linear-gradient(#000 " + (B - 96) + "px,transparent " + B + "px)";
      wrap.style.webkitMaskImage = m; wrap.style.maskImage = m; wrap.style.visibility = B > 0 ? "" : "hidden";
      /* intensidade: inteira na saudação; depois que a saudação termina de subir (u 1,5 → 3), fica sutil (35% no escuro, 50% no claro) para não competir
         com o topo completo; some aos poucos enquanto os Cases tomam a tela (fim do palco subindo de 100% a 30% da altura) */
      var sp = Math.max(1, pin.offsetHeight - hx.offsetHeight), x0 = -pin.getBoundingClientRect().top / sp, u = PC ? PC.u(x0, 9) : Math.max(0, Math.min(1, x0)) * 9,
        ez = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
        min = R.getAttribute("data-theme") === "dark" ? 0.35 : 0.5, o = (1 - (1 - min) * ez((u - 1.5) / 1.5)) * ez((B - window.mvView.lg() * 0.3) / (window.mvView.lg() * 0.7));
      wrap.style.opacity = o < 0.999 ? o.toFixed(3) : ""; return o > 0.001 ? B : 0; }
    var gl, pr, b, loc, U = {};
    function ctx() { return cv.getContext("webgl", { antialias: false, premultipliedAlpha: false }); }
    gl = ctx(); if (!gl) { wrap.remove(); return; }
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    function colors() { var pal = R.getAttribute("data-theme") === "dark" ? C.pal.d : C.pal.l; ["c0", "c1", "c2", "c3"].forEach(function (k, i) { gl.uniform3fv(U[k], hex(pal[i])); }); }
    /* monta tudo na placa de vídeo; refeito quando o navegador descarta o contexto (aba muito tempo em segundo plano) */
    function build() {
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["uR", "uT", "uScale", "uWarp", "uAmt", "uVig", "uStretch", "uSpot", "uM", "uMI", "c0", "c1", "c2", "c3"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.uniform1f(U.uScale, C.scale); gl.uniform1f(U.uWarp, C.warp); gl.uniform1f(U.uAmt, C.amt); gl.uniform1f(U.uVig, C.vig);
    gl.uniform1f(U.uStretch, C.stretch ? 1 / C.stretch : 1); gl.uniform1f(U.uSpot, C.spot || 0); gl.uniform1f(U.uMI, C.mouse);
    colors(); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uR, cv.width, cv.height);
    }
    build(); new MutationObserver(function () { colors(); edge(); draw(tNow); }).observe(R, { attributes: true, attributeFilter: ["data-theme"] });
    function size() { var dpr = Math.min(1.5, devicePixelRatio || 1), w = Math.round(innerWidth * dpr * 0.6), h = Math.round(window.mvView.lg() * dpr * 0.6); /* resolução reduzida: o campo é macio */
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } gl.uniform2f(U.uR, w, h); }
    size(); window.mvView.on(function () { size(); draw(tNow); });
    var m = [0, 0], mt = [0, 0];
    addEventListener("pointermove", function (e) { var s = Math.min(innerWidth, innerHeight); mt = [(e.clientX - innerWidth / 2) / s, -(e.clientY - innerHeight / 2) / s]; }, { passive: true });
    var tNow = 7.3, last = performance.now(), raf = 0, at = 0;
    function draw(t) { m[0] += (mt[0] - m[0]) * 0.06; m[1] += (mt[1] - m[1]) * 0.06; gl.uniform2f(U.uM, m[0], m[1]); gl.uniform1f(U.uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    /* desenha só enquanto a camada está à vista */
    function vis() { return edge() > 0; }
    function loop(now) {
      if (!vis() || still() || document.hidden) { raf = 0; return; }
      tNow += Math.min(0.05, (now - last) / 1000) * C.speed; last = now; at = Date.now(); draw(tNow); raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && vis() && !still() && !document.hidden) { last = performance.now(); at = Date.now(); raf = requestAnimationFrame(loop); } }
    /* contexto perdido: pede a restauração e refaz; se ela não vier, troca o canvas por um novo */
    function watch() {
      cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = 0; });
      cv.addEventListener("webglcontextrestored", function () { build(); wake(); });
    }
    function wake() {
      if (document.hidden) return;
      if (gl.isContextLost()) { clearTimeout(wake.t); wake.t = setTimeout(renew, 400); return; }
      if (raf) cancelAnimationFrame(raf); raf = 0; size(); edge(); draw(tNow); kick();
    }
    function renew() {
      if (document.hidden || !gl.isContextLost()) return;
      var old = cv, n = cv.cloneNode(false), g2; cv = n; g2 = ctx(); if (!g2) { cv = old; return; }
      gl = g2; old.parentNode.replaceChild(n, old); watch(); build(); wake();
    }
    watch(); window.mvBack(wake);
    /* vigia: se a animação parar sem motivo, ou o contexto se perder com a página à vista, retoma sozinha */
    setInterval(function () { if (!document.hidden && vis() && (gl.isContextLost() || (!still() && Date.now() - at > 1500))) wake(); }, 1500);
    new MutationObserver(kick).observe(R, { attributes: true, attributeFilter: ["class"] });
    draw(tNow); kick(); addEventListener("scroll", function () { edge(); kick(); }, { passive: true }); window.mvView.on(edge);
  });
})();
