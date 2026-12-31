/* Accueil : les mondes secondaires, en vraies planètes qui tournent sur elles-mêmes, en orbite autour du Codex.
   Un seul petit rendu WebGL dessine les trois planètes l'une après l'autre (aucune bibliothèque). */
(function () {
  const TOUR = 80, PX = 300, GRAND = 820, VS = "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}";
  const FS = `precision highp float;varying vec2 v;uniform float T;uniform int K;uniform float Q;uniform sampler2D X;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bruit(vec3 x){return n(x);}
float b(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 J=normalize(vec3(-.55,.6,.62));
void anneau(vec2 u,out vec4 c,out float z){ /* débris en anneau, vus de biais */
  vec2 q=r(-.38)*u;z=q.y/.30;float d=length(vec2(q.x,z));vec3 P=vec3(q.x,z,0.);float a=atan(z,q.x)+T*.12;
  float g=smoothstep(.80,.84,d)*(1.-smoothstep(1.18,1.24,d));float s=.45+.55*n(vec3(d*46.,2.,3.));s*=.55+.45*n(vec3(cos(a)*9.,sin(a)*9.,d*9.));s*=1.-.85*smoothstep(.02,.0,abs(d-1.0));
  float e=smoothstep(.62,.9,n(vec3(cos(a)*30.,sin(a)*30.,d*30.)));c=vec4(mix(vec3(.62,.42,.16),vec3(1.,.83,.45),s)+e*.5,g*(s*.85+e*.4));}
/* le cristal de KJ : prisme à six pans taillé en pointe, traversé par la lumière (rayon réfracté, deux rebonds intérieurs) */
vec3 pn(int i,out float d,float s){float k=float(i),m=mod(k,6.),a=m*1.0472+.16*sin(m*2.7+s),e=.05*sin(m*4.1+s*2.);vec2 q=vec2(cos(a),sin(a));
  if(k<5.5){d=.40+e;return vec3(q.x,0.,q.y);}if(k<11.5){vec3 n=normalize(vec3(q.x,.60+e*1.6,q.y));d=dot(n,vec3(0,1.08,0))-.012*mod(m,2.);return n;}vec3 n=normalize(vec3(q.x,-.52+e*1.4,q.y));d=dot(n,vec3(0,-1.02,0))-.012*mod(m,2.);return n;}
bool taille(vec3 o,vec3 q,float s,out float A,out float B,out vec3 na,out vec3 nb,out float bd){A=-99.;B=999.;float A2=-99.;na=nb=vec3(0,0,1);for(int i=0;i<18;i++){float d;vec3 n=pn(i,d,s);float c=dot(n,q),h=d-dot(n,o);if(c<-1e-4){float t=h/c;if(t>A){A2=A;A=t;na=n;}else if(t>A2)A2=t;}else if(c>1e-4){float t=h/c;if(t<B){B=t;nb=n;}}else if(h<0.)return false;}bd=A-A2;return B>A;}
vec3 ciel(vec3 q){float a=pow(max(0.,dot(q,normalize(vec3(-.5,.75,.45)))),7.),c=pow(max(0.,dot(q,normalize(vec3(.8,.1,.35)))),14.),e=pow(max(0.,dot(q,normalize(vec3(.1,-.8,-.4)))),5.);float ba=smoothstep(.55,1.,sin(q.y*7.+q.x*3.));return vec3(.055,.002,.010)+vec3(1.,.50,.46)*a*1.5+vec3(1.,.26,.36)*c*1.1+vec3(.75,.05,.18)*e*.55+vec3(.42,.015,.06)*ba*.5;}
vec4 cristal(vec2 u,vec3 c0,float ec,vec2 inc,float ro,float s,float feu){vec2 lo=r(inc.x)*(u*(1.+.1*(3.-c0.z))-c0.xy);if(abs(lo.x)>ec*.56||abs(lo.y)>ec*1.2)return vec4(0.);vec3 o=vec3(u,3.)-c0,q=normalize(vec3(u*.10,-1.));o.xy=r(inc.x)*o.xy;q.xy=r(inc.x)*q.xy;o.yz=r(inc.y)*o.yz;q.yz=r(inc.y)*q.yz;o.xz=r(ro)*o.xz;q.xz=r(ro)*q.xz;o/=ec;
  float A,B,bd,A3,B3,b3;vec3 n,m,n3,m3;if(!taille(o,q,s,A,B,n,m,bd))return vec4(0.);float ep=B-A,al=smoothstep(0.,.035/ec*(300./Q)*1.6,ep);vec3 P=o+q*A;
  vec3 L=normalize(vec3(-.55,.65,.6));L.xy=r(inc.x)*L.xy;L.yz=r(inc.y)*L.yz;L.xz=r(ro)*L.xz;
  float df=max(0.,dot(n,L)),fr=pow(1.-max(0.,-dot(n,q)),3.);vec3 R=reflect(q,n),col=vec3(0.);
  vec3 k=refract(q,n,.68),I=P-n*.004;float lg=0.;vec3 at=vec3(1.);
  for(int i=0;i<2;i++){if(!taille(I,k,s,A3,B3,n3,m3,b3))break;float l=max(B3,0.);
    for(int j=0;j<3;j++){vec3 w=I+k*l*(float(j)+.5)/3.;float ax=length(w.xz),nv=bruit(w*vec3(7.,3.,7.)+vec3(0.,-T*.25,s));col+=at*(vec3(1.,.16,.14)*exp(-ax*ax*42.)*(.55+.45*sin(T*1.1+w.y*3.+s))*feu*.62+vec3(.70,.03,.08)*smoothstep(.50,.85,nv)*.30)*l*.62;}
    lg+=l;at*=exp(-l*vec3(.95,3.4,2.7));vec3 S=refract(k,-m3,1.42);col+=at*ciel(dot(S,S)>.1?S:reflect(k,-m3))*(i==0?1.05:.8);I=I+k*l-m3*.004;k=reflect(k,-m3);}
  col*=.55+.75*df;col+=vec3(.55,.035,.075)*df*df*.55+vec3(1.,.55,.52)*min(ciel(R),.8)*(.09+.6*fr)+vec3(1.,.62,.58)*pow(max(0.,dot(R,L)),60.)*.30;
  float ar=smoothstep(.030,.0,bd)+.35*smoothstep(.10,.0,bd);col+=vec3(1.,.44,.42)*ar*(.16+.62*df);
  float rp=step(.93,fract(P.y*1.7+atan(P.x,P.z)*.6+s))*.10;col+=vec3(1.,.5,.5)*rp*df;
  col=max(col,0.);col=col/(1.+.30*dot(col,vec3(.35,.5,.15)));return vec4(min(pow(col,vec3(.92)),1.)*al,al);}
void main(){if(K==3){vec2 w=v*1.36;float fl=.018*sin(T*.7);vec4 o=vec4(0.),e;float f=.9+.1*sin(T*.9);
    #define POSE(X) e=X;o=o+e*(1.-o.a);
    POSE(cristal(w,vec3(.10,-.50+fl*.5,.6),.36,vec2(-.16,.14),T*.10+1.,3.,.8))
    POSE(cristal(w,vec3(-.40,-.22+fl*.7,.4),.66,vec2(.50,.08),-T*.09+2.,7.,.8))
    POSE(cristal(w,vec3(.44,-.27+fl*.8,.4),.60,vec2(-.55,.08),T*.08,4.,.8))
    POSE(cristal(w,vec3(0.,.09+fl,0.),1.06,vec2(.03,.10),T*.16,1.,1.))
    POSE(cristal(w,vec3(-.68,-.40+fl*1.2,-.5),.48,vec2(.92,-.1),-T*.08,11.,.6))
    POSE(cristal(w,vec3(.72,-.38+fl*1.1,-.5),.47,vec2(-.98,-.1),T*.11+4.,5.,.6))
    POSE(cristal(w,vec3(-.27,.06+fl,-.6),.72,vec2(.24,-.1),T*.07+2.,9.,.6))
    POSE(cristal(w,vec3(.31,-.0+fl,-.6),.66,vec2(-.26,-.1),-T*.07+1.,2.,.6))
    for(int i=0;i<7;i++){float k=float(i),g=mod(k,2.)*2.-1.;vec2 p=vec2(g*(.66+.34*fract(k*.618+.2)),.12+.125*k+.05*sin(T*.5+k*1.7));p.x+=.03*sin(T*.37+k*2.1);POSE(cristal(w,vec3(p,.8),.060+.045*fract(k*.37+.3),vec2(.7*sin(k*2.+T*.2),.5),T*.35+k,k,1.))}
    vec2 q=vec2(w.x,max(0.,abs(w.y)-.75));float g=length(q*vec2(1.,1.));float ha=exp(-g*g*4.2)*.40*f;ha*=smoothstep(1.34,.9,max(abs(w.x),abs(w.y)));o+=vec4(vec3(1.,.16,.20)*ha,ha*.55)*(1.-o.a);gl_FragColor=min(o,1.);return;}
  vec2 u=v*1.28;float R=K==2?.70:.94;float d=length(u);vec4 o=vec4(0.);vec4 an=vec4(0.);float az=0.;
  vec3 HC=K==0?vec3(1.,.78,.35):K==1?vec3(.42,.62,1.):vec3(.75,.35,1.);
  if(K==2)anneau(u,an,az);
  if(K==2&&az>0.)o=vec4(an.rgb*an.a,an.a);
  float aa=2.6/Q;
  if(d<R+aa){vec3 N=vec3(u/R,sqrt(max(0.,1.-d*d/(R*R))));vec3 S=N;S.xy=r(K==1?-.32:.22)*S.xy;S.xz=r(T*(K==1?.16:.13))*S.xz;
    vec2 t=vec2(atan(S.x,S.z)/6.28319+.5,.5-asin(clamp(S.y,-1.,1.))/3.14159);
    float L=dot(N,J),j=smoothstep(-.12,.75,L);vec3 c,lum=vec3(0.);float sp=0.;
    if(K==0){c=texture2D(X,t).rgb;c=c*1.35+.03;float w=fract(t.x*5.);w=min(w,1.-w)*cos((t.y-.5)*3.1416);float q=smoothstep(.035,.0,w),y=smoothstep(.16,.0,w);float po=smoothstep(.40,.5,abs(t.y-.5));
      lum=vec3(1.,.74,.32)*(q*1.25+y*.32+po*.9)*(.8+.2*sin(T*1.6+t.y*20.));lum+=c*c*.25;}
    else if(K==1){c=texture2D(X,t).rgb;float mer=smoothstep(.02,.2,c.b-max(c.r,c.g*.95));float re=n(S*9.)*.5+n(S*21.)*.3;c*=mer>.5?1.25:.75+re;c=mix(c,vec3(.05,.17,.42),mer*.35);sp=mer*pow(max(0.,dot(reflect(-J,N),vec3(0,0,1))),26.)*.8;
      vec3 q=S;q.xz=r(T*.05)*q.xz;float nu=smoothstep(.52,.74,b(q*3.1+b(q*2.)*.9));c=mix(c,vec3(.95,.97,1.),nu*.82);float ma=smoothstep(.80,.9,abs(S.y));c=mix(c,vec3(.93,.96,1.),ma*.8);}
    else{float g=b(S*2.6),k=abs(b(S*4.+g*1.6)-.5);c=mix(vec3(.10,.05,.13),vec3(.46,.30,.17),smoothstep(.34,.62,g));c=mix(c,vec3(.30,.10,.42),smoothstep(.52,.72,b(S*3.3+9.)));c*=.75+.6*n(S*17.);
      float f=smoothstep(.035,.0,k);lum=vec3(1.,.62,.16)*f*(1.1+.3*sin(T*1.3+g*20.));vec3 q=S;q.xz=r(-T*.07)*q.xz;float o2=smoothstep(.5,.78,b(q*2.7+4.));c=mix(c,vec3(.42,.20,.62),o2*.6);lum*=1.-o2*.75;
      float ec=step(.965,fract(sin(floor(T*3.1))*431.7));lum+=vec3(.85,.7,1.)*ec*o2*smoothstep(.55,.8,n(S*5.+floor(T*3.1)));}
    float ri=pow(1.-N.z,2.6);vec3 f=c*(.07+1.15*j)+lum*(.55+.45*j)+sp*vec3(1.,.95,.85)+HC*ri*(.12+1.05*smoothstep(-.35,.6,L));
    float m=smoothstep(R+aa,R-aa,d);f=pow(max(f,0.),vec3(.9));o=mix(o,vec4(min(f,1.),1.),m);}
  float ha=exp(-max(0.,d-R)*13.)*.5*smoothstep(R-aa,R+aa,d)*(.35+.65*smoothstep(-.7,.8,dot(u/max(d,.01),J.xy)));ha*=smoothstep(1.27,1.05,d);
  o+=vec4(HC*ha,ha*.6)*(1.-o.a);
  if(K==2&&az<=0.)o=vec4(an.rgb*an.a,an.a)+o*(1.-an.a);
  gl_FragColor=min(o,1.);}`;
  const NUM = { realite: 0, qualdi: 1, dieux: 2, codex: 3 }, IMG = ["img/orbite-realite.webp", "img/orbite-qualdi.webp"];
  let G = null;
  function rendu() {
    if (G !== null) return G; G = false;
    const c = document.createElement("canvas"); c.width = c.height = GRAND; const g = c.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!g) return G;
    const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn("orbite", g.getShaderInfoLog(o)); return G; } g.attachShader(p, o); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return G; g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, "p"); const l = g.getAttribLocation(p, "p"); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    const uT = g.getUniformLocation(p, "T"), uK = g.getUniformLocation(p, "K"), uQ = g.getUniformLocation(p, "Q"), TX = [], pret = [false, false, true, true]; 
    IMG.forEach((s, i) => { const t = TX[i] = g.createTexture(), m = new Image(); m.onload = () => { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, m); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); pret[i] = true; if (G.neuf) G.neuf(); }; m.src = s; });
    c.addEventListener("webglcontextlost", () => { G = false; });
    G = { dessine(k, t, cible) { if (!pret[k]) return; const s = cible.width; g.viewport(0, 0, s, s); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); if (TX[k]) g.bindTexture(g.TEXTURE_2D, TX[k]); g.uniform1f(uQ, s); g.uniform1f(uT, t); g.uniform1i(uK, k); g.drawArrays(g.TRIANGLES, 0, 3); const x = cible.getContext("2d"); x.clearRect(0, 0, s, s); x.drawImage(c, 0, GRAND - s, s, s, 0, 0, s, s); } };
    return G;
  }
  let angle0 = 0, temps = 3;
  window.ORBITE = {
    planete: u => `<canvas width="${u === "codex" ? GRAND : PX}" height="${u === "codex" ? GRAND : PX}" aria-hidden="true" data-k="${NUM[u]}"></canvas>`,
    lance(z) {
      const S = [...z.querySelectorAll(".sat")], C = S.map(e => e.querySelector("canvas")), CC = z.querySelector(".astre canvas"), tr = z.querySelector(".piste path"), fixe = matchMedia("(prefers-reduced-motion: reduce)"), R = rendu();
      if (!R) z.classList.add("simple");
      let P = [], pause = false, vu = true, w = 0, hh = 0, cy = 0, av = 0, der = 0, lent = 1, nb = 0, som = 0;
      const peins = () => { if (G) S.forEach((e, i) => G.dessine(+C[i].dataset.k, temps, C[i])); if (G && CC) G.dessine(3, temps, CC); };
      const taille = () => { if (CC) { const n = Math.max(300, Math.min(GRAND, Math.round(CC.offsetWidth * Math.min(devicePixelRatio || 1, 2) * lent))); if (Math.abs(CC.width - n) > 12) CC.width = CC.height = n; } };
      const mesure = () => { taille(); const W = z.clientWidth, H = z.clientHeight; w = S[0].offsetWidth; hh = Math.max(...S.map(e => e.offsetHeight)); cy = C[0].offsetHeight / 2;
        const A = Math.min((W - w) / 2, 470), B = (H - hh) / 2, n = 2 / 2.15, y0 = cy + B, L = []; let l = 0;
        for (let i = 0; i <= 720; i++) { const a = i / 720 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), x = W / 2 + A * Math.sign(c) * Math.pow(Math.abs(c), n), y = y0 + B * Math.sign(q) * Math.pow(Math.abs(q), n); if (i) l += Math.hypot(x - L[i - 1][0], y - L[i - 1][1]); L.push([x, y, l]); }
        P = []; for (let i = 0, k = 0; i < 720; i++) { const v = l * i / 720; while (L[k + 1][2] < v) k++; const f = (v - L[k][2]) / (L[k + 1][2] - L[k][2] || 1); P.push([L[k][0] + (L[k + 1][0] - L[k][0]) * f, L[k][1] + (L[k + 1][1] - L[k][1]) * f]); }
        tr.setAttribute("d", "M" + P.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z"); pose(); };
      const pose = () => S.forEach((e, i) => { const v = ((angle0 + i / S.length + .125) % 1) * 720, k = Math.floor(v), f = v - k, a = P[k], b = P[(k + 1) % 720]; e.style.transform = `translate(${(a[0] + (b[0] - a[0]) * f - w / 2).toFixed(2)}px,${(a[1] + (b[1] - a[1]) * f - cy).toFixed(2)}px)`; });
      const ro = new ResizeObserver(mesure);
      const tour = t => { if (!z.isConnected) { ro.disconnect(); return; } const dt = Math.min(100, t - (av || t)) / 1000; av = t;
        if (vu && !fixe.matches) { temps += dt; if (!pause) { angle0 = (angle0 + dt / TOUR) % 1; pose(); } if (t - der > 32 * (lent < .6 ? 1.6 : 1)) { der = t; peins(); }
          /* machine à la traîne : on dessine le cristal plus petit, sans changer sa taille à l'écran */
          if (dt < .1 && ++nb > 20) { som += dt; if (nb === 80) { if (som / 60 > .027 && lent > .5) { lent -= .25; taille(); } nb = 0; som = 0; } } } requestAnimationFrame(tour); };
      ro.observe(z); mesure(); if (G) G.neuf = peins; peins();
      if ("IntersectionObserver" in window) new IntersectionObserver(L => { vu = L[L.length - 1].isIntersecting; }).observe(z);
      const arret = () => { pause = S.some(e => e.matches(":hover") && matchMedia("(hover: hover)").matches || e.matches(":focus-visible")); };
      for (const e of S) for (const k of ["pointerenter", "pointerleave", "focus", "blur"]) e.addEventListener(k, arret);
      requestAnimationFrame(tour);
    } };
})();
