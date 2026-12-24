/* Fonds en relief : chaque décor est une petite scène 3D calculée en direct par la carte graphique */
window.F3D = (function () {
  "use strict";
  const HEAD = `precision highp float;
    uniform vec2 uR, uM; uniform float uT, uL, uSd, uV, uH; uniform vec3 uA, uB, uC; uniform vec4 uN, uL2; uniform vec4 uG[5]; uniform vec3 uGa[5], uGb[5];
    #define TAU 6.2831853
    float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
    float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float h3(vec3 p){ p = fract(p * .3183099 + vec3(.71, .113, .419)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
    float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(h3(i), h3(i + e.yxx), f.x), mix(h3(i + e.xyx), h3(i + e.yyx), f.x), f.y), mix(mix(h3(i + e.xxy), h3(i + e.yxy), f.x), mix(h3(i + e.xyy), h3(i + e.yyy), f.x), f.y), f.z); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ns(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
    float fb3(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * n3(p); p = p.yzx * 2.03 + 1.7; a *= .5; } return s; }
    mat2 ro2(float a){ float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
    float stars(vec2 p, float d){ vec2 i = floor(p), f = fract(p) - .5; float r = h2(i); if (r > d) return 0.; vec2 o = (vec2(h2(i + 3.1), h2(i + 7.7)) - .5) * .7; float l = length(f - o); return smoothstep(.09, 0., l) * (.45 + .55 * sin(uT * (1. + 3. * r / d) + r * 900.)); }
    float sf(vec2 q){ return stars(q * 17. + uM * .6, .16) + .55 * stars(q * 34. + uM * .3 + 9., .14); }
    float embers(vec2 p, float sp){ float s = 0.; for (int k = 0; k < 3; k++) { float fk = float(k), sc = 5. + fk * 4.; vec2 q = p * sc; q.y -= uT * sp * (1. + fk * .35); q.x += sin(uT * .5 + q.y * .7 + fk * 2.) * .35; vec2 i = floor(q), f = fract(q) - .5; float r = h2(i + fk * 17.); if (r < .16) { vec2 o = (vec2(h2(i + 1.3), h2(i + 5.9)) - .5) * .6; float l = length(f - o); s += (.012 / (l * l * 14. + .012)) * smoothstep(.5, .1, l) * (.6 + .4 * sin(uT * 4. + r * 200.)); } } return s; }
    vec3 hot(vec3 c){ return mix(c, vec3(1.), .55); }
    /* lune : cratères en relief, lumière rasante */
    float crat(vec3 p){ float s = 0., a = 1.; for (int k = 0; k < 3; k++) { vec3 i = floor(p), f = fract(p); float m = 9.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec3 o = vec3(float(x), float(y), 0.); vec3 r = o + .5 + .35 * (vec3(h3(i + o), h3(i + o + 4.), .5) - .5) * 2. - vec3(f.xy, .5); m = min(m, length(r) / (.25 + .3 * h3(i + o + 9.))); } s += a * (smoothstep(.75, .95, m) - .45 * smoothstep(.95, 1.35, m)); p = p * 2.2 + 3.; a *= .5; } return s; }
    vec4 moon(vec2 q, vec2 o, float R, vec3 col){ vec2 p = (q - o) / R; float r = length(p); vec3 g = col * (.05 / (r * r * .35 + .12) + .16 * exp(-max(r - 1., 0.) * 1.3)); if (r > 1.) return vec4(g, 0.);
      vec3 n = vec3(p, sqrt(1. - r * r)); vec3 s = n; s.xz *= ro2(uT * .01 + 1.); vec2 u = vec2(atan(s.x, s.z), asin(s.y)) * 3.; float e = .03, h0 = crat(vec3(u, 1.)), hx = crat(vec3(u + vec2(e, 0.), 1.)), hy = crat(vec3(u + vec2(0., e), 1.)); vec3 b = normalize(n + vec3(h0 - hx, h0 - hy, 0.) * 1.4); float l = max(dot(b, normalize(vec3(-.55, .5, .6))), 0.);
      vec3 c = mix(col, vec3(1., .98, .94), .35) * (.05 + l * (.95 + .9 * (fbm(u * .9 + 7.) - .25))) * (.85 + .15 * h0); return vec4(mix(c, g, smoothstep(.97, 1., r)), smoothstep(1., .98, r)); }
    vec3 soleil(vec2 q, vec2 o, float R, vec3 a, vec3 b){ vec2 p = (q - o) / R; float r = length(p); vec2 d = p / max(r, .001); vec3 c = a * (.35 * exp(-max(r - 1., 0.) * 1.5) + .05 / (r * r * .1 + .1)) ; float st = n3(vec3(d * 5., r * .5 - uT * .12)); c += a * st * st * exp(-max(r - 1., 0.) * 1.8) * .8;
      if (r < 1.) { vec3 n = vec3(p, sqrt(1. - r * r)); vec3 s = n; s.xz *= ro2(uT * .04); float w = fb3(s * 4. + uT * .05); float g = fb3(s * 13. + w * 5. + vec3(0., uT * .16, 0.)) * .6 + fb3(s * 5. + w * 2. - uT * .06) * .5; float sp = smoothstep(.33, .24, fb3(s * 2.6 + 11.)); vec3 k = mix(a * .75, mix(hot(a), hot(b), .4) * 1.55, smoothstep(.28, .74, g)); k *= (.55 + .6 * n.z) * (1. - .65 * sp); c = mix(c, k, smoothstep(1., .975, r)); c += hot(a) * pow(1. - n.z, 4.) * .7 * smoothstep(1., .9, r); } return c; }
    vec3 nuit(vec2 q){ float n = fbm(q * 1.6 + uSd + uT * .006), m = fbm(q * 2.7 - uSd + n * 1.5); return uC * (.10 + .5 * pow(n, 3.) * 1.6) + uA * pow(m, 4.) * .9; }
  `;
  const TAIL = `
    void main(){ vec2 q = (gl_FragCoord.xy - .5 * uR) / uR.y; vec3 c = max(scene(q), 0.); c = c / (1. + max(c.r, max(c.g, c.b)) * .42);
      float x = abs(gl_FragCoord.x / uR.x - .52); float sX = gl_FragCoord.x / uR.x; c *= uR.x > uR.y * 1.1 ? (1. - uL * smoothstep(.44, .16, x)) * (1. - step(.5, uL) * .62 * smoothstep(.27, .19, sX)) : 1. - uL * .95; c += (h2(gl_FragCoord.xy + fract(uT)) - .5) * .016; gl_FragColor = vec4(c, 1.); }`;
  const SC = {};

  SC.galaxie = `
    vec3 scene(vec2 q){ vec3 c = nuit(q) * .55 + vec3(.95, .93, 1.1) * sf(q); vec2 g = (q - uN.xy) / (uN.z * 1.75); g *= ro2(.2);
      float el = .62 + uM.y * .2 + sin(uT * .05) * .07, az = uM.x * .3; vec3 ro = 3.2 * vec3(sin(az) * cos(el), sin(el), -cos(az) * cos(el)), f = -normalize(ro), r = normalize(cross(vec3(0., 1., 0.), f)), u = cross(f, r), rd = normalize(f * 3.2 + g.x * r + g.y * u);
      float H = .16, t0 = (H - ro.y) / rd.y, t1 = (-H - ro.y) / rd.y; float dt = (t1 - t0) / 40., t = t0 + dt * h2(gl_FragCoord.xy); float T = 1.; vec3 e = vec3(0.); float w = uT * .05; 
      for (int i = 0; i < 40; i++) { vec3 p = ro + rd * t; t += dt; float R = length(p.xz); if (R > 1.3) continue; vec3 s = p; s.xz *= ro2(w); float lr = log(R + .05); float ph = 2. * atan(s.z, s.x) - lr * 5.6; vec3 sw = vec3(s.xz * ro2(lr * 2.6), s.y).xzy; float n = fb3(sw * vec3(9., 14., 9.) + 3.), n2 = fb3(sw * vec3(22., 24., 22.) + 9.), y = abs(p.y); ph += (n - .47) * 2.2; float ar = pow(.5 + .5 * cos(ph), 3.);
        float d = exp(-y / (.016 + .016 * R)) * smoothstep(1.25, .35, R) * smoothstep(.02, .2, R) * (.13 * smoothstep(.3, .7, n2) + ar * smoothstep(.25, .75, n * .6 + n2 * .45) * 3.2); float b = exp(-(R * R + p.y * p.y * 2.2) * 95.) * 3.2 + exp(-R * 8.5 - y * 26.) * .85;
        float du = exp(-y / .012) * pow(.5 + .5 * cos(ph + 1.25), 4.) * smoothstep(.36, .62, n2) * smoothstep(.07, .2, R) * smoothstep(1.15, .5, R) * 60.;
        vec3 k = mix(vec3(1.25, .95, .7), mix(uA, vec3(.38, .55, 1.4), .5) * 1.3, smoothstep(.08, .42, R)); k = mix(k, vec3(1.7, .35, .75), smoothstep(.54, .68, n2) * ar * smoothstep(.15, .35, R) * .8);
        e += T * (k * d * 9. + vec3(1.3, 1.02, .74) * b * 5.) * dt; T *= exp(-(du + d * 2.) * dt); }
      float tp = -ro.y / rd.y; vec2 s = (ro + rd * tp).xz * ro2(w); float R = length(s), ph = 2. * atan(s.y, s.x) - log(R + .05) * 5.6; float ar = .15 + .85 * pow(.5 + .5 * cos(ph), 2.); float st = stars(s * 40., .36) + stars(s * 75. + 5., .3) * .8; 
      return c * T + e + mix(vec3(.7, .82, 1.4), vec3(1.25, 1., .8), h2(floor(s * 40.))) * st * ar * smoothstep(1.25, .3, R) * 1.2 * mix(1., T, .6); }`;

  SC.eclipse = `
    vec3 scene(vec2 q){ vec3 c = nuit(q) * .8 + sf(q) * .8; vec2 p = (q - uN.xy) / uN.z; float r = length(p); vec2 d = p / max(r, .001); float o = max(r - 1., 0.);
      float fl = fbm(p * 1.3 + uT * .03) - .5; vec2 dd = d * ro2(fl * .35 * o + uT * .012); float ry = pow(n3(vec3(dd * 3.2, 4. - uT * .03)), 2.) * 1.7, fi = n3(vec3(dd * 14., o * .35 - uT * .05)), f2 = n3(vec3(dd * 34., o * .5 - uT * .07));
      float co = exp(-o * (2.6 - 1.5 * ry)) * (.35 + .9 * ry) * (.45 + .6 * fi + .35 * f2) + exp(-o * 9.) * 1.1; vec3 k = mix(uA, vec3(1.), .35 * exp(-o * 3.)); 
      if (r > 1.) { c = c * (1. - exp(-o * 2.) * .8) + k * co * 1.5; float pr = smoothstep(.50, .78, fb3(vec3(d * 5., o * 7. - uT * .1))) * exp(-o * 13.); c += vec3(1.7, .3, .25) * pr * 1.8; }
      else { vec3 n = vec3(p, sqrt(1. - r * r)); c = vec3(.004, .003, .007) + uA * .018 * fbm(n.xy * 3. + 5.) * n.z; }
      c += hot(uB) * exp(-abs(r - 1.) * 60.) * 1.1; float a = uT * .13 + 2.2; vec2 dp = vec2(cos(a), sin(a)); float l = length(p - dp * 1.01), am = .55 + .45 * sin(uT * .6); c += hot(uB) * am * (.018 / (l * l + .008) + .012 / (abs(dot(p - dp, vec2(-dp.y, dp.x))) * 3. + .02) * exp(-l * 2.4)); return c; }`;

  SC.soleil = `
    vec3 scene(vec2 q){ vec3 c = nuit(q) * .9 + sf(q) * .5; c += soleil(q, uN.xy, uN.z, uA, uB); if (uL2.z > 0.) c += soleil(q, uL2.xy, uL2.z, uA, uB) * .75;
      float n = fbm(q * vec2(1.4, 5.) + vec2(uT * .03, uSd)); c += uA * pow(n, 3.) * .5 * exp(-length(q - uN.xy) * 1.4); return c; }`;

  SC.planetes = `
    vec3 scene(vec2 q){ vec3 c = nuit(q) + sf(q); vec3 L = normalize(vec3(-.62, .5, .5));
      for (int i = 0; i < 5; i++) { vec4 g = uG[i]; if (g.z <= 0.) continue; float fi = float(i); vec2 p = (q - g.xy - uM * .02 * (1. + g.z * 6.)) / g.z; float r = length(p); vec3 a = uGa[i], b = uGb[i]; float ty = mod(fi + floor(uSd * 7.), 4.);
        vec3 at = mix(a, vec3(.5, .7, 1.2), .3); if (r > 1. && r < 2.2) c += at * exp(-(r - 1.) * 9.) * .75 * (.25 + .75 * smoothstep(-.7, .8, dot(p / r, L.xy)));
        float rg = 0.; vec2 w = p * ro2(.32); vec2 rr = vec2(w.x, w.y * 3.6); float R = length(rr); if (g.w > .5 && R > 1.35 && R < 2.35) { float bd = .35 + .65 * n3(vec3(R * 16., 1., fi)); bd *= smoothstep(1.35, 1.42, R) * smoothstep(2.35, 2.2, R) * (1. - .85 * smoothstep(.035, 0., abs(R - 1.95))); float sh = 1. - .85 * step(length(vec2(w.x - .8 * L.y, w.y * 1.)), 1.) * step(0., w.x); rg = bd * sh; }
        bool fr = w.y < 0.; if (!fr) c = mix(c, hot(b) * .75, rg * .8);
        if (r < 1.) { vec3 n = vec3(p, sqrt(1. - r * r)); vec3 s = n; s.xy *= ro2(.35); s.xz *= ro2(uT * .05 + fi * 2.); float df = dot(n, L), li = smoothstep(-.12, .55, df); vec3 k;
          if (ty < 1.) { float h = fb3(s * 2.6 + fi * 7.), h2_ = fb3(s * 9. + 3.); k = mix(a * .32, mix(a, b, h2_) * 1.05, smoothstep(.42, .56, h)); float sea = 1. - smoothstep(.42, .47, h); k += sea * pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 22.) * vec3(.9); }
          else if (ty < 2.) { float wv = fb3(s * vec3(2., 5., 2.) + vec3(uT * .03, 0., 0.)); float bd = n3(vec3(1., s.y * 9. + wv * 3.2, fi)); k = mix(a * .55, hot(b) * .85, bd); float sp = length((s - normalize(vec3(.7, -.35, .6))) * vec3(1., 2., 1.)); k = mix(k, b * 1.4, smoothstep(.34, .2, sp)); }
          else if (ty < 3.) { float h = abs(fb3(s * 3.4 + fi) - .47); k = a * (.16 + .32 * fb3(s * 8.)); float cr = smoothstep(.045, .0, h); k += hot(b) * cr * 1.1 * (.7 + .3 * sin(uT + h * 40.)) / max(li, .3); }
          else { float h = fb3(s * 4.), e = fb3((s + vec3(.03, .03, 0.)) * 4.); k = mix(a, b, h) * (.65 + 5. * (h - e)); k = mix(k, vec3(1.), smoothstep(.78, .9, abs(s.y)) * .7); }
          float cl = smoothstep(.52, .78, fb3(s * 3.2 + vec3(uT * .02, 4., uT * .012))); if (ty < 1. || ty > 2.9) k = mix(k, vec3(.95), cl * .7); vec3 sc = k * li + a * .012; sc += at * pow(1. - n.z, 3.2) * (.12 + 1.1 * li); c = mix(c, sc, smoothstep(1., .985, r)); }
        if (fr) c = mix(c, hot(b) * .75, rg * .85); }
      return c; }`;

  SC.lune = `
    vec3 scene(vec2 q){ vec3 c = nuit(q) * .9 + sf(q) * .9; vec4 m = moon(q, uN.xy, uN.z, mix(uA, vec3(1.), .25)); c = mix(c + m.rgb, m.rgb, m.a); vec2 d = q - uN.xy; float l = exp(-length(d) * 1.9);
      for (int i = 0; i < 3; i++) { float fi = float(i); vec2 p = q * vec2(1.1, 2.6) * (1. + fi * .35) + vec2(uT * (.018 + .012 * fi), fi * 5. + uSd); float n = fbm(p + fbm(p * 1.7) * .7), e = fbm(p + normalize(d + .001) * vec2(1., -1.) * .0 + vec2(-d.x, -d.y) * .16 + fbm(p * 1.7) * .7); float k = smoothstep(.5, .85, n); c = mix(c, uC * .12 + mix(uA, vec3(1.), .2) * (l * .75 * clamp(.5 + (n - e) * 5., 0., 1.) + .03), k * .62); } return c; }`;

  SC.ocean = `
    float wv(vec2 p, float n){ float a = 1., s = 0., w = 0., f = 1., t = uT * .85, g = 0.; for (int i = 0; i < 14; i++) { if (float(i) >= n) break; vec2 d = vec2(sin(g), cos(g)); float x = dot(d, p) * f + t * (1. + float(i) * .09), v = exp(sin(x) - 1.); p += d * v * -cos(x) * a * .36; s += v * a; w += a; a *= .81; f *= 1.19; g += 1232.4; } return s / w; }
    vec3 ciel(vec3 d, bool refl){ vec2 q = vec2(d.x, d.y) / max(d.z, .2) * 1.25; float y = max(d.y, 0.); vec3 c = mix(uC * .75 + uA * .22, uC * .14, smoothstep(0., .55, y)); vec2 cp = d.xz / (y + .16); float n = fbm(cp * .55 + uT * .012 + uSd), m = fbm(cp * .55 + .12 + uSd + uT * .012); vec2 lp = uL2.xy; vec2 a = q - vec2(lp.x, lp.y - uH); float l = length(a); float cv = smoothstep(.42, .8, n);
      if (!refl) c += sf(q) * smoothstep(.05, .3, y) * (1. - cv); vec3 lc = uB; if (uL2.z > 0.) { if (uV > .5) c += soleil(q, vec2(lp.x, lp.y - uH), uL2.z, uB, uB); else { vec4 mo = moon(q, vec2(lp.x, lp.y - uH), uL2.z, mix(uB, vec3(1.), .3)); c = mix(c + mo.rgb, mo.rgb, mo.a); } } else c += lc * .35 * exp(-l * 3.);
      c = mix(c, uC * .2 + lc * (.05 + .55 * exp(-l * 2.2)) * clamp(.55 + (n - m) * 4., 0., 1.3), cv * .75); return c; }
    vec3 scene(vec2 q){ vec3 d = normalize(vec3(q.x, q.y - uH, 1.25)); if (d.y > -.002) return ciel(normalize(vec3(d.x, max(d.y, 0.), d.z)), false);
      vec3 o = vec3(uM.x * .6, 1.55 + .1 * sin(uT * .5), uT * .35); float t = -(o.y - .95) / d.y; float te = -o.y / d.y; for (int i = 0; i < 11; i++) { vec3 p = o + d * t; float hh = wv(p.xz * .75, 6.) * .95; if (p.y < hh || t > te) break; t += max((p.y - hh) * .9, .012 * t); }
      vec3 p = o + d * t; float e = .012 + t * .004; float n0 = wv(p.xz * .75, 11.); vec3 n = normalize(vec3(n0 - wv((p.xz + vec2(e, 0.)) * .75, 11.), e * 1.15, n0 - wv((p.xz + vec2(0., e)) * .75, 11.))); n = normalize(mix(n, vec3(0., 1., 0.), .85 * min(1., sqrt(t * .012) * 1.1)));
      float F = .04 + .96 * pow(1. - max(dot(-n, d), 0.), 5.); vec3 r = reflect(d, n); r.y = abs(r.y); vec3 c = ciel(r, true) * F; vec3 sc = uA * (.05 + .34 * pow(n0, 3.)) + uC * .05; c += sc; vec2 lq = vec2(uL2.x, max(uL2.y - uH, .03)); vec3 ld = normalize(vec3(lq, 1.25)); c += hot(uB) * pow(max(dot(r, ld), 0.), 260.) * 2.6 + uB * pow(max(dot(r, ld), 0.), 26.) * .3;
      float fo = smoothstep(.80, .97, n0) * exp(-t * .10); c += fo * .28 * hot(uA); vec3 hz = ciel(normalize(vec3(d.x, 0.005, d.z)), true); return mix(c, hz, 1. - exp(-t * .022)); }`;

  SC.lave = `
    vec3 vo(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; float id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); float h = h2(i + o); vec2 r = o + .5 + .42 * sin(uT * .22 + TAU * vec2(h, h2(i + o + 5.))) - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = h; } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b), id); }
    float ri(float x, float s){ return fbm(vec2(x * 1.3 + s, s)) * .34 + abs(ns(vec2(x * 3.2, s * 3.)) - .5) * .12; }
    vec3 scene(vec2 q){ float hz = uH; vec3 fire = mix(uA, vec3(1.3, .42, .08), .35), hotc = mix(uB, vec3(1.7, .95, .35), .55); vec3 c;
      if (q.y > hz) { float y = q.y - hz; float n = fbm(q * vec2(1.6, 2.4) + vec2(uT * .02, -uT * .05)), m = fbm(q * 3. + n * 2. - vec2(0., uT * .09)); c = mix(fire * .95, uC * .1, smoothstep(0., .6, y)) * (.35 + .9 * m) ; c += fire * pow(m, 4.) * 2.2 * exp(-y * 2.);
        for (int k = 0; k < 3; k++) { float fk = float(k); float x = q.x * (1. - fk * .16) + uM.x * .02 * fk + fk * 3.; float t = ri(x, 3. + fk * 4. + uSd) * (1. - fk * .28) - .02; float s = smoothstep(.004, -.004, y - t); vec3 r = mix(fire * .34, vec3(.02, .008, .008), .35 + fk * .3) + fire * .5 * exp(-y * 15.); c = mix(c, r, s); }
        float fx = q.x * 7.; float f1 = fbm(vec2(fx, y * 5. - uT * 1.5) + fbm(vec2(fx * .7, y * 4. - uT)) * 1.2); c += hotc * smoothstep(.34, 1., f1 * 1.55 - y * 5.5) * 1.3; }
      else { float t = .42 / (hz - q.y + .012); vec2 p = vec2(q.x * t * 1.15 + uM.x * .3, t + uT * .10); p += (fbm(p * .7 + uT * .03) - .5) * 1.3; vec3 v = vo(p * 1.05), w = vo(p * 2.9 + 7.); float e = v.y - v.x, e2 = w.y - w.x; float cr = smoothstep(.26, .0, e) + .45 * smoothstep(.14, 0., e2) * smoothstep(.6, .1, e); float pu = .72 + .28 * sin(uT * 1.1 + v.z * 20.); vec3 ro = vec3(.035, .016, .014) * (.5 + 1.3 * fbm(p * 7.)) + fire * .05 * fbm(p * 3.);
        c = ro + mix(fire, hotc, pow(cr, 1.7)) * cr * pu * 1.5; c = mix(c, fire * 1.05, 1. - exp(-max(t - 1.2, 0.) * .11)); }
      c += hotc * embers(q, .8) * .9; return c; }`;

  SC.nuages = `
    float den(vec3 p){ vec3 s = p * vec3(.62, .95, .62) + vec3(uT * .05, 0., uT * .17); float b = n3(s * .55 + 3.); float n = fb3(s + b * .8); float h = p.y + 1.25; return clamp((n * .75 + b * .42 - .47 - max(h, 0.) * .33 + max(-h, 0.) * .5) * 5., 0., 1.); }
    vec3 scene(vec2 q){ vec3 d = normalize(vec3(q.x + uM.x * .06, q.y - .10 + uM.y * .04, 1.15)), L = normalize(vec3(uL2.x * .9, uL2.y * .8 + .12, 1.)); float sd = max(dot(d, L), 0.); vec3 lc = mix(uB, vec3(1.), .3); float dk = uV > .5 ? .35 : 1.;
      vec3 sky = mix(uA * .42 + uC * .3, uC * .20, smoothstep(-.05, .5, d.y)) * mix(1., dk, .7); sky += lc * (pow(sd, 6.) * .20 + pow(sd, 60.) * .45 + pow(sd, 900.) * 1.6) * dk; sky += sf(q) * smoothstep(.10, .4, d.y) * .7; vec2 cp = d.xz / (abs(d.y) + .25); sky = mix(sky, lc * .42 * dk, smoothstep(.5, .95, fbm(cp * vec2(.6, 1.6) + uT * .015)) * .4 * smoothstep(0., .25, d.y));
      float T = 1.; vec3 c = vec3(0.); float t = (d.y < 0. ? max(.7, -.32 / d.y) : .7); t += (.10 + t * .03) * h2(gl_FragCoord.xy); float fl = 0.; vec3 lp = vec3(0.); if (uV > .5) { float k = floor(uT * .45), f = fract(uT * .45); fl = step(.35, h1(k)) * exp(-f * 7.) * (.6 + .4 * sin(f * 60.)); lp = vec3((h1(k + 2.) - .5) * 8., -1.2, 4.5 + 5. * h1(k + 5.)); }
      for (int i = 0; i < 54; i++) { if (T < .03 || t > 26.) break; vec3 p = d * t; float st = .10 + t * .042; if (p.y > .55 && d.y > 0.) break; float a = den(p); if (a > .01) { float b = den(p + L * .28), b2 = den(p + L * .8 + vec3(0., .12, 0.)); float li = exp(-(b * 1.1 + b2 * 1.3)); float ed = pow(1. - a, 2.) * pow(sd, 3.); vec3 k = mix(uC * .16 + uA * .10, lc * 1.45, li) + lc * ed * .7; k *= .35 + .65 * smoothstep(-2.3, -.7, p.y); if (uV > .5) k = k * .32 + hot(uB) * fl * 6. * exp(-length(p - lp) * .8); k = mix(k, sky, 1. - exp(-t * .045)); float al = 1. - exp(-a * st * 6.); c += T * al * k; T *= 1. - al; } t += st; }
      c += T * sky; return c + lc * pow(sd, 5.) * .08 * dk; }`;

  SC.aurore = `
    vec3 ciel(vec2 q){ vec3 d = normalize(vec3(q.x, q.y + .32, 1.05)); vec3 c = mix(uC * .28 + uA * .05, uC * .10, smoothstep(0., .8, d.y)) + sf(q) * .9; if (uL2.z > 0.) { vec4 m = moon(q, uL2.xy, uL2.z, mix(uB, vec3(1.), .4)); c = mix(c + m.rgb * .8, m.rgb, m.a); }
      if (d.y > .02) { vec3 s = vec3(0.), av = vec3(0.); float am = uV; float j = h2(gl_FragCoord.xy); for (int i = 0; i < 34; i++) { float fi = float(i) + j; float pt = (.85 + pow(fi, 1.35) * .0042) / (d.y * 1.6 + .35); vec2 p = d.xz * pt * 2.4; p += vec2(uT * .012, uSd); float w = ns(p * .8 + uT * .035) * 2.4; float x = p.x * 1.15 + w + sin(p.y * .9 + uT * .05) * .8; float cu = pow(1. - abs(fract(x * .55) * 2. - 1.), 9.); cu *= .35 + .9 * ns(vec2(x * .5 + p.x * 7., p.y * 1.4 + uT * .3)); cu *= smoothstep(.25, .7, ns(p * .42 + 7. - uT * .02));
          vec3 k = mix(mix(uA, vec3(.2, 1.1, .6), .45), mix(uB, vec3(.8, .25, 1.1), .45), smoothstep(4., 26., fi)); av = mix(av, k * cu, .5); s += av * exp(-fi * .062) * smoothstep(0., 4., fi); } c += s * am * .42 * smoothstep(.02, .3, d.y); }
      return c; }
    float ri(float x, float s, float f){ float r = 0., a = .5; vec2 p = vec2(x * f + s * 9., s * 4.3); for (int i = 0; i < 6; i++) { float n = 1. - abs(ns(p) * 2. - 1.); r += a * n * n; p = mat2(1.7, .3, -.3, 1.7) * p + 3.; a *= .5; } return r; }
    vec3 mont(vec2 q, float wl){ vec3 c = ciel(q); vec3 fog = uC * .26 + mix(uA, vec3(.2, .7, .75), .3) * .17; vec3 li = mix(uB, vec3(.9, 1., 1.1), .5); for (int k = 0; k < 4; k++) { float fk = float(k), sc = 1.15 + fk * .6; float x = q.x + uM.x * .012 * fk + uSd * 3. + uT * .0012 * fk; float am = .34 - fk * .055, b = wl + .20 - fk * .062; float t = b + (ri(x, fk + 1., sc) - .42) * am; float dp = t - q.y; if (dp > 0.) { vec2 w = vec2(x * sc * 1.0, q.y * 2.6 + fk * 5.) * 3.; float n = fbm(w + vec2(dp * 6., 0.)), m = fbm(w + vec2(dp * 6. + .16, .10)); float l = clamp(.5 + (n - m) * 5.5, 0., 1.); float sn = smoothstep(.17, .01, dp + (n - .5) * .16) * (1. - fk * .16); vec3 r = uC * .05 * l + li * sn * (.05 + .30 * l); r = mix(r, fog, clamp(.66 - fk * .21 + smoothstep(.02, .22, dp) * (.4 - fk * .08), 0., .92)); c = mix(c, r, smoothstep(0., .003, dp)); } } return c; }
    vec3 scene(vec2 q){ float wl = uH; if (q.y > wl) return mont(q, wl); float dp = wl - q.y; vec2 p = vec2(q.x, 0.); float z = .12 / (dp + .02); float rp = (ns(vec2(q.x * 22. * z * .5, z * 16. + uT * .7)) - .5) * dp * .32 + (ns(vec2(q.x * 60., q.y * 190. + uT * 1.6)) - .5) * dp * .07; vec3 c = mont(vec2(q.x + rp * .5, wl + dp * 1.08 + rp * .8 + .002), wl); return c * vec3(.62, .68, .76) * (1. - dp * .7) + uC * .02 + hot(uA) * .05 * exp(-dp * 60.); }`;

  SC.portail = `
    vec3 gate(vec2 q, vec4 g, vec3 a, vec3 b, inout float cov){ vec2 e = (q - g.xy) / g.zw; float r = length(e); vec2 d = e / max(r, .001); float wb = (fb3(vec3(d * 2.6, uT * .35)) - .47) * .22; float R = r + wb; vec3 c = vec3(0.);
      if (R < 1.) { float z = 1. / (r + .09), sw = z * .55 + uT * .22; vec2 dr = d * ro2(sw); float n = fb3(vec3(dr * 1.7, z * .9 + uT * .55)), m = fb3(vec3(dr * 3.4 + n * 1.4, z * 1.7 + uT * .9)); c = mix(uC * .10, a * 1.25, smoothstep(.32, .8, n)) * (.35 + .9 * m); c += hot(b) * pow(m, 4.) * 3. * smoothstep(0., .5, r); c += hot(a) * exp(-r * 5.) * 1.7; float st = stars(vec2(atan(dr.y, dr.x) * 5., z * 3. + uT * 1.6), .2); c += st * 1.2 * smoothstep(.1, .5, r); cov = 1.; }
      float ed = abs(R - 1.); c += mix(a, vec3(1.), .55) * (.018 / (ed + .012)) * (.65 + .35 * sin(uT * 2. + r)) + a * exp(-ed * 6.5) * .55; if (R > .9) { float el = abs(fb3(vec3(d * 5.5 + uT * .12, r * 2.2 - uT * .45)) - .47); c += hot(a) * .010 / (el + .008) * exp(-max(R - 1., 0.) * 4.4) * .8; } return c; }
    vec3 scene(vec2 q){ vec3 c = nuit(q) * .9 + sf(q); float cov = 0.; vec3 g = gate(q, uN, uA, uB, cov); if (uL2.z > 0.) { float c2 = 0.; vec3 h = gate(q, uL2, uB, uA, c2); if (c2 > .5 && cov < .5) { c = vec3(0.); } g += h; } if (cov > .5) c = vec3(0.); c += g;
      float n = fbm(q * vec2(2.2, 4.) + vec2(uT * .06, 0.)); c += uA * pow(n, 2.6) * .8 * smoothstep(.1, -.55, q.y); return c; }`;

  SC.cyclone = `
    vec3 scene(vec2 q){ vec3 c = nuit(q) * .6; vec2 p = (q - uN.xy) / uN.z; p.x += uM.x * .05; float hh = 0.; vec3 acc = vec3(0.); float T = 1.;
      for (int k = 0; k < 7; k++) { float fk = float(k); vec2 e = vec2(p.x, (p.y + .30 - fk * .10) * 2.1); float r = length(e) + .001; vec2 d = e / r; float sw = uT * (.42 - fk * .02) + 3.6 * log(r + .12) ; vec2 dr = d * ro2(sw); float n = fbm(dr * (1.5 + r * 1.7) + fk * .37 + uSd), m = fbm(dr * (4. + r * 4.) + n * 1.6 - fk); float eye = smoothstep(.10 + fk * .035, .30 + fk * .045, r), den = eye * smoothstep(1.9, .55, r) * smoothstep(.30, .72, n * .72 + m * .42);
        float wall = exp(-pow((r - .27 - fk * .04) * 4.5, 2.)); vec3 k2 = mix(uC * .30 + uA * .14, uA * 1.05, m) * (.35 + .11 * fk) + hot(uA) * wall * .85 * m; float f = floor(uT * .8 + fk * .3), ff = fract(uT * .8 + fk * .3); float a = h1(f) * TAU; k2 += hot(uB) * step(.45, h1(f + 9.)) * exp(-ff * 7.) * 1.6 * exp(-length(e - vec2(cos(a), sin(a)) * .75) * 3.2); float al = den * .5; acc = mix(acc, k2, al); T *= 1. - al; }
      float re = length(vec2(p.x, (p.y + .3) * 2.1)); c = c * T + acc; c += hot(uA) * exp(-re * 5.5) * 1.35 + uA * exp(-re * 2.) * .35; float bx = abs(p.x + .03 * sin(p.y * 7. + uT * 2.)); c += hot(uA) * .010 / (bx + .012) * smoothstep(-.35, .1, p.y) * exp(-max(p.y, 0.) * 1.1); return c; }`;

  SC.ville = `
    vec3 scene(vec2 q){ q.y += .02; vec3 o = vec3(.5 + 2.5 * sin(uT * .035), 3.3 + .25 * sin(uT * .09), uT * .42), d = normalize(vec3(q.x + .18 * sin(uT * .05) + uM.x * .08, q.y - .24 + uM.y * .04, 1.05)); vec3 fog = uA * .20 + uC * .26; vec3 sk = mix(fog * 1.15, uC * .14, smoothstep(-.02, .5, d.y)); vec2 cp = d.xz / (abs(d.y) + .12); sk += uA * pow(fbm(cp * .5 + uT * .02), 3.) * .6 * smoothstep(0., .15, d.y) + sf(q) * smoothstep(.1, .4, d.y) * .8; if (uL2.z > 0.) { vec4 m = moon(q, uL2.xy, uL2.z, mix(uB, vec3(1.), .4)); sk = mix(sk + m.rgb, m.rgb, m.a * .95); }
      vec2 c = floor(o.xz), st = sign(d.xz), iv = 1. / (abs(d.xz) + 1e-4), tm = (st * (c + .5 - o.xz) + .5) * iv; float t = 0.; vec3 col = sk; float hit = 0.; vec3 gl = vec3(0.);
      for (int i = 0; i < 46; i++) { float h = h2(c + uSd), ds = ns(c * .13 + 3.); float H = min(2.95, .25 + 2.5 * h * h * h * (.3 + 1.6 * ds) + .5 * h); vec3 b0 = vec3(c.x + .16, 0., c.y + .16), b1 = vec3(c.x + .84, H, c.y + .84); vec3 id = 1. / (d + vec3(1e-5)); vec3 ta = (b0 - o) * id, tb = (b1 - o) * id; vec3 mn = min(ta, tb), mx = max(ta, tb); float n = max(max(mn.x, mn.y), mn.z), f = min(min(mx.x, mx.y), mx.z);
        if (H > 1.7) { vec3 bp = vec3(c.x + .5, H + .12, c.y + .5) - o; float tt = dot(bp, d); float dd = length(bp - d * tt); gl += vec3(1.3, .15, .12) * .0016 / (dd * dd + .0006) * (.5 + .5 * sin(uT * 2. + h * 90.)) * exp(-tt * .07) * step(0., tt); }
        if (n < f && n > 0.) { vec3 p = o + d * n; if (mn.y >= max(mn.x, mn.z)) { col = uC * .05 + vec3(.012) + uB * .02 * h; } else { vec2 w = mn.x > mn.z ? p.zy : p.xy; vec2 g = w * vec2(11., 9.); vec2 gi = floor(g), gf = fract(g); float r = h2(gi + c * 7.); float on = step(.60, r) * (.55 + .45 * sin(uT * .25 * r + r * 80.)); float wn = smoothstep(.12, .2, gf.x) * smoothstep(.88, .8, gf.x) * smoothstep(.18, .28, gf.y) * smoothstep(.82, .72, gf.y); wn = mix(wn, .42, smoothstep(5., 16., n)); vec3 wc = mix(uB, vec3(1.15, .85, .5), .45 * h1(r * 9.)); col = uC * .04 + vec3(.01) + wc * on * wn * 1.35 + uA * .10 * exp(-p.y * 2.6); if (h > .78 && w.y > H - .16 && w.y < H - .10) col += uA * 1.2; } col = mix(sk * .0 + fog, col, exp(-n * .085)); hit = 1.; break; }
        if (tm.x < tm.y) { t = tm.x; tm.x += iv.x; c.x += st.x; } else { t = tm.y; tm.y += iv.y; c.y += st.y; } if (o.y + d.y * t < 0.) { float tg = -o.y / d.y; vec3 p = o + d * tg; vec2 f2 = abs(fract(p.xz) - .5); vec3 k = vec3(.012) + uC * .03; vec2 l = fract(p.xz + .5) - .5; float lz = smoothstep(.02, .008, abs(abs(l.x) - .05)), lx = smoothstep(.02, .008, abs(abs(l.y) - .05)); float cz = step(.62, h2(vec2(floor(p.x + .5) * 2. + step(0., l.x), floor(p.z * 3. + sign(l.x) * uT * 2.6)))), cx = step(.62, h2(vec2(floor(p.z + .5) * 2. + step(0., l.y) + 31., floor(p.x * 3. + sign(l.y) * uT * 2.6)))); k += (l.x > 0. ? vec3(1.5, 1.25, .9) : vec3(1.4, .16, .1)) * lz * cz + (l.y > 0. ? vec3(1.5, 1.25, .9) : vec3(1.4, .16, .1)) * lx * cx; k += uB * .10 * smoothstep(.34, .5, max(f2.x, f2.y)); col = mix(fog, k, exp(-tg * .085)); hit = 1.; break; } }
      return col + gl; }`;

  SC.desert = `
    float hd(vec2 p){ vec2 w = p + vec2(0., (ns(p * vec2(.33, .16)) - .5) * 5. + sin(p.x * .45 + uSd * 6.) * .7); float f = fract(w.y / 3.1), i = floor(w.y / 3.1); float r = f < .7 ? f / .7 : 1. - (f - .7) / .3; r = r * r * (1.6 - .6 * r); float k = .35 + .8 * ns(vec2(p.x * .22 + i * 5., i)); return r * k * 1.05 + ns(p * .17 + 4.) * .8; }
    vec3 scene(vec2 q){ float hz = uH; vec3 d = normalize(vec3(q.x + uM.x * .05, q.y - hz - .05, 1.2)); vec2 lp = uL2.xy; vec3 L = normalize(vec3(clamp(lp.x * 2., -1.1, 1.1) + .35 * step(abs(lp.x), .2), .34, .55)); vec3 lc = mix(uB, vec3(1.), .25); float ld = length(q - lp);
      vec3 sk = mix(uA * .50 + uC * .15, uC * .26, smoothstep(0., .5, q.y - hz)); sk += lc * .26 * exp(-ld * 2.8); float cv = fbm(vec2(q.x * 1.2 + uT * .012, q.y * 5.) + uSd); sk = mix(sk, sk * .55 + lc * .24 * exp(-ld * 1.6), smoothstep(.45, .8, cv) * .8); if (uL2.z > 0.) { if (uV > .5) sk += soleil(q, lp, uL2.z, uB, uB); else { sk += sf(q) * smoothstep(.05, .3, q.y - hz); vec4 m = moon(q, lp, uL2.z, mix(uB, vec3(1.), .3)); sk = mix(sk + m.rgb * .8, m.rgb, m.a); } }
      vec3 o = vec3(uT * .10, 2.75, uT * .16); float t = .8, tp = t; bool ok = false; for (int i = 0; i < 80; i++) { vec3 p = o + d * t; float h = p.y - hd(p.xz); if (h < .002 * t) { ok = true; break; } tp = t; t += clamp(h * .55, .012 * t, 1.2); if (t > 40. || (d.y > 0. && p.y > 2.8)) break; }
      vec3 c = sk; if (ok) { for (int i = 0; i < 7; i++) { float m = .5 * (t + tp); vec3 p = o + d * m; if (p.y - hd(p.xz) < 0.) t = m; else tp = m; } vec3 p = o + d * t; float e = .012 + t * .006; vec3 n = normalize(vec3(hd(p.xz - vec2(e, 0.)) - hd(p.xz + vec2(e, 0.)), 2. * e, hd(p.xz - vec2(0., e)) - hd(p.xz + vec2(0., e)))); float rp = sin((p.z + (fbm(p.xz * 1.1) - .5) * 1.6 + p.x * .3) * 42.); n = normalize(n + vec3(.05, 0., .13) * rp * exp(-t * .22)); float l = max(dot(n, L), 0.); float sh = 1.; for (int i = 1; i < 8; i++) { float s = float(i) * float(i) * .06; vec3 u = p + L * s; sh = min(sh, clamp(.6 + 4. * (u.y - hd(u.xz)) / s, 0., 1.)); }
          vec3 sa = mix(uA, uB, .25); c = sa * (.035 + 1.25 * l * sh) + (uC * .10 + sa * .05) * n.y; c += lc * pow(max(dot(reflect(d, n), L), 0.), 7.) * .22 * sh; c += lc * step(.988, h2(floor(p.xz * 80.))) * .3 * l * sh * exp(-t * .4); c = mix(c, uA * .42 + uC * .14 + lc * .20 * exp(-ld * 2.2), 1. - exp(-t * t * .0032)); }
      float du = fbm(vec2(q.x * 2.2 - uT * .35, (q.y - hz) * 9. + sin(q.x * 3. + uT * .2) * .4)); c += mix(uA, lc, .3) * pow(du, 2.8) * .6 * exp(-abs(q.y - hz + .04) * 9.); return c; }`;

  SC.foret = `
    float pin(vec2 p, float s){ float i = floor(p.x), f = fract(p.x) - .5, h = .55 + .55 * h1(i * 1.7 + s); f += (h1(i + s * 3.) - .5) * .35 + sin(uT * .7 + i + s) * .012 * max(p.y, 0.) * 3.; float y = p.y / h; if (y > 1.) return 0.; float k = fract(y * 7.), w = (1. - y) * (.20 + .13 * (1. - k)) + .008; w += (ns(vec2(p.y * 34., i)) - .5) * .05 * (1. - y); return max(smoothstep(.012, -.012, abs(f) - w), smoothstep(.01, 0., abs(f) - .022) * step(y, .5)); }
    vec3 scene(vec2 q){ vec3 lc = mix(uB, vec3(1.), .3); vec2 lp = uL2.z > 0. ? uL2.xy : vec2(.3, .26); vec3 fog = uA * .17 + uC * .2; float ld = length(q - lp); vec3 c = mix(fog, uC * .12, smoothstep(-.2, .55, q.y)) + sf(q) * smoothstep(0., .3, q.y) * .7; c += lc * .30 * exp(-ld * 3.2); if (uL2.z > 0.) { vec4 m = moon(q, lp, uL2.z, lc); c = mix(c + m.rgb * .7, m.rgb, m.a); }
      for (int k = 0; k < 7; k++) { float fk = float(k), z = 7. - fk, sc = 13. / (8. - fk * 1.02); vec2 p = vec2((q.x + uM.x * .03 * fk / 7.) * (9.5 - fk * 1.1) + uT * .025 * (fk + 1.) + fk * 13.7 + uSd * 5., (q.y + .44 + fk * .012) * (3.6 - fk * .32)); float gr = ns(vec2(p.x * .4, fk)) * .16; float a = max(pin(p - vec2(0., gr), fk), pin(p * vec2(1.35, 1.12) + vec2(5.5, -gr * 1.1), fk + 9.)); a = max(a, smoothstep(.01, -.01, p.y - gr)); vec3 t = mix(fog * 1.15 + lc * .14 * exp(-ld * 2.6), uC * .012 + vec3(.004, .006, .008), pow((fk + 1.) / 7., .75)); c = mix(c, t, a);
        float mi = fbm(vec2(q.x * 1.8 + uT * .03 * (1. + fk * .2) + fk * 4., q.y * 6. + fk)); c += (fog * 1.3 + lc * .12 * exp(-ld * 2.)) * smoothstep(.42, .85, mi) * smoothstep(.12, -.42, q.y + fk * .02) * .34;
        if (k > 1) for (int j = 0; j < 5; j++) { float s = fk * 7. + float(j); vec2 b = vec2(fract(h1(s) + .03 * sin(uT * .23 + s * 3.) + uT * .004 * (h1(s + 4.) - .5)) * 2.2 - 1.1, -.40 + .42 * h1(s + 2.) + .035 * sin(uT * .6 + s * 5.)); float l = length(q - b); c += mix(uB, vec3(1.2, 1.15, .4), .45) * (.000035 * (fk + 1.)) / (l * l + .00003) * pow(.5 + .5 * sin(uT * (.9 + h1(s)) + s * 9.), 3.) * smoothstep(.13, .0, l); } }
      vec2 dl = q - lp; float an = atan(dl.x, -dl.y); float ra = pow(ns(vec2(an * 9. + uT * .03, 2.)), 3.) * exp(-ld * 1.8) * smoothstep(.05, .3, ld); c += lc * ra * .55 * smoothstep(.1, -.2, dl.y); return c; }`;

  SC.nebuleuse = `
    vec3 scene(vec2 q){ vec2 m = uM * .05; vec3 c = uC * .06; float T = 1.;
      for (int k = 0; k < 4; k++) { float fk = float(k); vec2 p = (q + m * (1. + fk * .7)) * (1.05 + fk * .42) + vec2(fk * 3.7 + uSd * 3., fk * 1.9) + vec2(uT * .010, -uT * .014) * (1. + fk * .5); vec2 w = vec2(fbm(p + uT * .012), fbm(p + 5.2 - uT * .015)); vec2 v = vec2(fbm(p + 2.6 * w + 1.7), fbm(p + 2.6 * w + 8.3 + uT * .02)); float n = fbm(p + 2.4 * v), e = fbm(p + 2.4 * v + vec2(.05, .07)); float d = smoothstep(.36, .92, n), l = clamp(.42 + (n - e) * 6.5, 0., 1.5); vec3 k2 = mix(uC, uA, smoothstep(.3, .72, w.x)); k2 = mix(k2, uB, smoothstep(.42, .75, v.y) * .75); c = mix(c, k2 * (.18 + 1.05 * l) * (.5 + .22 * fk), d * .62); T *= 1. - d * .5; c += (stars((q + m * fk) * (13. + fk * 9.) + fk * 7., .10)) * T * .9; }
      float l = length(q - vec2(.25 * sin(uT * .05), -.12)); c += uA * .16 * exp(-l * 3.); return c; }`;

  SC.faille = `
    vec4 vo(vec2 p){ vec2 i = floor(p), f = fract(p), mg, mr; float md = 8.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = .5 + .38 * sin(TAU * vec2(h2(i + g), h2(i + g + 4.)) + uT * .04), r = g + o - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } } md = 8.; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(float(x), float(y)), o = .5 + .38 * sin(TAU * vec2(h2(i + g), h2(i + g + 4.)) + uT * .04), r = g + o - f; if (dot(mr - r, mr - r) > .00001) md = min(md, dot(.5 * (mr + r), normalize(r - mr))); } return vec4(md, i + mg, 0.); }
    float hh(vec2 p){ vec2 w = p + (fbm(p * 2.4) - .5) * .38; float d = vo(w).x; return smoothstep(.0, .13, d) * .55 + fbm(p * 5.) * .22 * smoothstep(.02, .2, d); }
    vec3 scene(vec2 q){ vec2 p = q * 2.1 + uSd * 3. + uM * .06 + vec2(uT * .012, 0.); vec2 w = p + (fbm(p * 2.4) - .5) * .38; vec4 v = vo(w); float e = .012, h0 = hh(p); vec3 n = normalize(vec3(h0 - hh(p + vec2(e, 0.)), h0 - hh(p + vec2(0., e)), e * 1.5)); float d = v.x; float pu = .5 + .5 * sin(uT * .9 - length(q) * 5. + h2(v.yz) * 5.); vec3 en = mix(uA, vec3(1.), .12);
      vec3 L = normalize(vec3(-.4, .6, .5)); vec3 c = (uC * .22 + vec3(.03)) * (.12 + .9 * max(dot(n, L), 0.)) * (.55 + .8 * fbm(p * 9.)); c += en * max(0., 1. - n.z) * exp(-d * 8.) * (.3 + .6 * pu); vec2 pr = w * .8 + uM * .25; float in_ = fbm(pr * 3. + vec2(uT * .25, -uT * .18) + fbm(pr * 5. - uT * .2)); float cr = smoothstep(.042, .0, d); c = mix(c, en * (.22 + 2.6 * in_ * in_) + hot(uA) * pow(in_, 5.) * 6., cr); c += en * exp(-d * 17.) * (.12 + .32 * pu); float sp = pow(max(0., sin(d * 26. - uT * 2.4 + h2(v.yz) * 6.)), 24.) * exp(-d * 9.); c += en * sp * .35;
      float k = floor(uT * .7), f = fract(uT * .7); float y = q.y, bx = (h1(k) - .5) * 1.5 + (fbm(vec2(y * 3.5, k)) - .5) * .7 + (ns(vec2(y * 22., k + uT)) - .5) * .05; c += hot(uB) * step(.4, h1(k + 4.)) * exp(-f * 7.) * (.0045 / (abs(q.x - bx) + .003)) * .9; c += en * embers(q, .35) * .35; return c; }`;

  SC.scene = `
    vec3 co(float i){ float k = mod(i, 3.); return k < .5 ? uA : k < 1.5 ? uB : mix(uA, uB, .5) * .7 + uC * .7; }
    vec3 scene(vec2 q){ vec3 c = uC * .045; float a = uR.x / uR.y; vec2 s = q * vec2(1.5, 2.2); float sm = fbm(s + vec2(uT * .07, -uT * .04) + fbm(s * 1.6 - uT * .05) * 1.3), s2 = fbm(s * 2.3 + vec2(-uT * .10, uT * .03) + 4.); float fu = .18 + 1.35 * smoothstep(.25, .85, sm) * (.55 + .8 * s2);
      for (int i = 0; i < 9; i++) { float fi = float(i); bool up = i > 5; float x0 = up ? (fi - 7.) * a * .36 : (fi - 2.5) * a * .185; vec2 o = vec2(x0, up ? -.56 : .56); float an = sin(uT * (.32 + .07 * mod(fi, 3.)) + fi * 1.9) * (up ? .5 : .62) - x0 * (up ? -.25 : .45); vec2 d = vec2(sin(an), up ? cos(an) : -cos(an)), p = q - o; float t = dot(p, d), x = abs(p.x * d.y - p.y * d.x), w = .010 + max(t, 0.) * .095; float b = smoothstep(w * 1.25, w * .25, x) * step(0., t) * (.55 / (t * 1.5 + .35)); float puls = .72 + .28 * sin(uT * 1.1 + fi * 1.3); vec3 k = co(fi); c += k * b * fu * puls * .85; float l = length(p); c += hot(k) * .0025 / (l * l + .0016) * puls; if (!up) { float yg = -.40; float tg = (yg - o.y) / d.y; vec2 g = o + d * tg; vec2 e = (q - vec2(g.x, yg - .02)) * vec2(1., 4.6); c += k * .40 * exp(-dot(e, e) * 28.) * puls * (.6 + .7 * s2); } }
      float fl = smoothstep(-.33, -.5, q.y); c += (uA * .05 + uB * .04) * fl * (1. + s2); return c; }`;

  SC.oeil = `
    vec3 scene(vec2 q){ vec3 c = vec3(0.); vec2 p = (q - uN.xy) / uN.z; p *= .82; float cy = mod(uT + uSd * 3., 7.5), bl = cy > 7.1 ? abs((cy - 7.3) / .2) : 1.; bl = clamp(bl, .02, 1.); float br = .97 + .03 * sin(uT * .6); float ax = clamp(1. - p.x * p.x, 0., 1.); float up = .60 * pow(ax, .72) * bl * br, dn = -.46 * pow(ax, .9) * (.35 + .65 * bl); float in_ = min(up - p.y, p.y - dn); float R = length(p * vec2(.8, 1.));
      float fo = fbm(p * 1.8 + uSd), sk = fbm(p * vec2(5., 7.) + fo * 2.), rg = abs(sin((length(p * vec2(.75, 1.15)) + fo * .16) * 19.)); vec3 skin = mix(uC * .10, uA * .26, sk) * (.25 + .75 * rg) * exp(-max(-in_, 0.) * 1.5); skin += uA * .42 * exp(-max(-in_, 0.) * 6.) * (.5 + .5 * sk); c = skin + nuit(q) * .55 * smoothstep(1., 2.3, R); 
      if (in_ > 0. && abs(p.x) < 1.) { vec2 g = vec2(clamp(sin(uT * .41) * .5 + sin(uT * .17 + 1.) * .6, -.8, .8) * .24 + uM.x * .10, sin(uT * .29) * .05 + uM.y * .06 + .03); vec2 i = p - g; float r = length(i); vec2 d = i / max(r, .001); float IR = .40; vec3 w = mix(vec3(.62, .55, .52), uA * .5, .35) * (1. - .55 * dot(p, p)); float ve = abs(fbm(p * vec2(4., 7.) + 3.) - .47); w = mix(w, vec3(.55, .05, .06), smoothstep(.035, 0., ve) * smoothstep(.35, .95, abs(p.x)) * .8); vec3 k = w;
        if (r < IR) { float u = r / IR; float f1 = n3(vec3(d * 13., u * 1.8)), f2 = n3(vec3(d * 34., u * 3. + 4.)), f3 = n3(vec3(d * 6., u * 5. - uT * .12)); vec3 ir = mix(uA * .45, hot(uA) * 1.15, pow(f1 * .6 + f2 * .5, 2.2)); ir = mix(ir, uB * 1.15, smoothstep(.62, .25, u + (f1 - .5) * .22) * .75); ir *= .55 + .8 * f3; ir *= smoothstep(1., .82, u) * .9 + .1; ir *= .72 + .55 * smoothstep(.3, -.35, i.y); ir += hot(uA) * exp(-u * 3.) * .35 * (.7 + .3 * sin(uT * 1.3)); float pw = (.050 + .024 * sin(uT * .5)) * sqrt(max(0., 1. - pow(i.y / .33, 2.))); float pd = abs(i.x) - pw - (f2 - .5) * .008; ir = mix(vec3(.004, .002, .005), ir, smoothstep(-.004, .014, pd)); k = mix(ir, w, smoothstep(IR - .02, IR, r)); }
        vec2 hl = p - vec2(-.13, .17) - g * .5; k += vec3(1.) * smoothstep(.062, .035, length(hl * vec2(1., 1.25))) * .85 + .35 * smoothstep(.03, .01, length(p - vec2(.12, -.10) - g * .5)); k *= smoothstep(0., .16, in_) * .85 + .15; k *= .45 + .55 * smoothstep(0., .26, up - p.y); c = k; }
      float ln = exp(-abs(in_) * 60.) * step(abs(p.x), 1.02); c += uA * ln * .55; c += uA * .10 * exp(-R * 1.4); return c; }`;

  SC.cristal = `
    float hx(vec3 p, float r, float h){ p.xz = abs(p.xz); float a = max(p.x * .866 + p.z * .5, p.z); float y = abs(p.y); float ti = dot(vec2(a, y - h), normalize(vec2(1., .46))) - r * .908; return max(a - r, ti); }
    vec2 mp(vec3 p){ p.y -= .05 * sin(uT * .6); vec3 s = p; s.xz *= ro2(uT * .16); float d = hx(s, .43, .62); float m = 0.; for (int i = 0; i < 5; i++) { float fi = float(i), a = fi * TAU / 5. + uT * .22; vec3 o = p - vec3(cos(a) * (1.02 + .16 * mod(fi, 2.)), .22 * sin(uT * .5 + fi * 2.) - .06 + .16 * (mod(fi, 3.) - 1.), sin(a) * (1.02 + .16 * mod(fi, 2.))); o.xy *= ro2(.32 * sin(fi * 5.) + .15 * sin(uT * .3 + fi)); o.xz *= ro2(uT * .5 + fi); float e = hx(o, .070 + .025 * mod(fi, 3.), .13 + .05 * mod(fi, 2.)); if (e < d) { d = e; m = 1. + fi; } } return vec2(d, m); }
    vec3 nr(vec3 p){ vec2 e = vec2(.0015, 0.); return normalize(vec3(mp(p + e.xyy).x - mp(p - e.xyy).x, mp(p + e.yxy).x - mp(p - e.yxy).x, mp(p + e.yyx).x - mp(p - e.yyx).x)); }
    vec3 env(vec3 d){ float n = fbm(d.xy * 2.3 + d.z * 1.7 + 4.); vec3 c = uA * (.10 + 1.1 * pow(n, 3.)) + vec3(.02, .005, .015); c += vec3(1.5, .75, .7) * pow(max(dot(d, normalize(vec3(-.5, .7, -.5))), 0.), 20.) * 1.7 + uA * pow(max(dot(d, normalize(vec3(.8, -.1, .3))), 0.), 8.) * 1.2; return c; }
    vec3 scene(vec2 q){ vec2 u = (q - uN.xy) / (uN.z * 1.02); vec3 ro = vec3(uM.x * .6, .28 + uM.y * .4, -4.), f = normalize(-ro), r = normalize(cross(vec3(0., 1., 0.), f)), v = cross(f, r), d = normalize(f * 3.4 + u.x * r + u.y * v); vec3 c = nuit(q) * 1.1 + sf(q); float l = length(u * vec2(1.15, .75)); vec2 dd = normalize(u + .0001); c += uA * (.55 * exp(-l * 2.1)) * (.75 + .25 * sin(uT * .9)); float ry = pow(n3(vec3(dd * 5., uT * .10)), 2.5); c += uA * ry * exp(-l * 1.7) * .9;
      float t = 2.4, m = -1.; for (int i = 0; i < 60; i++) { vec2 h = mp(ro + d * t); if (h.x < .0012) { m = h.y; break; } t += h.x * .9; if (t > 6.) break; }
      if (m >= 0.) { vec3 p = ro + d * t, n = nr(p); float F = .06 + .94 * pow(1. - max(dot(-d, n), 0.), 4.); vec3 rf = refract(d, n, .66); float ti = .03; for (int i = 0; i < 22; i++) { float h = -mp(p + rf * ti).x; if (h < .002) break; ti += max(h, .012); } vec3 p2 = p + rf * ti, n2 = -nr(p2); vec3 o2 = refract(rf, n2, 1.45); if (dot(o2, o2) < .01) o2 = reflect(rf, n2); vec3 k = vec3(0.); float gl = 0.; for (int i = 0; i < 9; i++) { vec3 s = p + rf * ti * (float(i) + .5) / 9.; float nn = fb3(s * 4.2 + vec3(0., -uT * .22, 0.)); gl += pow(nn, 3.) * 2.6 + .11 / (dot(s.xz, s.xz) * 9. + .22) * (m < .5 ? 1. : .0); } gl = gl / 9.; vec3 ab = exp(-vec3(.45, 3.2, 2.7) * ti * 1.2); k = env(o2) * ab * 1.3 + uA * gl * (1.5 + .45 * sin(uT * .9)) + vec3(1.3, .55, .45) * pow(gl, 3.) * 1.4; k *= .42 + .95 * max(dot(n, normalize(vec3(-.55, .5, -.65))), 0.) + .15 * n.y; c = mix(k, env(reflect(d, n)) * 1.6, F); float ed = length(nr(p + r * .006) - nr(p - r * .006)) + length(nr(p + v * .006) - nr(p - v * .006)); c += vec3(1.4, .5, .5) * smoothstep(.3, 1.2, ed) * .42; }
      return c + uA * embers(q, .22) * .5; }`;
  SC.portes = `
    #define uO vec2(0.)
    #define uP 0.
    #define uD 0.
    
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
    vec3 sceneG(vec2 q, vec2 uv){ float z = 10.2 - 6.8 * uD; vec3 ro = vec3(uM.x * 1.6 + sin(uT * .12) * .9 + uP * 1.2, .15 + uM.y * .5, z), f = normalize(vec3(0., .1, 0.) - ro), r = normalize(cross(f, vec3(0., 1., 0.))), u = cross(r, f); vec3 rd = normalize(f * 1.15 + q.x * r + q.y * u);
      vec3 c = vec3(.012, .01, .025) + vec3(.07, .045, .14) * pow(fbm(uv * 2. + uT * .02), 2.) + stars(uv * 16., .12) * .7; float hit; float fl = -2.25; vec3 g = gates(ro, rd, hit); float tf = (fl - ro.y) / rd.y, tg = -ro.z / rd.z;
      if (rd.y < 0. && tf < tg) { vec3 fp = ro + rd * tf; vec3 rr = vec3(rd.x, -rd.y, rd.z); rr.x += (ns(fp.xz * vec2(9., 2.) + uT * .4) - .5) * .06; float h_; vec3 m = gates(fp, rr, h_); c = m * .42 * exp(-max(0., tf - 5.) * .04) + vec3(.01, .01, .02); }
      else c = mix(c, vec3(0.), hit) + g; float ring = length((uv - uO - vec2(0., .27)) * vec2(1., 5.)); c += vec3(1.2, .8, .3) * exp(-abs(ring - .42) * 38.) * .35 * (1. - hit * .6); return c + vec3(1.2, .85, .4) * embers(uv, .25) * .5; }
    vec3 scene(vec2 q){ return sceneG(q * .92, q * .92); }`;

  /* ---------- choix du décor ---------- */
  const V = c => (c || "120,120,160").split(",").map(x => x / 255);
  const lum = c => Math.max(...c);
  const lift = (c, m) => { const l = lum(c) || 1; return l < m ? c.map(x => x * m / l) : c; };
  function pick(name, B) {
    if (!B || !B.length) return null;
    const by = {}; B.forEach(b => (by[b[0]] = by[b[0]] || []).push(b)); const has = n => !!by[n];
    if (["penthouse", "tuileries", "train", "forum", "mordor", "london", "empire", "kremlin", "punch", "gothic"].some(has)) return null;
    const sky = has("sky") ? by.sky[0][1] : ["40,40,60", "20,20,30"];
    let sd = 0; for (const ch of name) sd = (sd * 31 + ch.charCodeAt(0)) % 997; sd /= 997;
    const o = { k: "nebuleuse", skip: ["sky"], sd, v: 0, h: 0, n: [0, 0, .2, 0], l: [0, 0, 0, 0] };
    const col = (p, i) => p && p[1][i] || null;
    const hue = (a, b, c) => { o.a = lift(V(a), .62); o.b = lift(V(b || a), .62); o.c = V(c || sky[0]); o.c = lift(o.c, .3); };
    const P = (p, x, y, r) => { const n = p[2] || []; return [n[0] ?? x, .5 - (n[1] ?? y), (n[2] ?? r)]; };
    const orb = () => { const m = by.moon ? by.moon[0] : null, s = by.sun ? by.sun[0] : null; if (m) return { p: P(m, .8, .2, .07), sun: 0, c: m[1][0] }; if (s) return { p: P(s, .5, .3, .08), sun: 1, c: s[1][0] }; return null; };
    const set = (k, skip) => { o.k = k; o.skip = ["sky", ...skip]; };
    const f = o; let O = orb();
    if (name === "codex-chapitre-i-l-origine-de-kj") { set("cristal", ["galaxy", "glow"]); hue("255,40,50", "255,120,90", "60,10,30"); o.n = [.5, .0, .30, 0]; }
    else if (has("bands") && !has("galaxy")) { set("portes", ["bands", "glow"]); hue("217,180,91"); }
    else if (has("eye")) { set("oeil", ["eye", "clouds"]); const p = by.eye[0]; hue(col(p, 0), sky[1], sky[0]); const q = P(p, .5, .3, .2); o.n = [q[0], q[1], q[2] * 1.55, 0]; }
    else if (has("planet")) { set("planetes", ["planet", "galaxy"]); hue(sky[0], sky[1], sky[0]); o.g = by.planet.slice(0, 5).map(p => { const q = P(p, .78, .25, .12); return { g: [q[0], q[1], q[2] * 2, (p[3] || {}).ring ? 1 : 0], a: lift(V(p[1][0]), .7), b: lift(V(p[1][2] || sky[1]), .55) }; }); }
    else if (has("portal")) { set("portail", ["portal"]); const p = by.portal[0], z = p => { const n = p[2] || []; return [n[0] ?? .5, .5 - (n[1] ?? .55), n[2] ?? .12, n[3] ?? .55]; }; hue(col(p, 0), by.portal[1] ? col(by.portal[1], 0) : "255,255,255", sky[0]); o.n = z(p); if (by.portal[1]) o.l = z(by.portal[1]); o.gate = 1; }
    else if (has("vortex")) { set("cyclone", ["vortex", "cracks"]); const p = by.vortex[0], q = P(p, .5, .4, .35); hue(col(p, 0), sky[1], sky[0]); o.n = [q[0], q[1] - .04, .46, 0]; }
    else if (has("galaxy")) { set("galaxie", ["galaxy", "bands"]); const p = by.galaxy[0], q = P(p, .5, .4, .4); hue(col(p, 0), sky[1], sky[0]); o.n = [q[0], q[1], q[2], 0]; }
    else if (has("dunes")) { set("desert", ["dunes", "sun", "moon"]); hue(col(by.dunes[0], 0), O ? O.c : "255,220,170", sky[0]); o.h = -.13; }
    else if (has("sea")) { set("ocean", ["sea", "sun", "moon", "clouds", "city", "mount"]); hue(col(by.sea[0], 0), O ? O.c : col(by.sea[0], 1) || "220,230,255", sky[0]); o.h = -.12; if (!O) O = { p: [.74, .27, .042], sun: 0, c: "225,230,250" }; }
    else if (has("lava")) { set("lave", ["lava", "mount", "glow"]); hue(col(by.lava[0], 0), col(by.lava[0], 1) || "255,180,80", sky[0]); o.h = -.08; }
    else if (has("eclipse")) { set("eclipse", ["eclipse", "sun"]); const p = by.eclipse[0], q = P(p, .5, .3, .09); hue(col(p, 0), col(p, 1), sky[0]); o.n = [q[0], q[1], q[2] * 2.1, 0]; }
    else if (has("cracks")) { set("faille", ["cracks"]); hue(col(by.cracks[0], 0), "255,255,255", sky[0]); if (Math.min(...o.a) > .6) o.a = lift(o.c, .8); }
    else if (has("forest")) { set("foret", ["forest", "moon", "city"]); hue(col(by.forest[0], 0), O ? O.c : "190,230,170", sky[0]); }
    else if (has("mount")) { set("aurore", ["mount", "moon", "city"]); const au = has("clouds") ? .25 : 1; hue(col(by.mount[0], 0), O ? O.c : col(by.mount[0], 1), sky[0]); o.v = au; o.h = -.27; }
    else if (has("clouds")) { set("nuages", ["clouds", "sun"]); hue(col(by.clouds[0], 0), O ? O.c : sky[1], sky[0]); o.storm = 1; if (!O) O = { p: [.62, .26, .0], sun: 1, c: sky[1] }; }
    else if (has("spots")) { set("scene", ["spots"]); hue(col(by.spots[0], 0), col(by.spots[0], 1), sky[0]); }
    else if (has("sun")) { set("soleil", ["sun"]); const p = by.sun[0], q = P(p, .5, .3, .08); hue(Math.min(...V(col(p, 0))) > .6 ? "255,190,90" : col(p, 0), col(p, 1) || "255,240,200", sky[0]); o.n = [q[0], q[1], q[2] * 2.1, 0]; if (by.sun[1]) { const z = P(by.sun[1], .8, .2, .05); o.l = [z[0], z[1], z[2] * 2, 0]; O = null; } }
    else if (has("city")) { set("ville", ["city", "moon"]); hue(col(by.city[0], 0), col(by.city[0], 1) || "255,200,120", sky[0]); }
    else if (has("moon")) { set("lune", ["moon"]); const q = P(by.moon[0], .8, .2, .07); hue(by.moon[0][1][0], by.moon[0][1][1], sky[0]); o.n = [q[0], q[1], q[2] * 2.1, 0]; }
    else hue(sky[0], sky[1], sky[1]);
    if (O && !["soleil", "lune", "eclipse"].includes(o.k)) { o.l = [O.p[0], O.p[1], O.p[2] * 2, 0]; if (o.k !== "aurore") o.v = O.sun; }
    if (o.storm) o.v = /tempete|guerre|anarchie|armada|toride|jospin|creatures/.test(name) ? 1 : 0;
    return o;
  }

  /* ---------- moteur ---------- */
  let cv, gl, cur = null, vb, dead = false, par = null, prog = {}, lv = 1, acc = 0, n = 0, lastT = 0, mx = 0, my = 0, sx = 0, sy = 0, odd = 0, onReady = null, shown = false;
  const Q = [.8, .6, .45, .32], mem = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  function init(canvas) {
    cv = canvas; try { gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" }); } catch (e) { }
    if (!gl || gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision < 20) { dead = true; return false; }
    par = gl.getExtension("KHR_parallel_shader_compile"); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const s = +mem.get("f3dq"); lv = mem.get("f3dq") !== null && s >= 0 && s < Q.length ? s : (matchMedia("(pointer: coarse)").matches ? 2 : 1);
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); dead = true; hide(); if (onReady) onReady(); });
    addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; } }, { passive: true });
    return true;
  }
  function build(k) {
    if (prog[k]) return prog[k]; const p = prog[k] = { ok: false, bad: false, u: {} }, mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    p.v = mk(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }"); p.f = mk(gl.FRAGMENT_SHADER, HEAD + SC[k] + TAIL); p.p = gl.createProgram(); gl.attachShader(p.p, p.v); gl.attachShader(p.p, p.f); gl.bindAttribLocation(p.p, 0, "a"); gl.linkProgram(p.p); return p;
  }
  function check(p) {
    if (p.ok || p.bad) return p.ok; if (par && !gl.getProgramParameter(p.p, par.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(p.p, gl.LINK_STATUS)) { p.bad = true; p.log = gl.getShaderInfoLog(p.f) || gl.getProgramInfoLog(p.p); console.warn("décor", p.log); return false; }
    for (const u of ["uR", "uM", "uT", "uL", "uSd", "uV", "uH", "uA", "uB", "uC", "uN", "uL2", "uG", "uGa", "uGb"]) p.u[u] = gl.getUniformLocation(p.p, u); return p.ok = true;
  }
  function hide() { shown = false; if (cv) cv.style.opacity = "0"; }
  function size() { const q = Q[lv] * Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, m = Math.min(1, Math.sqrt(1.15e6 / (W * H * q * q))); const w = Math.max(2, Math.round(W * q * m)), h = Math.max(2, Math.round(H * q * m)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  /* rend le décor à utiliser (ou null) ; "ready" est rappelé quand la scène est prête */
  function set(name, B, ready) { if (dead || !gl) return null; const o = pick(name, B); cur = o; onReady = ready; acc = n = lastT = 0; if (!o) { hide(); return null; } o.p = build(o.k); if (o.p.ok) { cv.style.opacity = "1"; shown = true; return o; } hide(); return null; }
  function draw(t, read) {
    const o = cur, p = o.p, u = p.u, W = cv.width, H = cv.height, as = W / H, mn = Math.min(1, as), X = a => [(a[0] - .5) * as, a[1], a[2] * mn, a[3] || 0];
    gl.viewport(0, 0, W, H); gl.useProgram(p.p); gl.uniform2f(u.uR, W, H); gl.uniform2f(u.uM, sx, sy); gl.uniform1f(u.uT, t); gl.uniform1f(u.uL, read); gl.uniform1f(u.uSd, o.sd); gl.uniform1f(u.uV, o.v); gl.uniform1f(u.uH, o.h); gl.uniform3fv(u.uA, o.a); gl.uniform3fv(u.uB, o.b); gl.uniform3fv(u.uC, o.c);
    const G = a => [(a[0] - .5) * as, a[1], Math.max(a[2] * as, .16) / 2, a[3] / 2]; gl.uniform4fv(u.uN, o.gate ? G(o.n) : X(o.n)); gl.uniform4fv(u.uL2, o.gate ? (o.l[2] ? G(o.l) : [0, 0, 0, 0]) : X(o.l));
    if (o.g && u.uG) { const a = [], b = [], c = []; for (let i = 0; i < 5; i++) { const g = o.g[i]; a.push(...(g ? X(g.g) : [0, 0, 0, 0])); b.push(...(g ? g.a : [0, 0, 0])); c.push(...(g ? g.b : [0, 0, 0])); } gl.uniform4fv(u.uG, a); gl.uniform3fv(u.uGa, b); gl.uniform3fv(u.uGb, c); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now, read) {
    if (dead || !cur) return false; const p = cur.p;
    if (!p.ok) { if (!check(p)) { if (p.bad) cur = null; return false; } if (onReady) onReady(); return false; }
    if (!shown) return false; const s = scrollY / Math.max(1, innerHeight); sx += (mx - sx) * .04; sy += (my * .6 + Math.sin(s * .5) * .4 - sy) * .04;
    if (lastT) { acc += Math.min(200, now - lastT); if (++n >= 45) { const d = acc / n; acc = n = 0; if (d > 26) { if (lv < Q.length - 1) { lv++; mem.set("f3dq", lv); } else if (d > 60) { dead = true; hide(); if (onReady) onReady(); return false; } } } } lastT = now;
    if (lv === Q.length - 1 && (odd ^= 1)) return true; size(); draw(now / 1000, read); return true;
  }
  return { init, set, frame, pick, get on() { return shown && !dead; }, _: { SC, build, check, draw, get gl() { return gl; }, use(o) { cur = o; }, cv: () => cv } };
})();
