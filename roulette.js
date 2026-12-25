/* « Surprends-moi » : un dé tombe, éclate, un tambour de pages se met à tourner, hésite, puis s'ouvre sur la page tirée.
   ROULETTE.spin({ cards: [{ u, k, t }], win, hint, sr, go, end }) — un clic avance l'animation, Échap l'annule. */
window.ROULETTE = (function () {
  const css = `
.rl{position:fixed;inset:0;z-index:200;overflow:hidden;cursor:pointer;--c:#d9b45b;color:#f6f1e6;background:rgba(5,4,10,.78);backdrop-filter:blur(8px);animation:rlin .35s ease;transition:opacity .5s ease}
.rl.out{opacity:0;pointer-events:none}@keyframes rlin{from{opacity:0}}
.rl::before{content:"";position:absolute;inset:-10%;background:radial-gradient(closest-side at 50% 50%,color-mix(in srgb,var(--c) 38%,transparent),transparent 72%);opacity:.75;transition:background .5s}
.rl canvas{position:absolute;inset:0;width:100%;height:100%}
.rl .die{position:absolute;left:50%;top:50%;width:96px;height:96px;margin:-48px;perspective:700px}
.rl .cube{position:absolute;inset:0;transform-style:preserve-3d}
.rl .f{position:absolute;inset:0;border-radius:16px;background:radial-gradient(circle at 32% 26%,#3a3145,#17121f 70%);border:2px solid #d9b45b;box-shadow:inset 0 0 22px rgba(217,180,91,.28);display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:13px;box-sizing:border-box}
.rl .f i{border-radius:50%;margin:3px;background:radial-gradient(circle at 35% 30%,#fff3c9,#d9b45b 60%,#8d6a22)}
.rl .stage{position:absolute;left:50%;top:50%;width:min(660px,94vw);height:min(560px,78vh);transform:translate(-50%,-50%) scale(.35);opacity:0;perspective:1150px}
.rl.on .stage{transform:translate(-50%,-50%);opacity:1;transition:transform .75s cubic-bezier(.16,1.35,.4,1),opacity .35s}
.rl .drum{position:absolute;inset:0 34px;transform-style:preserve-3d}
.rl .rc{position:absolute;left:0;right:0;top:50%;height:106px;margin-top:-53px;padding:4px 0;box-sizing:border-box;backface-visibility:hidden;visibility:hidden}
.rl .rc>div{height:100%;box-sizing:border-box;padding:0 24px;display:flex;flex-direction:column;justify-content:center;gap:6px;border-radius:12px;border:1px solid color-mix(in srgb,var(--k) 50%,transparent);border-left:6px solid var(--k);background:linear-gradient(90deg,color-mix(in srgb,var(--k) 26%,#100e18),color-mix(in srgb,var(--k) 9%,#100e18))}
.rl small{font-family:var(--ui);font-size:13px;letter-spacing:.06em;color:color-mix(in srgb,var(--k) 78%,#fff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rl b{font-family:var(--display,inherit);font-weight:600;font-size:clamp(17px,3.3vw,24px);line-height:1.2;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
.rl .rail{position:absolute;top:4%;bottom:4%;width:24px;border-radius:14px;background:linear-gradient(90deg,#5d4517,#e6c674 45%,#6b4f1c);box-shadow:0 0 26px rgba(0,0,0,.7);display:flex;flex-direction:column;justify-content:space-around;align-items:center}
.rl .rail.l{left:0}.rl .rail.r{right:0}
.rl .rail i{width:9px;height:9px;border-radius:50%;background:#4a3611;transition:background .2s,box-shadow .2s}.rl .rail i.x{background:#fff6d6;box-shadow:0 0 10px 3px var(--c)}
.rl .ar{position:absolute;top:50%;width:0;height:0;margin-top:-17px;border:17px solid transparent;filter:drop-shadow(0 0 8px var(--c))}
.rl .ar.l{left:16px;border-left:25px solid #ffe9ae;border-right:0}.rl .ar.r{right:16px;border-right:25px solid #ffe9ae;border-left:0}
.rl .shade{position:absolute;inset:0 24px;pointer-events:none;background:linear-gradient(transparent 3%,rgba(5,4,10,.8) 13%,transparent 36%,transparent 64%,rgba(5,4,10,.8) 87%,transparent 97%);transition:opacity .4s}
.rl .hint{position:absolute;left:0;right:0;bottom:max(16px,2.5vh);margin:0;text-align:center;font-family:var(--ui);font-size:13px;letter-spacing:.05em;opacity:.55;transition:opacity .4s}
.rl.won .rc:not(.win){opacity:.12!important;transition:opacity .5s}.rl.won .shade,.rl.won .hint{opacity:0}
.rl .win>div{transition:transform .55s cubic-bezier(.2,1.7,.4,1),box-shadow .5s,background .4s}
.rl.won .win>div{transform:scale(1.05,1.12);background:linear-gradient(90deg,color-mix(in srgb,var(--k) 52%,#100e18),color-mix(in srgb,var(--k) 24%,#100e18));box-shadow:0 0 70px color-mix(in srgb,var(--k) 75%,transparent)}
.rl .door{position:absolute;border-radius:14px;background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--c) 60%,#100e18),#0b0912 85%);border:2px solid var(--c);box-sizing:border-box}`;
  const COL = { codex: "#e0404c", qualdi: "#a78bfa", dieux: "#d9b45b", realite: "#5fb8e8" }, GOLD = "#d9b45b";
  const TH = 22, HC = 106, RAD = HC / (2 * Math.tan(TH / 2 * Math.PI / 180)), rnd = Math.random;
  const fx = (n, v) => { try { if (window.SON && SON.fx) SON.fx(n, v); } catch (e) { } };
  let busy = false, styled = false;

  /* vitesse du tambour : il s'élance, tient, puis freine longuement ; la table donne la distance parcourue */
  const TAB = (() => { const n = 600, a = [0]; for (let i = 1; i <= n; i++) { const x = (i - .5) / n, up = Math.min(1, x / .09); a.push(a[i - 1] + up * up * (3 - 2 * up) * (x < .3 ? 1 : Math.pow((1 - x) / .7, 2.35))); } return a.map(v => v / a[n]); })();
  const run = x => { const f = Math.max(0, Math.min(1, x)) * 600, i = Math.min(599, f | 0); return TAB[i] + (TAB[i + 1] - TAB[i]) * (f - i); };
  const inout = x => x * x * (3 - 2 * x), back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  const face = (n, tr) => `<div class="f" style="transform:${tr} translateZ(48px)">${PIPS[n].map(p => `<i style="grid-area:${Math.ceil(p / 3)}/${(p - 1) % 3 + 1}"></i>`).join("")}</div>`;

  function spin(o) {
    if (busy) return; busy = true;
    if (!styled) { styled = true; const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); }
    const esc = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";"), K = o.win;
    const el = document.createElement("div"); el.className = "rl";
    const bulbs = "<i></i>".repeat(11);
    el.innerHTML = `<canvas></canvas><p class="sr" role="status"></p><div aria-hidden="true"><div class="stage"><div class="drum">${o.cards.map((c, i) => `<div class="rc${i === K ? " win" : ""}" style="--k:${COL[c.u] || GOLD}"><div><small>${esc(c.k)}</small><b>${esc(c.t)}</b></div></div>`).join("")}</div><div class="shade"></div><div class="rail l">${bulbs}</div><div class="rail r">${bulbs}</div><div class="ar l"></div><div class="ar r"></div></div>
      <div class="die"><div class="cube">${face(1, "")}${face(6, "rotateY(180deg)")}${face(3, "rotateY(90deg)")}${face(4, "rotateY(-90deg)")}${face(2, "rotateX(90deg)")}${face(5, "rotateX(-90deg)")}</div></div><p class="hint">${esc(o.hint)}</p></div>`;
    document.body.appendChild(el);
    const $ = q => el.querySelector(q), rcs = [...el.querySelectorAll(".rc")], drum = $(".drum"), die = $(".die"), cube = $(".cube"), arL = $(".ar.l"), arR = $(".ar.r");
    const lights = [...el.querySelectorAll(".rail")].map(r => [...r.children]);
    drum.style.transform = `translateZ(${-RAD}px)`;
    const cv = $("canvas"), g = cv.getContext("2d"), dpr = Math.min(1.5, devicePixelRatio || 1); let W, H;
    const size = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }; size(); addEventListener("resize", size);

    const DROP = 1750, SPIN = 7400, kind = ["tip", "tip", "back", "net"][rnd() * 4 | 0];
    const P1 = kind === "tip" ? K - .56 : kind === "back" ? K + .43 : K, HOLD = kind === "tip" ? 620 : kind === "back" ? 260 : 120, END = kind === "net" ? 0 : 900;
    let t0 = performance.now(), skip = 0, raf = 0, last = t0, pos = 0, pv = 0, near = -1, kick = 0, state = "die", col = GOLD, bits = [], rings = [], shown = [], tw = 0, dead = false, lastTick = 0;
    const tint = c => { if (c !== col) { col = c; el.style.setProperty("--c", c); } };
    const burst = (n, x, y, v, cs) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, s = (rnd() * .8 + .2) * v * dpr; bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (rnd() * 2.6 + 1) * dpr, l: 1, d: rnd() * .7 + .5, c: cs[rnd() * cs.length | 0] }); } };

    /* le dé tombe, rebondit trois fois, remonte et éclate */
    const Y = innerHeight, fl = Y * .2;
    die.animate([{ transform: `translate(-26vw,${-Y * .7}px)`, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(-12vw,${fl}px)`, offset: .27, easing: "cubic-bezier(.1,.5,.5,1)" }, { transform: `translate(-5vw,${-Y * .06}px)`, offset: .41, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(0,${fl}px)`, offset: .56, easing: "cubic-bezier(.1,.5,.5,1)" }, { transform: `translate(1vw,${Y * .1}px)`, offset: .64, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: `translate(1vw,${fl}px)`, offset: .72, easing: "cubic-bezier(.2,.6,.3,1)" }, { transform: "translate(0,0) scale(1.25)", offset: .97 }, { transform: "translate(0,0) scale(2.4)", opacity: 0 }], { duration: DROP, fill: "forwards" });
    cube.animate([{ transform: "rotateX(-30deg) rotateY(20deg)" }, { transform: "rotateX(560deg) rotateY(410deg)", offset: .56, easing: "ease-out" }, { transform: "rotateX(690deg) rotateY(520deg)", offset: .72, easing: "ease-in" }, { transform: "rotateX(1420deg) rotateY(1240deg)" }], { duration: DROP, fill: "forwards" });
    const hits = [[.27, 1, -.12], [.56, .7, 0], [.72, .45, .01]].map(([a, v, x]) => ({ t: a * DROP, v, x }));

    const place = p => {
      const a = Math.max(0, Math.floor(p) - 3), b = Math.min(rcs.length - 1, Math.ceil(p) + 3), set = [];
      for (let i = a; i <= b; i++) { const an = (i - p) * TH; if (Math.abs(an) > 80) continue; const s = rcs[i].style; s.visibility = "visible"; s.transform = `rotateX(${-an}deg) translateZ(${RAD}px)`; set.push(i); }
      shown.forEach(i => { if (!set.includes(i)) rcs[i].style.visibility = "hidden"; }); shown = set;
    };
    const win = now => {
      state = "win"; tw = now; pos = K; place(K); tint(COL[o.cards[K].u] || GOLD); el.classList.add("won"); $("[role=status]").textContent = o.cards[K].t; fx("gagne", o.cards[K].u);
      burst(innerWidth < 600 ? 90 : 170, W / 2, H / 2, 15, [col, col, "#ffe9ae", "#ffffff"]); rings.push({ r: 30, l: 1, v: 17 }, { r: 0, l: 1.25, v: 11 });
    };
    const door = () => {
      state = "door"; fx("porte");
      const r = rcs[K].firstChild.getBoundingClientRect(), d = document.createElement("div"); d.className = "door"; el.appendChild(d);
      const A = d.animate([{ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", opacity: 0 }, { opacity: 1, offset: .25 }, { left: "-3%", top: "-3%", width: "106%", height: "106%", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
      A.onfinish = () => { if (!dead) { o.go(); close(); } };
    };
    const close = () => { if (dead) return; dead = true; busy = false; removeEventListener("keydown", key, true); removeEventListener("resize", size); el.classList.add("out"); setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, 520); };
    const next = () => { const now = performance.now(); if (state === "die") skip = DROP - (now - t0); else if (state === "spin") win(now); else if (state === "win") door(); if (skip > 0) { t0 -= skip; skip = 0; die.getAnimations({ subtree: true }).forEach(a => a.finish()); } };
    const key = e => { if (e.key === "Escape") { e.preventDefault(); close(); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) next(); } else if (e.key === "Tab") e.preventDefault(); };
    addEventListener("keydown", key, true); el.addEventListener("click", next);

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(50, now - last), f = dt / 16.7, t = now - t0; last = now;
      if (state === "die") {
        while (hits.length && t >= hits[0].t) { const h = hits.shift(); fx("choc", h.v); if (t < DROP) { const x = W * (.5 + h.x), y = H * .5 + (fl + 52) * dpr; for (let i = 0; i < 16 * h.v + 4; i++) bits.push({ x, y, vx: (rnd() - .5) * 11 * h.v * dpr, vy: -rnd() * 6 * h.v * dpr, r: (rnd() * 2 + .8) * dpr, l: .8, d: 1.1, c: "#ffe9ae" }); } }
        if (t >= DROP) { state = "spin"; die.style.display = "none"; el.classList.add("on"); burst(80, W / 2, H / 2, 12, [GOLD, "#ffe9ae", "#fff"]); rings.push({ r: 20, l: 1, v: 15 }); fx("depart"); }
      }
      if (state === "spin") {
        const s = t - DROP; let p;
        if (s < SPIN) p = P1 * run(s / SPIN);
        else if (s < SPIN + HOLD) p = P1 + (kind === "tip" ? Math.sin(s / 38) * .012 * (s - SPIN) / HOLD : 0);
        else if (s < SPIN + HOLD + END) { const x = (s - SPIN - HOLD) / END; p = P1 + (K - P1) * (kind === "tip" ? back(inout(x)) : inout(x)); }
        else { p = K; }
        pv = Math.abs(p - pos) / Math.max(1, dt) * 1000; pos = p; place(p);
        const n = Math.round(p);
        if (n !== near) { if (near >= 0 && now - lastTick > 34) { fx("tic", Math.min(1, pv / 24)); lastTick = now; } near = n; kick = 1; }
        /* le halo ne prend la couleur de la page qu'une fois le tambour ralenti : pas de clignotement rapide */
        if (pv < 3 && s > 2000) tint(COL[o.cards[Math.max(0, Math.min(rcs.length - 1, n))].u] || GOLD); else tint(GOLD);
        if (s >= SPIN + HOLD + END) win(now);
      }
      if (state === "win" && now - tw > 1700) door();
      kick *= Math.pow(.8, f); arL.style.transform = `rotate(${-kick * 16}deg)`; arR.style.transform = `rotate(${kick * 16}deg)`;
      const lit = now / 170 | 0; lights.forEach((r, j) => r.forEach((b, i) => { const on = state === "win" || state === "door" ? true : (i + lit * (j ? -1 : 1) + 1100000) % 4 === 0; if (b.on !== on) { b.on = on; b.classList.toggle("x", on); } }));
      /* traits de vitesse, étincelles et ondes */
      g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
      if (state === "spin" && pv > 4) { const m = Math.min(1, pv / 24); g.strokeStyle = col; g.lineWidth = 1.4 * dpr; g.globalAlpha = .1 + .22 * m; g.beginPath(); for (let i = 0; i < 26 * m; i++) { const side = rnd() < .5 ? rnd() * .27 : 1 - rnd() * .27, y = rnd() * H, l = (50 + rnd() * 190) * m * dpr; g.moveTo(side * W, y); g.lineTo(side * W, y + l); } g.stroke(); if (rnd() < m * .8) bits.push({ x: W / 2 + (rnd() < .5 ? -1 : 1) * Math.min(330, innerWidth * .47) * dpr, y: H / 2, vx: (rnd() - .5) * 7 * dpr, vy: -rnd() * 7 * dpr, r: (rnd() * 1.8 + .8) * dpr, l: .8, d: 1.3, c: "#ffe9ae" }); }
      rings = rings.filter(r => { r.r += r.v * dpr * f; r.l -= .02 * f; if (r.l <= 0) return false; g.globalAlpha = Math.min(1, r.l) * .6; g.strokeStyle = col; g.lineWidth = 5 * r.l * dpr; g.beginPath(); g.arc(W / 2, H / 2, r.r, 0, 6.283); g.stroke(); return true; });
      bits = bits.filter(b => { b.x += b.vx * f; b.y += b.vy * f; b.vy += .2 * dpr * f; b.vx *= Math.pow(.985, f); b.l -= b.d * dt / 1000; if (b.l <= 0) return false; g.globalAlpha = Math.min(1, b.l * 1.4); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, Math.max(0, b.r * (.4 + b.l * .6)), 0, 6.283); g.fill(); return true; });
      g.globalAlpha = 1;
    }
    raf = requestAnimationFrame(frame);
  }
  return { spin, get busy() { return busy; } };
})();
