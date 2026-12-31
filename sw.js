/* Appli du Recueil : garde en mémoire ce qui a été ouvert, pour lire sans connexion.
   - pages .html : toujours la version en ligne ; la copie ne sert que sans réseau (ou si le réseau ne répond pas en 6 s) ;
   - fichiers numérotés (?v=…) : la copie suffit, une nouvelle version a un nouveau numéro et remplace l'ancienne ;
   - le reste (images, polices, scripts sans numéro) : la copie tout de suite, rafraîchie derrière. */
const C = "recueil-1", LOIN = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add(new Request("/", { cache: "no-cache" }))).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C) await caches.delete(k); await self.clients.claim(); })()));

const estPage = u => u.pathname.endsWith("/") || u.pathname.endsWith(".html");
const clePage = u => u.origin + (u.pathname === "/index.html" ? "/" : u.pathname);
const gere = u => u.origin === location.origin ? !/\.(mcaddon|mcpack|zip|webmanifest)$/.test(u.pathname) && u.pathname !== "/sw.js" : LOIN.includes(u.hostname);

async function range(u, r) {
  if (!r || r.status !== 200) return;
  const c = await caches.open(C), v = u.origin === location.origin && u.searchParams.has("v");
  try {
    await c.put(estPage(u) && u.origin === location.origin ? clePage(u) : u.href, r);
    if (v) for (const k of await c.keys()) { const a = new URL(k.url); if (a.origin === u.origin && a.pathname === u.pathname && a.search !== u.search) await c.delete(k); }
  } catch (x) { /* mémoire pleine : on continue sans */ }
}
const prends = u => fetch(u.href, u.origin === location.origin ? {} : { mode: "cors", credentials: "omit" });

async function page(e, u) {
  const c = await caches.open(C), net = fetch(u.href, { cache: "no-cache" }).then(r => { e.waitUntil(range(u, r.clone())); return r; });
  const copie = () => c.match(clePage(u));
  try {
    const r = await Promise.race([net, new Promise(ok => setTimeout(ok, 6000))]);
    return r || (await copie()) || (await net);
  } catch (x) { return (await copie()) || Response.error(); }
}
async function fichier(e, u) {
  const c = await caches.open(C), k = await c.match(u.href), fixe = u.searchParams.has("v") || u.hostname === "cdn.jsdelivr.net" || u.hostname === "fonts.gstatic.com";
  if (k && fixe) return k;
  const net = prends(u).then(r => { const p = range(u, r.clone()); try { e.waitUntil(p); } catch (x) {} return r; });
  if (k) { e.waitUntil(net.catch(() => {})); return k; }
  try { return await net; } catch (x) { return Response.error(); }
}
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET" || r.headers.has("range")) return;
  const u = new URL(r.url); u.hash = ""; if (!gere(u)) return;
  if (r.cache === "reload" || r.cache === "no-store") return;
  e.respondWith(estPage(u) && u.origin === location.origin ? page(e, u) : fichier(e, u));
});
/* à la toute première visite, la page envoie la liste de ce qu'elle a déjà chargé */
self.addEventListener("message", e => {
  if (!e.data || !Array.isArray(e.data.garde)) return;
  e.waitUntil((async () => { const c = await caches.open(C);
    for (const h of e.data.garde) { try { const u = new URL(h); u.hash = ""; if (gere(u) && !(await c.match(estPage(u) ? clePage(u) : u.href))) await range(u, await prends(u)); } catch (x) {} } })());
});
