/* La puissance de l'appareil : mesurée une fois, retenue, puis corrigée par ce qu'on observe pendant les animations.
   n = 0 : tout à fond · 1 : très bien · 2 : allégé · 3 : minimal · 4 : pas de cinématiques en 3D (la page s'affiche directement) */
window.PERF = (function () {
  "use strict";
  const CLE = "perf1", mem = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const L = []; let n = 1, sol = 0, info = {};
  const doigt = matchMedia("(pointer: coarse)").matches, ram = navigator.deviceMemory || 8;
  function mesure() {
    let c, gl; try { c = document.createElement("canvas"); c.width = c.height = 256; gl = c.getContext("webgl", { antialias: false, depth: false, powerPreference: "high-performance" }); } catch (e) { }
    if (!gl) return 4;
    try {
      const x = gl.getExtension("WEBGL_debug_renderer_info"), nom = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || ""); info.nom = nom;
      if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(nom)) return 4;
      const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
      gl.attachShader(p, mk(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }")); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, "precision highp float; uniform float t; void main(){ vec3 q = vec3(gl_FragCoord.xy * .01, t); for (int i = 0; i < 64; i++) { q = fract(q * vec3(1.31, 1.17, 1.23) + q.yzx * .7 + .1); q += dot(q, q.zyx + 3.3) * .1; } gl_FragColor = vec4(q, 1.); }"));
      gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      const u = gl.getUniformLocation(p, "t"), px = new Uint8Array(4), tour = k => { const d = performance.now(); for (let i = 0; i < k; i++) { gl.uniform1f(u, i * .13); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - d; };
      tour(1); let ms = tour(3) * 8; if (ms < 200) ms = Math.min(tour(24), tour(24), tour(24)); info.ms = ms;
      return ms < 4 ? 0 : ms < 10 ? 1 : ms < 32 ? 2 : 3;
    } catch (e) { return 3; } finally { const l = gl.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); }
  }
  const garde = () => mem.set(CLE, n + "|" + sol + "|" + Date.now());
  function mets(v, retient) { v = Math.max(0, Math.min(4, v)); if (v === n) return; n = v; if (retient !== false) garde(); L.forEach(f => { try { f(n); } catch (e) { console.error(e); } }); }
  let q = null; try { q = new URLSearchParams(location.search).get("perf"); } catch (e) { }
  const s = /^([0-4])\|([0-4])\|(\d+)$/.exec(mem.get(CLE) || ""), frais = s && Date.now() - s[3] < 7 * 864e5; /* on remesure chaque semaine */
  if (/^[0-4]$/.test(q || "")) n = +q; else if (frais && q !== "reset") { n = +s[1]; sol = +s[2]; }
  else { n = mesure(); if (n < 4) { if (doigt) n = Math.max(1, n); if (ram <= 4) n = Math.max(2, n); } const r = navigator.connection; if (r && r.saveData) n = 4; garde(); }
  return { get n() { return n; }, info, mets, quand: f => L.push(f),
    /* trop lent à ce niveau : on descend, et on n'y remontera pas */
    descend(max = 3) { sol = Math.max(sol, Math.min(4, n + 1)); mets(Math.min(max, n + 1)); garde(); },
    /* parfaitement fluide : on tente mieux la prochaine fois */
    monte() { if (n > sol && n > 0 && n < 4 && !(doigt && n <= 1)) mets(n - 1); },
    /* demandé par le visiteur, avec le bouton des cinématiques */
    force() { if (n === 4) mets(3); } };
})();
