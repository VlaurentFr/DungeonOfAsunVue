---
name: Dungeon of Asun
description: Wiki, règles et outils de MJ d'un JDR grim-burlesque, sur fond de charbon, de cramoisi et de cuivre.
colors:
  charcoal-app: '#111012'
  charcoal-surface: '#171416'
  charcoal-lowest: '#0C0B0D'
  charcoal-container: '#201B1D'
  charcoal-high: '#2B2426'
  charcoal-highest: '#382D30'
  crimson: '#B43A3D'
  crimson-hover: '#C94C4C'
  crimson-deep: '#842630'
  crimson-container: '#641D25'
  crimson-text: '#DD7169'
  crimson-pale: '#ECA49A'
  copper: '#B9855A'
  copper-hover: '#CB9A6C'
  copper-deep: '#8C6243'
  copper-container: '#65452F'
  copper-link: '#DDB88E'
  copper-pale: '#EAD2B2'
  parchment: '#E8DFD5'
  parchment-secondary: '#C0B3A7'
  parchment-muted: '#A99B93'
  parchment-subtle: '#93847C'
  parchment-disabled: '#665A55'
  border-subtle: '#382D30'
  border-default: '#493A36'
  border-strong: '#82736E'
  success: '#81977D'
  warning: '#C69A5C'
  danger: '#C95A58'
  info: '#8295A0'
typography:
  display:
    fontFamily: 'Cinzel Decorative, Georgia, serif'
    fontWeight: 700
    lineHeight: 0.85
  headline:
    fontFamily: 'Cinzel, Georgia, serif'
    fontSize: '1.875rem'
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: 'Cinzel, Georgia, serif'
    fontSize: '1.25rem'
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: 'Inter, Segoe UI, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.5
  body-long:
    fontFamily: 'Inter, Segoe UI, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: 'Inter, Segoe UI, sans-serif'
    fontSize: '0.75rem'
    fontWeight: 500
    letterSpacing: '0.04em'
rounded:
  sm: '2px'
  md: '4px'
  xl: '6px'
  2xl: '8px'
  full: '9999px'
spacing:
  '1': '4px'
  '2': '8px'
  '3': '12px'
  '4': '16px'
  '5': '20px'
  '6': '24px'
  '8': '32px'
  '10': '40px'
  '12': '48px'
  '16': '64px'
components:
  button-grand-primary:
    backgroundColor: '{colors.crimson}'
    textColor: '#FFFFFF'
    typography: '{typography.title}'
    height: '44px'
    padding: '0 24px'
  button-grand-primary-hover:
    backgroundColor: '{colors.crimson-hover}'
  button-grand-secondary:
    backgroundColor: '{colors.charcoal-container}'
    textColor: '{colors.copper-link}'
    typography: '{typography.title}'
    height: '44px'
    padding: '0 24px'
  button-grand-secondary-hover:
    backgroundColor: '{colors.charcoal-high}'
    textColor: '{colors.copper-pale}'
  chip-filter:
    backgroundColor: 'transparent'
    textColor: '{colors.parchment-secondary}'
    rounded: '{rounded.sm}'
    height: '44px'
    padding: '0 16px'
  chip-filter-active:
    backgroundColor: '{colors.charcoal-high}'
    textColor: '{colors.parchment}'
  card:
    backgroundColor: '{colors.charcoal-container}'
    textColor: '{colors.parchment-secondary}'
    rounded: '{rounded.md}'
    padding: '12px'
  card-hover:
    backgroundColor: '{colors.charcoal-high}'
  input:
    backgroundColor: '{colors.charcoal-surface}'
    textColor: '{colors.parchment}'
    rounded: '{rounded.md}'
  badge-mj:
    backgroundColor: '#3D2023'
    textColor: '#E28A83'
    rounded: '{rounded.sm}'
---

# Design System: Dungeon of Asun

## Overview

**Creative North Star: "Cendres & Sang"**

Un grimoire qui a vécu, ouvert sur une table de charbon. Le fond est sombre et mat, en plusieurs couches de charbon presque noires. Le cramoisi y marque l'action et le danger, et le cuivre trace les ornements : nœuds de Salomon, filets, équerres, fleurons. Le système est sombre par principe (`color-scheme: dark`). Il n'existe pas de thème clair.

