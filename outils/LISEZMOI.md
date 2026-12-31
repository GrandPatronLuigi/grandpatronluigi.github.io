# Où sont les textes du site

`index.html` ne contient que le sommaire (titres, groupes, réglages, liste des mods). Les textes sont dans `textes/`, un fichier par tome, et le site ne télécharge que ce qu'on ouvre.

Pour ajouter ou modifier une page, passer par `outils/codex.py` (`ouvre()` puis `enregistre()`) : il met à jour les textes et leur numéro de version dans `index.html`. Sans ce numéro, les visiteurs garderaient l'ancienne version en mémoire.

La liste des mods Minecraft (`mods`) est toujours directement dans `index.html`.

# L'appli

`appli.webmanifest` (nom, icônes `img/appli/`), `sw.js` (lecture sans connexion) et `appli.js` (bouton « Installer l'appli » de l'accueil). Un script ou un texte modifié doit changer de numéro `?v=` : sans ça, les visiteurs gardent leur copie.
