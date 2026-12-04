---
version: 1
slug: "src-pages-outils-mj"
primary_target: "src/pages/outils-mj"
related_targets: ["src/pages/regles"]
---

# Outils du MJ

Scope : nouvelle page `src/pages/outils-mj` (route `/outils-mj`) ; les règles du MJ restent dans `src/pages/regles` (chapitre « Règles du MJ »). Mode : Operate.
Public : le MJ, autant en préparation (ordinateur) qu'en pleine partie (souvent téléphone).
Contraintes : calculs et données JSON inchangés ; charte « Cendres & Sang » ; séance en cours gardée dans le navigateur (useStorage), « Nouvelle séance » la vide.
Découpage validé : temps 1 = atelier, séance partagée (PJ, rang, difficulté, situation), outils déplacés, chapitre « Règles du MJ » ; temps 2 = enchaînement fin (monstre → rencontre, rencontre → récompenses).

## Direction contract

THESIS : un atelier, pas une page d'onglets : la séance en cours relie les outils dans l'ordre où le MJ s'en sert. Il refuse quatre calculateurs indépendants qui redemandent chacun le nombre de PJ et le rang.
OWN-WORLD : charbon en fond, rail en charbon 900, filets et fil cuivrés, nœuds de Salomon, titres Cinzel, Inter pour les réglages et les chiffres ; boutons d'action cramoisis à pointes pour l'étape suivante.
STORY : le MJ règle sa séance une fois (PJ, rang, difficulté), passe d'outil en outil par le rail ou « Passer à la suite → », retrouve sa séance au retour, et peut tout recommencer avec « Nouvelle séance ».
FIRST VIEWPORT : rail fixe à gauche (300 px) avec la carte « Séance » et ses réglages, puis les outils groupés Préparer / En jeu / Après, reliés par un fil cuivré vertical à nœuds (plein = déjà ouvert dans cette séance) ; à droite, plan de travail de l'outil ouvert, titre Cinzel, réglages propres à l'outil puis résultat ; « Passer à la suite → » en pied. Sur téléphone, le rail devient un bandeau collé en haut avec un menu des outils.
FORM : « L'atelier » (maître-détail), position 6 de ma liste ordonnée ; seed:42c4728c811e4308.
FINISH : unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
