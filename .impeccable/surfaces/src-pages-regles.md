---
version: 1
slug: "src-pages-regles"
primary_target: "src/pages/regles"
related_targets: []
---

# Page Règles

Scope : `src/pages/regles` (route `/regles`). Mode : Read, consulté en pleine partie.
Public : le MJ et les joueurs à la table, qui cherchent une règle vite ; le nouveau venu, qui garde un chemin vers le début.
Contraintes : contenu des 12 onglets intact, calculateurs et `?tab=` conservés, charte « Cendres & Sang » (DESIGN.md).
Hors de cette passe : taille du texte, cibles tactiles, libellés de chapitres et finitions (typeset, adapt, clarify, polish).

## Direction contract

THESIS : la page s'ouvre comme l'écran du MJ, pas comme un livre ; on y trouve une règle avant d'ouvrir un chapitre. Elle refuse la pile de 12 onglets à égalité sous un grand en-tête.
OWN-WORLD : charbon en fond, filets cuivrés qui s'estompent, titres Cinzel, nœuds de Salomon, Fiche récap en grand bouton cramoisi à pointes ; règles réflexes en liste filetée, jamais en cartes.
STORY : le visiteur tape une règle ou lit les six réflexes, saute à la bonne section d'un chapitre, lit, puis passe au chapitre suivant ou revient à toutes les règles.
FIRST VIEWPORT : titre « Les Règles » et lien « Nouveau ? Lire depuis le début » sur une ligne ; grande recherche pleine largeur juste dessous (action principale) ; à gauche, « Règles réflexes » en six lignes titre, résumé, chapitre ; à droite, Fiche récap puis sommaire des chapitres groupés Joueurs / MJ. Chapitre ouvert : « ← Toutes les règles », barre des chapitres d'une rangée collée sous la navigation, sommaire du chapitre en puces, précédent / suivant en pied.
FORM : « À la table d'abord », position 3 de ma liste ordonnée ; seed:d67e87b5260d4f29.
FINISH : unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
