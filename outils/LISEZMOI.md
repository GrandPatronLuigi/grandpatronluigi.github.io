# Où sont les textes du site

`index.html` ne contient que le sommaire (titres, groupes, réglages, liste des mods). Les textes sont dans `textes/`, un fichier par tome, et le site ne télécharge que ce qu'on ouvre.

Pour ajouter ou modifier une page, passer par `outils/codex.py` (`ouvre()` puis `enregistre()`) : il met à jour les textes et leur numéro de version dans `index.html`. Sans ce numéro, les visiteurs garderaient l'ancienne version en mémoire.

La liste des mods Minecraft (`mods`) est toujours directement dans `index.html`.

# L'appli

`appli.webmanifest` (nom, icônes `img/appli/`), `sw.js` (lecture sans connexion) et `appli.js` (bouton « Installer l'appli » de l'accueil). Un script ou un texte modifié doit changer de numéro `?v=` : sans ça, les visiteurs gardent leur copie.

# Numéros des tomes du Codex

Le 1er janvier 2027, le Tome 8 a été coupé en deux : le Codex a 12 tomes. Les identifiants n'ont pas changé, pour que les anciens liens, commentaires, décors et films continuent de marcher. Donc : `codex-tome-8b` = Tome 9 (pages `codex-t8-c3b`, `-c4`, `-c5`, `-c6`), `codex-tome-9` = Tome 10, `codex-tome-10` = Tome 11, `codex-tome-11` = Tome 12. Le numéro affiché vient du `label` du groupe dans `index.html`. Dans le quiz (`t`), la carte des relations et la carte 3D, ce sont les nouveaux numéros.
