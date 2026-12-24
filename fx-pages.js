/* Un emblème 3D par page : la forme, l'ambiance, la façon d'arriver et l'effet du titre suivent le sujet de la page */
window.FXP = (function () {
  const LIB = `
    uniform vec3 c1, c2, c3; uniform float uE, uN, uB, uQ, uZ;
    float bx(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
    float cy(vec3 p, float r, float h){ vec2 d = vec2(length(p.xz) - r, abs(p.y) - h); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
    float to(vec3 p, float R, float r){ return length(vec2(length(p.xz) - R, p.y)) - r; }
    float cp(vec3 p, vec3 a, vec3 b, float r){ vec3 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
    float el(vec3 p, vec3 r){ float k = length(p / r); return k < .01 ? -min(r.x, min(r.y, r.z)) : k * (k - 1.) / length(p / (r * r)); }
    float cn(vec3 p, float a, float b, float h){ float r = mix(a, b, clamp(p.y / h * .5 + .5, 0., 1.)); vec2 d = vec2((length(p.xz) - r) * .8, abs(p.y) - h); return min(max(d.x, d.y), 0.) + length(max(d, 0.)); }
    float oc(vec3 p, float s){ p = abs(p); return (p.x + p.y + p.z - s) * .577; }
    float sm(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
    float ex(float d, float z, float h){ vec2 w = vec2(d, abs(z) - h); return min(max(w.x, w.y), 0.) + length(max(w, 0.)); }
    float gi; vec2 pol(vec2 p, float n){ float k = TAU / n, a = atan(p.y, p.x); gi = floor(a / k + .5); a -= gi * k; gi = mod(gi, n); return length(p) * vec2(cos(a), sin(a)); }
    float n3(vec3 p){ return ns(p.xy + p.z * 1.7) * .6 + ns(p.yz * 1.3 + p.x) * .4; }
    void U(inout vec2 r, float d, float m){ if (d < r.x) r = vec2(d, m); }
    vec2 ep(vec3 p){ vec2 r = vec2(9.); float w = .1 * smoothstep(1.3, .85, p.y); U(r, max(bx(p - vec3(0., .35, 0.), vec3(w + .001, .95, .022), .01), abs(p.x) + (p.y - 1.25) * .6 - .05), 1.); U(r, bx(p - vec3(0., .35, 0.), vec3(.018, .75, .034), .01), 3.); U(r, bx(p + vec3(0., .62, 0.), vec3(.3, .045, .06), .03), 2.); U(r, cy(p + vec3(0., .85, 0.), .045, .2), 4.); U(r, length(p + vec3(0., 1.1, 0.)) - .085, 2.); return r; }
    float fl(vec3 p, float s){ p.x += sin(p.y * 6. - uT * 7.) * .05 * (p.y + .5); p.z += cos(p.y * 5. - uT * 6.) * .05 * (p.y + .5); float y = p.y / s; return (length(p.xz) - s * .42 * sqrt(max(0., 1. - y)) * smoothstep(-.35, .15, y)) * .55 + max(0., -y - .3) * .4 + max(0., y - 1.) * .4; }
    float bt(vec3 p, float b, float n, float h){ float r = length(p.xz), y = p.y; float R = y < h * .25 ? b : mix(b, n, smoothstep(h * .25, h * .55, y)); return max((r - R) * .75, abs(y) - h); }
  `;
  /* 1 et 2 : les deux métaux de la page · 3 : ce qui brille · 4 : sombre · 5 : clair. @ : l'objet se balance de face au lieu de tourner */
  const O = {
    livre: "@p.yz = ro2(-.55) * p.yz; float s = abs(p.x); vec3 q = vec3(s, p.y, p.z); q.xy = ro2(.2) * q.xy; U(r, bx(q - vec3(.5, -.1, 0.), vec3(.54, .03, .74), .02), 1.); U(r, bx(q - vec3(.48, .01 + .05 * sin(q.x * 3.), 0.), vec3(.48, .075, .68), .02), 5.); for (int i = 0; i < 3; i++) { float a = mod(uT * .55 + float(i) * .33, 1.) * 3.1416; vec3 k = p - vec3(0., .02, 0.); k.xy = ro2(-a) * k.xy; U(r, bx(k - vec3(.46, .03 * sin(k.x * 5.), 0.), vec3(.46, .006, .66), .004), 5.); } float lz = clamp(floor(q.z / .15 + .5), -3., 3.) * .15; U(r, bx(q - vec3(.48, .068 + .05 * sin(q.x * 3.), lz), vec3(.34, .012, .016), .004), 3.);",
    couronne: "p.y += .2; float a = atan(p.z, p.x); U(r, max(abs(length(p.xz) - .82 - .08 * p.y) - .035, abs(p.y) - .2) * .8, 1.); vec3 q = p; q.xz = pol(q.xz, 8.); q.x -= .85; U(r, max(abs(q.x - .06 * q.y) - .035, max(abs(q.z) - .26 * (1. - (q.y - .15) / .62), max(.1 - q.y, q.y - .75))) * .7, 1.); U(r, length(q - vec3(.05, .78, 0.)) - .065, 2.); U(r, oc(q - vec3(.05, .02, 0.), .15), 3.); U(r, to(p - vec3(0., .2, 0.), .86, .035), 2.); U(r, to(p + vec3(0., .2, 0.), .82, .045), 2.);",
    epees: "@vec3 q = p; q.xy = ro2(.72) * q.xy; r = ep(q - vec3(0., 0., .07)); q = p; q.xy = ro2(-.72) * q.xy; vec2 k = ep(q + vec3(0., 0., .07)); if (k.x < r.x) r = k; U(r, length(p - vec3(0., .02, 0.)) - .07 - .03 * sin(uT * 3.), 3.);",
    epee: "p.y += .05; r = ep(p); vec3 q = p; q.xz = ro2(uT) * q.xz; U(r, to(q - vec3(0., .1, 0.), .55, .008), 3.);",
    trone: "@p.y += .25; U(r, bx(p + vec3(0., .75, 0.), vec3(.85, .1, .7), .03), 4.); U(r, bx(p + vec3(0., .4, 0.), vec3(.5, .26, .45), .04), 1.); U(r, bx(p + vec3(0., .1, -.03), vec3(.42, .06, .4), .05), 2.); U(r, bx(p - vec3(0., .5, -.42), vec3(.5, .75, .07), .04), 1.); U(r, bx(p - vec3(0., .5, -.34), vec3(.36, .55, .03), .03), 2.); vec3 q = vec3(abs(p.x), p.yz); U(r, bx(q - vec3(.52, .12, 0.), vec3(.08, .07, .46), .04), 1.); U(r, bx(q - vec3(.52, -.2, .38), vec3(.06, .3, .06), .03), 1.); U(r, cn(q - vec3(.45, 1.5, -.42), .07, .0, .28), 1.); U(r, cn(p - vec3(0., 1.6, -.42), .12, .0, .4), 1.); U(r, oc(p - vec3(0., 1.08, -.3), .17), 3.);",
    crane: "@p.y -= .1; float d = sm(length(p - vec3(0., .2, -.05)) - .72, bx(p + vec3(0., .42, -.16), vec3(.4, .34, .4), .16), .3); vec3 q = vec3(abs(p.x), p.yz); d = max(d, -(length(q - vec3(.27, .08, .62)) - .2)); d = max(d, -max(max(abs(p.x) * 1.7 + p.y + .1, -.32 - p.y), .3 - p.z)); d = max(d, -bx(vec3(mod(p.x + .06, .12) - .06, p.y + .53, p.z - .55), vec3(.012, .12, .2), .004)); U(r, d * .8, 5.); U(r, bx(p + vec3(0., .86 + .05 * sin(uT * 2.5), -.14), vec3(.34, .1, .37), .09), 5.); U(r, length(q - vec3(.27, .08, .5)) - .075 - .02 * sin(uT * 4.), 3.);",
    sablier: "vec3 q = p; q.xz = pol(q.xz, 3.); U(r, cy(q - vec3(.68, 0., 0.), .05, .95), 1.); U(r, cy(vec3(p.x, abs(p.y) - 1., p.z), .8, .07), 1.); float y = abs(p.y), R = .08 + .5 * smoothstep(.04, .5, y) * smoothstep(1.15, .7, y); float f = fract(uT * .06); U(r, max(max((length(p.xz) - R + .03) * .7, abs(p.y + .55) - .4), p.y + .9 - .75 * f + length(p.xz) * .5) , 3.); U(r, max(max((length(p.xz) - R + .03) * .7, abs(p.y - .5) - .45), p.y - .8 + .7 * f - length(p.xz) * .4), 3.); U(r, cy(p + vec3(0., .4, 0.), .014, .5), 3.); U(r, to(vec3(p.x, abs(p.y) - .02, p.z), .11, .03), 2.); vec3 k = p; k.xz = pol(k.xz, 14.); U(r, max(abs(length(vec2(k.x - R, 0.))) - .008, max(abs(k.z) - .01, abs(p.y) - .93)) * .6, 5.);",
    planete: "float n = n3(p * 3.) ; float d = length(p) - .72 - .05 * n; U(r, d * .8, n > .5 ? 1. : 2.); vec3 q = p; q.xy = ro2(.4) * q.xy; float R = length(q.xz); U(r, max(abs(q.y) - .008, max(abs(R - 1.1) - .17, .02 - abs(fract(R * 9.) - .5) * .11)) * .8, 1.); float a = uT * .6; U(r, length(p - vec3(cos(a) * 1.2, .35 * sin(a), sin(a) * 1.2)) - .09, 3.);",
    systeme: "U(r, length(p) - .34 - .02 * n3(p * 7. + uT), 3.); for (int i = 0; i < 4; i++) { float f = float(i), a = uT * (.9 - f * .17) + f * 1.9, R = .58 + f * .22; vec3 q = p; q.xy = ro2(.15 * f - .2) * q.xy; U(r, to(q, R, .006), 2.); U(r, length(q - R * vec3(cos(a), 0., sin(a))) - .075 - .025 * h1(f + 2.), mod(f, 2.) + 1.); }",
    soleil: "U(r, (length(p) - .72 - .1 * n3(p * 4. + uT * .5)) * .7, 3.); vec3 q = p; q.xy = pol(q.xy, 12.); U(r, cn(vec3(q.y, q.x - 1.08 - .08 * sin(uT * 2. + gi * 2.), q.z), .1, .0, .18), 1.);",
    noire: "U(r, length(p) - .7, 4.); for (int i = 0; i < 3; i++) { vec3 q = p; q.xy = ro2(float(i) * 1.05 + uT * .2) * q.xy; q.yz = ro2(uT * .3 + float(i)) * q.yz; U(r, to(q, .86 + .13 * float(i), .018), i == 1 ? 3. : 1.); } vec3 s = p; s.xy = pol(s.xy, 6.); U(r, oc((s - vec3(1.05, 0., 0.)) * vec3(.5, 1.6, 1.6), .1), 3.);",
    portail: "@float R = length(p.xy); U(r, to(p.xzy, .95, .1 + .02 * sin(atan(p.y, p.x) * 12. + uT * 2.)), 1.); vec3 q = p; q.xy = ro2(uT * .3) * q.xy; q.xy = pol(q.xy, 8.); U(r, oc(q - vec3(.95, 0., .1), .17), 2.); float a = atan(p.y, p.x); U(r, max(abs(p.z + .05 - .1 * (1. - R)) - .012 - .02 * max(0., sin(a * 3. + R * 12. - uT * 4.)), R - .86) * .6, 3.);",
    portails: "@for (int i = 0; i < 3; i++) { float f = float(i) - 1.; vec3 q = p - vec3(f * .85, .15 * sin(uT + f), -abs(f) * .3); q.xz = ro2(f * -.5) * q.xz; float R = length(q.xy); U(r, to(q.xzy, .5, .06), 1.); U(r, max(abs(q.z) - .01 - .02 * max(0., sin(atan(q.y, q.x) * 2. + R * 16. - uT * 4.)), R - .46) * .6, i == 1 ? 3. : 2.); }",
    chaine: "@p.xy = ro2(.5) * p.xy; for (int i = -2; i < 3; i++) { vec3 q = p - vec3(float(i) * .52, .05 * sin(uT * 2. + float(i)), 0.); if (mod(float(i) + 4., 2.) > .5) q = q.xzy; q.x -= clamp(q.x, -.16, .16); U(r, to(q, .2, .075), i == 0 ? 3. : mod(float(i) + 4., 4.) < 1. ? 1. : 2.); }",
    bouteille: "p.xy = ro2(.18 * sin(uT * 1.3)) * p.xy; U(r, bt(p + vec3(0., .1, 0.), .38, .12, .95), 1.); U(r, cy(p - vec3(0., .95, 0.), .15, .09), 2.); U(r, max(abs(length(p.xz) - .39) - .012, abs(p.y + .4) - .28), 5.); U(r, max(abs(length(p.xz) - .4) - .012, abs(p.y + .4) - .07), 3.); for (int i = 0; i < 4; i++) { float f = float(i), t = fract(uT * .5 + f * .25); U(r, length(p - vec3(.5 * sin(f * 2.4), -.5 + t * 1.6, .5 * cos(f * 2.4))) - .05 * (1. - t), 3.); }",
    chopes: "@for (int i = 0; i < 2; i++) { float s = float(i) * 2. - 1., k = .5 + .5 * sin(uT * 2.); vec3 q = p - vec3(s * (.52 + .1 * k), -.1, 0.); q.xy = ro2(s * (.12 + .25 * (1. - k))) * q.xy; U(r, cy(q, .36, .5), 1.); U(r, cy(vec3(q.x, abs(q.y) - .38, q.z), .385, .04), 2.); U(r, sm(length(q - vec3(.1, .56, .1)) - .22, sm(length(q - vec3(-.15, .55, 0.)) - .22, length(q - vec3(.08, .54, -.17)) - .2, .1), .1), 5.); vec3 h = q - vec3(s * .42, 0., 0.); U(r, to(h.xzy, .24, .055), 1.); } U(r, oc(p - vec3(0., .75, 0.), .1 + .1 * pow(.5 - .5 * sin(uT * 2.), 8.)), 3.);",
    tel: "@U(r, bx(p, vec3(.55, 1.05, .07), .07), 4.); U(r, bx(p, vec3(.57, 1.07, .05), .07), 1.); vec3 q = p - vec3(0., 0., .07); U(r, bx(q, vec3(.49, .95, .012), .02), 2.); U(r, bx(q - vec3(-.12, .72, .015), vec3(.26, .07, .012), .01), 3.); vec3 k = q; k.y += .45; float i = floor(k.y / .17 + .5); i = clamp(i, -1., 1.); k.y -= i * .17; U(r, bx(k - vec3(-.12 + .1 * h1(i + floor(uT * 1.5)), 0., .015), vec3(.2 + .1 * h1(i + floor(uT * 1.5)), .035, .012), .01), 5.); for (int j = 0; j < 4; j++) { float t = fract(uT * .35 + float(j) * .25); vec3 h = p - vec3(.55 + .15 * sin(t * 9. + float(j)), -.7 + 1.9 * t, .15); h.y -= abs(h.x) * .8; U(r, (length(h) - .11 * sin(t * 3.14)) * .7, 3.); }",
    cartes: "@for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; vec3 q = p + vec3(0., .75, -.05 * f); q.xy = ro2(-f * (.3 + .04 * sin(uT))) * q.xy; q.y -= .85; U(r, bx(q, vec3(.36, .55, .012), .05), 5.); vec2 h = vec2(abs(q.x), q.y); float hd = mod(f + 1.5, 2.) < .5 ? (h.x + abs(h.y) * .75) - .15 : length(vec2(h.x - .07, h.y - .05 - h.x * .6)) - .1; U(r, ex(hd, q.z, .022), mod(f + 1.5, 2.) < .5 ? 1. : 3.); }",
    oeil: "@float b = smoothstep(.96, 1., sin(uT * .9)); vec3 q = p; q.xz = ro2(sin(uT * .7) * .3) * q.xz; q.yz = ro2(-sin(uT * .5) * .15) * q.yz; U(r, length(p) - .72, 5.); float R = length(q.xy); if (q.z > 0.) { U(r, max(length(q) - .735, R - .36 - .015 * sin(atan(q.y, q.x) * 20.)), 1.); U(r, max(length(q) - .75, R - .2), 3.); U(r, max(length(q) - .765, R - .09), 4.); } vec3 k = p; float a = mix(.62, .02, b); U(r, max(length(p) - .82, a * .82 * sqrt(max(0., 1. - p.x * p.x * 1.1)) - abs(p.y) + max(0., -p.z)) * .7, 2.); q = p; q.xy = pol(q.xy, 16.); U(r, max(cp(q, vec3(.85, 0., .1), vec3(1.02, 0., .2), .018), .2 - abs(p.y)), 2.);",
    ailes: "@float w = .22 * sin(uT * 2.2); vec3 q = vec3(abs(p.x) - .08, p.y + .1, p.z); for (int i = 0; i < 7; i++) { float f = float(i); vec3 k = q; k.xz = ro2(w * (1. + q.x * .5)) * k.xz; k.xy = ro2(-1.1 + f * .25) * k.xy; float L = 1.25 - f * .11; U(r, el(k - vec3(L * .55, 0., -.03 * f), vec3(L * .55, .13, .035)) * .7, mod(f, 2.) < .5 ? 5. : 1.); } U(r, el(p + vec3(0., .05, 0.), vec3(.07, .26, .07)), 3.);",
    temple: "p.y += .1; for (int i = 0; i < 3; i++) { float f = float(i); U(r, bx(p + vec3(0., .85 - f * .1, 0.), vec3(1.12 - f * .1, .05, .82 - f * .1), .01), i == 1 ? 1. : 5.); } vec3 q = p; q.x = abs(abs(q.x) - .5) - .24; q.z = abs(q.z) - .5; float a = atan(q.z, q.x); U(r, cy(q, .1 - .008 * cos(a * 10.), .56), 5.); U(r, bx(vec3(q.x, abs(p.y) - .57, q.z), vec3(.13, .04, .13), .01), 1.); U(r, bx(p - vec3(0., .67, 0.), vec3(.95, .07, .65), .01), 1.); U(r, max(abs(p.x) * .42 + p.y - 1.2, max(.74 - p.y, abs(p.z) - .66)) * .85, 5.); U(r, length(p + vec3(0., .15, 0.)) - .17 - .03 * sin(uT * 2.), 3.);",
    bombe: "p.xy = ro2(.45 + .05 * sin(uT * 14.)) * p.xy; U(r, el(p, vec3(.48, .85, .48)), 1.); vec3 q = p; q.xz = pol(q.xz, 4.); U(r, bx(q - vec3(.2, .95, 0.), vec3(.24, .2, .022), .02), 2.); U(r, max(abs(length(p.xz) - .42) - .025, abs(p.y - 1.05) - .1), 2.); U(r, to(p + vec3(0., .1, 0.), .485, .03), 2.); U(r, to(p - vec3(0., .25, 0.), .455, .02 + .02 * step(.5, fract(uT * 1.5))), 3.); U(r, cn(p + vec3(0., .85, 0.), .0, .14, .1), 3.);",
    pieces: "for (int i = 0; i < 5; i++) { float f = float(i); vec3 q = p - vec3(.55 * sin(f * 2.4), mod(1.2 - uT * .35 + f * .5, 2.5) - 1.25, .4 * cos(f * 2.4)); q.xz = ro2(uT * 1.5 + f) * q.xz; q = q.xzy; U(r, cy(q, .34, .04), 1.); U(r, to(vec3(q.x, abs(q.y) - .04, q.z), .3, .03), 2.); U(r, bx(vec3(q.x, abs(q.y) - .05, q.z), vec3(.05, .012, .17), .01), 3.); }",
    balance: "@float a = .22 * sin(uT * 1.1); U(r, cy(p + vec3(0., .1, 0.), .05, .85), 1.); U(r, cy(p + vec3(0., .98, 0.), .42, .06), 1.); U(r, length(p - vec3(0., .82, 0.)) - .1, 3.); vec3 q = p - vec3(0., .75, 0.); q.xy = ro2(-a) * q.xy; U(r, bx(q, vec3(.95, .035, .035), .02), 2.); for (int i = 0; i < 2; i++) { float s = float(i) * 2. - 1.; vec3 k = p - vec3(s * .92 * cos(a), .75 + s * .92 * sin(a), 0.); vec3 m = k; m.xz = pol(m.xz, 3.); U(r, cp(m, vec3(0.), vec3(.33, -.75, 0.), .01), 2.); U(r, max(abs(length(k + vec3(0., .55, 0.)) - .4) - .02, k.y + .74), 1.); }",
    marteau: "@float k = pow(abs(sin(uT * 1.6)), 3.); p.y += .1; vec3 q = p + vec3(.75, .2, 0.); q.xy = ro2(.15 + .75 * k) * q.xy; q.x -= .8; U(r, cp(q, vec3(-.75, 0., 0.), vec3(.35, 0., 0.), .055), 2.); U(r, cy(q - vec3(.45, 0., 0.), .24, .36), 1.); U(r, cy(vec3(q.x - .45, abs(q.y) - .28, q.z), .27, .035), 2.); U(r, cy(p + vec3(-.1, .72, 0.), .5, .1), 1.); U(r, cy(p + vec3(-.1, .86, 0.), .62, .05), 4.); U(r, to(p + vec3(-.1, .6, 0.), .3 + (1. - k) * .55, .012 * (1. - k) + .002), 3.);",
    faux: "@p.xy = ro2(.35) * p.xy; U(r, cp(p, vec3(0., -1.2, 0.), vec3(0., 1.05, 0.), .045), 2.); vec3 q = p - vec3(-.1, .35, 0.); float R = length(q.xy), a = atan(q.y, q.x); float w = .36 * smoothstep(3.1, 1.2, a); U(r, max(max(max(R - .82, .82 - w - R), abs(q.z) - .012 - .1 * max(0., R - .7) * 0.), max(1.15 - a, a - 3.1) * .7) * .8, 1.); U(r, max(max(abs(R - .82) - .012, abs(q.z) - .02), max(1.15 - a, a - 3.05) * .7) * .8, 3.); U(r, bx(p - vec3(0., 1., 0.), vec3(.09, .13, .09), .03), 4.);",
    adn: "for (int i = 0; i < 2; i++) { float s = float(i) * 3.1416, a = p.y * 3.2 + uT + s; U(r, max(length(p.xz - .45 * vec2(cos(a), sin(a))) - .09, abs(p.y) - 1.15) * .6, float(i) + 1.); } float y = clamp(floor(p.y / .2 + .5), -5., 5.) * .2, a = y * 3.2 + uT; vec3 q = p - vec3(0., y, 0.); q.xz = ro2(a) * q.xz; U(r, cp(q, vec3(-.42, 0., 0.), vec3(.42, 0., 0.), .028), 5.); U(r, length(q) - .06, 3.);",
    disco: "p.y += .1; vec3 n = normalize(p); float la = asin(n.y) * 8., lo = atan(n.z, n.x) * 6.; float g = max(smoothstep(.42, .5, abs(fract(la) - .5)), smoothstep(.42, .5, abs(fract(lo) - .5))); float id = h2(vec2(floor(la), floor(lo)) + floor(uT * 3.)); U(r, length(p) - .8 + .02 * g, id > .8 ? 3. : id > .4 ? 1. : 5.); U(r, cy(p - vec3(0., .85, 0.), .16, .06), 2.); U(r, cy(p - vec3(0., 1.3, 0.), .02, .4), 2.);",
    taco: "@p.xy = ro2(.08 * sin(uT * 2.)) * p.xy; p.y += .45; float R = length(p.xy) ; vec3 q = vec3(p.x, p.y, abs(p.z) - .16 - .16 * p.y); U(r, max(max(R - .98, abs(q.z) - .035), -p.y) * .75, 1.); float n = ns(p.xy * 9.) ; U(r, max(max(R - 1.02 - .1 * ns(vec2(atan(p.y, p.x) * 9., 1.)), abs(p.z) - .13), .1 - p.y) * .6, n > .62 ? 3. : 2.); vec3 k = p; k.xy = pol(k.xy, 16.); U(r, max(length(k - vec3(.98, 0., 0.)) - .1, -p.y), mod(gi, 3.) < 1. ? 3. : 5.);",
    gemmes: "vec3 q = p; q.xz = ro2(uT * .5) * q.xz; float a = atan(q.z, q.x), k = floor(a / (TAU / 6.) + .5); q.xz = pol(q.xz, 6.); q -= vec3(.85, .12 * sin(uT * 1.5 + k * 1.05), 0.); q.y *= .7; U(r, oc(q, .24), 10. + mod(k, 6.)); U(r, length(p) - .1 - .04 * sin(uT * 3.), 3.); U(r, to(p, .85, .008), 2.);",
    poing: "@float k = pow(max(0., sin(uT * 1.4)), 8.); p.z -= .35 * k; p.xz = ro2(-.45) * p.xz; U(r, bx(p - vec3(0., .05, 0.), vec3(.42, .42, .36), .16), 1.); for (int i = 0; i < 4; i++) U(r, bx(p - vec3(-.33 + float(i) * .22, .12, .36), vec3(.105, .36, .16), .1), 1.); U(r, cp(p, vec3(-.42, -.25, .4), vec3(.12, -.3, .56), .12), 1.); U(r, cy(p + vec3(0., .72, 0.), .34, .28), 2.); U(r, to(p + vec3(0., .5, 0.), .36, .06), 3.);",
    tour: "p.y += .15; U(r, cn(p + vec3(0., .1, 0.), .5, .4, .85), 1.); U(r, cy(p - vec3(0., .8, 0.), .52, .1), 1.); vec3 q = p; q.xz = pol(q.xz, 8.); U(r, bx(q - vec3(.45, .98, 0.), vec3(.07, .1, .09), .01), 1.); q = p; q.y = mod(q.y + .8, .5) - .25; q.xz = pol(q.xz, 4.); U(r, max(bx(q - vec3(.45, 0., 0.), vec3(.05, .1, .04), .02), abs(p.y) - .75), 3.); U(r, cy(p - vec3(0., 1.3, 0.), .015, .35), 2.); q = p - vec3(.22, 1.5, .04 * sin(p.x * 14. - uT * 6.)); U(r, bx(q, vec3(.2, .11, .012), .005), 3.); q = p; q.xz = abs(q.xz) - .72; U(r, cy(q + vec3(0., .55, 0.), .2, .42), 2.); U(r, cn(q - vec3(0., .02, 0.), .26, .0, .16), 1.); U(r, bx(p + vec3(0., .95, 0.), vec3(1., .06, 1.), .03), 4.);",
    bougie: "p.y += .35; U(r, cy(p, .27 + .02 * ns(vec2(atan(p.z, p.x) * 2., p.y * 3.)), .55), 5.); U(r, cy(p + vec3(0., .6, 0.), .55, .06), 1.); U(r, to(p + vec3(0., .52, 0.), .52, .05), 1.); U(r, cy(p - vec3(0., .6, 0.), .015, .1), 4.); U(r, fl(p - vec3(0., .78, 0.), .42), 3.);",
    arbre: "p.y += .1; U(r, cn(p + vec3(0., .55, 0.), .2, .1, .5) - .03 * ns(p.xy * 8.), 4.); vec3 q = p; q.xz = pol(q.xz, 5.); U(r, cp(q, vec3(.0, -.95, 0.), vec3(.4, -1.05, 0.), .06), 4.); U(r, cp(q, vec3(0., -.15, 0.), vec3(.5, .3, 0.), .045), 4.); float d = length(p - vec3(0., .55, 0.)) - .5; d = sm(d, length(q - vec3(.5, .3, 0.)) - .32, .2); U(r, (d + .12 * (n3(p * 5.) - .5) + .02 * sin(uT + p.x * 5.)) * .6, n3(p * 4.) > .55 ? 1. : 2.); vec3 k = p; k.xz = ro2(uT * .4) * k.xz; k.xz = pol(k.xz, 5.); U(r, length(k - vec3(1., .2 + .3 * sin(uT + gi * 2.), 0.)) - .035, 3.);",
    masque: "@p.xy = ro2(.12 * sin(uT)) * p.xy; for (int i = 0; i < 2; i++) { float s = float(i) * 2. - 1.; vec3 q = p - vec3(s * .42, s * -.18, s * .16); q.xy = ro2(s * -.22) * q.xy; vec3 a = vec3(abs(q.x), q.yz); float d = el(q, vec3(.5, .72, .3)); d = max(d, -d - .06); d = max(d, -q.z - .02); d = max(d, -el(a - vec3(.19, .15 + .04 * s, .25), vec3(.12, .06, .3))); float m = length(q.xy - vec2(0., s > 0. ? -.12 : -.52)); d = max(d, -max(max(abs(m - .24) - .05, abs(q.z - .2) - .4), s > 0. ? q.y + .2 : -q.y - .42)); U(r, d * .7, s > 0. ? 5. : 1.); U(r, el(a - vec3(.19, -.05 - .4 * fract(uT * .4 + .3 * s), .27), vec3(.025, .05, .025)), 3.); }",
    boussole: "@p.yz = ro2(-.9) * p.yz; U(r, cy(p, .9, .1), 1.); U(r, to(p - vec3(0., .1, 0.), .88, .06), 2.); U(r, cy(p - vec3(0., .1, 0.), .8, .01), 4.); vec3 q = p; q.xz = pol(q.xz, 8.); U(r, bx(q - vec3(.68, .12, 0.), vec3(.07, .01, .015), .005), 5.); q = p; q.xz = ro2(1.2 * sin(uT * .9) + .5 * sin(uT * 2.3)) * q.xz; U(r, max(abs(q.y - .17) - .02, abs(q.x) * .22 + abs(q.z) - .13) * .8, q.x > 0. ? 3. : 5.); U(r, length(p - vec3(0., .18, 0.)) - .06, 2.);",
    biberon: "p.xy = ro2(.3 + .1 * sin(uT * 1.5)) * p.xy; U(r, cy(p + vec3(0., .25, 0.), .38, .6) - .05, 5.); U(r, cy(p + vec3(0., .4, 0.), .44, .4), 1.); U(r, cy(p - vec3(0., .48, 0.), .42, .11), 2.); U(r, sm(cn(p - vec3(0., .7, 0.), .34, .12, .14), length(p - vec3(0., .95, 0.)) - .13, .15), 3.); vec3 q = p; q.y = mod(q.y + .85, .2) - .1; U(r, max(bx(q - vec3(0., 0., .44), vec3(.12, .012, .03), .005), abs(p.y + .4) - .35), 5.);",
    crayons: "@for (int i = 0; i < 5; i++) { float f = float(i) - 2.; vec3 q = p - vec3(f * .36, .12 * sin(uT * 2.5 + f), 0.); q.xy = ro2(-f * .1) * q.xy; vec3 h = q; h.xz = pol(h.xz, 6.); U(r, max(h.x - .14, abs(q.y + .15) - .7) * .85, 10. + float(i)); U(r, cn(q - vec3(0., .68, 0.), .15, .05, .13), 5.); U(r, cn(q - vec3(0., .86, 0.), .05, .0, .06), 10. + float(i)); }",
    camp: "p.y += .45; vec3 q = p; q.xz = pol(q.xz, 5.); U(r, cp(q, vec3(.75, -.4, 0.), vec3(.05, .05, 0.), .1), 4.); q = p; q.xz = pol(q.xz, 11.); U(r, length(q - vec3(.95, -.42, 0.)) - .13 - .03 * h1(gi), 2.); U(r, fl(p + vec3(0., .15, 0.), 1.15), 3.); vec3 k = p; k.xz = ro2(1.) * k.xz; U(r, fl(k - vec3(.18, -.2, 0.), .75), 1.);",
    fusee: "p.xy = ro2(-.6 + .06 * sin(uT * 2.)) * p.xy; float y = p.y; U(r, (length(p.xz) - .3 * sqrt(max(0., 1. - pow(max(0., (y + .1) / 1.1), 2.))) ) * .7 + max(0., -y - .65), 5.); U(r, max(length(p.xz) - .31, abs(y + .1) - .07), 1.); vec3 q = p; q.xz = pol(q.xz, 3.); U(r, max(bx(q - vec3(.38, -.55, 0.), vec3(.24, .3, .03), .02), q.x + q.y * .8 - .28), 1.); U(r, length(p - vec3(0., .3, .24)) - .1, 3.); U(r, cn(p + vec3(0., .72, 0.), .2, .14, .08), 4.); vec3 f = p + vec3(0., .85, 0.); f.y *= -1.; U(r, fl(f, .55 + .06 * sin(uT * 30.)), 3.);",
    porte: "@float o = 1.75 * smoothstep(.35, 1., uE) + .06 * sin(uT); vec3 q = vec3(abs(p.x), p.yz); U(r, min(bx(q - vec3(.62, 0., 0.), vec3(.1, 1.12, .14), .03), bx(p - vec3(0., 1.1, 0.), vec3(.78, .12, .18), .03)), 1.); U(r, bx(p + vec3(0., 1.15, 0.), vec3(.85, .05, .3), .02), 4.); U(r, bx(p + vec3(0., 0., .06), vec3(.53, 1., .012), .005), 3.); vec3 d = p - vec3(-.52, 0., .06); d.xz = ro2(o) * d.xz; d.x -= .52; float pn = bx(vec3(d.x, abs(d.y - .02) - .48, d.z - .05), vec3(.36, .36, .03), .02); U(r, max(bx(d, vec3(.51, 1., .045), .02), -pn), 2.); U(r, length(d - vec3(.4, 0., .09)) - .055, 1.);",
    laurier: "@for (int i = 0; i < 9; i++) { float a = -1.35 + float(i) * .3; vec3 q = vec3(abs(p.x), p.yz) - .85 * vec3(cos(a), sin(a), 0.); q.xy = ro2(a + 1.57 - .5) * q.xy; U(r, el(q - vec3(.0, .0, .07), vec3(.24, .085, .03)) * .8, 1.); q = vec3(abs(p.x), p.yz) - .85 * vec3(cos(a), sin(a), 0.); q.xy = ro2(a + 1.57 + .5) * q.xy; U(r, el(q + vec3(0., 0., .05), vec3(.2, .075, .03)) * .8, 2.); } U(r, max(to(p.xzy, .85, .02), p.y - .85), 2.); r.x *= .85; vec2 k = ep(p * 1.55 + vec3(0., .1, 0.)); k.x /= 1.55; if (k.x < r.x) r = k;",
    cube: "float o = .09 + .08 * sin(uT * 1.2) ; vec3 q = abs(p) - .36 - o; U(r, bx(q, vec3(.33), .03), 4.); vec3 k = abs(q); float e = min(max(k.x, k.y), min(max(k.y, k.z), max(k.x, k.z))); U(r, max(bx(q, vec3(.345), .02), .3 - e) , 1.); U(r, oc(p, .5 + .06 * sin(uT * 3.)), 3.); U(r, to(p.xzy, 1.18, .01), 2.);",
    cubes: "for (int i = 0; i < 5; i++) { float f = float(i), a = f * TAU / 5. + uT * .35; vec3 q = p - vec3(.85 * cos(a), .25 * sin(a * 2.), .85 * sin(a)); q.xy = ro2(uT * .5 + f) * q.xy; q.yz = ro2(uT * .4 + f) * q.yz; U(r, max(bx(q, vec3(.24), .02), .2 - max(min(abs(q.x), abs(q.y)), max(min(abs(q.y), abs(q.z)), min(abs(q.x), abs(q.z))))), 1.); U(r, length(q) - .13, 10. + f); } U(r, oc(p, .22), 3.);",
    arene: "p.yz = ro2(-.35) * p.yz; p.y += .1; p.z *= 1.15; float R = length(p.xz), a = atan(p.z, p.x); for (int i = 0; i < 3; i++) { float f = float(i); float h = -.45 + f * .34; float w = max(abs(R - 1. + .13 * (2. - f) * 0.) - .1, abs(p.y - h) - .15); if (p.x + p.z * .4 > .3 && i == 2) continue; vec2 q = vec2((fract(a / TAU * 22.) - .5) * R * .28, p.y - h + .05); w = max(w, -max(length(vec2(q.x, max(q.y, 0.))) - .075, -q.y - .1)); U(r, w * .7, mod(f, 2.) + 1.); } for (int i = 0; i < 4; i++) { float f = float(i); U(r, max(abs(R - .5 - f * .12) - .06, abs(p.y + .5 - f * .06) - .06 - f * .03) * .8, 5.); } U(r, cy(p + vec3(0., .58, 0.), 1.2, .03), 4.); U(r, fl(p + vec3(0., .35, 0.), .45), 3.);",
    horloge: "@U(r, cy(p.xzy, .95, .1), 1.); U(r, to(p.xzy - vec3(0., .1, 0.), .93, .07), 2.); U(r, cy(p.xzy - vec3(0., .1, 0.), .84, .01), 4.); vec3 q = p; q.xy = pol(q.xy, 12.); U(r, bx(q - vec3(.72, 0., .12), vec3(mod(gi, 3.) < .5 ? .1 : .05, .02, .012), .005), 5.); q = p; q.xy = ro2(uT * 1.6) * q.xy; U(r, bx(q - vec3(0., .3, .17), vec3(.022, .36, .012), .005), 3.); q = p; q.xy = ro2(uT * .27) * q.xy; U(r, bx(q - vec3(0., .2, .14), vec3(.04, .25, .012), .005), 2.); U(r, length(p - vec3(0., 0., .17)) - .06, 2.); q = p; q.xy = ro2(-uT * .5) * q.xy; q.xy = pol(q.xy, 16.); U(r, bx(q - vec3(1.04, 0., -.02), vec3(.08, .07, .06), .02), 1.);",
    anneau: "p.yz = ro2(1.1 + .15 * sin(uT * .8)) * p.yz; float R = length(p.xz), a = atan(p.z, p.x); U(r, length(max(vec2(abs(R - .78) - .05, abs(p.y) - .15), 0.)) - .045, 1.); float g = step(.45, ns(vec2(a * 14., 3.))) * step(abs(p.y), .06); U(r, max(abs(R - .88) - .004, abs(p.y + .04 * sin(a * 38.)) - .012), 3.);",
    alliances: "@p.xy = ro2(.1 * sin(uT * 1.2)) * p.xy; for (int i = 0; i < 2; i++) { float s = float(i) * 2. - 1.; vec3 q = p - vec3(s * (.36 + .05 * sin(uT)), -.1, 0.); q.xz = ro2(s * .55) * q.xz; float R = length(q.xy); U(r, length(max(vec2(abs(R - .56) - .03, abs(q.z) - .07), 0.)) - .035, i == 0 ? 1. : 2.); if (i == 0) { vec3 k = q - vec3(0., .76, 0.); U(r, max(oc(k * vec3(1., .85, 1.), .24), k.y - .12), 3.); } }",
    tombe: "@p.y += .2; float d = ex(p.y > .35 ? length(vec2(p.x, p.y - .35)) - .5 : abs(p.x) - .5, p.z, .12); d = max(d, -p.y - 1.1); U(r, (d + .025 * n3(p * 9.)) * .8, 1.); U(r, el(p + vec3(0., 1., -.35), vec3(1.1, .32, .75)) + .04 * n3(p * 7.), 4.); U(r, max(bx(p - vec3(0., .42, .13), vec3(.24, .03, .02), .005), 0. * p.x), 3.); U(r, bx(p - vec3(0., .2, .13), vec3(.32, .025, .02), .005), 5.); U(r, bx(p - vec3(0., .05, .13), vec3(.18, .025, .02), .005), 5.); for (int i = 0; i < 3; i++) { float f = float(i), t = fract(uT * .2 + f * .33); U(r, length(p - vec3(.6 * sin(f * 2.3 + t * 3.), -.6 + 1.7 * t, .35)) - .06 * sin(t * 3.14), 3.); }",
    coeur: "@float b = 1. + .07 * pow(abs(sin(uT * 2.4)), 6.); p /= b; vec3 q = p; q.y -= .1; float x = abs(q.x); q.y -= x * sqrt(max(0., 1.35 - x)) * .62; U(r, (length(vec3(q.x, q.y * 1.05, q.z * 1.45)) - .72) * .55, 1.); vec3 k = p; k.xz = ro2(uT * .7) * k.xz; k.xy = ro2(.35) * k.xy; U(r, to(k, 1.05, .016), 3.); U(r, length(k - vec3(1.05, 0., 0.)) - .06, 3.);",
    parapluie: "@p.xy = ro2(.25 + .06 * sin(uT * 1.5)) * p.xy; p.y -= .1; float a = atan(p.z, p.x), s = abs(sin(a * 4.)); float d = length(p * vec3(1., 1.25, 1.)) - .98 + .05 * (1. - s); U(r, max(abs(d) - .015, -p.y + .1 + .06 * s) * .7, s > .25 ? 1. : 2.); U(r, cy(p - vec3(0., -.1, 0.), .028, 1.), 2.); vec3 q = p - vec3(.13, -1.1, 0.); U(r, max(to(q.xzy, .13, .035), q.y), 3.);",
    bicorne: "@p.y -= .05; p.xz = ro2(.12 * sin(uT)) * p.xz; float w = .72 * sqrt(max(0., 1. - p.x * p.x / 1.35)) ; float d = max(max(p.y - w + .1, abs(p.z) - .2 * (1. - p.x * p.x * .55) + .1 * max(0., p.y)), -p.y - .32 + .2 * p.x * p.x); U(r, d * .6, 4.); U(r, max(max(abs(p.y - w + .1) - .03, abs(p.x) - 1.05), abs(p.z) - .13) * .6, 1.); U(r, cy((p - vec3(.33, .12, .2)).xzy, .16, .03), 3.); U(r, cy((p - vec3(.33, .12, .22)).xzy, .11, .03), 5.); U(r, cy((p - vec3(.33, .12, .24)).xzy, .06, .03), 2.); U(r, bx(p - vec3(.33, -.05, .19), vec3(.03, .2, .02), .01), 1.);",
    dome: "p.y += .3; for (int i = 0; i < 5; i++) { float f = float(i), a = f * 1.5708 + .6; vec3 q = p - (i == 4 ? vec3(0.) : vec3(.62 * cos(a), -.18, .62 * sin(a))); float s = i == 4 ? 1.2 : .8; q /= s; U(r, cy(q + vec3(0., .4, 0.), .2, .5) * s, f == 4. ? 1. : 5.); float y = q.y - .38, R = .29 * sqrt(max(0., 1. - pow(y / .3, 2.))); R = y > .1 ? mix(.27, .0, smoothstep(.08, .52, y)) : R; float tw = .02 * sin(atan(q.z, q.x) * 6. + y * 12.); U(r, max((length(q.xz) - R - tw) * .6, abs(y - .12) - .42) * s, mod(f, 2.) + 1.); U(r, length(q - vec3(0., .95, 0.)) * s - .05, 3.); } U(r, bx(p + vec3(0., .75, 0.), vec3(1., .1, 1.), .02), 4.);",
    question: "@vec2 q = p.xy - vec2(0., .4); float a = atan(q.y, q.x); float d = abs(length(q) - .42) - .13; if (q.x < 0. && q.y < 0.) d = length(q + vec2(.42, 0.)) - .13; d = min(d, length(vec2(p.x, max(abs(p.y + .22) - .16, 0.))) - .13); U(r, ex(d, p.z, .14) * .85, 1.); U(r, length(p + vec3(0., .82 + .04 * sin(uT * 3.), 0.)) - .17, 3.); vec3 k = p; k.xz = ro2(uT) * k.xz; k.xy = ro2(.3) * k.xy; U(r, to(k, 1.05, .012), 2.);",
    gateau: "p.y += .3; U(r, cy(p + vec3(0., .35, 0.), .85, .24) - .03, 1.); U(r, cy(p - vec3(0., .12, 0.), .6, .22) - .03, 5.); float a = atan(p.z, p.x); U(r, max(abs(length(p.xz) - .86) - .04, abs(p.y + .12 + .07 * sin(a * 11.)) - .09) * .7, 5.); U(r, max(abs(length(p.xz) - .61) - .04, abs(p.y - .33 + .05 * sin(a * 9.)) - .07) * .7, 2.); vec3 q = p; q.xz = pol(q.xz, 6.); U(r, cy(q - vec3(.4, .55, 0.), .035, .19), 2.); U(r, fl(q - vec3(.4, .8, 0.), .2), 3.); U(r, cy(p + vec3(0., .65, 0.), 1.08, .04), 4.);",
    bulles: "for (int i = 0; i < 6; i++) { float f = float(i), t = fract(uT * .12 + f / 6.); vec3 q = p - vec3(.6 * sin(f * 2.4 + t * 2.), -1.1 + 2.2 * t, .5 * cos(f * 2.4)); U(r, length(q) - (.12 + .16 * h1(f + 3.)) * sin(t * 3.14), mod(f, 3.) + 1.); } float w = .03 * sin(p.x * 7. + uT * 3.) * sin(p.y * 6. - uT * 2.); float d = length(p) - .55 - w; U(r, d * .8, 2.); U(r, length(p - vec3(-.18, .2, .42)) - .13, 3.);",
    volcan: "p.y += .35; float a = atan(p.z, p.x); float n = ns(vec2(a * 3., p.y * 4.)); float R = .28 + .75 * pow(clamp(.55 - p.y, 0., 1.4), 1.25); U(r, max(max((length(p.xz) - R - .09 * n) * .55, p.y - .5), -p.y - .6), ns(vec2(a * 2.5, p.y * 1.5 - uT * .15)) > .66 ? 3. : 4.); U(r, cy(p - vec3(0., .47, 0.), .24, .05), 3.); for (int i = 0; i < 5; i++) { float f = float(i), t = fract(uT * .45 + f * .2); U(r, length(p - vec3(.75 * t * sin(f * 2.4), .5 + 1.9 * t - 2. * t * t, .75 * t * cos(f * 2.4))) - .075 * (1. - t * .6), 3.); } U(r, fl(p - vec3(0., .55, 0.), .5), 1.);",
    nuage: "@p.y -= .05 * sin(uT); float d = length(p) - .5; d = sm(d, length(p - vec3(.55, -.12, .05)) - .38, .25); d = sm(d, length(p + vec3(.55, .14, 0.)) - .36, .25); d = sm(d, length(p - vec3(.2, .3, -.05)) - .36, .25); d = sm(d, length(p - vec3(.95, -.25, 0.)) - .22, .2); d = sm(d, length(p + vec3(.95, .27, 0.)) - .2, .2); U(r, (d + .07 * n3(p * 5. + uT * .2)) * .7, 5.); U(r, length(p - vec3(.35, .6, -.45)) - .42, 3.); vec3 q = p - vec3(.35, .6, -.45); q.xy = ro2(uT * .15) * q.xy; q.xy = pol(q.xy, 12.); U(r, bx(q - vec3(.68, 0., 0.), vec3(.1, .02, .02), .01), 1.);",
    mont: "p.y += .55; float d = 9.; for (int i = 0; i < 4; i++) { float f = float(i); vec3 q = p - vec3(.55 * (f - 1.3), 0., .3 * sin(f * 3.)); q.xz = ro2(f) * q.xz; float h = 1.25 - .28 * abs(f - 1.3); d = min(d, max((max(abs(q.x) + abs(q.z) * .5, abs(q.z) + abs(q.x) * .3) + (q.y - h) * .5) * .7, -q.y - .15)); } d -= .06 * (n3(p * 6.) - .3); U(r, d * .75, p.y + .22 * ns(p.xz * 7.) > .55 ? 5. : 1.); U(r, cy(p + vec3(0., .15, 0.), 1.2, .05), 2.); vec3 k = p; k.xz = ro2(uT * .8) * k.xz; k.xz = pol(k.xz, 5.); U(r, oc(k - vec3(1.05, .5 + .4 * sin(gi * 2. + uT), 0.), .06), 3.);",
    dragon: "float d = 9.; vec3 a = vec3(0.); for (int i = 0; i < 11; i++) { float f = float(i) / 10., t = f * 7. - uT * 1.4; vec3 b = vec3(.75 * cos(f * 6.8 + uT * .35), 1.05 - 2.1 * f + .1 * sin(t), .75 * sin(f * 6.8 + uT * .35)); if (i > 0) { d = sm(d, cp(p, a, b, .17 * (1. - f * .75)), .06); } else { vec3 q = p - b; float c = uT * .35; q.xz = ro2(c) * q.xz; U(r, sm(el(q + vec3(0., 0., -.0), vec3(.17, .14, .2)), el(q + vec3(0., .05, .22), vec3(.1, .07, .2)), .1), 1.); vec3 m = vec3(abs(q.x), q.yz); U(r, cp(m, vec3(.08, .1, .08), vec3(.17, .32, .3), .03), 2.); U(r, length(m - vec3(.1, .05, -.1)) - .035, 3.); vec3 w = q + vec3(0., .1, .42); w = w.xzy; w.y *= -1.; U(r, fl(w, .3 + .1 * sin(uT * 9.)), 3.); } a = b; } float s = .02 * abs(sin(p.y * 34.)); U(r, (d + s) * .65, 1.); U(r, (d + .01 + .1 * smoothstep(.2, .0, abs(fract(p.y * 5. + atan(p.z, p.x)) - .5) ) ) * .65 + .08, 2.);",
    eclair: "@vec2 q = p.xy; float d = max(max(q.y - 1.05, -q.y - .02), abs(q.x - .12 - q.y * .35) - .25 * (.6 + q.y * .3)); float e = max(max(q.y - .12, -q.y - 1.15), abs(q.x + .02 - (q.y - .1) * .35) - .27 * clamp((q.y + 1.15) / 1.27, 0., 1.)); U(r, ex(min(d, e) * .8, p.z, .13), fract(uT * .8) < .12 ? 3. : 1.); vec3 k = p; k.xy = ro2(uT) * k.xy; k.xy = pol(k.xy, 7.); U(r, bx(k - vec3(1.08, 0., 0.), vec3(.09, .015, .015), .01), 3.);",
    lune: "@float c = length(p) - .85 + .025 * n3(p * 7.); U(r, max(c, -(length(p.xy - vec2(.42, .2)) - .7)), 5.); for (int i = 0; i < 5; i++) { float f = float(i); U(r, oc(p - vec3(.35 + .4 * sin(f * 2.1), .2 + .5 * cos(f * 2.6), .3), .05 + .035 * sin(uT * 2. + f * 2.)), 3.); }",
    goutte: "float w = sin(uT * 1.8); p.y -= .08 * w; float y = p.y; float R = .62 * sqrt(max(0., 1. - pow((y + .35) / .62, 2.))); R = y > -.1 ? .56 * pow(max(0., 1. - (y + .1) / 1.25), 1.4) : R; U(r, (length(p.xz) - R) * .6 + max(0., y - 1.15) + max(0., -y - .97), 1.); for (int i = 0; i < 3; i++) { float t = fract(uT * .3 + float(i) * .33); U(r, to(p + vec3(0., 1.12, 0.), .2 + t, .022 * (1. - t) + .001), 2.); } U(r, length(p - vec3(-.2, -.2, .42)) - .07, 3.);",
    mer: "p.yz = ro2(-.3) * p.yz; float h = .1 * sin(p.x * 4. + uT * 1.6) + .07 * sin(p.z * 5. - uT * 1.9) + .05 * sin((p.x + p.z) * 8. + uT * 2.6); U(r, max(length(p.xz) - 1.1, abs(p.y + .45 - h * .5) - .3 - h * .5) * .55, h > .1 ? 5. : 1.); U(r, max(length(p.xz) - 1.16, abs(p.y + .82) - .06), 2.); for (int i = 0; i < 6; i++) { float f = float(i), t = fract(uT * .16 + f * .17); vec3 q = p - vec3(.6 * sin(f * 2.4), -.2 + 1.3 * t, .6 * cos(f * 2.4)); q.y *= .6; U(r, (length(q) - .075 * sin(t * 3.14)) * .8, 3.); }",
    cage: "p.y -= .05; p.xy = ro2(.1 * sin(uT * 1.4)) * p.xy; vec3 q = p; q.xz = pol(q.xz, 12.); U(r, cy(q - vec3(.68, -.1, 0.), .03, .75), 1.); U(r, cy(p + vec3(0., .88, 0.), .76, .06), 1.); U(r, to(p - vec3(0., .62, 0.), .68, .045), 2.); U(r, max(abs(length(q - vec3(0., .6, 0.)) - .68) - .03, max(abs(q.z) - .03, .6 - p.y)) * .8, 1.); U(r, to((p - vec3(0., 1.36, 0.)).xzy, .1, .03), 2.); U(r, length(p + vec3(0., .25 + .08 * sin(uT * 2.), 0.)) - .25 - .03 * sin(uT * 5.), 3.); U(r, to(p + vec3(0., .1, 0.), .68, .03), 2.);",
    flamme: "p.y += .3; U(r, fl(p, 1.35), 3.); vec3 q = p; q.xz = ro2(uT * .8) * q.xz; U(r, to(q + vec3(0., .5, 0.), .8, .03), 2.); q.xz = pol(q.xz, 5.); U(r, oc(q + vec3(-.8, .5, 0.), .1), 1.);",
    elements: "vec3 q = p; q.xz = ro2(uT * .4) * q.xz; float a = q.x; U(r, fl(q - vec3(.75, -.3, 0.), .7), 10.); U(r, (length(q + vec3(.75, .05, 0.)) - .3 - .04 * n3(q * 6. + uT)) * .8, 12.); U(r, oc(q - vec3(0., -.05, .75), .4) - .03 * n3(q * 8.), 13.); vec3 k = q + vec3(0., .05, .75); float R = length(k.xz); U(r, max(abs(R - .12 - .22 * (k.y + .4)) - .02 - .02 * sin(atan(k.z, k.x) * 2. + k.y * 14. - uT * 6.), abs(k.y) - .4) * .6, 5.); U(r, to(p, .75, .01), 2.); U(r, oc(p, .2 + .03 * sin(uT * 2.)), 3.);",
    bouclier: "@vec3 q = p; q.z += .22 * q.x * q.x; float w = .72 * sqrt(max(0., 1. - pow(max(0., (.25 - q.y) / 1.35), 2.))); float d = max(max(abs(q.x) - w, q.y - .85 - .08 * cos(q.x * 4.)), -q.y - 1.12); U(r, ex(d * .75, q.z, .06), 2.); U(r, max(ex(abs(d + .04) - .045, q.z, .1), d) * .75, 1.); U(r, max(ex(min(abs(q.x) - .05, abs(q.y - .15) - .05), q.z, .09), d) * .75, 1.); U(r, oc(q - vec3(0., .15, .1), .24), 3.);",
    balle: "p.xy = ro2(-.5) * p.xy; float y = p.y; p.xz = ro2(uT * 4.) * p.xz; U(r, max(length(p.xz) - .27, abs(y + .4) - .5), 1.); float R = .25 * sqrt(max(0., 1. - pow(max(0., y - .05) / .95, 2.))); U(r, max((length(p.xz) - R) * .6, max(.05 - y, y - 1.02)), 2.); U(r, cy(p + vec3(0., .92, 0.), .29, .05), 1.); U(r, to(p + vec3(0., .82, 0.), .27, .03), 4.); vec3 q = p; q.y += .45; q.xz = pol(q.xz, 2.); U(r, bx(q - vec3(.27, 0., 0.), vec3(.02, .28, .06), .01), 3.);",
    mallette: "@float o = (.5 + .5 * sin(uT * .8)) * .8 + .3; p.y += .35; p.yz = ro2(-.3) * p.yz; U(r, max(bx(p, vec3(.85, .2, .55), .06), -bx(p - vec3(0., .12, 0.), vec3(.76, .2, .46), .03)), 4.); vec3 q = p - vec3(0., .2, -.55); q.yz = ro2(1.25 + o * .4) * q.yz; q.z -= .55; U(r, bx(q, vec3(.85, .08, .55), .05), 4.); U(r, bx(vec3(abs(p.x) - .5, p.y - .12, p.z - .55), vec3(.09, .07, .03), .01), 1.); q = p; q.xz = mod(q.xz + .12, .24) - .12; vec2 id = floor((p.xz + .12) / .24); float h = h2(id); q.xy = ro2((h - .5)) * q.xy; U(r, max(oc((q - vec3(0., .1 + .12 * h, 0.)) * vec3(1.6, .7, 1.6), .2) * .6, bx(p, vec3(.74, .7, .44), .01)), h > .5 ? 3. : 1.);",
    cadenas: "@U(r, bx(p + vec3(0., .35, 0.), vec3(.62, .5, .24), .1), 1.); vec3 q = p - vec3(0., .2, 0.); q.y -= clamp(q.y, 0., .25); U(r, max(to(q.xzy, .42, .1), -p.y + .05), 2.); U(r, cy((p + vec3(0., .28, -.24)).xzy, .12, .03), 3.); U(r, bx(p + vec3(0., .5, -.24), vec3(.045, .16, .03), .01), 3.);",
    ville: "vec2 g = clamp(floor(p.xz / .38 + .5), -2., 2.); vec3 q = p; q.xz -= g * .38; float h = h2(g + 7.), H = .2 + .5 * h * h + .3 * exp(-dot(g, g) * .5); vec2 w = floor(vec2(p.y * 11., (q.x + q.z) * 16.)); U(r, bx(q - vec3(0., H - .9, 0.), vec3(.13, H, .13), .01) * .62, step(.72, h2(w + g * 5. + floor(uT * .3 + h * 9.))) * step(.3, fract(p.y * 11.)) > .5 ? 3. : h > .5 ? 1. : 2.); U(r, cy(p - vec3(0., .75, 0.), .015, .4), 2.); U(r, length(p - vec3(0., 1.18, 0.)) - .04, 3.); U(r, bx(p + vec3(0., .95, 0.), vec3(1., .05, 1.), .03), 4.);",
    piliers: "@for (int i = 0; i < 5; i++) { float f = float(i) - 2., h = i == 0 ? .35 : i == 1 ? .22 : i == 2 ? 1. : i == 3 ? .8 : .55; h *= smoothstep(0., .8, uE); vec3 q = p - vec3(f * .43, h - 1., 0.); U(r, bx(q, vec3(.17, h, .17), .02), 10. + float(i)); U(r, bx(q - vec3(0., h, 0.), vec3(.2, .03, .2), .01), 1.); } U(r, bx(p + vec3(0., 1.05, 0.), vec3(1.2, .05, .4), .02), 4.);",
    casque: "p.y += .1; float d = length(p * vec3(1., .92, .95)) - .68; U(r, max(max(abs(d) - .03, -p.y - .25), 0. * p.x), 1.); vec3 a = vec3(abs(p.x), p.yz); U(r, max(max(abs(length(p.xz * vec2(1., .92)) - .66) - .035, abs(p.y + .5) - .32), -max(abs(p.x) - .17 + .3 * max(0., -.2 - p.y) * 0., .1 - p.z)), 1.); U(r, bx(p - vec3(0., -.25, .7), vec3(.045, .28, .03), .02), 2.); U(r, max(max(abs(length(p.yz - vec2(.1, -.05)) - .93) - .16, abs(p.x) - .045 - .01 * sin(atan(p.y, p.z) * 40.)), -p.y - .1 - max(0., -p.z) * .9), 3.); U(r, to(p + vec3(0., .2, 0.), .68, .035), 2.);",
    feu_rampe: "@for (int i = 0; i < 6; i++) { float a = float(i) * TAU / 6. + uT * .5; vec3 q = p - vec3(.8 * cos(a), -.35, .8 * sin(a)); U(r, fl(q, .55), 3.); } U(r, cy(p + vec3(0., .7, 0.), 1.05, .06), 4.); vec2 k = ep(p * 1.1 - vec3(0., .05, 0.)); k.x /= 1.1; if (k.x < r.x) r = k;",
    sac: "@U(r, bx(p + vec3(0., .1, 0.), vec3(.55, .8, .36), .04) - .035 * n3(p * 5.), 1.); float z = .05 * abs(fract(p.x * 6.) - .5); U(r, max(bx(p - vec3(0., .72 + z, 0.), vec3(.55, .07, .37), .01), -bx(p - vec3(0., .75, 0.), vec3(.5, .2, .31), .01)), 2.); vec3 q = vec3(abs(p.x), p.yz); float b = step(.95, sin(uT * 1.3)); U(r, el(q - vec3(.2, .15, .37), vec3(.12, mix(.13, .02, b), .05)), 4.); U(r, el(q - vec3(.2, .15, .4), vec3(.06, mix(.07, .01, b), .04)), 3.); U(r, bx(p - vec3(0., -.25, .38), vec3(.16, .02, .03), .01), 4.);",
    boite: "@float n = floor(uT * 1.2); U(r, bx(p - vec3(0., .05, 0.), vec3(.85, .6, .35), .08), 4.); U(r, bx(p - vec3(-.14, .05, .34), vec3(.6, .48, .03), .06), 2.); for (int i = 0; i < 4; i++) { float f = float(i); U(r, bx(p - vec3(-.4 + f * .18, -.15 + .1 * h1(f + n), .37), vec3(.06, .1 + .2 * h1(f + n), .015), .01), 3.); } U(r, cy((p - vec3(.64, .25, .34)).xzy, .08, .05), 1.); U(r, cy((p - vec3(.64, 0., .34)).xzy, .08, .05), 1.); vec3 q = vec3(abs(p.x), p.yz); U(r, cp(q, vec3(.02, .65, 0.), vec3(.5, 1.12, 0.), .02), 1.); U(r, length(q - vec3(.5, 1.12, 0.)) - .05, 3.);"
  };
  const SCN = `
    vec2 obj(vec3 p){ vec2 r = vec2(9., 1.); OBJ return r; }
    float eN; vec2 map(vec3 p){ float b = 1. - uE; eN = 0.;
      if (uE < .999) {
        if (uN < .5) p /= max(.02, uE);
        else if (uN < 1.5) { float h = b * b * 3.6; p.y -= h; }
        else if (uN < 2.5) { vec3 c = floor(p * 3.2); p += (vec3(h2(c.xy + c.z), h2(c.yz + c.x + 3.), h2(c.zx + c.y + 7.)) - .5) * b * b * 3.2; }
        else if (uN < 3.5) eN = (n3(p * 3.5) * .55 + (p.y + 1.2) * .24 - uE * 1.15 + .12);
        else if (uN < 4.5) { float s = sign(p.x * .7 + p.y); p.xy -= s * vec2(-.7, .5) * b * b * 1.7 * vec2(-1., 1.); }
        else if (uN < 5.5) p.y += b * b * 2.8;
        else if (uN < 6.5) p.x += (h1(floor(p.y * 11.) + floor(uT * 18.)) - .5) * b * 2.4; }
      vec2 r = obj(p); if (uE < .999) { if (uN < .5) r.x *= max(.02, uE); else if (uN > 1.5 && uN < 2.5) r.x *= mix(.45, 1., uE); else if (uN > 2.5 && uN < 3.5) { r.x = max(r.x, eN * .35); } else if (uN > 5.5) r.x *= .5; } return r; }
    vec3 bgd(vec2 q, vec2 uv, vec3 rd){ vec3 d = c1 * .035 + vec3(.008, .007, .016); float n = fbm(uv * 2.1 + vec2(uT * .03, -uT * .02)), m; vec3 c = d;
      if (uB < .5) { c += c1 * pow(n, 2.6) * 1.1 + c2 * pow(fbm(uv * 3. + 8. - uT * .02), 4.) * 1.2 + stars(uv * 14., .18) * .9; }
      else if (uB < 1.5) { float a = atan(q.y, q.x), l = length(q); c += (c3 * .6 + c1 * .4) * pow(ns(vec2(a * 8., uT * .15)) * ns(vec2(a * 19. + 3., -uT * .2)), 1.4) * exp(-l * 1.5) * 1.5 + c1 * pow(n, 2.5) * .7; }
      else if (uB < 2.5) { m = fbm(vec2(uv.x * 3.2, uv.y * 1.8 - uT * .55) + n); float y = smoothstep(.62, -.6, uv.y); c += mix(c1, c3, smoothstep(.45, .85, m)) * pow(m, 2.2) * y * 2.6 + c1 * y * .08; }
      else if (uB < 3.5) { m = fbm(uv * vec2(2., 4.) + vec2(uT * .09, n * 1.5)); c += mix(c1, c2, m) * pow(m, 2.2) * 1.3; float k = floor(uT / 2.7), f = fract(uT / 2.7) * 2.7, x = uv.x - (h1(k) - .5) * 1.6 + (fbm(vec2(uv.y * 5., k * 13.)) - .5) * .5; c += c3 * (.003 / (abs(x) + .003) + .1) * exp(-f * 5.); }
      else if (uB < 4.5) { float k = uv.y - .1 - .3 * fbm(vec2(uv.x * 2. + uT * .06, uT * .05)); c += mix(c1, c3, ns(vec2(uv.x * 3., uT * .2))) * exp(-abs(k) * 5.) * smoothstep(-.15, .1, k) * ns(vec2(uv.x * 22. + uT * .3, 1.)) * .9 + (c2 * .3 + .05) * smoothstep(-.05, -.6, uv.y) * (.5 + n); }
      else if (uB < 5.5) { float y = uv.y + .12; if (y < 0.) { float z = .16 / -y; vec2 g = abs(fract(vec2(uv.x * z * 5., z * 2. + uT * .7)) - .5); c += (c3 * .7 + c1 * .5) * (smoothstep(.06 + z * .01, 0., .5 - max(g.x, g.y))) * exp(-z * .22) * .9; } c += c2 * exp(-abs(y) * 7.) * .5 + stars(uv * 14., .12) * step(0., y); }
      else if (uB < 6.5) { vec2 p = uv * 4.; float s = 0.; for (int i = 0; i < 3; i++) { p += vec2(sin(p.y * 1.3 + uT * .5), cos(p.x * 1.2 - uT * .4)); s += .06 / (abs(sin(p.x) * cos(p.y)) + .05); } c += c1 * .14 + (c1 * .6 + c3 * .4) * pow(s * .45, 2.) * .16 * (1.1 + uv.y) + c3 * pow(ns(vec2(uv.x * 7. - uv.y * 2., uT * .2)), 3.) * smoothstep(-.5, .6, uv.y) * .5; }
      else if (uB < 7.5) { c += c1 * smoothstep(-.6, .1, -abs(uv.y + .05)) * .22; for (int i = 0; i < 3; i++) { float f = float(i), h = -.2 - f * .1 + .09 * sin(uv.x * (2.2 + f) + f * 2.) + .03 * sin(uv.x * 7. + f); c = mix(c, mix(c1 * .28, c1 * .05, f / 2.) + c3 * .12 * smoothstep(.03, 0., h - uv.y), smoothstep(.004, 0., uv.y - h)); } c += c2 * pow(ns(vec2(uv.x * 4. - uT * 1.3, uv.y * 24.)), 5.) * .35; }
      else if (uB < 8.5) { for (int i = 0; i < 4; i++) { float f = float(i); vec2 o = vec2((f - 1.5) * .55, .75); vec2 k = ro2(.42 * sin(uT * (.4 + f * .13) + f * 2.)) * (uv - o); float w = -k.y * .2 + .012; c += (mod(f, 2.) < .5 ? c1 : c3) * smoothstep(w, w * .15, abs(k.x)) * step(k.y, 0.) * exp(k.y * 1.1) * .32; } c += c2 * .1 * smoothstep(0., -.6, uv.y) + c1 * pow(n, 3.) * .5; }
      else if (uB < 9.5) { float x = floor(uv.x * 46.), s = h1(x), y = fract(uv.y * (.35 + s * .4) + uT * (.12 + s * .3) + s * 9.); float g = step(.45, h2(vec2(x, floor(uv.y * 40.) + floor(uT * 5. * s)))); c += (c1 * .7 + c3 * .35) * pow(y, 7.) * g * step(.35, s) * .75 + c1 * pow(n, 3.) * .5; }
      else { vec2 p = uv * 3.2, g = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 o = vec2(float(x), float(y)), w = g + o; vec2 k = o + vec2(h2(w), h2(w + 9.)) - f; float l = dot(k, k); if (l < a) { b = a; a = l; id = h2(w + 3.); } else b = min(b, l); } float e = sqrt(b) - sqrt(a); c += c1 * (.02 + .2 * id * id) * (.6 + n) + c3 * exp(-e * 26.) * (.25 + .6 * pow(.5 + .5 * sin(uT * 1.2 + id * 9.), 4.)); }
      return c; }
    vec3 mat(float m){ if (m < 1.5) return c1; if (m < 2.5) return c2; if (m < 3.5) return c3; if (m < 4.5) return vec3(.045, .04, .06); if (m < 5.5) return vec3(1.2, 1.15, 1.1); return m < 10.5 ? vec3(1., .2, .12) : m < 11.5 ? vec3(.5, .42, 1.) : m < 12.5 ? vec3(.2, .55, 1.) : m < 13.5 ? vec3(.95, .72, .2) : m < 14.5 ? vec3(.25, .8, .45) : vec3(.75, .25, 1.); }
    vec3 env(vec3 d){ float s = smoothstep(.55, .62, d.y) * smoothstep(.95, .85, d.y) + .7 * smoothstep(.1, .0, abs(d.x - .55 + d.y * .3)); return mix(c2 * .1, c1 * .25 + c3 * .25 + .1, smoothstep(-.7, .9, d.y)) + s * (vec3(.8) + c3 * .5); }
    vec3 scene(vec2 q, vec2 uv){ q *= uZ; float az = uQ > .5 ? .38 * sin(uT * .55) + uM.x * .6 : uT * .45 + uM.x * .8; az += uP * 2.2 + (uN > 6.5 ? (1. - uE) * 7. : uN < .5 ? (1. - uE) * 5. : 0.); float z = 5.2 + (uN > 6.5 ? (1. - uE) * (1. - uE) * 26. : 0.) - 3.6 * uD, el_ = .22 + uM.y * .22; vec3 ro = z * vec3(sin(az) * cos(el_), sin(el_), cos(az) * cos(el_)), f = -normalize(ro), rt = normalize(cross(f, vec3(0., 1., 0.))), up = cross(rt, f); vec3 rd = normalize(f * 1.7 + q.x * rt + q.y * up);
      vec3 c = bgd(q, uv, rd); float l = length(q); c += c3 * .03 / (l * l * 1.6 + .07) * uE * (uY > .5 && uY < 2.5 ? 0. : 1.); if (uN > .5 && uN < 1.5) { float k = clamp((uE - .93) * 14., 0., 1.); c += c3 * exp(-abs(l - k * .9) * 30.) * (1. - k) * step(.93, uE); }
      float bb = dot(ro, rd), cc = dot(ro, ro) - (uE < 1. ? 7.8 : 3.3); float h = bb * bb - cc; float gl = 0.; if (h > 0.) { float t = max(0., -bb - sqrt(h)), te = -bb + sqrt(h); vec2 r = vec2(9.); bool hit = false; for (int i = 0; i < 84; i++) { r = map(ro + rd * t); if (r.y > 2.5 && r.y < 3.5) gl += .012 / (.02 + r.x * r.x * 9.); if (r.x < .0022 * t * .4 + .0006) { hit = true; break; } t += r.x * .85; if (t > te) break; }
        if (hit) { vec3 p = ro + rd * t, N = vec3(0.); float en = eN; for (int i = 0; i < 4; i++) { vec3 e = .5773 * (2. * vec3(mod(float((i + 3) / 2), 2.), mod(float(i / 2), 2.), mod(float(i), 2.)) - 1.); N += e * map(p + e * .003).x; } N = normalize(N); vec3 A = mat(r.y), L = normalize(rt * .55 + up * .85 - f * .5), R = reflect(rd, N); float df = max(0., dot(N, L)), fr = pow(1. - max(0., -dot(N, rd)), 3.), ao = clamp(map(p + N * .12).x / .12, 0., 1.); float S = pow(max(0., dot(R, L)), 40.);
          vec3 s; if (r.y > 2.5 && r.y < 3.5) s = A * (1.15 + .35 * sin(uT * 3. + p.y * 3.)) + pow(max(0., -dot(N, rd)), 2.) * .55; else { float me = r.y > 4.5 && r.y < 5.5 ? .25 : .8; s = A * (.24 + .9 * df) * (.35 + .65 * ao) + env(R) * mix(vec3(.25), A, .75) * me * (.3 + .7 * ao) + (c3 * .55 + c2 * .25) * fr * 1.1 + S * (.6 + A) * .8; s += A * c3 * .25 * max(0., dot(N, -L)); }
          if (uN > 2.5 && uN < 3.5 && uE < .999) s = mix(s, c3 * 2.6, smoothstep(-.12, -.0, en)); c = s; gH = 1.; gE = smoothstep(.76, .92, 1. + dot(N, rd)); } }
      c += c3 * min(gl, 2.2) * .32 * (uY > .5 && uY < 2.5 ? 0. : 1.); float dir = uB > 3.5 && uB < 4.5 ? -.35 : uB > 1.5 && uB < 2.5 ? .8 : .35; return c + (c3 * .7 + .25) * embers(uv, dir) * (uY > .5 && uY < 2.5 && gH > .5 ? 0. : .75); }`;
  /* page | emblème | ambiance | arrivée | trois couleurs | titre */
  const T = {}; `realite-les-cinq-parties|=realite||||||gold
realite-le-classement-de-puissance|piliers|1|5|e6c46a|8a6a2a|ffd98a|rise
realite-les-versions|cubes|0|2|b9a4ff|6a5acd|ffe0a0|rise
realite-les-etres-uniques|oeil|1|0|e0a83a|a87820|ff8a3a|gold
realite-les-frontieres-de-la-realite|portail|10|7|6a78d8|c9a24a|b48cff|wave
qualdi-l-univers-et-la-magie|=qualdi||||||wave
qualdi-le-monde-physique|mont|4|5|7a93b8|3c5a88|a8e0ff|frost
qualdi-population-langue-monnaie|ville|0|5|7a6ad0|c89a4a|ffd890|type
qualdi-sciences-et-technologie|systeme|9|2|3aa8b8|c0d8e0|6af0ff|glitch
qualdi-les-artefacts|epee|1|7|d9b45b|7a5a28|b48cff|gold
qualdi-les-primes|pieces|8|1|e0b03a|b87a20|ffe28a|drop
qualdi-frontieres-et-diplomatie|porte|7|5|6a5ab0|8a5a3a|ffe0b0|slash
qualdi-les-creatures|dragon|0|7|3a9a5a|2a6a4a|b8ff7a|wave
qualdi-merlin|cubes|0|7|8a6af0|4a3ab0|ffe9b0|wave
qualdi-tamashi|mer|3|5|6a3ab8|3a2a78|d8a0ff|wave
qualdi-crimson|goutte|2|1|a80a1c|5a0610|ff3a4a|blood
qualdi-eien|elements|1|0|e8a040|b06a28|ffd070|burn
qualdi-shadow|noire|0|0|5a2a9a|3a1a68|b070ff|neon
qualdi-iris-la-reine-des-drames|masque|4|3|8ac8e8|c8e8f8|c0f0ff|frost
qualdi-roxanna|lune|1|5|d9b45b|e8d8b0|ffe6a0|gold
qualdi-gerard-eldrath-l-aneantisseur|casque|10|1|8a8a98|6a2a2a|ff4a4a|boom
qualdi-jospin-azaltair|boussole|6|0|3a6aa8|c9a24a|7ad0ff|wave
qualdi-l-ange-de-la-mort|ailes|3|5|3a3a48|22222c|d8e0ff|slash
qualdi-warren-le-traqueur|oeil|7|3|b88a4a|7a5a30|ffc86a|rise
qualdi-kage|tour|3|5|4a3a78|2a2048|b48cff|neon
qualdi-rokia|epees|1|4|c8283a|c9a24a|ffb060|slash
qualdi-inori|temple|1|5|d9b45b|b08a3a|fff0b8|gold
qualdi-toride|bouclier|4|1|4a78b8|28406a|a8d8ff|drop
qualdi-l-anarchie|flamme|7|3|b8402a|5a2a20|ff7a3a|burn
qualdi-les-relations|alliances|0|7|b9a4ff|d9b45b|ff9ad0|rise
qualdi-les-grands-affrontements|eclair|3|4|7a6ad8|c03a4a|d0c0ff|boom
qualdi-les-bombes|bombe|2|1|5a6058|c8a020|ff8a30|boom
qualdi-la-chronologie|sablier|0|0|9a7a48|6a5230|ffd890|type
qualdi-tome-1|livre|7|0|a8743a|6a4a28|ffd8a0|rise
qualdi-t1-c1|balle|7|7|c89a4a|a8683a|ffd070|boom
codex-tsp1-c1|mallette|9|5|5ab8e8|c9a24a|8ae8ff|type
codex-tsp1-c2|parapluie|3|5|3a3a48|6a1a24|e8d0a0|blood
codex-tsp1-c3|gateau|8|1|b82a34|d9b45b|ffb050|gold
codex-tsp1-c4|bicorne|1|1|d9b45b|2a4aa8|e03a3a|gold
codex-tsp1-c5|dome|4|2|b8323a|d9b45b|ffe0a0|frost
codex-tsp1-c6|gemmes|0|7|7a4ad0|d9b45b|c88aff|boom
codex-tsp1-c7|poing|3|7|e8c0a0|d8a820|ffe04a|boom
codex-tsp1-c8|lune|8|5|c8c0a0|6a6a78|ffe08a|drop
codex-tsp1-c9|couronne|8|4|d9b45b|3a5ab8|fff0c0|drop
codex-tsp1-c10|bougie|3|0|6a6a70|4a4a50|ffc88a|rise
codex-tsp1-c11|casque|7|1|c89a4a|8a5a28|e8383a|slash
codex-tsp1-c12|anneau|2|3|e8b040|a87020|ff7a2a|burn
codex-tome-sp2|tel|5|6|d83ab8|6a2ab8|ff7ae0|neon
codex-tsp2-c1|tel|5|1|e83ac8|3a2a88|ff8ae8|neon
codex-tome-0|livre|1|0|8a1a22|d9b45b|ffd070|gold
codex-chapitre-i-l-origine-de-kj|=codex||||||blood
codex-chapitre-ii-la-fratrie-des-puissances|systeme|0|0|d83a44|c9a24a|ff8a70|rise
codex-chapitre-iii-les-fragments-d-ame|coeur|10|2|a83ad0|d9b45b|e8a0ff|glitch
codex-chapitre-iv-la-secte-de-kj|goutte|1|5|780a14|3a060a|ff2a34|blood
codex-chapitre-v-les-territoires-et-leurs-fonctions|bouclier|5|7|d9b45b|78202a|ffce6a|slash
codex-chapitre-vi-artefacts-primordiaux|cube|0|2|d9b45b|8a1a22|ff5a50|glitch
codex-chapitre-vii-incarnations-superieures-et-noms-de|trone|1|5|d9b45b|8a1420|ffe0a0|gold
codex-chapitre-viii-incarnations-inferieures|bulles|6|0|4a88d0|7ab0e8|b0e0ff|wave
codex-chapitre-ix-etages-importants-du-palais-imperial|tour|2|5|a81a24|d9b45b|ff6a3a|rise
codex-chapitre-x-civilisations-eteintes|tombe|7|5|787880|55555c|b8c8d8|drop
codex-chapitre-xi-civilisations-vivantes|arbre|1|5|4aa85a|2a7a4a|d8ff8a|rise
codex-chapitre-xii-classement-des-races-selon-les-na-l|piliers|8|5|d9b45b|b81a28|ffd070|drop
codex-chapitre-xiii-pactes|chaine|2|4|8a1a22|6a6a74|ff4a3a|blood
codex-chapitre-xiv-maledictions|crane|3|3|7a4ab8|4a2a78|c060ff|glitch
codex-chapitre-xv-l-ocean-d-ames|mer|6|5|2a78b8|7ab8d8|b8f0ff|wave
codex-chapitre-xvi-arenes-et-defis|arene|2|1|c88a4a|9a5a30|ff9a40|boom
codex-chapitre-xvii-chroniques-de-la-guerre-de-l-infin|epees|0|7|d9b45b|b0b8d0|b8a0ff|slash
codex-chapitre-xviii-guerres-terrestres|bombe|3|1|60685a|8a3a2a|ff9a50|boom
codex-chapitre-xix-l-ordre-des-8|epee|10|1|c8ccd8|d9b45b|ff3a44|slash
codex-chapitre-xx-artefacts-et-manuscrits|livre|0|3|7a4a2a|a8783a|ffb86a|type
codex-chapitre-xxi-le-purgatoire|balance|4|5|9a9aa8|6a6a78|e8e8ff|frost
codex-chapitre-xxii-l-enfer|volcan|2|5|b8301a|5a1a10|ff6a1a|burn
codex-chapitre-xxiii-le-paradis|ailes|1|0|e8c878|c8a050|fff0c0|gold
codex-chapitre-xxv-grand-patron-luigi|cartes|8|7|b81420|1a1a22|ff3040|gold
codex-chapitre-xxvi-agent-47-le-dieu-de-la-mort|balle|9|7|b8bcc8|8a8a94|e02a34|type
codex-chapitre-xxvii-les-planetes-principales|planete|0|7|3a78b8|3a9a6a|ffb060|rise
codex-chapitre-xxviii-les-territoires-des-incarnations|elements|10|2|b81a28|d9b45b|ff9a5a|wave
codex-chapitre-xxix-la-division-de-l-univers|systeme|10|4|d9b45b|b03a44|ffe0a0|slash
codex-chapitre-xxx-les-etoiles-speciales|soleil|0|0|5a78d8|b8c8ff|ffe6a0|neon
codex-chapitre-xxxi-dimensions-speciales|portails|0|7|8a5ad0|3a9ab8|e09aff|glitch
codex-bonus-hierarchie-complete-de-la-mafia-de-grand-p|couronne|8|0|d9b45b|8a1420|ff5a50|gold
codex-chapitre-xxxii-les-fleaux-et-leurs-histoires|epee|2|5|787c88|a8242e|ff4030|slash
codex-chapitre-xxxiii-les-fleaux-l-explication-approfo|cage|3|1|6a2028|8a8a94|ff4a50|blood
codex-chapitre-xxxiv-les-temporalites-des-univers|horloge|0|0|b8bcd0|d9b45b|a8d8ff|type
codex-tome-1|volcan|3|1|c8323a|5a1a20|ff8a3a|burn
codex-t1-c1|porte|3|5|b83a40|5a3a2a|ffd8a0|rise
codex-t1-c2|livre|2|3|78201a|c9a24a|ff7a2a|burn
codex-t1-c3|volcan|1|7|d8481a|78201a|ffb030|burn
codex-t1-c4|trone|2|1|d9b45b|b01a24|ff7a2a|drop
codex-t1-c5|chaine|3|1|8a8a94|8a1a22|ff3a34|blood
codex-t1-c6|portails|10|0|b04ad8|d83a68|ff9af0|glitch
codex-t1-c7|pieces|1|7|e8c03a|c0c4d0|fff08a|drop
codex-t1-c8|fusee|0|7|d83a44|c0c8d8|ffb050|rise
codex-t1-c9|question|5|6|3ab0d8|b04ad8|8af0ff|glitch
codex-t1-c10|dragon|6|7|2a88a8|1a5a78|ffa040|boom
codex-tome-2|marteau|3|1|c89a4a|78502a|ffe08a|boom
codex-t2-c1|marteau|1|1|e8b84a|8a5a2a|fff0b0|boom
codex-t2-c2|boite|5|6|e8b03a|3a3a78|ffe06a|neon
codex-t2-c3|cubes|9|6|d83a48|3ab8a8|ff7a80|glitch
codex-t2-c4|piliers|9|6|c84ad8|3a78d8|f0a0ff|glitch
codex-t2-c5|taco|8|1|f0b03a|4ab04a|ff5a3a|drop
codex-t2-c6|crane|5|1|e8d83a|3a3a40|fff04a|neon
codex-tome-3|chopes|8|1|c87a2a|b8bcc8|ffc860|wave
codex-t3-c1|chopes|2|7|e0902a|a86028|ffd070|wave
codex-t3-c2|sac|9|1|c89a68|a87848|6aa0ff|type
codex-t3-c3|cage|2|1|6a6a74|9a6a30|ff8a2a|boom
codex-t3-c4|sablier|10|0|5a78c8|b8bcd0|9ad8ff|boom
codex-tome-4|disco|8|1|c84ad8|3a88d8|ffb0f0|neon
codex-t4-c1|bouteille|8|1|3a8a4a|d9b45b|ffe890|wave
codex-t4-c2|disco|5|1|d84ac8|4a6af0|ffd0ff|neon
codex-t4-c3|alliances|10|4|f0c050|c0c4d0|ffe8a0|boom
codex-t4-c4|oeil|3|0|e85ab0|a83a88|ff9ae0|neon
codex-t4-c5|flamme|4|3|5ab8e8|3a78b8|ff7a30|frost
codex-t4-c6|mont|3|2|4a6a98|78202c|b0d8ff|frost
codex-tome-s1|systeme|9|6|4a88e8|e8783a|90e0ff|glitch
codex-ts1-c1|planete|10|6|4a98d8|58c878|a8e8ff|glitch
codex-tome-5|cube|3|2|3a4ab0|d9b45b|7a9aff|boom
codex-t5-c1|bulles|10|5|3aa878|6a3ab0|8affb8|glitch
codex-t5-c2|eclair|3|1|d9b45b|6a3ab0|c0a0ff|slash
codex-t5-c3|cube|10|2|2a3a98|1a2458|6a90ff|glitch
codex-t5-c4|laurier|1|0|d9b45b|b08a30|fff0b0|gold
codex-t5-c5|coeur|1|0|4a68c8|c9a24a|ff8a90|rise
codex-t5-c6|nuage|1|5|e8c878|a8c8e8|fff0b8|gold
codex-t5-c7|faux|3|4|c0c8d8|3a3a44|8affc8|slash
codex-tome-6|couronne|3|7|b0884a|78202a|ff9a5a|drop
codex-t6-c1|balance|7|4|b08a5a|785a3a|ffd8a0|type
codex-t6-c2|couronne|5|7|f0c84a|c83ab8|fff09a|neon
codex-t6-c3|noire|0|6|4a3a88|282050|a880ff|glitch
codex-t6-c4|adn|9|2|3ac0c8|c0d8e0|90fff0|type
codex-t6-c5|biberon|0|1|f07ab8|7a5ad8|ffb8e0|drop
codex-t6-c6|feu_rampe|3|5|9a9aa4|b0302a|ff6a2a|burn
codex-tome-7|epee|2|1|b8bcc8|a8242e|ff5a2a|burn
codex-t7-c1|epee|2|4|3a3a44|b8202a|ff3a1a|burn
codex-t7-c2|crayons|1|1|f0a03a|d85a88|ffe08a|drop
codex-t7-c3|planete|2|2|a83a2a|5a3028|ff9a5a|slash
codex-t7-c4|epees|1|5|78788a|b04a30|ffa060|rise
codex-tome-8|portail|7|7|b83a3a|c9a24a|ff8a70|boom
codex-t8-c1|portail|3|7|3ab0b8|c0d8e0|8afff8|wave
codex-t8-c2|camp|7|3|c86a2a|78807a|ff9a3a|burn
mods|cube|1|2|4f9d48|8a6236|b6ff8c|rise
codex-quiz|question|1|1|d6323f|d9b45b|ffd070|gold
dieux-le-monde-avant-la-guerre|temple|0|5|e8c878|c8a050|fff0c0|gold
dieux-les-religions|bougie|1|3|d9b45b|a87a30|ffd88a|rise
dieux-le-grand-conseil-divin|trone|10|5|e8d8b0|d9b45b|fff0b0|gold
dieux-yyagurmon|noire|3|3|6a2ab0|3a1468|c050ff|glitch
dieux-la-guerre-des-dieux|=dieux||||||boom
dieux-la-fuite-du-conseil|porte|4|5|8a8aa0|5a5a70|e8f0ff|slash
dieux-apres-la-guerre|planete|3|3|5a4a78|8a3ab0|c880ff|drop
dieux-la-grande-armada-de-l-eternite|epees|3|2|8a4ad0|4a4a58|d090ff|boom
dieux-l-organisation-de-l-armada|couronne|10|5|8a4ad0|d9b45b|c890ff|drop
dieux-les-demi-dieux|bouclier|1|1|d9b45b|a03a30|ffd890|slash
dieux-les-creatures-celestes|dragon|3|7|7a4ab8|d9b45b|e0a0ff|wave
dieux-les-dieux-repentis|eclair|1|1|e8c860|7a4ab8|fff0a0|boom
dieux-l-enfer|crane|2|5|c87a3a|78201a|ff5a1a|burn
dieux-les-resistants|poing|2|5|c89a6a|d9b45b|ffc060|rise`.split("\n").forEach(l => { const f = l.split("|"); T[f[0]] = f[1][0] === "=" ? { s: f[1].slice(1), l: f[7] } : { s: "e:" + f[1], o: f[1], b: +f[2], n: +f[3], c: f.slice(4, 7).map(h => [0, 2, 4].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 1.5))), h: "#" + f[6], l: f[7] }; });
  return { T, LIB, O, SCN, src(o) { let g = O[o] || O.cube; return LIB + SCN.replace("OBJ", () => g.replace(/^@/, "")); }, swing: o => (O[o] || "")[0] === "@" };
})();