Le ton grim-burlesque du produit vient surtout des textes. Le visuel tient le côté « grim » : il reste sérieux, légèrement médiéval et lisible, pour que les clins d'œil des textes ressortent par contraste. Les ornements sont fins et rares. Ils ponctuent sans encadrer, et ne se collent jamais en bordure pleine sur un bord.

La densité varie selon l'usage. Le lore se lit en colonnes aérées, en interligne relevé. Les règles et les outils de MJ sont plus serrés, avec des tableaux et des grilles qui se préparent sur ordinateur.

**Key Characteristics:**

- Fond charbon à plusieurs niveaux, aucun blanc pur en surface.
- Le cramoisi pour l'action et le danger, le cuivre pour l'ornement et les liens.
- Des ornements cuivrés fins : nœud de Salomon, filet qui s'estompe, équerres d'angle, fleuron de fin de page.
- Des rayons très réduits (2 à 4 px), presque des angles vifs.
- Cinzel pour les titres, Inter pour le texte.

## Colors

Un trio charbon, cramoisi et cuivre, éclairé par un texte couleur parchemin.

### Primary

- **Cramoisi de sang** (crimson): les actions principales (grand bouton primaire), l'état sélectionné, la navigation active, les éléments réservés au MJ.
- **Cramoisi lisible** (crimson-text): un cramoisi éclairci pour le texte d'accent sur fond sombre, comme les en-têtes de tableau ou la lettrine.
- **Lie de vin** (crimson-container): le fond des badges et de la sélection.

### Secondary

- **Cuivre patiné** (copper): tous les ornements (nœuds, filets, équerres) et les liserés des boutons secondaires.
- **Cuivre clair** (copper-link): les liens et l'anneau de focus.
- **Cuivre éteint** (copper-deep): le filet ornemental des titres et les équerres au repos.

### Neutral

- **Charbon de foyer** (charbon-app à charbon-highest): les surfaces, du fond de l'app (charcoal-app) jusqu'aux conteneurs les plus hauts (charcoal-highest). Chaque niveau de profondeur est un cran de charbon plus clair.
- **Parchemin** (parchment): le texte principal. Parchemin terni (parchment-secondary) pour le texte courant des cartes et des paragraphes, parchment-muted et parchment-subtle pour les métadonnées.
- **Bordures** (border-subtle, border-default, border-strong): des filets brun-gris, jamais noirs.

### Functional

- **Succès** (success), **avertissement** (warning), **danger** (danger) et **information** (info) : des tons désaturés, assortis au charbon. Chacun a un conteneur sombre et un texte éclairci dans `tokens.css`.

### Named Rules

**The Palette Rule.** Les composants n'utilisent que les tokens sémantiques (`--color-*`, `--text-*`, `--bg-*`, `--card-*`…). Jamais une couleur codée en dur, jamais un `--palette-*`.

**The Copper Means Ornament Rule.** Le cuivre décore et relie (ornements, liens, focus). Le cramoisi agit (action, danger, MJ). On n'inverse pas ces deux rôles.

## Typography

**Display Font:** Cinzel Decorative (avec Georgia)
**Heading Font:** Cinzel (avec Georgia)
**Body Font:** Inter (avec Segoe UI)

**Character:** Des capitales gravées d'inscription pour les titres, face à une sans-serif neutre pour lire longtemps. Le contraste est volontaire : le titre évoque la pierre, le texte reste un outil.

### Hierarchy

- **Display** (Cinzel Decorative 700, 3,2 à 3,5em, interligne 0,85) : réservé à la lettrine cramoisie des articles et au guillemet orné des citations.
- **Headline** (Cinzel 700, 1,875 à 2,25rem, interligne 1,2) : les titres de page.
- **Title** (Cinzel 600, 1,25 à 1,5rem) : les titres de section (souvent ornés) et les noms des cartes. Les grands boutons utilisent aussi Cinzel, avec un espacement élargi.
- **Body** (Inter 400, 1rem, interligne 1,5 ; 1,75 et 70ch maximum pour le lore) : le texte courant.
- **Label** (Inter 500, 0,75rem, espacement 0,04em) : les métadonnées, les types d'article, les badges.

### Named Rules

**The Cinzel Is For Names Rule.** Cinzel sert aux titres, aux noms et aux grands boutons, jamais à un paragraphe. Un texte de règle se lit toujours en Inter.

## Layout

