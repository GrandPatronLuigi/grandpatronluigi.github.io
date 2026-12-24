/* Animations du Recueil des créations de GPL.
   FX.stage : les décors 3D (accueil et vue d'ensemble) · FX.travel : le tunnel entre les univers · FX.page : ce qui bouge dans les pages */
window.FX = (function () {
  "use strict";
  const root = document.documentElement, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mem = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  let on = mem.get("fx") ? mem.get("fx") === "1" : !reduce;
  root.classList.toggle("fx", on);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), ease = x => x * x * (3 - 2 * x);

  /* ---------- outils WebGL ---------- */
  const VERT = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }";
  const HEAD = `precision highp float;
    uniform vec2 uR, uM, uO; uniform float uT, uP, uK, uS, uV, uD, uY; float gH = 0., gE = 0.;
    #define TAU 6.2831853
    float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
    float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * ns(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
    mat2 ro2(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
    float stars(vec2 p, float d){ vec2 i = floor(p), f = fract(p) - .5; float r = h2(i); if (r > d) return 0.; vec2 o = (vec2(h2(i + 3.1), h2(i + 7.7)) - .5) * .7; float l = length(f - o); return smoothstep(.09, 0., l) * (.45 + .55 * sin(uT * (1. + 3. * r / d) + r * 900.)); }
    float embers(vec2 p, float sp){ float s = 0.; for (int k = 0; k < 3; k++) { float fk = float(k), sc = 5. + fk * 4.; vec2 q = p * sc; q.y -= uT * sp * (1. + fk * .35); q.x += sin(uT * .5 + q.y * .7 + fk * 2.) * .35; vec2 i = floor(q), f = fract(q) - .5; float r = h2(i + fk * 17.); if (r < .16) { vec2 o = (vec2(h2(i + 1.3), h2(i + 5.9)) - .5) * .6; float l = length(f - o); s += (.012 / (l * l * 14. + .012)) * smoothstep(.5, .1, l) * (.6 + .4 * sin(uT * 4. + r * 200.)); } } return s; }
  `;
  /* uK : ouverture du décor (0 à 1), uO : où placer le sujet, uP : défilement dans la section, uD : plongeon */
  const TAIL = `
    float hatch(vec2 p, float an, float w, float v){ p = ro2(an) * p; float l = abs(fract(p.y / w + .04 * sin(p.x * .05)) - .5) * 2.; return smoothstep(v + .18, v - .18, l); }
    vec3 look(vec3 c, vec2 f){ c = clamp(c, 0., 1.); float l = dot(c, vec3(.34, .5, .16)), k = uR.y / 620.;
      if (uY < .5) return c;
      if (uY < 1.5) { /* manga : encre, trame et une seule couleur, le rouge */
        float red = smoothstep(.12, .24, c.r - max(c.g, c.b) * 1.15); red *= gH > .5 ? 1. : smoothstep(.62, .78, c.r); float v = uV > 1.5 ? (gH > .5 ? pow(l, .72) * 1.1 : 1.12 - pow(l, .62) * 1.15) : pow(l, .8) * 1.15; v = mix(v, c.r * .95 - .1, red); v = clamp(v, 0., 1.);
        vec2 g = ro2(.785) * f / (6.2 * max(k, .62)); float d = length(fract(g) - .5); float ink = v < .16 ? 1. : v > .8 ? 0. : smoothstep(-.07, .07, sqrt((1. - v) * .42) - d); ink = max(ink, gE);
        vec3 pa = vec3(.965, .96, .945), o = mix(pa, vec3(.045, .04, .05), ink); vec3 rr = mix(mix(vec3(.87, .05, .1), pa, step(.86, v)), vec3(.045, .04, .05), ink * step(v, .6)); return mix(o, rr, red * (uV > 1.5 && gH < .5 ? .0 : 1.)); }
      if (uY < 2.5) { /* grimoire : gravure à l'encre sur parchemin */
        float v = gH > .5 ? pow(l, .6) * 1.15 : 1. - pow(l, .8) * 1.25; float n = ns(f / (3. * k)) * .16; v += n - .08; float w = 4.6 * max(k, .7); float i = hatch(f, .72, w, clamp(1. - v * 1.25, 0., 1.)); i = max(i, hatch(f, -.62, w, clamp(.72 - v * 1.5, 0., 1.))); i = max(i, hatch(f, .08, w * .8, clamp(.42 - v * 1.6, 0., 1.))); i = max(i * .88, gE);
        vec3 pa = vec3(.875, .785, .6) * (.93 + .1 * fbm(f / (90. * k))); vec3 gold = vec3(.66, .43, .1); float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)); return mix(mix(pa, mix(vec3(.4, .2, .62), gold, step(c.b, c.r)), gH * smoothstep(.2, .6, sat) * .42), vec3(.16, .085, .07), i); }
      if (uY < 3.5) { /* cinéma : contraste, grain, vignette */
        c = mix(vec3(l), c, .86); c = smoothstep(vec3(.02, .025, .03), vec3(.9, .94, 1.02), c); vec2 q = f / uR - .5; c *= 1. - dot(q, q) * 1.15; return c + (h2(f + fract(uT * 7.) * 91.) - .5) * .085; }
      vec2 q = f / uR; return c * (.88 + .12 * sin(f.y * 2.1)) + vec3(.3, .2, .6) * .05 * exp(-abs(fract(q.y - uT * .08) - .5) * 40.); }
    void main(){ vec2 uv = (gl_FragCoord.xy - .5 * uR) / min(uR.y, uR.x * 1.25); vec2 q = uv - uO; vec3 c = scene(q, uv);
      c = c / (1. + max(c.r, max(c.g, c.b)) * .38); c = pow(max(c, 0.), vec3(.92)); c += (h2(gl_FragCoord.xy + fract(uT)) - .5) * .018;
      c = look(c, gl_FragCoord.xy); float a = 1.;
      if (uK < 1.) { vec2 w = (gl_FragCoord.xy - .5 * uR) / uR.y; float R = uK * 1.35, r = length(w) + (fbm(w * 4. + uT * .2) - .5) * .16; a = smoothstep(R, R - .1, r) * smoothstep(0., .04, uK); float e = exp(-abs(r - R + .05) * 22.) * (1. - uK) * smoothstep(0., .1, uK); c += e * TINT; a = max(a, e * .8); }
      gl_FragColor = vec4(c, a); }`;

  const SC = {};
  SC.hole = { tint: "vec3(.75, .45, 1.5)", src: `
    vec3 disc(vec3 p, float R){ float a = atan(p.z, p.x), w = uT * 1.5 / pow(R, 1.1) ; float k = (R - 2.5) / 7.5;
      vec2 u = vec2(cos(a + w), sin(a + w)) * R; float n = fbm(u * .9 + vec2(R * 1.7, 0.)) * .65 + fbm(vec2(R * 3.4, 3.)) * .55;
      float d = smoothstep(.0, .06, k) * pow(clamp(1. - k, 0., 1.), 1.7) * pow(smoothstep(.2, .95, n), 1.5);
      vec3 col = mix(vec3(1.9, 1.25, 1.35), vec3(1.0, .26, 1.6), smoothstep(0., .22, k)); col = mix(col, vec3(.22, .07, .95), smoothstep(.25, .95, k)); return col * d * 1.75; }
    vec3 sky(vec3 d){ vec2 s = vec2(atan(d.z, d.x) * 3., asin(clamp(d.y, -1., 1.)) * 3.2); float n = fbm(s * .8 + 4.); vec3 c = vec3(.018, .012, .045) + vec3(.16, .06, .34) * pow(n, 3.) * 1.5 + vec3(.3, .16, .05) * pow(fbm(s * 1.1 + 20.), 5.) * 1.6;
      return c + vec3(.95, .92, 1.15) * (stars(s * 9., .16) + .6 * stars(s * 19., .12)); }
    vec3 scene(vec2 q, vec2 uv){ float z = uV > .5 ? 10.5 - 3. * uP : 17.5 - 9. * clamp(uP, 0., 1.); z *= 1. - .72 * uD; float el = (uV > .5 ? .34 : .17) + uM.y * .1, az = uT * .035 + uM.x * .3 + uD * 2.;
      vec3 ro = z * vec3(cos(az) * cos(el), sin(el), sin(az) * cos(el)), f = -normalize(ro), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f); q *= ro2(-.28 + uD * 1.6);
      vec3 v = normalize(f * 1.25 + q.x * r + q.y * u), p = ro; float hh = dot(cross(p, v), cross(p, v)); vec3 c = vec3(0.); float al = 1.; bool in_ = false; float mr = 99.;
      for (int i = 0; i < 90; i++) { float R = length(p); mr = min(mr, R); if (R < 1.) { in_ = true; break; } if (R > z + 6. ) break; float dt = clamp(R * .115, .03, 1.3); v += -1.5 * hh * p / pow(R, 5.) * dt; vec3 n = p + v * dt;
        if (p.y * n.y < 0.) { vec3 k = mix(p, n, p.y / (p.y - n.y)); float D = length(k); if (D > 2.45 && D < 10.) { float dop = 1. + .5 * dot(normalize(cross(vec3(0., 1., 0.), k)), normalize(v)) ; vec3 e = disc(k, D) * dop * dop; c += e * al; al *= 1. - clamp(max(e.r, e.b) * .55, 0., .85); } } p = n; }
      if (!in_) c += al * sky(normalize(v)); c += vec3(.7, .5, 1.3) * exp(-abs(mr - 1.6) * 11.) * .5 * al * (in_ ? 0. : 1.); return c; }` };

  /* Les cinq parties de la réalité : cinq portes, chacune sur son monde */
  SC.realite = { tint: "vec3(1.4, 1., .45)", src: `
    vec3 pal(float i){ return i < .5 ? vec3(1., .13, .1) : i < 1.5 ? vec3(.42, .38, .85) : i < 2.5 ? vec3(1.25, .82, .3) : i < 3.5 ? vec3(.66, .22, 1.15) : vec3(.25, .6, 1.3); }
    float city(float x, float s, float i){ float k = floor(x * s), f = fract(x * s) - .5; float hh = h2(vec2(k, i * 7. + s)); float t = hh * hh * 1.1; return t + (hh > .55 ? max(0., .32 - abs(f) * 1.6) : 0.); }
    vec3 world(float i, vec2 l, vec2 d){ vec3 P = pal(i); float y = l.y; vec3 c = mix(P * .5, P * .07, smoothstep(-1.4, 2.2, y)); vec2 s = l + d * 5.; c += P * pow(fbm(s * vec2(1.1, 1.6) + vec2(uT * .05 + i * 9., 0.)), 2.4) * 1.5; c += stars(s * 5., .15) * .8;
      vec2 m = s - vec2(.1, 1.35); float r = length(m);
      if (i > .5 && i < 1.5) c += vec3(.8, .75, 1.2) * smoothstep(.36, .33, r) * smoothstep(.26, .36, length(m - vec2(.14, .07)));
      else if (i > 1.5 && i < 2.5) { c += vec3(1.6, 1.15, .5) * (.035 / (abs(l.x + d.x * 2.) + .02) + .10 / (r + .06)); c += vec3(1.5, 1., .4) * exp(-abs(length(m * vec2(1., 3.2)) - .55) * 30.); }
      else if (i > 2.5 && i < 3.5) c = mix(c, vec3(.01, 0., .03), smoothstep(.31, .28, r)) + vec3(.9, .4, 1.6) * exp(-abs(r - .32) * 13.) * (.7 + .5 * ns(vec2(atan(m.y, m.x) * 5., uT)));
      else c = mix(c, P * (.55 + .7 * smoothstep(.4, -.4, m.x + m.y)) * (.75 + .5 * fbm(m * 7.)), smoothstep(.42, .4, r));
      for (int k = 0; k < 3; k++) { float fk = float(k), dep = 3. - fk * 1.1; float x = l.x + d.x * dep + i * 3.3; float top = -1.35 + .28 * (2. - fk) + city(x, 2.2 + fk * .6, i + fk) * (1. - .1 * fk) + d.y * dep; float b = smoothstep(.012, 0., y - top); vec3 cc = P * (.3 - .13 * fk); float win = step(.9, h2(floor(vec2(x, y) * vec2(34., 26.)) + fk)) * step(.35, fract(y * 26.)); cc += P * win * .5 * smoothstep(.0, .25, top - y) * smoothstep(1.2, .3, top - y); c = mix(c, cc, b); }
      c += P * smoothstep(-.9, -2., y) * (.35 + .5 * fbm(vec2(l.x * 1.4 + uT * .12, y * 2.))); return c; }
    vec3 gates(vec3 ro, vec3 rd, out float hit){ hit = 0.; vec3 c = vec3(0.); float t = -ro.z / rd.z; if (t < 0.) return c; vec2 p = (ro + rd * t).xy; float W = 1.72, id = floor(p.x / W + 2.5); id = clamp(id, 0., 4.);
      vec2 l = vec2(p.x - (id - 2.) * W, p.y - .1); vec2 e = vec2(.76, 2.2) - abs(l); float b = min(e.x, e.y); float lit = .55 + .45 * sin(uT * .8 - id * 1.2); vec3 P = pal(id); vec2 d = rd.xy / abs(rd.z);
      float open = smoothstep(0., 1., clamp(1.7 + uP * 1.6 - abs(id - 2.) * .25, 0., 1.));
      if (b > 0. && e.y > (1. - open) * 2.2) { c = world(id, l, d); hit = 1.; c *= .75 + .5 * lit; } vec3 gold = mix(vec3(1.5, 1.02, .42), P * 1.6, .35); c += gold * exp(-abs(b) * 42.) * (1. + lit) + P * exp(-abs(b) * 7.) * .28 * (b < 0. ? 1. : .5); return c; }
    vec3 scene(vec2 q, vec2 uv){ float z = 10.2 - 6.8 * uD; vec3 ro = vec3(uM.x * 1.6 + sin(uT * .12) * .9 + uP * 1.2, .15 + uM.y * .5, z), f = normalize(vec3(0., .1, 0.) - ro), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f); vec3 rd = normalize(f * 1.15 + q.x * r + q.y * u);
      vec3 c = vec3(.012, .01, .025) + vec3(.07, .045, .14) * pow(fbm(uv * 2. + uT * .02), 2.) + stars(uv * 16., .12) * .7; float hit; float fl = -2.25; vec3 g = gates(ro, rd, hit); float tf = (fl - ro.y) / rd.y, tg = -ro.z / rd.z;
      if (rd.y < 0. && tf < tg) { vec3 fp = ro + rd * tf; vec3 rr = vec3(rd.x, -rd.y, rd.z); rr.x += (ns(fp.xz * vec2(9., 2.) + uT * .4) - .5) * .06; float h_; vec3 m = gates(fp, rr, h_); c = m * .42 * exp(-max(0., tf - 5.) * .04) + vec3(.01, .01, .02); }
      else c = mix(c, vec3(0.), hit) + g; float ring = length((uv - uO - vec2(0., .27)) * vec2(1., 5.)); c += vec3(1.2, .8, .3) * exp(-abs(ring - .42) * 38.) * .35 * (1. - hit * .6); return c + vec3(1.2, .85, .4) * embers(uv, .25) * .5; }` };

  /* Qualdi 512 : cité de flèches, croissant de lune, grand cercle de magie */
  SC.qualdi = { tint: "vec3(.8, .6, 1.5)", src: `
    float ln(float d, float w){ return w / (abs(d) + w) * smoothstep(w * 14., 0., abs(d)); }
    float glyph(vec2 g, float id){ float s = 0.; for (int i = 0; i < 3; i++) { float k = h1(id + float(i) * 3.7); vec2 a = vec2(k - .5, h1(id + 9. + float(i)) - .5) * .7, b = vec2(h1(id + 21. + float(i)) - .5, h1(id + 33. + float(i)) - .5) * .7; vec2 pa = g - a, ba = b - a; float t = clamp(dot(pa, ba) / (dot(ba, ba) + 1e-3), 0., 1.); s += smoothstep(.09, .03, length(pa - ba * t)); } return min(s, 1.); }
    float tri(vec2 p, float n, float R){ float a = atan(p.y, p.x), k = TAU / n; a = mod(a + k * .5, k) - k * .5; return length(p) * cos(a) - R; }
    vec3 circle(vec2 p){ float r = length(p), a = atan(p.y, p.x); vec3 V = vec3(.72, .5, 1.6), G = vec3(1.5, 1.05, .45), c = vec3(0.); float w = .0028;
      c += V * (ln(r - .5, w) + ln(r - .47, w * .6) + ln(r - .385, w) + ln(r - .2, w)); 
      vec2 p1 = ro2(uT * .1) * p, p2 = ro2(-uT * .07 + .5) * p; c += V * .9 * (ln(tri(p1, 3., .1925), w * .8) + ln(tri(-p1, 3., .1925), w * .8)) * step(r, .386); c += G * .7 * ln(tri(p2, 7., .33), w * .6) * step(r, .386);
      float N = 28., aa = (a - uT * .06) / TAU * N; vec2 g = vec2(fract(aa) - .5, (r - .4275) / .062); if (abs(g.y) < .5) c += G * glyph(g, floor(mod(aa, N))) * (.5 + .7 * pow(.5 + .5 * sin(uT * 1.5 + floor(aa) * .9), 3.));
      float tk = abs(fract((a + uT * .04) / TAU * 90.) - .5); c += V * .5 * smoothstep(.12, .05, tk) * smoothstep(.012, .006, abs(r - .5185)); 
      float s7 = TAU / 7., ak = mod(a - uT * .1, s7) - s7 * .5; vec2 o = r * vec2(cos(ak), sin(ak)) - vec2(.292, 0.); c += G * ln(length(o) - .034, w * .8) + V * .0009 / (dot(o, o) + .0006);
      return c + V * .012 / (r * r + .03) + V * .05 * smoothstep(.55, .1, r); }
    vec3 scene(vec2 q, vec2 uv){ uv += uM * .015; vec3 c = mix(vec3(.11, .075, .3), vec3(.012, .012, .055), smoothstep(-.45, .5, uv.y));
      float au = fbm(vec2(uv.x * 2.2 + uT * .05, uT * .04)) ; float cur = uv.y - .02 - au * .42; c += mix(vec3(.25, .5, 1.1), vec3(.75, .25, 1.2), au) * exp(-abs(cur) * 5.) * smoothstep(-.12, .06, cur) * (.35 + .65 * ns(vec2(uv.x * 26. + uT * .4, 1.))) * .75; c += stars((uv + uM * .01) * 15., .2) * vec3(.9, .9, 1.2);
      vec2 m = uv - vec2(-uO.x * 1.25, .3); float r = length(m); c += vec3(.95, .9, 1.25) * smoothstep(.077, .073, r) * smoothstep(.055, .078, length(m - vec2(.032, .016))) + vec3(.3, .25, .6) * .004 / (r * r + .012);
      vec2 cq = (q - vec2(0., .03) + uM * .03) / (1. + 1.6 * uD); float ap = clamp(uP + 1., 0., 1.); cq /= .55 + .45 * ap; cq = ro2((1. - ap) * 1.5) * cq; c += circle(vec2(cq.x, cq.y * 1.04)) * (.35 + .65 * ap) * 1.05;
      for (int k = 0; k < 4; k++) { float fk = float(k), sp = 5. + fk * 1.7; float x = uv.x * sp + fk * 11. + uM.x * .12 * (fk + 1.) + uP * .3 * fk, i = floor(x), f = fract(x) - .5, hh = h2(vec2(i, fk)); float w = .26 + .2 * h2(vec2(i, fk + 5.)); float top = -.3 - .045 * fk + hh * hh * .25; float sprr = top + max(0., 1. - abs(f) / (w * .55)) * (.05 + .1 * hh); float hgt = abs(f) < w ? max(top, sprr) : -.42 - .03 * fk + .02 * ns(vec2(x * 3., fk));
        float b = smoothstep(.003, 0., uv.y - hgt); vec3 cc = mix(vec3(.13, .09, .33), vec3(.012, .01, .035), fk / 3.); vec2 wn = floor(vec2(f * 16., uv.y * 62.)); cc += vec3(1.1, .75, 1.6) * step(.86, h2(wn + i * 3. + fk * 9.)) * step(abs(f), w * .8) * (.45 + .3 * sin(uT * .7 + h2(wn + i) * 50.)); cc += vec3(.3, .15, .6) * smoothstep(-.2, -.5, uv.y) * .25; c = mix(c, cc, b); }
      return c + vec3(.75, .5, 1.5) * embers(uv, .4) * 1.1; }` };

  /* Codex Infinitum : KJ, le grand cristal rouge */
  SC.codex = { tint: "vec3(1.6, .15, .15)", src: `
    float oct(vec3 p, float w, float up, float dn){ float s = p.y > 0. ? up : dn; vec3 a = vec3(abs(p.x), abs(p.y) * w / s, abs(p.z)); return (a.x + a.y + a.z - w) * .52 * min(1., s / w * .9 + .1) ; }
    float map(vec3 p){ float d = oct(p - vec3(0., .15, 0.), .5, 1.75, 1.75); vec3 q = p; float a = atan(q.z, q.x), k = TAU / 6., id = floor(a / k + .5); a = a - id * k; float r = length(q.xz); id = mod(id, 6.); float hh = h1(id + 2.); q = vec3(r * cos(a), p.y, r * sin(a)); q -= vec3(.55 + .1 * hh, -.45 + .3 * hh, 0.); q.xy = ro2(.24) * q.xy; d = min(d, oct(q, .25, .75 + .5 * hh, 1.05));
      vec3 s = p; float a2 = atan(s.z, s.x) + uT * .25 + .5, k2 = TAU / 5., i2 = floor(a2 / k2 + .5); a2 -= i2 * k2; float r2 = length(s.xz); i2 = mod(i2, 5.); s = vec3(r2 * cos(a2) - 1.3 - .25 * h1(i2), p.y - .55 * sin(uT * .6 + i2 * 2.) - .5 * (h1(i2 + 8.) - .3), r2 * sin(a2)); return min(d, oct(s, .09, .34, .34)); }
    float rg(vec3 ro, vec3 rd, float R, vec3 n, float tmax, float sp){ float t = -dot(ro, n) / dot(rd, n); if (t < 0. || t > tmax) return 0.; vec3 p = ro + rd * t; float r = length(p); vec3 u = normalize(cross(n, vec3(0., 0., 1.))); float a = atan(dot(p, cross(n, u)), dot(p, u)); float g = .004 / (abs(r - R) + .004) * smoothstep(.2, 0., abs(r - R)); return g * (.55 + 1.6 * pow(.5 + .5 * sin(a - uT * sp), 6.)); }
    vec3 scene(vec2 q, vec2 uv){ float n = fbm(uv * 2.2 + vec2(uT * .03, -uT * .05)), n2 = fbm(uv * 4. - vec2(uT * .04, 0.) + n * 2.); vec3 c = vec3(.02, .005, .012) + vec3(.6, .02, .035) * pow(n * n2, 2.) * 3.6 + vec3(.16, .05, .42) * pow(fbm(uv * 1.7 + 9.), 3.) * 1.2;
      float vr = length(q); c += vec3(.9, .07, .06) * .035 / (vr * vr + .1); float ra = atan(q.y, q.x); c += vec3(.8, .08, .07) * pow(ns(vec2(ra * 7., uT * .3)), 4.) * exp(-vr * 2.2) * .9;
      float ap = clamp(1. + uP, 0., 1.), az = uT * .22 + uM.x * .9 + (1. - ap) * 2.; float z = 6.1 - 4.2 * uD; vec3 ro = vec3(sin(az) * z, .35 + uM.y * .8, cos(az) * z), f = normalize(vec3(0., .12, 0.) - ro), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f); vec3 rd = normalize(f * 1.35 + q.x * r + q.y * u);
      float t = max(0., z - 2.3), d = 0., gl = 0.; bool hit = false; for (int i = 0; i < 72; i++) { d = map(ro + rd * t); gl += .010 / (d * d * 26. + .05); if (d < .0018) { hit = true; break; } t += max(d, .004); if (t > z + 2.4) break; }
      float T = hit ? t : 99.;
      if (hit) { vec3 p = ro + rd * t; vec2 e = vec2(.0025, 0.); vec3 N = normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); float fr = pow(1. - abs(dot(N, rd)), 2.5); vec3 L = normalize(vec3(.5, .8, .6)); float df = max(0., dot(N, L)), spc = pow(max(0., dot(reflect(rd, N), L)), 38.); vec3 rf = refract(rd, N, .66);
        float ins = fbm(p.xy * 3. + rf.xy * 3. + N.xz * 2.) ; vec3 b = vec3(.05, .001, .006) + vec3(.62, .012, .025) * df * df * .8 + vec3(1.2, .07, .06) * pow(ins, 3.) * 1.9 * (.35 + df); float core = length(cross(rd, p)); b += vec3(1.9, .3, .2) * .016 / (core * core + .035); float vn = abs(ns(p.xy * 5. + N.xz * 4.) - .5); b += vec3(1.7, .2, .15) * exp(-vn * 60.) * .5; b += vec3(1.7, .35, .35) * fr * 1.1 + vec3(2., 1.3, 1.2) * spc; c = b; gH = 1.; gE = smoothstep(.8, .95, 1. + dot(N, rd)); }
      c += vec3(1.1, .05, .05) * gl * .07; float cr = length(cross(rd, -ro)); vec2 sc = q - vec2(dot(-ro, r), dot(-ro, u)) / z * 1.35; float pu = .8 + .35 * sin(uT * 1.6); c += vec3(2.2, 1.1, .85) * pu * (.0011 / (sc.x * sc.x * 30. + abs(sc.y) * .035 + .0009) * exp(-abs(sc.y) * 16.) + .0011 / (sc.y * sc.y * 30. + abs(sc.x) * .035 + .0009) * exp(-abs(sc.x) * 16.)) * 1.25 + vec3(1.5, .4, .25) * pu * .0022 / (dot(sc, sc) + .0016) + vec3(1.8, .5, .35) * pu * .0012 / (abs(length(sc * vec2(1., 1.)) - .085) + .0025) * .35;
      c += vec3(2., .22, .16) * (rg(ro, rd, 1.45, normalize(vec3(.12, 1., .08)), T, 1.2) + rg(ro, rd, 1.85, normalize(vec3(-.3, 1., .15)), T, -.9) + rg(ro, rd, 2.25, normalize(vec3(.35, 1., -.3)), T, .7)) * 1.1;
      return c + vec3(1.6, .35, .12) * embers(uv, .55) * 1.1; }` };

  /* La Grande Guerre divine : l'éclipse au-dessus du Paradis détruit */
  SC.dieux = { tint: "vec3(1.5, 1., .4)", src: `
    float bolt(vec2 p, float s){ float x = p.x + (fbm(vec2(p.y * 5., s * 13.)) - .5) * .5 + (ns(vec2(p.y * 30., s)) - .5) * .03; return .0022 / (abs(x) + .0022); }
    float col(vec2 p, float i, float hh){ float w = .042, x = abs(p.x); float brk = hh + (ns(vec2(p.x * 60., i)) - .5) * .05; float body = step(x, w * (1. - .1 * p.y)) * step(p.y, brk); float cap = hh > .5 ? step(x, w * 1.5) * step(abs(p.y - hh), .018) : 0.; float bas = step(x, w * 1.5) * step(p.y, .03); return max(body, max(cap, bas)); }
    vec3 scene(vec2 q, vec2 uv){ vec2 s = q - vec2(0., .09) + uM * .02; s /= 1. + 2.2 * uD; float r = length(s), a = atan(s.y, s.x), R = .165; vec3 G = vec3(1.5, .95, .35), V = vec3(.62, .2, 1.25);
      vec3 c = mix(vec3(.2, .1, .035), vec3(.035, .014, .06), smoothstep(-.4, .5, uv.y)); c += G * .03 / (r * r + .07) * .7; float ray = ns(vec2(a * 9., uT * .12)) * ns(vec2(a * 23. + 4., -uT * .2)); c += G * pow(ray, 1.6) * exp(-r * 2.1) * 1.9; 
      float cl = fbm(uv * vec2(1.6, 3.) + vec2(uT * .035, 0.)), c2 = fbm(uv * vec2(2.8, 5.) + vec2(uT * .06, cl * 1.6)); c = mix(c, mix(vec3(.05, .02, .075), vec3(1., .55, .2) * (.5 + .4 / (r * 3. + .5)), pow(c2, 1.7)), smoothstep(.4, .75, cl) * .8);
      float fl = .5 + .6 * fbm(vec2(a * 3., uT * .35 - r * 5.)); c += (G * exp(-abs(r - R) * 24.) * 1.5 + V * exp(-abs(r - R - .035) * 11.) * .8) * fl; c = mix(c, vec3(.006, .002, .012), smoothstep(R, R - .006, r)); c += vec3(2., 1.6, 1.) * exp(-abs(r - R) * 150.) * (.4 + 1.1 * pow(.5 + .5 * cos(a - .8 - uP * 2.), 5.)) ;
      float tk = floor(uT / 3.3), ph = fract(uT / 3.3) * 3.3, bx = (h1(tk) - .5) * 1.5; float fsh = exp(-ph * 5.) * (.75 + .25 * sin(ph * 50.)); if (uv.y > -.3) c += V * 1.7 * bolt(uv - vec2(bx, 0.), tk) * fsh; c += V * fsh * .1;
      for (int k = 0; k < 3; k++) { float fk = float(k), sp = 1.7 + fk * -.25; vec2 p = uv * vec2(1., 1.) * sp; p.x += uM.x * .05 * (fk + 1.) + fk * 3.7 + uP * .12 * (fk + 1.); float cw = .3, i = floor(p.x / cw), hh = h2(vec2(i, fk + 2.)); p.x = (fract(p.x / cw) - .5) * cw; float gr = -.56 * sp + .06 * fk + .05 * fbm(vec2(uv.x * 5. + fk * 3., fk)); p.x += (hh - .5) * .1; float an = (h2(vec2(i, fk + 8.)) - .5) * .22; vec2 pc = ro2(an) * vec2(p.x, p.y - gr); float m = max(step(p.y, gr + .035 * fbm(vec2(uv.x * 14., fk))), hh > .3 ? col(pc, i, .16 + hh * .42) : 0.); vec3 cc = mix(vec3(.24, .12, .045), vec3(.012, .007, .012), (fk + .3) / 2.3); cc += G * .13 * smoothstep(-.04, .045, pc.x * sign(uO.x + .01)) * (1. - fk * .3) * smoothstep(0., .06, p.y - gr); c = mix(c, cc, m); }
      c += vec3(.9, .5, .2) * smoothstep(-.2, -.55, uv.y) * .16 * fbm(vec2(uv.x * 3. + uT * .1, uv.y * 6.)); return c + mix(G, V * 1.4, ns(uv * 3.)) * embers(uv, .5) * 1.2; }` };

  function mkGL(cv, opt) { let gl = null; try { gl = cv.getContext("webgl", Object.assign({ antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }, opt)); } catch (e) { } if (!gl) return null; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); return gl; }
  function prog(gl, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); p["s" + t] = o; } gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); return p; }
  function ready(gl, p) { if (p.u) return true; if (p.bad) return false; const X = gl.par === undefined ? (gl.par = gl.getExtension("KHR_parallel_shader_compile")) : gl.par; if (X && !gl.getProgramParameter(p, X.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { p.bad = true; if (!gl.isContextLost()) console.warn("décor : " + (gl.getShaderInfoLog(p["s" + gl.FRAGMENT_SHADER]) || gl.getProgramInfoLog(p))); return false; } p.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; p.u[a] = gl.getUniformLocation(p, a); } gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return true; }

  /* ---------- le décor 3D ---------- */
  const stage = (function () {
    const cv = $("#stage"), home = cv.parentNode, LOOK = { codex: 1, qualdi: 2, dieux: 3, realite: 4 }, look = () => list[0] && list[0].y0 || 0; let cur = null, old = null, swapT = 0, host = null, gl = null, P = {}, mode = "", list = [], raf = 0, scale = .72, tm = 0, last = 0, slow = 0, cnt = 0, mx = 0, my = 0, tx = 0, ty = 0, dive = 0, holdE = false, half = false, tick = 0, dead = false;
    function boot() { if (gl || dead) return !!gl; gl = mkGL(cv, { alpha: false }); if (!gl) { dead = true; root.classList.add("nogl"); return false; } gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); return true; }
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); P = {}; cancelAnimationFrame(raf); }); cv.addEventListener("webglcontextrestored", () => { gl = null; if (boot()) kick(); });
    function get(n) { if (!P[n]) { const ks = Object.keys(P); if (ks.length > 18) { const k = ks.find(k => k[1] === ":" && k !== n); if (k) { gl.deleteProgram(P[k]); delete P[k]; } } const em = n.slice(0, 2) === "e:"; P[n] = prog(gl, HEAD + (em ? FXP.src(n.slice(2)) : SC[n].src) + TAIL.replace("TINT", em ? "c3" : SC[n].tint)); } return P[n]; }
    function size() { const W = cv.clientWidth || innerWidth, Hh = cv.clientHeight || innerHeight, cap = Math.sqrt(1.15e6 / (W * Hh)), dp = devicePixelRatio || 1, sty = look() === 1 || look() === 2, k = sty ? Math.min(dp, 2) * Math.min(1, scale * 1.4) : Math.min(dp, 1.25) * scale, s = Math.min(k, cap), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(Hh * s)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); }
    function paint(o, k, p) { const g = get(o.s); if (!ready(gl, g)) { if (!on && !g.bad) setTimeout(() => { if (list.includes(o)) draw(); }, 120); return false; } gl.useProgram(g);
      if (o.c) { const n = performance.now(); if (!o.t0 && !holdE) o.t0 = n; const x = on ? (o.t0 ? clamp((n - o.t0) / 2300, 0, 1) : 0) : 1, w = g.u, v = (a, b) => { if (w[a]) gl.uniform1f(w[a], b); }; v("uE", 1 - Math.pow(1 - x, o.n === 3 || o.n === 2 ? 1.6 : 2.6)); v("uN", o.n); v("uB", o.b); v("uQ", FXP.swing(o.o) ? 1 : 0); v("uZ", o.z || 1.05); ["c1", "c2", "c3"].forEach((a, i) => { if (w[a]) gl.uniform3fv(w[a], o.c[i].map(q => q * (i === 2 ? 1.35 : 1))); }); } const u = g.u, tall = innerWidth < 861; if (u.uY) gl.uniform1f(u.uY, o.k || 0);
      gl.uniform2f(u.uR, cv.width, cv.height); gl.uniform1f(u.uT, tm + 20); if (u.uM) gl.uniform2f(u.uM, mx, my); if (u.uO) gl.uniform2f(u.uO, tall ? 0 : o.x || 0, tall ? (o.ty == null ? o.y || 0 : o.ty) : o.y || 0); if (u.uP) gl.uniform1f(u.uP, p); if (u.uK) gl.uniform1f(u.uK, k); if (u.uV) gl.uniform1f(u.uV, o.v || (o.c ? 2 : 0)); if (u.uD) gl.uniform1f(u.uD, dive); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; }
    function draw() { if (!gl || gl.isContextLost() || !list.length) return; size();
      if (mode === "over") { const R = cv.getBoundingClientRect(); if (R.bottom < 0 || R.top > innerHeight) return; const ok = paint(list[0], 1, clamp(-R.top / Math.max(R.height, 1), 0, 1)); cv.style.opacity = ok ? 1 : 0; return; }
      const vh = innerHeight, w = $("#mondes"); const wt = w ? w.getBoundingClientRect().top : 1e9, k = ease(clamp((vh * .92 - wt) / (vh * .75), 0, 1)); if (k < 1) paint(list[0], 1, clamp(scrollY / vh, 0, 1));
      if (k > 0 && cur) { const n = performance.now(), e = on ? ease(clamp((n - swapT) / 900, 0, 1)) : 1; if (k < 1) paint(cur, k, 0); else { if (e < 1 && old) paint(old, 1, 0); paint(cur, old ? e : 1, 0); } }
      const p = $("#persos"); cv.style.opacity = p ? clamp((p.getBoundingClientRect().top - vh * .1) / (vh * .7), 0, 1) : 1; }
    function frame(t) { raf = requestAnimationFrame(frame); if (document.hidden) return; if (half && (tick ^= 1)) return; const dt = last ? t - last : 16; last = t; if (dt < 300) { tm += Math.min(dt, 50) / 1000; slow += dt; if (++cnt === 40) { const a = slow / cnt; if (a > 23 && scale > .3) scale = Math.max(.3, scale * .8); else if (a > 30 && scale <= .31) half = true; cnt = slow = 0; } } mx += (tx - mx) * .05; my += (ty - my) * .05; draw(); }
    function kick() { cancelAnimationFrame(raf); last = 0; if (!mode || !gl) return; if (on) raf = requestAnimationFrame(frame); else draw(); }
    addEventListener("pointermove", e => { if (e.pointerType === "touch") return; tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    addEventListener("scroll", () => { if (!on && mode) requestAnimationFrame(draw); }, { passive: true }); addEventListener("resize", () => { if (mode && gl) draw(); });
    return { kick, LOOK, pick(o) { if (cur && cur.id === o.id) return; old = cur; cur = o; swapT = performance.now(); if (gl) get(o.s); if (!on && mode) requestAnimationFrame(draw); }, set(m, l, h) { cur = old = null; host = h || home; if (cv.parentNode !== host) host === home ? home.insertBefore(cv, home.firstChild) : host.appendChild(cv); mode = m; list = l || []; root.dataset.stage = m || ""; cv.style.opacity = ""; if (!m) { cancelAnimationFrame(raf); return; } if (!boot()) { root.dataset.stage = ""; mode = ""; return; } get(list[0].s); kick(); if (m === "home") { let d = 500; ["codex", "realite", "qualdi", "dieux"].forEach(q => setTimeout(() => { if (mode === m && gl) get(q); }, d += 350)); } }, dive(v) { dive = v; }, hold(v) { holdE = v; }, at(t) { tm = t; draw(); }, P: () => P };
  })();

  /* ---------- le tunnel entre les univers ---------- */
  const travel = (function () {
    const FS = `precision highp float; uniform vec2 uR, uC; uniform float uT, uA, uB, uZ, uF, uG; uniform vec3 c1, c2, c3;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float n(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mod(i.y, w), b = mod(i.y + 1., w); return mix(mix(h(vec2(i.x, a)), h(vec2(i.x + 1., a)), f.x), mix(h(vec2(i.x, b)), h(vec2(i.x + 1., b)), f.x), f.y); }
      vec3 shard(vec2 p, float w){ vec2 g = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)), c = g + o; c.y = mod(c.y, w); vec2 r = o + vec2(h(c), h(c + 9.)) * .8 + .1 - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h(c + 3.); } else if (d < b) b = d; } return vec3(sqrt(b) - sqrt(a), id, a); }
      vec3 tun(vec2 q){ q += vec2(sin(uT * 1.7), cos(uT * 1.3)) * .05; float r = length(q) + 1e-3, a = atan(q.y, q.x) / 6.28318 + .5, z = .3 / r + uZ; a = fract(a + z * .05);
        float f1 = n(vec2(z * .8, a * 18.), 18.), f2 = n(vec2(z * 1.7 + 9., a * 72.), 72.), f3 = n(vec2(z * .4, a * 110.), 110.), f = smoothstep(.36, 1., f1 * .5 + f2 * .5 + .05); vec3 c = mix(c1 * .12, c1, f); c = mix(c, c2, smoothstep(.5, .85, f) * f1 * 1.3); c += c3 * (pow(f, 5.) * .8 + smoothstep(.72, .97, f3) * smoothstep(.04, .4, r));
        if (uG > .5 && uG < 1.5) { vec3 s = shard(vec2(z * 1.6, a * 12.), 12.); c = c1 * (.1 + .7 * s.y * s.y) + c2 * pow(s.y, 5.) * 1.2 + c3 * smoothstep(.1, .0, s.x) * .9; }
        if (uG > 1.5 && uG < 2.5) { float w = fract(z * .55); float tk = step(.5, fract(a * 48.)) * step(.42, w) * step(w, .58); c = c * .45 + c3 * (exp(-pow((w - .3) * 30., 2.)) + exp(-pow((w - .7) * 30., 2.))) + c2 * tk * step(.45, h(vec2(floor(a * 48.), floor(z * .55)))) * 1.3; }
        if (uG > 2.5) { float k = floor(a * 5.); vec3 P = k < .5 ? vec3(1., .13, .1) : k < 1.5 ? vec3(.42, .38, .95) : k < 2.5 ? vec3(1.2, .8, .3) : k < 3.5 ? vec3(.66, .2, 1.1) : vec3(.2, .55, 1.25); float e = min(fract(a * 5.), 1. - fract(a * 5.)); c = P * (.12 + f * 1.1 + pow(f, 4.)) + vec3(1.5, 1., .4) * exp(-e * 45.) * 1.1; }
        c *= smoothstep(0., .28, r) * (.5 + .8 * smoothstep(.1, .8, r)); return c + c3 * .006 / (r * r + .006); }
      void main(){ vec2 q = (gl_FragCoord.xy - uC) / uR.y; float r = length(q), M = length(max(uC, uR - uC)) / uR.y; vec3 c = (tun(q) + tun(q * .96) + tun(q * .92)) / 3.; c += c3 * uF * (.35 + 1.2 * exp(-r * 2.4));
        float wob = (n(vec2(uT * 3., (atan(q.y, q.x) / 6.28318 + .5) * 14.), 14.) - .5) * .12; float o = M * 1.12; float a = smoothstep(-.02, .1, r + wob - (1. - uA) * o); float R = uB * (o + .1); float b = uB > 0. ? smoothstep(R - .05, R + .02, r + wob * .7) : 1.; float rim = uB > 0. ? exp(-abs(r + wob * .7 - R) * 20.) * (1. - uB) : exp(-abs(r + wob - (1. - uA) * o) * 16.) * (1. - uA) * step(.01, uA);
        a = max(a, smoothstep(.8, 1., uA)); a *= b; c = c / (1. + max(c.r, max(c.g, c.b)) * .35) + c3 * rim * 1.3; a = clamp(max(a, rim * .85), 0., 1.); gl_FragColor = vec4(c * a, a); }`;
    const K = { qualdi: [2, [.36, .2, 1.1], [.95, .75, .4], [1.0, .85, 1.5]], codex: [1, [.62, .012, .03], [1.1, .12, .06], [1.5, .42, .32]], dieux: [0, [.85, .42, .08], [.6, .15, 1.15], [1.5, 1.15, .6]], realite: [3, [1, .7, .3], [1, .8, .4], [1.4, 1.15, .75]], hole: [0, [.3, .05, .95], [1, .3, .95], [1.1, .8, 1.4]] };
    let cv, gl, pr, busy = null;
    function init() { if (cv) return !!gl; cv = $("#warp"); gl = mkGL(cv, { alpha: true, premultipliedAlpha: true }); if (gl) pr = prog(gl, FS); return !!gl; }
    function go(kind, at, cb, leave) {
      if (busy) return false; if (!on || !init() || gl.isContextLost() || !ready(gl, pr)) return false;
      const app = $("#app"), small = app.offsetHeight < 9000, k = K[kind] || K.hole, A = 720, B = leave ? 760 : 620, C = 760, s = Math.min(devicePixelRatio || 1, 1) * (innerWidth > 1500 ? .5 : .62); cv.width = innerWidth * s; cv.height = innerHeight * s; gl.viewport(0, 0, cv.width, cv.height); const ox = at ? at[0] / innerWidth : .5, oy = at ? 1 - at[1] / innerHeight : .5;
      const me = busy = { t0: 0, done: false }; cv.style.display = "block"; root.classList.add("warping"); if (small) { app.style.transformOrigin = `${(at ? at[0] : innerWidth / 2)}px ${scrollY - app.offsetTop + (at ? at[1] : innerHeight / 2)}px`; }
      let sk = 0; const skip = e => { if (e.type === "keydown" && e.key !== "Escape") return; if (me.t0 && performance.now() - me.t0 > 250) sk = 1; };
      addEventListener("pointerdown", skip); addEventListener("keydown", skip);
      function end() { cancelAnimationFrame(me.raf); clearTimeout(me.guard); removeEventListener("pointerdown", skip); removeEventListener("keydown", skip); cv.style.display = "none"; root.classList.remove("warping"); app.style.transform = app.style.opacity = app.style.transformOrigin = ""; stage.dive(0); stage.hold(false); busy = null; }
      function swap() { if (me.done) return; me.done = true; app.style.transform = app.style.opacity = app.style.transformOrigin = ""; stage.dive(0); if (!leave) stage.hold(true); cb(); }
      me.end = end; me.guard = setTimeout(() => { swap(); if (!leave) end(); }, 6000);
      me.raf = requestAnimationFrame(function f(t) { if (!me.t0) me.t0 = t; let e = t - me.t0; if (sk && !me.done) { swap(); if (leave) return; } if (sk) return end();
        const a = clamp(e / A, 0, 1), b = clamp((e - A) / B, 0, 1), c = clamp((e - A - B) / C, 0, 1); if (!me.done) { const x = a * a * a; if (small) { app.style.transform = `scale(${1 + x * .9})`; } app.style.opacity = 1 - ease(a) * .9; stage.dive(x); }
        if (e >= A + (leave ? B : 60)) swap(); if (c > .12) stage.hold(false); if (c >= 1 && !leave) return end();
        const x = ease(b) * .85, u = pr.u; gl.useProgram(pr); gl.uniform2f(u.uR, cv.width, cv.height); const cx = ox + (.5 - ox) * ease(clamp(e / (A + B * .5), 0, 1)), cy = oy + (.5 - oy) * ease(clamp(e / (A + B * .5), 0, 1)); gl.uniform2f(u.uC, cx * cv.width, cy * cv.height); gl.uniform1f(u.uT, e / 1000); gl.uniform1f(u.uA, Math.pow(a, 1.5)); gl.uniform1f(u.uB, leave ? 0 : ease(c)); gl.uniform1f(u.uZ, e / 1000 * 1.6 + Math.pow(e / 1000, 2) * 2.2); gl.uniform1f(u.uF, 1.3 * Math.pow(b, 3) * (1 - c)); gl.uniform1f(u.uG, k[0]); gl.uniform3fv(u.c1, k[1]); gl.uniform3fv(u.c2, k[2]); gl.uniform3fv(u.c3, k[3]); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); me.raf = requestAnimationFrame(f); });
      return true;
    }
    addEventListener("pageshow", e => { if (e.persisted && busy) busy.end(); });
    return { go, init, busy: () => !!busy };
  })();

  /* Chaque monde a son passage : cases d'encre, page qui tourne, clap de cinéma, chargement de jeu */
  const pass = (function () {
    let busy = false; const NAMES = { codex: 7, qualdi: 1, dieux: 2, realite: 0 };
    function go(u, name, cb) { if (busy || !on || !(u in NAMES)) return false; busy = true; const d = document.createElement("div"); d.className = "pass pass-" + u; d.setAttribute("aria-hidden", "true"); let h = ""; if (u === "codex") h = Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join("") + `<b></b>`; else if (u === "qualdi") h = `<i class="pg1"></i><i class="pg2"></i><b></b>`; else if (u === "dieux") h = `<i></i><i></i><b></b>`; else { const c = Math.ceil(innerWidth / 90), r = Math.ceil(innerHeight / 90); d.style.setProperty("--c", c); h = Array.from({ length: c * r }, () => `<i style="--i:${Math.random().toFixed(2)}"></i>`).join("") + `<b></b>`; }
      d.innerHTML = h; d.lastElementChild.textContent = name; document.body.appendChild(d); let st = 0; const T = u === "dieux" ? 1150 : u === "qualdi" ? 950 : 760, OUT = 900; const mid = () => { if (st) return; st = 1; cb(); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("out"))); setTimeout(end, OUT); }, end = () => { if (st === 2) return; if (!st) { st = 1; cb(); } st = 2; busy = false; d.remove(); removeEventListener("keydown", sk); };
      const sk = e => { if (e.key === "Escape") end(); }; setTimeout(mid, T); d.addEventListener("pointerdown", end); addEventListener("keydown", sk); return true; }
    return { go, busy: () => busy };
  })();

  /* Un clic vers un autre univers ou vers la carte : on y tombe */
  const uOf = h => { const u = h.split("-")[0]; return ["realite", "qualdi", "codex", "dieux"].includes(u) ? u : "home"; };
  document.addEventListener("click", e => {
    if (!on || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; const a = e.target.closest && e.target.closest("a[href]"); if (!a || a.target === "_blank") return; const href = a.getAttribute("href"), at = e.clientX || e.clientY ? [e.clientX, e.clientY] : null;
    if (/^carte(-\w+)?\.html/.test(href)) { if (travel.go("hole", at, () => { location.href = href; }, true)) e.preventDefault(); return; }
    if (href[0] !== "#") return; if (travel.busy() || pass.busy()) { e.preventDefault(); return; } const to = uOf(href.slice(1)); if (to === "home" || to === document.body.dataset.u) return; if (pass.go(to, api.name(to), () => { location.hash = href; })) e.preventDefault();
  });

  /* ---------- étincelles ---------- */
  const spark = (function () { let cv, x, P = [], raf = 0, last = 0; function boot() { cv = $("#burst"); x = cv.getContext("2d"); } function run(t) { const f = Math.min(3, last ? (t - last) / 16.7 : 1); last = t; x.clearRect(0, 0, cv.width, cv.height); P = P.filter(p => (p.l -= .016 * f) > 0); for (const p of P) { p.vy += p.g * f; p.vx *= .985; p.x += p.vx * f; p.y += p.vy * f; x.globalAlpha = Math.min(1, p.l * 1.6); x.fillStyle = p.c; if (p.w) { x.save(); x.translate(p.x, p.y); x.rotate(p.a += .12 * f); x.scale(1, Math.cos(p.l * 14 + p.a)); x.fillRect(-p.r * 1.6, -p.r, p.r * 3.2, p.r * 2); x.restore(); } else { x.beginPath(); x.arc(p.x, p.y, p.r * Math.min(1, p.l * 1.5), 0, 7); x.fill(); } } if (P.length) raf = requestAnimationFrame(run); else { raf = 0; last = 0; cv.style.display = "none"; } }
    return (px, py, n, o) => { if (!on) return; if (!cv) boot(); o = o || {}; if (cv.style.display !== "block") { cv.width = innerWidth; cv.height = innerHeight; cv.style.display = "block"; } const cs = getComputedStyle(document.body), C = o.c || [cs.getPropertyValue("--accent").trim(), cs.getPropertyValue("--accent-2").trim(), "#fff"]; for (let i = 0; i < n; i++) { const a = o.up ? -Math.PI / 2 + (Math.random() - .5) * 1.5 : Math.random() * 6.283, s = (Math.random() * .8 + .2) * (o.s || 4); P.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g == null ? .06 : o.g, r: Math.random() * (o.r || 1.8) + .6, l: Math.random() * .6 + (o.l || .4), c: C[i % C.length], w: o.w, a: Math.random() * 6 }); } if (!raf) raf = requestAnimationFrame(run); }; })();
  document.addEventListener("pointerdown", e => { if (on && !travel.busy() && e.target.closest && e.target.closest("a,button")) spark(e.clientX, e.clientY, 9, { s: 2.6, g: .02, l: .15 }); }, { passive: true });

  /* ---------- bruits du récit ---------- */
  const NOISE = [[/^(B+[AO]+U*M+|BU+M+|KAB|FWO|CRA+SH|БУ+М|БА+М|БАБАХ)/, "boom"], [/^(SHLA+[KC]|SCHLA+[KC]|SLASH|SPLO|ШЛЯ+К|ШМЯК|ТШАК)/, "slash"], [/^(CRA+[CK]|KRA+[CK]|КРА+К|ТРЕСК|ХРЯСЬ)/, "crack"], [/^(CLANG|KLANG|DO+NG|GONG|ДО+Н|ЛЯЗГ|КЛАНГ|ДЗ)/, "clang"], [/^(FLASH|BLITZ|ВСПЫШКА)/, "flash"], [/^(PAN|BANG|PUM|PENG|PENG|RATA|TUUU|CRUNCH|KNUSPER|ХРУ+М|ХРУСТ|БАХ|БЭНГ)/, "hit"]];
  let lastFx = 0;
  function noise(p, kind, n) { p.classList.add("go"); if (!on) return; const now = performance.now(); if (now - lastFx < 650 || document.hidden) return; lastFx = now; const r = p.getBoundingClientRect(), inner = $(".inner"), y = r.top + r.height / 2, x = r.left + Math.min(r.width / 2, 120), amp = clamp(4 + n * 1.1, 5, 18);
    const quake = (a, d) => inner && inner.animate(Array.from({ length: 14 }, (_, i) => { const k = 1 - i / 13; return { transform: `translate(${(Math.random() - .5) * 2 * a * k}px,${(Math.random() - .5) * 2 * a * k}px) rotate(${(Math.random() - .5) * a * .05 * k}deg)` }; }).concat({ transform: "none" }), { duration: d });
    const div = (c, st) => { const d = document.createElement("i"); d.className = "fxo " + c; d.setAttribute("aria-hidden", "true"); Object.assign(d.style, st || {}); document.body.appendChild(d); setTimeout(() => d.remove(), 1500); return d; };
    if (kind === "boom") { quake(amp, 420 + n * 40); div("shock", { left: x + "px", top: y + "px" }); spark(x, y, 18 + n * 3, { s: 5 + n * .5 }); } else if (kind === "slash") { quake(4, 220); div("slash", { top: y + "px", "--r": (Math.random() * 14 - 24) + "deg" }); } else if (kind === "clang") { quake(3, 700); div("shock thin", { left: x + "px", top: y + "px" }); spark(x, y, 22, { s: 5, up: true, g: .12 }); } else if (kind === "flash") div("flash"); else if (kind === "hit") quake(6, 260);
    else if (kind === "crack") { quake(5, 260); let s = ""; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.28 + Math.random() * .5, px = 200, py = 200; s += `M${px} ${py}`; for (let j = 0; j < 5; j++) { a += (Math.random() - .5) * 1.1; px += Math.cos(a) * (18 + Math.random() * 28); py += Math.sin(a) * (18 + Math.random() * 28); s += `L${px.toFixed(0)} ${py.toFixed(0)}`; } } div("crack", { left: x + "px", top: y + "px" }).innerHTML = `<svg viewBox="0 0 400 400"><path pathLength="1" d="${s}"/></svg>`; } }

  /* ---------- pages ---------- */
  let ioP = null, ioN = null;
  function letters(h) { if (!h || h.closest(".long") || h.dataset.l) return; const t = h.textContent; if (t.length > 90) return; h.dataset.l = 1; let i = 0; h.innerHTML = t.split(" ").map(w => `<span class="w">${[...w].map(c => `<span class="l" style="--i:${i++}">${c.replace(/&/, "&amp;").replace(/</, "&lt;")}</span>`).join("")}</span>`).join(" "); }
  function count(b) { const t = b.textContent, m = t.match(/\d[\d\s\u00a0\u202f]*/); if (!m) return; const raw = m[0].trimEnd(), v = +raw.replace(/\D/g, ""); if (v < 4) return; const sep = /\s/.test(raw), t0 = performance.now(); (function f(n) { const k = clamp((n - t0) / 1300, 0, 1), x = Math.round(v * (1 - Math.pow(1 - k, 4))); b.textContent = k < 1 ? t.replace(raw, sep ? String(x).replace(/\B(?=(\d{3})+$)/g, "\u00a0") : String(x)) : t; if (k < 1 && b.isConnected) requestAnimationFrame(f); })(t0); }
  function theme(id) { const t = window.FXP && FXP.T[id], b = document.body, h = $("article h1"); b.style.removeProperty("--accent-2"); root.style.setProperty("--pc", t && t.h || "var(--accent)"); if (t && t.h && (b.dataset.u === "dieux" || b.dataset.u === "realite")) b.style.setProperty("--accent-2", t.h); const tt = h && $(".tt", h) || h; if (h && (tt.textContent.length > 34 || /\S{15,}/.test(tt.textContent))) h.classList.add("lg"); if (t && h) h.classList.add("lt-" + t.l); b.dataset.t = t ? t.l : ""; return t ? Object.assign({}, t) : null; }
  function page() {
    if (ioP) ioP.disconnect(); if (ioN) ioN.disconnect(); const u = document.body.dataset.u, todo = []; let side = 0, was = false; nav();
    ioP = new IntersectionObserver(es => { let i = 0; es.forEach(e => { if (!e.isIntersecting) return; ioP.unobserve(e.target); const t = e.target; if (!on) return; t.style.setProperty("--d", Math.min(i++, 10) * 45 + "ms"); t.classList.add("in"); if (t.classList.contains("fact")) count(t.firstElementChild); }); }, { rootMargin: "0px" });
    ioN = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ioN.unobserve(e.target); noise(e.target, e.target.dataset.n, +e.target.dataset.a); } }), { rootMargin: "-12% 0px -28% 0px" });
    if (u !== "home" && on) letters($("article h1 .tt") || $("article h1"));
    $$(".content > *, .fact, .cards a, .chaps li, .notice, .ogroup h2, .quizcard, .pager, .comments, .perso, .vol,  .qz .lv button, .qz .opts button, .lockbox").forEach(el => { if (el.parentElement.classList.contains("content") && el.tagName === "P") { const t = el.textContent.trim(); if (!el.dataset.k) { el.dataset.k = 1; if (/^[—–]\s?/.test(t)) { el.classList.add("dlg"); side ^= 1; if (side) el.classList.add("r"); if (u === "codex") { const f = el.firstChild; if (f && f.nodeType === 3) f.nodeValue = f.nodeValue.replace(/^\s*[—–]\s*/, ""); } } else if (/^[«“„"].*[»”"“]\.?$/.test(t)) el.classList.add("vox"); }
      if (/^(\.\.\.|…)$/.test(t)) el.classList.add("dots"); else if (t.length < 40 && t === t.toUpperCase() && /^[A-ZА-ЯЁ]{3,}[\s.!…]*$/.test(t)) { const k = NOISE.find(n => n[0].test(t)); if (k) { el.classList.add("sfx", k[1]); el.dataset.n = k[1]; el.dataset.a = t.length; ioN.observe(el); return; } } else if (t.length > 6 && /!/.test(t)) { const L = t.replace(/[^A-Za-zÀ-ÖØ-öø-ÿА-яЁё]/g, ""); if (L.length > 4 && L.replace(/[^A-ZÀ-ÖØ-ÞА-ЯЁ]/g, "").length / L.length > .8) el.classList.add("shout"); } } todo.push(el); });
    /* ce qui est déjà à l'écran part tout de suite, le reste à l'arrivée */
    const rs = todo.map(el => el.getBoundingClientRect().top); let i = 0; todo.forEach((el, n) => { if (on && rs[n] < innerHeight) { el.style.setProperty("--d", Math.min(i++, 14) * 45 + "ms"); el.classList.add("in"); if (el.classList.contains("fact")) count(el.firstElementChild); } else ioP.observe(el); });
  }
  function nav() { root.style.setProperty("--hh", $("header.top").offsetHeight + "px"); }
  addEventListener("resize", nav); if (document.fonts && document.fonts.ready) document.fonts.ready.then(nav);

  /* cartes qui s'inclinent sous la souris */
  let tilt = null; document.addEventListener("pointermove", e => { if (!on || e.pointerType === "touch") return; const c = e.target.closest && e.target.closest(".cards a, .perso, .vol, .quizcard"); if (tilt && tilt !== c) { tilt.style.removeProperty("--rx"); tilt.style.removeProperty("--ry"); } tilt = c; if (!c) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = r.width < 260 ? 13 : 4; c.style.setProperty("--ry", (x - .5) * k + "deg"); c.style.setProperty("--rx", (.5 - y) * k + "deg"); c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%"); }, { passive: true });

  let sy = 0; addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - sy) > 8) { root.classList.toggle("hd-off", y > sy && y > 160 && !document.body.classList.contains("toc-open") && !document.body.classList.contains("menu-open") && $("#bgPanel").hidden); sy = y; } }, { passive: true });
  /* titre de l'accueil avalé par le trou noir au défilement */
  addEventListener("scroll", () => { const h = $(".ecran .txt"); if (!h || !on) return; const k = clamp(scrollY / (innerHeight * .8), 0, 1); h.style.transform = k ? `scale(${1 - k * .75}) rotate(${-k * k * 14}deg)` : ""; h.style.opacity = 1 - k * k; }, { passive: true });

  function toggle() { on = !on; mem.set("fx", on ? "1" : "0"); root.classList.toggle("fx", on); if (!on) { const h = $(".ecran .txt"); if (h) h.style.transform = h.style.opacity = ""; } stage.kick(); page(); return on; }
  setTimeout(() => { if (on) travel.init(); }, 1200);
  const api = { name: u => u, stage, travel, page, theme, toggle, on: () => on, spark, hit(el, ok) { if (!on || !el) return; const r = el.getBoundingClientRect(); if (ok) spark(r.left + r.width / 2, r.top + r.height / 2, 46, { s: 7, c: ["#4caf7a", "#ffe08a", "#fff"] }); else el.animate([0, -9, 8, -6, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 420 }); }, party(k) { if (k < .5) return; for (let i = 0; i < 4 + k * 6; i++) setTimeout(() => spark(innerWidth * (.15 + Math.random() * .7), innerHeight * (.25 + Math.random() * .3), 34, { s: 8, w: 1, r: 4, l: .9, c: ["#d6323f", "#d9b45b", "#b9a4ff", "#4bb3d6", "#fff"] }), i * 190); } };
  return api;
})();
