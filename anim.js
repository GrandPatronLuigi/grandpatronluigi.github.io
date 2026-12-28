/* Animations d'interface : passages entre les pages, titres, cartes en relief, bruitages de l'histoire, quiz.
   Tout s'éteint si l'appareil demande moins de mouvement. Rien n'est jamais caché en attendant une animation. */
(function () {
  "use strict";
  if (!Element.prototype.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const R = Math.random, app = document.getElementById("app"), body = document.body, root = document.documentElement;
  const css = document.createElement("style");
  css.textContent = `
#pass{position:fixed;inset:0;width:100%;height:100%;z-index:40;pointer-events:none;display:none}
.lueur{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;z-index:1;
 background:radial-gradient(320px circle at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--accent) 34%,transparent),transparent 65%);mix-blend-mode:screen}
.relief:hover>.lueur{opacity:1}
.world,.mapcard,.bridge,.cards a,.chaps a,.mod,.pager a{position:relative}
@media (hover:hover){.relief{transition:transform .5s cubic-bezier(.2,.8,.2,1),box-shadow .4s,border-color .3s;will-change:transform}
.relief.vif{transition:transform .08s linear,box-shadow .4s,border-color .3s}
.relief:hover{transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateZ(6px)!important;box-shadow:0 22px 48px -20px color-mix(in srgb,var(--accent) 75%,#000)}}
@property --tour{syntax:"<angle>";inherits:false;initial-value:0deg}
.world::before,.mapcard::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;z-index:2;opacity:.55;
 background:conic-gradient(from var(--tour),transparent 0 62%,var(--w-acc,#e6c46a) 82%,#fff 88%,transparent 92%);
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:tour 7s linear infinite}
.world:nth-child(2)::before{animation-delay:-1.7s}.world:nth-child(3)::before{animation-delay:-3.4s}.world:nth-child(4)::before{animation-delay:-5.1s}
.world:hover::before,.mapcard:hover::before{opacity:1;animation-duration:3s}
@keyframes tour{to{--tour:360deg}}
#progress{background:linear-gradient(90deg,transparent,var(--accent-2) 30%,var(--accent));box-shadow:0 0 12px color-mix(in srgb,var(--accent) 70%,transparent)}
#progress::after{content:"";position:absolute;right:-5px;top:-4px;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle,#fff 0 25%,var(--accent) 45%,transparent 72%);box-shadow:0 0 16px 4px color-mix(in srgb,var(--accent) 65%,transparent);animation:pouls 1.6s ease-in-out infinite}
@keyframes pouls{50%{transform:scale(1.35);opacity:.75}}
.switch a{position:relative;overflow:hidden;transition:color .3s,background .4s}
.switch a[aria-current="true"]::after,.rndbig::after,.qz .go:not(:disabled)::after,.map3d::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.55) 50%,transparent 62%);transform:translateX(-120%);animation:reflet 5.5s ease-in-out infinite;pointer-events:none}
.rndbig,.qz .go,.map3d{position:relative;overflow:hidden}
@keyframes reflet{0%,62%{transform:translateX(-120%)}86%,100%{transform:translateX(120%)}}
.onde{position:fixed;z-index:6;pointer-events:none;border-radius:50%;width:20px;height:20px;margin:-10px;border:2px solid var(--accent);mix-blend-mode:screen}
.lame{position:fixed;z-index:6;pointer-events:none;height:3px;transform-origin:0 50%;background:linear-gradient(90deg,transparent,#fff 45%,var(--accent) 70%,transparent);box-shadow:0 0 18px 2px color-mix(in srgb,var(--accent) 80%,transparent);mix-blend-mode:screen}
.eclat{position:fixed;z-index:45;pointer-events:none;width:12px;height:12px;clip-path:polygon(50% 0,100% 60%,62% 100%,0 70%)}
h1 .lt{display:inline-block;will-change:transform,opacity,filter}h1 .mt{display:inline-block;white-space:nowrap}
.qz .bar i{transition:width .6s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 12px var(--accent)}`;
  document.head.appendChild(css);

  /* ---------- le passage : la nouvelle page se dévoile par une brèche, différente selon l'univers ---------- */
  const cv = document.createElement("canvas"); cv.id = "pass"; cv.setAttribute("aria-hidden", "true"); body.appendChild(cv);
  let gl, pr, U = {}, px = .5, py = .45, raf = 0, prete = false, mort = false;
  const FS = `precision highp float; uniform vec2 r, o; uniform float t, m, s; uniform vec3 a, b;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
    float fb(vec2 p){ return n(p) * .5 + n(p * 2.1 + 3.) * .27 + n(p * 4.3 + 7.) * .15 + n(p * 8.7) * .08; }
    void main(){ float as = r.x / r.y; vec2 q = (gl_FragCoord.xy / r - o) * vec2(as, 1.); float l = length(q), g = atan(q.y, q.x); float M = length(vec2(max(o.x, 1. - o.x) * as, max(o.y, 1. - o.y))) + .35; float e = t * t * (1.6 - .6 * t); float R = e * M; vec3 c = vec3(0.); float al = 0.; float fin = smoothstep(1., .72, t);
      if (m < .5) { float w = fb(vec2(g * 1.6 + t * 5., l * 4. - t * 6.)) + .4 * fb(vec2(cos(g) * 4., sin(g) * 4. + t * 7.)); float d = l - R + (w - .55) * .22; vec3 k = .55 + .5 * cos(vec3(0., 2.1, 4.2) + g * 2. + l * 5. - t * 9.); al = smoothstep(-.01, .05, d) * .94; c = mix(vec3(.02, .02, .05) + k * .10 * w, k, exp(-abs(d) * 9.) * .8) + vec3(1.) * exp(-abs(d) * 42.); al = max(al, exp(-abs(d) * 16.) * .95); }
      else if (m < 1.5) { float sc = 6.5; vec2 u = q * sc, i = floor(u), f = fract(u); float d1 = 9., d2 = 9.; vec2 id; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec2 v = vec2(float(x), float(y)); vec2 k = v + .5 + .42 * sin(6.28 * vec2(h(i + v + s), h(i + v + 9. + s))) - f; float d = dot(k, k); if (d < d1) { d2 = d1; d1 = d; id = i + v; } else d2 = min(d2, d); } float cr = sqrt(d2) - sqrt(d1); float del = length((id + .5) / sc) + (h(id + s) - .5) * .34; float x = R - del; float tomb = clamp(x * 2.6, 0., 1.); al = (1. - smoothstep(.0, 1., tomb)) * .95; float br = exp(-abs(x) * 7.); float li = smoothstep(.075 + .10 * br, .0, cr); c = vec3(.035, .006, .010) + a * .13 * h(id + 4.) + a * li * (.35 + 2.2 * br) + b * li * br; c += vec3(1., .85, .8) * smoothstep(.02, .0, cr) * br * 1.4; float fl = pow(max(0., 1. - abs(fract(h(id) * 7. + tomb * 1.4) - .5) * 5.), 2.); c += (a + .3) * fl * tomb * .7; }
      else if (m < 2.5) { float d = l - R; al = smoothstep(-.005, .03, d) * .94; c = vec3(.02, .02, .06) + a * .07 * fb(q * 5. + t); for (int i = 0; i < 3; i++) { float f = float(i), rr = R + .03 + f * .055; float sp = (mod(f, 2.) < .5 ? 1. : -1.) * t * (2.4 - f * .5); float ga = (g + sp) / 6.2832 * (18. + f * 9.); vec2 v = vec2(fract(ga) - .5, (l - rr) / .036); float id = floor(ga) + f * 40.; float gy = step(abs(v.y), .5) * max(max(step(abs(v.x), .07), step(abs(v.x - v.y * (h(vec2(id, 2.)) - .5) * 1.2), .07) * step(.3, h(vec2(id, 3.)))), step(abs(v.y - (h(vec2(id, 5.)) - .5) * .7), .10) * step(abs(v.x), .26)); c += mix(a, b, f * .5) * gy * 1.7; c += b * smoothstep(.003, .0, abs(abs(l - rr) - .026)) * 1.2; } c += (b + .25) * exp(-abs(d) * 34.) * 1.3 + a * exp(-abs(d) * 7.) * .5; al = max(al, exp(-abs(d) * 20.) * .9); }
      else { float ry = n(vec2(g * 9., 1. + s)) * .65 + n(vec2(g * 26., 4.)) * .35; float d = l - R * (.62 + .85 * ry); al = smoothstep(-.02, .10, d) * .93; c = mix(vec3(.05, .025, .06), a * .30, ry * .5) + vec3(1.25, .95, .5) * exp(-abs(d) * 8.) * (.5 + ry) + vec3(1.4, 1.3, 1.) * exp(-abs(d) * 30.) ; c += a * pow(ry, 3.) * 1.4 * exp(-l * .8) * (1. - t); al = max(al, exp(-abs(d) * 9.) * .85); }
      al *= fin; gl_FragColor = vec4(clamp(c, 0., 1.6) * al, al); }`;
  function prepare() {
    if (prete || mort) return; try { gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false }); } catch (e) { }
    if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 20) { mort = true; return; }
    const mk = (y, x) => { const z = gl.createShader(y); gl.shaderSource(z, x); gl.compileShader(z); return z; };
    pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }")); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(pr, 0, "p"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("passage", gl.getProgramInfoLog(pr)); mort = true; return; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.useProgram(pr);
    for (const u of ["r", "o", "t", "m", "s", "a", "b"]) U[u] = gl.getUniformLocation(pr, u); prete = true;
    cv.addEventListener("webglcontextlost", () => { mort = true; cv.style.display = "none"; });
  }
  const coul = v => { const e = document.createElement("i"); e.style.color = `var(${v})`; body.appendChild(e); const k = (getComputedStyle(e).color.match(/[\d.]+/g) || [200, 200, 200]).slice(0, 3).map(x => x / 255); e.remove(); return k; };
  function passage() {
    if (window.PERF && PERF.n > 2) return; prepare(); if (mort || document.hidden) return; const mode = { codex: 1, qualdi: 2, dieux: 3 }[body.dataset.u] || 0, D = 950, t0 = performance.now(), k = Math.min(.75, Math.sqrt(5.5e5 / (innerWidth * innerHeight)));
    cv.width = Math.round(innerWidth * k); cv.height = Math.round(innerHeight * k); cancelAnimationFrame(raf); gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.o, px, 1 - py); gl.uniform1f(U.m, mode); gl.uniform1f(U.s, Math.floor(R() * 50)); gl.uniform3fv(U.a, coul("--accent")); gl.uniform3fv(U.b, coul("--accent-2"));
    const pas = n => { const t = Math.min(1, Math.max(0, (n - t0) / D)); if (t >= 1 || mort) { cv.style.display = "none"; return; } gl.uniform1f(U.t, .02 + t * .98); gl.drawArrays(gl.TRIANGLES, 0, 3); raf = requestAnimationFrame(pas); };
    pas(t0); cv.style.display = "block";
  }
  addEventListener("pointerdown", e => { px = e.clientX / innerWidth; py = e.clientY / innerHeight; }, { passive: true, capture: true });
  addEventListener("keydown", () => { px = .5; py = .45; }, { passive: true });
  /* un moteur 3D de moins quand les cinématiques sont là : ce passage ne sert que sans elles */ if (!(window.CINE && CINE.ok) && !(window.PERF && PERF.n > 2)) (window.requestIdleCallback || (f => setTimeout(f, 900)))(prepare);

  /* ---------- petits effets réutilisables ---------- */
  const DOUX = "cubic-bezier(.16,1,.3,1)";
  function onde(x, y, z, col, d) { const e = document.createElement("div"); e.className = "onde"; e.style.left = x + "px"; e.style.top = y + "px"; if (col) e.style.borderColor = col; body.appendChild(e); e.animate([{ transform: "scale(.2)", opacity: .9, borderWidth: "3px" }, { transform: `scale(${z})`, opacity: 0, borderWidth: ".2px" }], { duration: d || 800, easing: DOUX }).onfinish = () => e.remove(); }
  function eclats(x, y, k, cols, f) { for (let i = 0; i < k; i++) { const e = document.createElement("div"); e.className = "eclat"; const a = R() * 6.283, v = (60 + R() * 170) * (f || 1), z = .4 + R() * 1.1; e.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]}`; body.appendChild(e); const dx = Math.cos(a) * v, dy = Math.sin(a) * v - 60; e.animate([{ transform: `translate(-50%,-50%) scale(${z}) rotate(0)`, opacity: 1 }, { transform: `translate(${dx * .8}px,${dy * .9}px) scale(${z}) rotate(${R() * 500}deg)`, opacity: 1, offset: .45, easing: "ease-in" }, { transform: `translate(${dx}px,${dy + 190}px) scale(${z * .3}) rotate(${R() * 900}deg)`, opacity: 0 }], { duration: 1000 + R() * 700, easing: DOUX }).onfinish = () => e.remove(); } }
  function secousse(f) { for (const id of ["sky3d", "sky", "bgImg"]) { const e = document.getElementById(id); if (e) { const K = [{ transform: "none" }]; for (let i = 1; i < 9; i++) { const g = f * (1 - i / 9); K.push({ transform: `translate(${(R() - .5) * 2 * g}px,${(R() - .5) * 2 * g}px) scale(${1 + f * .0016})` }); } K.push({ transform: "none" }); e.animate(K, { duration: 460, easing: "linear" }); } } }

  /* ---------- le titre se forme lettre par lettre, puis redevient un texte normal ---------- */
  function titre(h) {
    const tx = h.textContent; if (h.childElementCount || !tx.trim() || tx.length > 90) { h.animate([{ opacity: 0, transform: "translateY(16px)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 800, easing: DOUX }); return; }
    const o = document.createElement("span"); o.setAttribute("aria-hidden", "true"); const L = []; tx.split(/(\s+)/).forEach(w => { if (!w.trim()) { o.appendChild(document.createTextNode(w)); return; } const m = document.createElement("span"); m.className = "mt"; for (const c of w) { const s = document.createElement("span"); s.className = "lt"; s.textContent = c; m.appendChild(s); L.push(s); } o.appendChild(m); });
    h.setAttribute("aria-label", tx); h.textContent = ""; h.appendChild(o); const u = body.dataset.u, pas = Math.min(34, 900 / L.length); let last;
    L.forEach((s, i) => { const a = R() * 2 - 1, K = u === "codex" ? [{ opacity: 0, transform: `translate(${a * 26}px,${-30 - R() * 30}px) rotate(${a * 50}deg) scale(1.7)`, filter: "blur(5px)", color: "#fff" }] : u === "qualdi" ? [{ opacity: 0, transform: "translateY(22px) rotateY(90deg)", filter: "blur(4px)", color: "#fff", textShadow: "0 0 26px currentColor" }] : u === "dieux" ? [{ opacity: 0, transform: "translateY(-34px) scaleY(1.8)", filter: "blur(9px) brightness(3)", color: "#fff" }] : [{ opacity: 0, transform: `translateX(${(i - L.length / 2) * 7}px) scale(.4)`, filter: "blur(8px)", color: "#fff" }];
      last = s.animate([...K, { opacity: 1, transform: "none", filter: "none", offset: .8 }, {}], { duration: 850, delay: 120 + i * pas, easing: DOUX, fill: "backwards" }); });
    if (last) last.onfinish = () => { if (h.isConnected && h.firstChild === o) { h.textContent = tx; h.removeAttribute("aria-label"); } };
  }

  /* ---------- bruitages : quand l'histoire fait du bruit, la page réagit ---------- */
  const VIOLENT = /\b(crac|boum|boo+m|bang|bam|vlam|paf|badaboum|poum|schlak|shlak|slash|tchak|krak|sbam|bong|broo+m|fracas|vrou*m|baam)/i, LAME = /(sh+l+a+k|shing|tching|slash|tchak|schlak|swi+sh|zing)/i, PETIT = /\b(toc|clic|clac|cric|pof|pouf|ploc|plouf|pop|tic|tac|bip|tss+|cling|clong|ting|flop|frrt|crounch|glou|snif|clap)/i, FEU = /(fwo|psh|vvv|flam|woosh|wo+u+sh|fchh)/i, CLOCHE = /(ding|dri+ng|dong|krrr|bzz|vrr|gong)/i;
  function bruit(p) {
    const tx = p.textContent, r = p.getBoundingClientRect(), n = document.createRange(); n.selectNodeContents(p); const q = n.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; const crie = tx === tx.toUpperCase();
    if (VIOLENT.test(tx) || (crie && tx.length < 32 && /[A-ZÀ-Ü]{3}/.test(tx) && !PETIT.test(tx) && !CLOCHE.test(tx) && !FEU.test(tx))) { const f = crie ? 1 : .6; p.animate([{ transform: "scale(1.9)", opacity: 0, filter: "blur(6px)", transformOrigin: "0 50%" }, { transform: "scale(.94)", opacity: 1, filter: "none", offset: .28 }, { transform: "scale(1.05) translateX(3px)", offset: .42 }, { transform: "translateX(-3px)", offset: .56 }, { transform: "none", transformOrigin: "0 50%" }], { duration: 620, easing: "ease-out" }); secousse(15 * f); onde(x, y, 26 * f, "", 900); onde(x, y, 15 * f, "#fff", 620); eclats(x, y, Math.round(11 * f), ["var(--accent)", "var(--accent-2)", "#fff"], .8 * f); }
    else if (CLOCHE.test(tx)) { const K = []; for (let i = 0; i < 15; i++) K.push({ transform: `translateX(${(i % 2 ? 1 : -1) * 4 * (1 - i / 15)}px) rotate(${(i % 2 ? .8 : -.8) * (1 - i / 15)}deg)` }); K.push({ transform: "none" }); p.animate(K, { duration: 760 }); onde(x, y, 10, "", 1000); setTimeout(() => onde(x, y, 14, "", 1000), 170); }
    else if (FEU.test(tx)) p.animate([{ filter: "blur(7px) brightness(2.4)", opacity: 0, transform: "translateY(12px) skewX(-14deg)", textShadow: "0 0 30px #ff9a3c" }, { filter: "none", opacity: 1, transform: "none", textShadow: "0 -7px 24px #ff7a2c", offset: .6 }, { textShadow: "0 0 0 transparent" }], { duration: 1300, easing: DOUX });
    else if (PETIT.test(tx)) { const k = tx.split(/[.!?…]+/).filter(s => s.trim()).length; for (let i = 0; i < Math.min(5, k); i++) setTimeout(() => { p.animate([{ transform: "none" }, { transform: "translateY(-5px) scale(1.05)", transformOrigin: "0 50%", offset: .3 }, { transform: "none" }], { duration: 190, easing: "ease-out" }); onde(q.left + q.width * (i + .5) / Math.min(5, k), y, 4.5, "", 480); }, i * 230); }
    if (LAME.test(tx)) { const c = Math.min(5, (tx.match(/[.!]/g) || [1]).length); for (let i = 0; i < c; i++) setTimeout(() => { const e = document.createElement("div"); e.className = "lame"; const w = Math.min(innerWidth * .8, 760), a = -38 + R() * 26 + (i % 2) * 40; e.style.cssText = `width:${w}px;left:${x - w * .5 * Math.cos(a / 57.3)}px;top:${y - w * .5 * Math.sin(a / 57.3)}px`; body.appendChild(e); e.animate([{ transform: `rotate(${a}deg) scaleX(0)`, opacity: 1 }, { transform: `rotate(${a}deg) scaleX(1)`, opacity: 1, offset: .35 }, { transform: `rotate(${a}deg) scaleX(1) scaleY(.1)`, opacity: 0 }], { duration: 520, easing: DOUX }).onfinish = () => e.remove(); }, i * 130); }
  }
  let der = 0, bas = true, vite = 0; addEventListener("scroll", () => { const y = scrollY; bas = y >= der; vite = Math.abs(y - der); der = y; }, { passive: true });
  const IO = "IntersectionObserver" in window;
  const vu = IO && new IntersectionObserver(L => { let i = 0; for (const e of L) { if (!e.isIntersecting) continue; vu.unobserve(e.target); if (bas && vite < 260 && e.boundingClientRect.top > innerHeight * .55 && i < 12) e.target.animate([{ opacity: .1, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 620, delay: i++ * 45, easing: DOUX, fill: "backwards" }); } });
  const son = IO && new IntersectionObserver(L => { for (const e of L) if (e.isIntersecting) { son.unobserve(e.target); if (vite < 400) bruit(e.target); } }, { rootMargin: "0px 0px -28% 0px" });

  /* ---------- arrivée d'une page ---------- */
  function cascade(L, d0) { [...L].slice(0, 26).forEach((e, i) => e.animate([{ opacity: 0, transform: `perspective(900px) translate3d(0,34px,-90px) rotateX(-22deg)` }, { opacity: 1, transform: "perspective(900px) translate3d(0,0,0) rotateX(0deg)" }], { duration: 850, delay: (d0 || 140) + i * 48, easing: DOUX, fill: "backwards" })); }
  let ph = null;
  function arrive() {
    const h = location.hash, neuf = h !== ph, h1 = app.querySelector("h1"); if (neuf) { if (ph !== null && !(window.CINE && CINE.ok)) passage(); ph = h; }
    if (h1 && neuf) titre(h1);
    if (neuf) cascade(app.querySelectorAll(".world,.mapcard,.bridge,.mod,.cards a,.chaps li"));
    const q = app.querySelector(".qz .qq"); if (q) { q.animate([{ opacity: 0, transform: "translateX(46px)", filter: "blur(6px)" }, { opacity: 1, transform: "none", filter: "none" }], { duration: 620, easing: DOUX }); cascade(app.querySelectorAll(".qz .opts button"), 120); } else if (app.querySelector(".qz .lv") && neuf) cascade(app.querySelectorAll(".qz .lv button,.qz .cnt button"));
    const sc = app.querySelector(".qz .score"); if (sc) final(sc);
    app.querySelectorAll(".world,.mapcard,.bridge,.cards a,.mod,.pager a").forEach(e => { if (e.querySelector(":scope>.lueur")) return; e.classList.add("relief"); const l = document.createElement("i"); l.className = "lueur"; l.setAttribute("aria-hidden", "true"); e.appendChild(l); });
    if (IO) { vu.disconnect(); son.disconnect(); app.querySelectorAll("article.read .inner p").forEach(p => { const e = p.firstElementChild; vu.observe(p); if (e && e.tagName === "EM" && p.childElementCount === 1 && p.textContent.trim() === e.textContent.trim() && p.textContent.length < 48 && /[.!…]/.test(p.textContent) && (VIOLENT.test(p.textContent) || PETIT.test(p.textContent) || FEU.test(p.textContent) || CLOCHE.test(p.textContent) || LAME.test(p.textContent) || (p.textContent.length < 32 && /[A-ZÀ-Ü]{3}/.test(p.textContent) && p.textContent === p.textContent.toUpperCase()))) son.observe(p); }); }
  }
  const venir = () => window.CINE && CINE.actif ? CINE.apres(arrive) : arrive(); new MutationObserver(() => { clearTimeout(arrive.t); arrive.t = setTimeout(venir, 0); }).observe(app, { childList: true }); if (app.childElementCount) venir();

  /* le décor arrive en avançant */
  new MutationObserver(() => { for (const id of ["sky3d", "bgImg"]) { const e = document.getElementById(id); if (e) e.animate([{ transform: "scale(1.16)", filter: "brightness(1.7) saturate(1.3)" }, { transform: "none", filter: "none" }], { duration: 1900, easing: DOUX }); } }).observe(body, { attributes: true, attributeFilter: ["data-scene"] });

  /* ---------- cartes en relief qui suivent la souris ---------- */
  let cur = null; if (matchMedia("(hover: hover)").matches) document.addEventListener("pointermove", e => { const c = e.target.closest && e.target.closest(".relief"); if (cur && cur !== c) { cur.classList.remove("vif"); cur.style.setProperty("--rx", "0deg"); cur.style.setProperty("--ry", "0deg"); } cur = c; if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = Math.min(1, 260 / Math.max(r.width, r.height)) * 15; c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%"); c.style.setProperty("--ry", ((x - .5) * k).toFixed(2) + "deg"); c.style.setProperty("--rx", ((.5 - y) * k).toFixed(2) + "deg"); setTimeout(() => cur === c && c.classList.add("vif"), 160); }, { passive: true });

  /* ---------- quiz ---------- */
  app.addEventListener("click", e => { const b = e.target.closest(".qz .opts button"); if (!b) return; setTimeout(() => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (b.classList.contains("ok")) { b.animate([{ transform: "scale(.97)" }, { transform: "scale(1.035)", boxShadow: "0 0 46px #4caf7a", offset: .35 }, { transform: "none" }], { duration: 620, easing: DOUX }); onde(x, y, 30, "#6fe0a0", 900); eclats(x, y, 26, ["#4caf7a", "#ffe08a", "#fff", "var(--accent)"], 1.25); }
    else if (b.classList.contains("ko")) { const K = [{ transform: "none" }]; for (let i = 0; i < 8; i++) K.push({ transform: `translateX(${(i % 2 ? 1 : -1) * 9 * (1 - i / 8)}px)` }); K.push({ transform: "none" }); b.animate(K, { duration: 460 }); secousse(9); const g = app.querySelector(".qz .opts button.ok"); if (g) { const z = g.getBoundingClientRect(); setTimeout(() => { g.animate([{ boxShadow: "0 0 0 #4caf7a" }, { boxShadow: "0 0 40px #4caf7a" }, { boxShadow: "0 0 0 #4caf7a" }], { duration: 900 }); onde(z.left + z.width / 2, z.top + z.height / 2, 14, "#6fe0a0", 900); }, 380); } }
    const f = app.querySelector("#fb .ex"); if (f) f.animate([{ opacity: 0, transform: "translateY(-14px) scaleY(.8)", transformOrigin: "50% 0" }, { opacity: 1, transform: "none", transformOrigin: "50% 0" }], { duration: 560, easing: DOUX }); }, 0); });
  function final(s) { const m = s.textContent.match(/(\d+)\s*\/\s*(\d+)/); if (!m) return; const g = +m[1], N = +m[2], tx = s.textContent, t0 = performance.now(); s.setAttribute("aria-label", tx); const pas = n => { if (!s.isConnected) return; const k = Math.min(1, (n - t0) / 1300), z = Math.round(g * (1 - Math.pow(1 - k, 3))); s.textContent = z + " / " + N; if (k < 1) requestAnimationFrame(pas); else { s.textContent = tx; s.removeAttribute("aria-label"); s.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: .3 }, { transform: "none" }], { duration: 600, easing: DOUX }); if (g / N >= .5) for (let i = 0; i < (g / N >= .8 ? 7 : 3); i++) setTimeout(() => { const x = innerWidth * (.15 + R() * .7), y = innerHeight * (.18 + R() * .4); onde(x, y, 24, ["#ffd76a", "#ff6a8a", "#7ab8ff", "#8affb0"][i % 4], 900); eclats(x, y, 24, ["#ffd76a", "#ff6a8a", "#7ab8ff", "#8affb0", "#fff"], 1.3); }, i * 330); } }; requestAnimationFrame(pas); }
})();
