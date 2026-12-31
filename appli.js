/* Appli du Recueil : lecture sans connexion (sw.js) et bouton « Installer l'appli » de l'accueil. */
(function () {
  const TX = {
    fr: ["Installer l'appli", "Sur téléphone ou PC, pour lire même sans connexion", "Sur iPhone ou iPad : ouvre le site dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».", "Sur Mac, dans Safari : menu Fichier, puis « Ajouter au Dock »."],
    en: ["Install the app", "On phone or computer, to read even offline", "On iPhone or iPad: open the site in Safari, tap the Share button, then “Add to Home Screen”.", "On Mac, in Safari: File menu, then “Add to Dock”."],
    es: ["Instalar la app", "En el móvil o el ordenador, para leer incluso sin conexión", "En iPhone o iPad: abre el sitio en Safari, toca el botón Compartir y luego «Añadir a pantalla de inicio».", "En Mac, en Safari: menú Archivo y luego «Añadir al Dock»."],
    it: ["Installa l'app", "Su telefono o computer, per leggere anche senza connessione", "Su iPhone o iPad: apri il sito in Safari, tocca il pulsante Condividi, poi «Aggiungi alla schermata Home».", "Su Mac, in Safari: menu File, poi «Aggiungi al Dock»."],
    de: ["App installieren", "Auf Handy oder PC, auch ohne Verbindung lesen", "Auf iPhone oder iPad: Öffne die Seite in Safari, tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“.", "Auf dem Mac in Safari: Menü „Ablage“, dann „Zum Dock hinzufügen“."],
    ru: ["Установить приложение", "На телефон или компьютер, чтобы читать даже без интернета", "На iPhone или iPad: откройте сайт в Safari, нажмите «Поделиться», затем «На экран „Домой“».", "На Mac в Safari: меню «Файл», затем «Добавить в Dock»."] };
  const N = navigator, A = N.userAgent, ios = /iPhone|iPad|iPod/.test(A) || (N.platform === "MacIntel" && N.maxTouchPoints > 1);
  const mac = !ios && /Macintosh/.test(A) && /Safari\//.test(A) && !/Chrome|Chromium|Edg|Firefox/.test(A);
  const dedans = () => matchMedia("(display-mode: standalone)").matches || N.standalone === true;
  let offre = null, fini = false, L = "fr";
  const dedansHtml = () => { if (fini || dedans() || !(offre || ios || mac)) return ""; const t = TX[L] || TX.fr;
    return `<button type="button" class="appli" data-appli aria-expanded="false"><img src="img/appli/icone-192.png" alt="" width="44" height="44"><span><b>${t[0]}</b><small>${t[1]}</small></span></button><p class="applih" role="status" hidden>${ios ? t[2] : t[3]}</p>`; };
  const pose = () => { const e = document.getElementById("appli"); if (e) e.innerHTML = dedansHtml(); };
  window.APPLI = { html(l) { L = l; return `<div id="appli">${dedansHtml()}</div>`; } };
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); offre = e; pose(); });
  addEventListener("appinstalled", () => { fini = true; offre = null; pose(); });
  document.addEventListener("click", async e => {
    const b = e.target.closest("[data-appli]"); if (!b) return;
    if (!offre) { const h = b.nextElementSibling; h.hidden = !h.hidden; b.setAttribute("aria-expanded", String(!h.hidden)); return; }
    const o = offre; offre = null; try { o.prompt(); const c = await o.userChoice; if (c.outcome === "accepted") fini = true; } catch (x) {} pose();
  });
  if (!("serviceWorker" in N) || !/^https?:$/.test(location.protocol)) return;
  addEventListener("load", () => setTimeout(() => {
    const neuf = !N.serviceWorker.controller;
    N.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(() => N.serviceWorker.ready).then(r => {
      if (neuf && r.active) r.active.postMessage({ garde: [location.origin + location.pathname].concat(performance.getEntriesByType("resource").map(x => x.name)) });
    }).catch(() => {});
  }, 2500));
})();