L'espacement repose sur une base de 4 px (`--spacing-1` à `--spacing-16`). Le contenu est limité à 1440 px de large (1280 px pour la navigation), et la barre de navigation fait 68 px de haut.

Les listes du wiki sont en colonnes façon mosaïque : 1, 2 puis 4 colonnes à partir de 640 et 1024 px, ou 3 colonnes pour la variante `cols-3`. Les articles sont en lecture plus étroite (70ch). Les règles sont organisées en onglets groupés, avec des grilles qui passent à une colonne sur petit écran.

Points de rupture observés : 640, 768 et 1024 px. Les cibles tactiles font au moins 44 px de haut (filtres, grands boutons).

## Elevation & Depth

Le système est plat et en couches. La profondeur vient des crans de charbon (lowest → surface → container → high → highest) et des filets cuivrés, pas des ombres. Au survol, une carte monte d'un cran de charbon et sa bordure s'éclaircit.

### Shadow Vocabulary

- **Ombre de texte** (`--shadow-text`, `0 2px 8px rgb(0 0 0 / 60%)`) : uniquement pour un texte posé sur une illustration (l'accueil).
- **shadow-sm à xl** existent dans les tokens, mais restent exceptionnels (superpositions, menus flottants).

### Named Rules

**The Charcoal Step Rule.** Pour détacher un élément, on monte d'un cran de charbon, on n'ajoute pas d'ombre.

## Shapes

Les angles sont presque vifs : 2 px (`--radius-sm`) pour les filtres, badges et images, 4 px (`--radius-md`, `--card-radius`) pour les cartes et les champs. Les rayons plus grands sont rares.

Les formes signature :

- **Le nœud de Salomon** : deux boucles entrelacées de 10 à 13 px, dessinées en masque SVG (`--doa-arrow`) et colorées par leur fond. Cuivre éteint au repos, cuivre vif quand l'élément est actif (classe `.plein`), cramoisi pour ce qui est réservé au MJ. Il remplace l'ancien losange partout (classe `.losange` conservée). Restent en losange les marqueurs dont la forme pleine ou vide porte une information : cases de Blessures, points de la frise chronologique, chevrons des blocs dépliables.
- **La pointe** : les grands boutons ont des extrémités en chevron, découpées par `clip-path`.
- **Les équerres** : quatre angles cuivrés de 14 px posés à 5 px du bord (`.framed`), qui remplacent le double contour.

Le pointillé (`1px dashed`) signale un contenu caché à déplier (Secrets, Note du MJ).

## Components

### Buttons

Le **grand bouton** (`.btn-grand`) est la forme forte du site : une étiquette à pointes, en Cinzel, suspendue entre deux fils cuivrés.

- **Forme :** un hexagone allongé (pointes de 14 px découpées par `clip-path`), 44 px de haut, 24 px de marge latérale intérieure, sans bordure CSS.
- **Primaire :** fond cramoisi et texte blanc. Au survol, le cramoisi s'éclaircit et le bouton monte de 1 px.
- **Secondaire :** fond charbon container, liseré cuivre éteint d'1 px tracé par un pseudo-élément, texte en cuivre clair. Au survol, le liseré passe au cuivre et le fond monte d'un cran.
- **Ornement :** juste à côté de chaque pointe, un nœud en boucle cuivré de 16 px (huit couché entrelacé, dessiné en masque SVG et coloré par `--color-secondary`), puis un fil de 22 px qui s'estompe vers l'extérieur sans traverser le nœud. La taille se règle avec `--btn-noeud`.
- **Pleine largeur (`.large`) :** sous 640 px, les fils disparaissent et le texte rétrécit.
- Les petits boutons des règles (`.btn`, `.btn-sm`, `.wound-btn`) restent rectangulaires, avec les mêmes couleurs.

### Chips

- **Style :** filtre à bascule de 44 px de haut, fond transparent, bordure par défaut, rayon de 2 px, précédé d'un nœud de Salomon de 11 px.
- **État :** actif (`aria-pressed="true"`) = fond charbon high, texte parchemin semi-gras, nœud en cuivre vif. Les filtres réservés au MJ ont un nœud cramoisi.

### Cards / Containers

- **Corner Style :** 4 px.
- **Background :** charbon container (charcoal-container), charbon high au survol.
- **Shadow Strategy :** aucune ombre (voir Elevation & Depth).
- **Border :** 1 px border-subtle, border-default au survol.
- **Internal Padding :** 12 px pour les cartes de liste, 20 à 24 px pour les blocs et les « portes » de l'accueil.
- **Variante encadrée (`.framed`) :** des équerres cuivrées aux quatre coins.

### Inputs / Fields

- **Style :** fond charbon surface, bordure par défaut, rayon de 4 px. La bordure devient forte au survol.
- **Focus :** l'anneau de focus global, en cuivre clair, de 3 px avec un décalage de 3 px.
- **Disabled :** opacité 0,45 et curseur `not-allowed`.

### Navigation

- **Style :** barre charbon translucide (94 %), 68 px de haut, liens en parchemin terni qui passent au parchemin au survol.
- **Actif :** texte cramoisi pâle sur fond de sélection lie de vin.
- **Bientôt :** les entrées pas encore ouvertes (Builder) sont marquées « Bientôt ». Sur mobile, « Accueil » est masqué sous 768 px.

### Menu du wiki

- **Deux groupes :** « Le monde » (le lore : univers, histoire, géographie, peuples, factions, cultes, personnages) puis « Pour jouer » (créatures, sorts et compétences, objets). Les icônes du groupe « Pour jouer » sont cramoisies (vives sur l'entrée active), celles du lore restent discrètes et passent au cuivre quand l'entrée est active. Sous 1024 px, les titres de groupe disparaissent et un filet vertical sépare les deux groupes dans la ligne de catégories.
- **Bibliothèque d'Eone :** hors des groupes, sous le Sommaire, un encart charbon à bordure cuivrée avec une icône de livre et deux lignes (nom, « Écrits de l'univers »). Sous 1024 px, il devient une bande pleine largeur au-dessus des catégories, avec une flèche. Cet encart est réservé à la bibliothèque : il signale un autre genre de lecture.
- **Renvoi hors du wiki :** une entrée qui mène ailleurs (Sorts et compétences → page Règles) affiche sa destination en italique cuivré avec une flèche (« Règles → ») à la place du compteur.
- **Icônes Font Awesome :** le script remplace chaque `<i>` par un `<svg>` ; les règles de couleur visent donc `:is(i, svg)`.

### Titre orné

Un nœud de Salomon cuivré de 13 px, le titre en Cinzel, puis un filet cuivré qui s'estompe vers la droite (`.orn-title`). C'est l'en-tête de section standard.

### Onglets des règles

Les onglets sont regroupés par thème, chaque groupe sous un petit nom. Un onglet inactif est discret ; l'actif a une surface plus claire et un nœud cuivré (invisible sur les onglets inactifs).

### Article du wiki

- **Lettrine :** en Cinzel Decorative cramoisi, sur le premier paragraphe.
- **Citation :** un grand guillemet cramoisi décoratif, sans barre collée à gauche.
- **Fiche d'identité :** médaillon et informations en grille.
- **Secrets :** bloc repliable en pointillé, avec un verbe et un chevron.
- **Fin d'article :** « À lire aussi » en cartes, puis un fleuron cuivré.

## Do's and Don'ts

### Do:

- **Do** utiliser uniquement les tokens sémantiques de `tokens.css` dans les composants.
- **Do** ponctuer avec les ornements validés : nœud de Salomon, filet qui s'estompe, équerres, fleuron, pointes de bouton et leur nœud en boucle.
- **Do** garder des rayons de 2 à 4 px.
- **Do** marquer en cramoisi ce qui est réservé au MJ (badge MJ, nœud des filtres).
- **Do** garder des cibles tactiles d'au moins 44 px pour les filtres et les boutons.
- **Do** écrire DEX et SAG en libellés courts.
- **Do** signaler un contenu dépliable par un bloc en pointillé, avec un verbe et un chevron.

### Don't:

- **Don't** coller une bordure pleine sur un seul bord (barre latérale de citation, liseré en haut de carte).
- **Don't** doubler les contours : les équerres ou un liseré, jamais deux cadres imbriqués.
- **Don't** utiliser de grands rayons arrondis ou des formes en pilule pour les cartes et les boutons.
- **Don't** composer un texte de règle ou un paragraphe en Cinzel.
- **Don't** ajouter d'ombre pour détacher une carte : on monte d'un cran de charbon.
- **Don't** utiliser un fond clair ou du blanc pur comme surface.
