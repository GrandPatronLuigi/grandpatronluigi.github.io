/* Appli du Recueil : lecture sans connexion (sw.js) et bouton « Installer l'appli » de l'accueil. */
(function () {
  const TX = {
    fr: ["Installer l'appli", "Sur téléphone ou PC, pour lire même sans connexion", "Sur iPhone ou iPad : ouvre le site dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ».", "Sur Mac, dans Safari : menu Fichier, puis « Ajouter au Dock ».", "Sur Chrome : menu ⋮ en haut à droite, puis « Caster, enregistrer et partager », puis « Installer la page en tant qu'application ». Sur Edge : menu …, puis « Applications », puis « Installer ce site en tant qu'application » (parfois rangé dans « Autres outils »). Si tu l'as déjà installée, cherche « Recueil de GPL » dans tes applications.", "Ce navigateur ne permet pas d'installer l'appli directement. Ouvre le site dans Chrome ou Edge, puis reviens sur ce bouton.", "Ouvre le menu du navigateur, puis choisis « Installer l'application » ou « Ajouter à l'écran d'accueil »."],
    en: ["Install the app", "On phone or computer, to read even offline", "On iPhone or iPad: open the site in Safari, tap the Share button, then “Add to Home Screen”.", "On Mac, in Safari: File menu, then “Add to Dock”.", "In Chrome: ⋮ menu at the top right, then “Cast, save, and share”, then “Install page as app”. In Edge: … menu, then “Apps”, then “Install this site as an app” (sometimes under “More tools”). If you already installed it, look for “Recueil de GPL” in your apps.", "This browser can't install the app directly. Open the site in Chrome or Edge, then come back to this button.", "Open the browser menu, then choose “Install app” or “Add to Home screen”."],
    es: ["Instalar la app", "En el móvil o el ordenador, para leer incluso sin conexión", "En iPhone o iPad: abre el sitio en Safari, toca el botón Compartir y luego «Añadir a pantalla de inicio».", "En Mac, en Safari: menú Archivo y luego «Añadir al Dock».", "En Chrome: menú ⋮ arriba a la derecha, luego «Enviar, guardar y compartir» e «Instalar página como aplicación». En Edge: menú …, luego «Aplicaciones» e «Instalar este sitio como una aplicación». Si ya la instalaste, busca «Recueil de GPL» entre tus aplicaciones.", "Este navegador no permite instalar la app directamente. Abre el sitio en Chrome o Edge y vuelve a este botón.", "Abre el menú del navegador y elige «Instalar aplicación» o «Añadir a pantalla de inicio»."],
    it: ["Installa l'app", "Su telefono o computer, per leggere anche senza connessione", "Su iPhone o iPad: apri il sito in Safari, tocca il pulsante Condividi, poi «Aggiungi alla schermata Home».", "Su Mac, in Safari: menu File, poi «Aggiungi al Dock».", "Su Chrome: menu ⋮ in alto a destra, poi «Trasmetti, salva e condividi» e «Installa pagina come app». Su Edge: menu …, poi «App» e «Installa questo sito come app». Se l'hai già installata, cerca «Recueil de GPL» tra le tue app.", "Questo browser non permette di installare l'app direttamente. Apri il sito in Chrome o Edge, poi torna su questo pulsante.", "Apri il menu del browser, poi scegli «Installa app» o «Aggiungi a schermata Home»."],
    de: ["App installieren", "Auf Handy oder PC, auch ohne Verbindung lesen", "Auf iPhone oder iPad: Öffne die Seite in Safari, tippe auf „Teilen“ und dann auf „Zum Home-Bildschirm“.", "Auf dem Mac in Safari: Menü „Ablage“, dann „Zum Dock hinzufügen“.", "In Chrome: Menü ⋮ oben rechts, dann „Streamen, speichern und teilen“ und „Seite als App installieren“. In Edge: Menü …, dann „Apps“ und „Diese Website als App installieren“. Falls sie schon installiert ist, suche „Recueil de GPL“ in deinen Apps.", "Dieser Browser kann die App nicht direkt installieren. Öffne die Seite in Chrome oder Edge und komm zu diesem Button zurück.", "Öffne das Browser-Menü und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“."],
    ru: ["Установить приложение", "На телефон или компьютер, чтобы читать даже без интернета", "На iPhone или iPad: откройте сайт в Safari, нажмите «Поделиться», затем «На экран „Домой“».", "На Mac в Safari: меню «Файл», затем «Добавить в Dock».", "В Chrome: меню ⋮ справа вверху, затем «Трансляция, сохранение и отправка» и «Установить страницу как приложение». В Edge: меню …, затем «Приложения» и «Установить этот сайт как приложение». Если оно уже установлено, найдите «Recueil de GPL» среди приложений.", "Этот браузер не умеет устанавливать приложение напрямую. Откройте сайт в Chrome или Edge и вернитесь к этой кнопке.", "Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран»."] };
  const N = navigator, A = N.userAgent, ios = /iPhone|iPad|iPod/.test(A) || (N.platform === "MacIntel" && N.maxTouchPoints > 1);
  const mac = !ios && /Macintosh/.test(A) && /Safari\//.test(A) && !/Chrome|Chromium|Edg|Firefox/.test(A);
  const android = /Android/.test(A), chrome = /Chrome\//.test(A) && !/OPR\/|Firefox/.test(A);
  const aide = t => ios ? t[2] : mac ? t[3] : android ? t[6] : chrome ? t[4] : t[5];
  const dedans = () => matchMedia("(display-mode: standalone)").matches || N.standalone === true;
  let offre = null, fini = false, L = "fr";
  const dedansHtml = () => { if (fini || dedans()) return ""; const t = TX[L] || TX.fr;
    return `<button type="button" class="appli" data-appli aria-expanded="false"><img src="img/appli/icone-192.png" alt="" width="44" height="44"><span><b>${t[0]}</b><small>${t[1]}</small></span></button><p class="applih" role="status" hidden>${aide(t)}</p>`; };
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
