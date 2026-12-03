# PLAN — Architecture du projet Dungeon of Asun (FSD + Atomic Design)

> **Migration terminée** (étapes 0 à 10). **Révision ultérieure :** la couche Atomic Design a été retirée (`shared/ui/atoms/` aplati dans `shared/ui/`), car elle doublait le vocabulaire de FSD pour trois composants. Ce plan reste comme trace des choix ; la référence vivante est [ARCHITECTURE.md](../../ARCHITECTURE.md).

Plan pour réorganiser `src/` selon **Feature-Sliced Design (FSD)**, avec **Atomic Design** pour les composants d'interface de base (`shared/ui/`). Les règles du jeu sont écrites en **fonctions pures**, sans Vue (principe hexagonal), dans les entités.

Aucun changement visible pour le visiteur : ce plan déplace, découpe et nomme ; il ne change ni le rendu ni les règles. Le fonctionnement de l'architecture est expliqué dans [ARCHITECTURE.md](../../ARCHITECTURE.md).

---

## 1. Constat (état actuel)

| Problème | Où | Conséquence |
|---|---|---|
| Organisation **par type technique** (`components/`, `views/`, `composables/`) pour 8 domaines | tout `src/` | Pour toucher au bestiaire, il faut ouvrir 4 dossiers |
| **Composants géants** | `WikiSections.vue` (1 584 l., 21 types de section en `v-if`), `FicheVivante.vue` (1 265), `CreationAventurier.vue` (1 171), `RulesView.vue` (861), `EncounterTab.vue` (762) | Difficiles à lire, tester et modifier |
| **Vues de catégorie dupliquées** | `WikiCultsView`, `WikiFactionsView`, `WikiPeuplesView`, `WikiHistoryView`, `WikiUniversView`, alors que `WikiCategoryView` générique existe | Une correction = 6 fichiers |
| **Fil d'Ariane recopié** 9 fois | `router/index.ts` | Routeur de 357 lignes, moitié commentée |
| **Accès aux données éparpillé** (`import ARTICLES…`, `import.meta.glob`) | ≈ 15 fichiers | Pas de point d'entrée unique |
| **Règles du jeu dans les vues** : calculateur PV/PA/esquive, blessures, corruption | `RulesView.vue` | Non testées, dupliquées avec `usePersonnage.ts` |
| **Faux composables** : `usePersonnage.ts`, `useRencontre.ts`, `useButin.ts`, `useMonsterBuilder.js` sont des fonctions pures | `composables/` | Le préfixe `use` trompe |
| **Code mort** : store `Gods.ts`, Pinia, `MegaNavBar`, `FooterBar`, `SideMenu*`, routes commentées | divers | Bruit, dépendance inutile |
| **Mélange JS / TS** (7 composables en `.js`) | `composables/` | Pas de typage |

---

## 2. Les couches

```
app       → démarrage, routeur, layouts, styles globaux
pages     → une tranche par route
widgets   → gros blocs autonomes (organismes)
features  → actions de l'utilisateur
entities  → objets métier : données, règles pures, affichage de base
shared    → outils et interface sans métier (atomes, molécules)
```

**Règle d'import** : une couche n'importe que les couches **en dessous** d'elle. Deux tranches d'une même couche ne s'importent pas entre elles. Seule exception, documentée : entre entités via l'API croisée `@x` (voir § 4).

**API publique** : chaque tranche expose ce qu'elle partage dans son `index.ts`. On importe `@/entities/monstre`, jamais `@/entities/monstre/lib/stats`.

**Segments** à l'intérieur d'une tranche :

| Segment | Contenu |
|---|---|
| `ui/` | Composants Vue |
| `model/` | Types, état réactif (composables), constantes métier |
| `api/` | Accès aux données : JSON, globs, `localStorage` |
| `lib/` | Fonctions pures (règles, calculs, transformations) |
| `config/` | Données déclaratives (listes d'options, onglets) |

On ne crée un segment que s'il a du contenu.

**Correspondance avec Atomic Design** :

| Atomic Design | Où dans FSD |
|---|---|
| Atomes | `shared/ui/atoms/` |
| Molécules | `shared/ui/molecules/` |
| Organismes | `widgets/` (et `ui/` des entités et features) |
| Templates | `app/layouts/` |
| Pages | `pages/` |

**Promotion** : un bloc propre à une page vit dans `pages/<page>/ui/`. Il monte en `widgets/` le jour où une deuxième page l'utilise. Pas de widget « au cas où ».

---

## 3. Légende des patterns

| Pattern | Rôle |
|---|---|
| **Entry point** | Démarre l'application |
| **Shell** | Composant racine |
| **Router** | Déclare les routes et pointe vers les pages |
| **Factory** | Fabrique une valeur configurée (fonction pure) |
| **Layout / Template** | Gabarit avec `<slot>` |
| **Page** | Composant d'une route : lit la route, assemble widgets, features et entités |
| **Widget / Organism** | Bloc autonome qui assemble features et entités |
| **Container** | Gère un état et délègue l'affichage |
| **Presentational** | Affiche ses props, émet des événements, aucun accès aux données |
| **Atom / Molecule** | Composant d'interface de base, sans métier |
| **Registry / Strategy** | Table « type → composant », rendu par `<component :is>` |
| **Repository** | Unique accès aux données d'une entité |
| **Persistence adapter** | Lecture/écriture `localStorage`, avec validation |
| **Domain logic** | Règles du jeu en fonctions pures, testées |
| **Composable** | État réactif réutilisable (`useXxx`) |
| **Public API** | `index.ts` : ce que la tranche expose |
| **Config** | Constantes déclaratives |
| **Types** | Types TypeScript |
| **Styles** | CSS global (voir `DESIGN.md`) |
| **Test** | Vitest, dans `__tests__/` de la tranche |

---

## 4. Arborescence cible

> **(nouveau)** = à créer ; *← ancien* = fichier d'origine ; *découpe de* = extrait d'un fichier existant. Chaque tranche a un `index.ts` (Public API), non répété ci-dessous.

```
src/
├── app/
│   ├── main.ts                         Entry point          ← main.ts
│   ├── App.vue                         Shell                ← App.vue
│   ├── router/
│   │   ├── index.ts                    Router               ← router/index.ts
│   │   └── fil-ariane.ts               Factory (nouveau)
│   ├── layouts/
│   │   └── DefaultLayout.vue           Layout / Template    découpe de App.vue
│   └── styles/
│       ├── tokens.css                  Styles               ← assets/tokens.css
│       ├── base.css                    Styles               ← assets/base.css
│       ├── components.css              Styles               ← assets/components.css
│       ├── wiki.css                    Styles               ← assets/wiki.css
│       └── main.css                    Styles               ← assets/main.css
│
├── pages/
│   ├── accueil/ui/AccueilPage.vue                Page   ← views/HomeView.vue
│   ├── wiki-accueil/ui/WikiAccueilPage.vue       Page   ← views/WikiView.vue
│   ├── wiki-categorie/ui/CategoriePage.vue       Page   ← WikiCategoryView + 5 vues de catégorie
│   ├── wiki-article/ui/ArticlePage.vue           Page   ← views/WikiArticleView.vue
│   ├── bestiaire/
│   │   ├── ui/BestiairePage.vue                  Page   ← views/WikiMonstreView.vue
│   │   └── ui/GroupeMonstres.vue                 Presentational  découpe de WikiMonstreView.vue
│   ├── monstre/ui/MonstrePage.vue                Page   ← views/WikiMonstreArticleView.vue
│   ├── objets/ui/ObjetsPage.vue                  Page   ← views/WikiObjectView.vue
│   ├── regles/
│   │   ├── ui/ReglesPage.vue                     Page   ← views/RulesView.vue
│   │   ├── ui/BarreOnglets.vue                   Presentational  découpe de RulesView.vue
│   │   ├── ui/onglets/MoteurOnglet.vue           Presentational  ← Rules/EngineTab.vue
│   │   ├── ui/onglets/CreationOnglet.vue         Presentational  ← Rules/CreateTab.vue
│   │   ├── ui/onglets/CombatOnglet.vue           Presentational  ← Rules/CombatTab.vue
│   │   ├── ui/onglets/CorruptionOnglet.vue       Container       ← Rules/EcoTab.vue
│   │   ├── ui/onglets/EquipementOnglet.vue       Presentational  ← Rules/GearTab.vue
│   │   ├── ui/onglets/CapacitesOnglet.vue        Container       ← Rules/AbilitiesTab.vue
│   │   ├── ui/onglets/SituationsOnglet.vue       Container       ← Rules/SitrepTab.vue
│   │   ├── ui/onglets/RencontresOnglet.vue       Container       ← Rules/EncounterTab.vue
│   │   ├── ui/onglets/MonsterBuilderOnglet.vue   Container       ← Rules/MonsterBuilderTab.vue
│   │   ├── ui/onglets/PressionOnglet.vue         Container       ← Rules/PressureTab.vue
│   │   ├── ui/onglets/RecompensesOnglet.vue      Container       ← Rules/RewardsTab.vue
│   │   ├── ui/onglets/FicheRecapOnglet.vue       Presentational  découpe de RulesView.vue (fiche récap)
│   │   └── config/onglets.ts                     Config          découpe de RulesView.vue
│   ├── premiere-partie/
│   │   ├── ui/PremierePartiePage.vue             Page   ← views/PremierePartieView.vue
│   │   ├── ui/EtapeGuide.vue                     Presentational  découpe de PremierePartieView.vue
│   │   └── config/guide.ts                       Config          découpe de PremierePartieView.vue
│   ├── builder/ui/BuilderPage.vue                Page   ← views/BuilderView.vue
│   └── aventurier/
│       ├── ui/AventurierPage.vue                 Page   ← views/AventurierView.vue
│       ├── ui/fiche/FicheVivante.vue + Bloc*.vue (9)       Container + Presentational  ← Builder/FicheVivante.vue
│       ├── ui/creation/CreationAventurier.vue + Acte*.vue (6) Container + Presentational  ← Builder/CreationAventurier.vue
│       └── lib/format-nombre.ts                  Domain logic  format des nombres partagé par deux blocs
│
├── widgets/
│   ├── barre-navigation/ui/BarreNavigation.vue   Widget / Organism  ← components/NavBar.vue
│   ├── cadre-wiki/
│   │   ├── ui/MenuWiki.vue                       Container   ← components/WikiAsideMenu.vue
│   │   └── ui/FilAriane.vue                      Presentational  ← components/WikiBreadcrumbs.vue
│   ├── sections-article/
│   │   ├── ui/SectionsArticle.vue                Registry / Strategy  ← components/WikiSections.vue
│   │   ├── config/registre.ts                    Registry / Config (nouveau)
│   │   ├── lib/                                  Domain logic  aides partagées par les sections
│   │   └── ui/sections/Section*.vue              Presentational × 19   découpe de WikiSections.vue
│   └── articles-lies/ui/ArticlesLies.vue         Widget / Organism  ← components/WikiRelated.vue
│
├── features/
│   ├── rechercher-article/
│   │   ├── ui/RechercheArticle.vue               Container   ← components/WikiSearch.vue
│   │   └── model/recherche.ts                    Composable  ← composables/useSearch.js
│   ├── marquer-article/
│   │   ├── ui/BoutonMarquePage.vue               Container   ← components/WikiSaveButton.vue
│   │   ├── ui/ListeMarquePages.vue               Container   ← components/BookmarkList.vue
│   │   └── api/marquePages.ts                    Persistence adapter  ← composables/useMarkArticle.js
│   ├── suivre-lecture/api/articlesLus.ts         Persistence adapter  ← composables/useViewArticle.js
│   ├── reveler-secret/
│   │   ├── ui/SecretRepliable.vue                Container   découpe de WikiSections.vue
│   │   └── api/secretsReveles.ts                 Persistence adapter  ← composables/useShowSecret.js
│   ├── filtrer-articles/ui/FiltresArticles.vue   Presentational (nouveau)  filtres par zone ou public / MJ
│   ├── filtrer-bestiaire/                        (étape 7, avec la page Bestiaire)
│   │   ├── ui/FiltresBestiaire.vue               Presentational  découpe de WikiMonstreView.vue
│   │   ├── model/useFiltresBestiaire.ts          Composable  découpe de WikiMonstreView.vue
│   │   ├── lib/filtres.ts                        Domain logic  découpe de WikiMonstreView.vue
│   │   └── config/champs.ts                      Config      découpe de WikiMonstreView.vue
│   ├── creer-aventurier/lib/creation.ts          Domain logic  découpe de usePersonnage.ts (erreursActe, sceller)
│   └── faire-evoluer-aventurier/lib/suivi.ts     Domain logic  découpe de usePersonnage.ts (rang, dons, capacités, repos)
│
├── entities/
│   ├── article/
│   │   ├── model/types.ts                        Types (nouveau)
│   │   ├── api/articles.ts                       Repository (nouveau)
│   │   ├── lib/lienArticle.ts                    Domain logic  ← composables/useLienArticle.ts
│   │   ├── lib/glossaire.ts                      Domain logic  ← composables/useGlossaire.ts
│   │   ├── ui/CarteArticle.vue                   Presentational  carte d'un article dans une liste
│   │   ├── @x/monstre.ts                         Public API croisée : l'index pour l'entité monstre
│   │   ├── ui/FicheArticle.vue                   Presentational  ← components/WikiFiche.vue
│   │   └── ui/SommaireArticle.vue                Presentational  ← components/WikiSommaire.vue
│   ├── monstre/
│   │   ├── model/types.ts                        Types (nouveau)
│   │   ├── api/monstres.ts                       Repository  ← composables/useBestiaire.ts
│   │   ├── lib/stats.ts                          Domain logic  ← composables/useMonsterBuilder.js
│   │   ├── ui/CarteMonstre.vue                   Presentational  découpe de WikiMonstreView.vue (étape 7)
│   │   └── ui/BlocStats.vue                      Presentational  découpe de WikiMonstreArticleView.vue (étape 7)
│   ├── objet/
│   │   ├── api/objets.ts                         Repository  lit data/rules/objets.json (tables sorties de WikiObjectView.vue)
│   │   └── ui/TableObjets.vue                    Presentational  découpe de WikiObjectView.vue
│   ├── regle/
│   │   ├── lib/fiche.ts                          Domain logic  PV, PA, esquive (fait, étape 0)
│   │   └── @x/aventurier.ts                      Public API croisée (nouveau)
│   ├── rencontre/
│   │   ├── lib/rencontre.ts                      Domain logic  ← composables/useRencontre.ts
│   │   └── lib/butin.ts                          Domain logic  ← composables/useButin.ts
│   └── aventurier/
│       ├── model/types.ts                        Types       découpe de usePersonnage.ts
│       ├── lib/calculs.ts                        Domain logic  découpe de usePersonnage.ts
│       ├── lib/normaliser.ts                     Domain logic  découpe de usePersonnage.ts
│       ├── api/aventuriers.ts                    Persistence adapter  ← composables/useAventuriers.ts
│       ├── api/pretires.ts                       Repository  découpe de usePersonnage.ts
│       └── ui/ParcheminFiche.vue                 Presentational  ← Builder/ParcheminFiche.vue
│
├── shared/
│   ├── ui/
│   │   ├── atoms/
│   │   │   ├── BoutonGrand.vue                   Atom (nouveau)
│   │   │   ├── Puce.vue                          Atom  filtre à bascule (chip)
│   │   │   └── Fleuron.vue                       Atom (nouveau)
│   │   └── molecules/                        (vide : à créer au premier bloc repliable réutilisé)
│   ├── lib/
│   │   ├── images.ts                             Repository (assets)  ← composables/useImages.js
│   │   ├── useNavbar.ts                          Shared state composable  ← composables/useNavbar.js
│   │   └── useOngletUrl.ts                       Composable (nouveau)  découpe de RulesView.vue
│
├── assets/images/                    (inchangé)
├── data/                             Contenu JSON (inchangé : écrit par le script Obsidian)
└── legacy/                           Code ancien, déplacé sans modification
    ├── oldViews/, oldMock/
    ├── components/ (MegaNavBar, FooterBar, SideMenu*), stores/Gods.ts
    └── assets/ (footer.css, header.css, nav.css, sideNav.css : jamais chargés)
```

**API croisée `@x`** : `aventurier` a besoin des formules de `regle` (PV, PA). FSD interdit l'import direct entre entités ; `entities/regle/@x/aventurier.ts` expose uniquement ce dont l'aventurier a besoin, et l'import se lit `@/entities/regle/@x/aventurier`. Même mécanisme si `rencontre` a besoin de `monstre`.

---

## 5. Rôle de chaque fichier

### `app/`

| Fichier | Pattern | Ce qu'il fait |
|---|---|---|
| `main.ts` | Entry point | Crée l'app, branche le routeur et les toasts, importe `styles/main.css` |
| `App.vue` | Shell | Lien d'évitement, `DefaultLayout`, `<RouterView>`, fondu d'intro, remise en haut au changement de route |
| `router/index.ts` | Router | Toutes les routes, en hash ; les catégories du wiki pointent vers `CategoriePage` avec leur `meta` |
| `router/fil-ariane.ts` | Factory | `titreArticle(type)` : fonction de fil d'Ariane d'un type d'article (remplace 9 copies) |
| `layouts/DefaultLayout.vue` | Layout / Template | Barre de navigation + `main` |
| `styles/*.css` | Styles | Tokens, base, ornements, wiki (voir `DESIGN.md`) |

### `pages/`

| Fichier | Pattern | Ce qu'il fait |
|---|---|---|
| `AccueilPage.vue` | Page | Héros, portes d'entrée |
| `WikiAccueilPage.vue` | Page | Hub du wiki |
| `CategoriePage.vue` | Page | Liste d'une catégorie pilotée par la `meta` de route (`type`, titres, `groupes`, `champ` de filtre `area` ou `tag`, `colonnes`, `description`) : en-tête, `FiltresArticles`, mosaïque de `CarteArticle`. Remplace 6 vues |
| `ArticlePage.vue` | Page | Charge l'article, assemble `FicheArticle`, `SommaireArticle`, `SectionsArticle`, `ArticlesLies`, avec `MenuWiki` et `FilAriane` |
| `BestiairePage.vue` | Page | `FiltresBestiaire` + groupes de `CarteMonstre` |
| `GroupeMonstres.vue` | Presentational | Un groupe (puis ses familles) de monstres |
| `MonstrePage.vue` | Page | Fiche d'un monstre : `BlocStats`, `SectionsArticle`, `ArticlesLies` |
| `ObjetsPage.vue` | Page | Tableaux d'objets par catégorie |
| `ReglesPage.vue` | Page | En-tête, `BarreOnglets`, onglet actif via `useOngletUrl` |
| `BarreOnglets.vue` | Presentational | Onglets groupés (bureau) et `<select>` (mobile) |
| `onglets/*.vue` | Presentational / Container | Un onglet de règles par fichier ; les onglets MJ Rencontres et Monster Builder affichent leur widget |
| `config/onglets.ts` | Config | Groupes d'onglets (joueurs / MJ / mémo), libellés court et long, composant de chaque onglet ; la page les rend tous en boucle (`v-show`) |
| `PremierePartiePage.vue` | Page | Assemble les étapes du guide et les prétirés |
| `EtapeGuide.vue` | Presentational | Une étape numérotée |
| `config/guide.ts` | Config | Contenu des étapes et sommaire |
| `BuilderPage.vue` | Page | Liste des aventuriers |
| `AventurierPage.vue` | Page | `CreationAventurier` si un acte est en cours, sinon `FicheVivante` |

### `widgets/`

| Fichier | Pattern | Ce qu'il fait |
|---|---|---|
| `BarreNavigation.vue` | Widget | Navigation principale, entrées « Bientôt », `RechercheArticle`, `ListeMarquePages` |
| `MenuWiki.vue` | Container | Menu latéral du wiki |
| `FilAriane.vue` | Presentational | Fil d'Ariane depuis la `meta` des routes |
| `SectionsArticle.vue` | Registry / Strategy | Pour chaque section : titre puis `<component :is="registre[section.type]">` |
| `config/registre.ts` | Registry / Config | Table `type → composant` (imports statiques : un chargement différé décalerait le sommaire) |
| `sections/Section*.vue` | Presentational | Une section par fichier |
| `ArticlesLies.vue` | Widget | « À lire aussi », liens tous types |

Pas de composant `CadreWiki` : le menu et le fil d'Ariane tiennent en deux lignes par page, et un cadre à plusieurs racines casserait les styles scopés des pages. Le générateur de rencontres, le Monster Builder, la fiche vivante et la création d'aventurier ne servent qu'à une page chacun : ils restent dans leur page (règle de promotion).

### `features/`

| Fichier | Pattern | Ce qu'il fait |
|---|---|---|
| `RechercheArticle.vue` | Container | Champ de recherche d'articles et résultats |
| `model/recherche.ts` | Composable | Texte de recherche partagé |
| `BoutonMarquePage.vue` | Container | Ajoute / retire un marque-page |
| `ListeMarquePages.vue` | Container | Liste des marque-pages |
| `api/marquePages.ts` | Persistence adapter | Stockage des marque-pages |
| `api/articlesLus.ts` | Persistence adapter | Articles consultés (« Déjà vu ») |
| `SecretRepliable.vue` | Container | Bloc Secrets / Note du MJ qui se souvient s'il est ouvert |
| `api/secretsReveles.ts` | Persistence adapter | Stockage des secrets ouverts |
| `FiltresArticles.vue` | Presentational | Puces de filtre (zone, ou public / MJ), `v-model` |
| `FiltresBestiaire.vue` | Presentational | Recherche + filtres groupe, famille, habitat, taille, rôle, template |
| `useFiltresBestiaire.ts` | Composable | État des filtres synchronisé avec l'URL |
| `lib/filtres.ts` | Domain logic | Filtre, trie et regroupe les monstres |
| `config/champs.ts` | Config | Champs filtrables et options |
| `creer-aventurier/lib/creation.ts` | Domain logic | `erreursActe`, `sceller`, capacités et XP de départ (`ACTES` reste dans l'entité : `normaliser` en a besoin) |
| `faire-evoluer-aventurier/lib/suivi.ts` | Domain logic | Montée de rang, dons permis, capacités, repos court et long |

### `entities/`

| Fichier | Pattern | Ce qu'il fait |
|---|---|---|
| `article/model/types.ts` | Types | `Article`, `Section` (union des 21 types), `Lien` |
| `article/api/articles.ts` | Repository | `ARTICLES`, `trouverArticle(type, id)`, `chargerArticle(type, id)` (fiche complète, chargée à la demande) ; seul lecteur de `articles_index.json`. Exception : `monstre/api/monstres.ts` lit les champs des fiches de créatures |
| `article/lib/lienArticle.ts` | Domain logic | Lien d'article → route, image, nom de type |
| `article/lib/glossaire.ts` | Domain logic | Repère les termes du glossaire |
| `article/ui/CarteArticle.vue` | Presentational | Carte dans une liste (image, titre, extrait, tags, « Déjà vu » en slot) |
| `article/ui/FicheArticle.vue` | Presentational | Fiche d'identité |
| `article/ui/SommaireArticle.vue` | Presentational | Sommaire |
| `monstre/model/types.ts` | Types | `Monstre`, `Taille`, `Role`, `Template` |
| `monstre/api/monstres.ts` | Repository | `MONSTRES`, `TAILLES`, `chargerSections(id)` |
| `monstre/lib/stats.ts` | Domain logic | Menace × Rôle × Template → stats, PV, attaque |
| `monstre/ui/CarteMonstre.vue` | Presentational | Carte d'un monstre |
| `monstre/ui/BlocStats.vue` | Presentational | Bloc de statistiques |
| `objet/api/objets.ts` | Repository | Armes, armures, focalisateurs, consommables |
| `objet/ui/TableObjets.vue` | Presentational | Tableau d'objets générique |
| `regle/lib/fiche.ts` | Domain logic | PV = FOR + DEX + 10 + bonus de Rang ; PA = (INT + SAG) × 2 ; malus d'esquive |
| `rencontre/lib/rencontre.ts` | Domain logic | Budget, coût, composition, verdict, encodage |
| `rencontre/lib/butin.ts` | Domain logic | Prix de revente |
| `aventurier/model/types.ts` | Types | `Aventurier` (schéma 1) |
| `aventurier/lib/calculs.ts` | Domain logic | Attributs finaux, PV/PA max (via `regle`), maîtrises, dégâts |
| `aventurier/lib/normaliser.ts` | Domain logic | Remet d'aplomb un personnage lu depuis le stockage |
| `aventurier/api/aventuriers.ts` | Persistence adapter | Liste, crée, duplique, supprime, enregistre, exporte (`asun-aventuriers`). **Sans import** |
| `aventurier/api/pretires.ts` | Repository | Prétirés du guide |
| `aventurier/ui/ParcheminFiche.vue` | Presentational | Aperçu parchemin |

### `shared/`

| Fichier | Pattern | Ce qu'il fait |
|---|---|---|
| `atoms/BoutonGrand.vue` | Atom | Grand bouton à pointes avec ses losanges ; props `variante`, `large`, `to` |
| `atoms/Puce.vue` | Atom | Filtre à bascule (losange, `aria-pressed`), variante MJ |
| `atoms/Fleuron.vue` | Atom | Fleuron de fin de page |
| `lib/images.ts` | Repository (assets) | Nom d'image → URL |
| `lib/useNavbar.ts` | Shared state composable | Barre affichée ou masquée selon le défilement (`hasNavbar`) |
| `lib/useOngletUrl.ts` | Composable | Onglet actif synchronisé avec `?tab=` |

Les ornements purement CSS (`.losange`, `.orn-title`, `.framed`) restent des classes globales dans `app/styles/components.css`. On n'en fait des composants que s'ils portent du balisage répété.

---

## 6. Ordre de migration

Chaque étape : `npm run build` + `npx vitest run` au vert, vérification dans le navigateur, **un commit par étape**, en français. Les déplacements se font avec `git mv`.

| # | Étape | Risque | Contrôle |
|---|---|---|---|
| 0 | Filet : `entities/regle/lib/fiche.ts` + ses tests | Nul | Tests verts (fait) |
| 1 | Nettoyage : routes commentées, calculateur commenté de la fiche récap (et son CSS), retrait de Pinia, code ancien rangé dans `legacy/` | Faible | Build |
| 2 | `app/` : `main.ts`, `App.vue`, routeur + `fil-ariane.ts`, `styles/`, `DefaultLayout` | Faible | Toutes les pages, fil d'Ariane identique |
| 3 | `shared/` : `BoutonGrand` et `Fleuron` (les seuls motifs déjà répétés), `lib/` (images, barre, onglet dans l'URL). `Puce` et `Repliable` arrivent à l'étape 5 avec les filtres et les secrets | Faible | Rendu identique des boutons |
| 4 | `entities/` : article (repository, liens, glossaire, fiche, sommaire), monstre, rencontre, aventurier (découpe de `usePersonnage.ts` vers l'entité et les deux features du Builder). Les découpes d'interface (cartes, bloc de stats) attendent l'étape 7, l'entité objet l'étape 8 | Moyen | Tous les tests, personnage « pat » s'ouvre |
| 5 | `features/` : recherche, marque-pages, lecture, secrets (`SecretRepliable`). Les filtres et `Puce` passent à l'étape 7, avec les pages qu'ils équipent ; `Repliable` attend un deuxième usage | Moyen | Marque-pages et « Déjà vu » conservés (mêmes clés de stockage) |
| 6 | `widgets/` : barre, menu et fil d'Ariane du wiki, `SectionsArticle` + registre, articles liés | Moyen | Rendu des sections comparé avant/après sur 13 articles |
| 7 | `pages/` : déplacement des vues et fusion des 6 vues de catégorie | Moyen | Chaque catégorie comparée (filtres, images, « Déjà vu ») |
| 8 | Page Règles : `config/onglets`, `BarreOnglets`, 12 onglets dont la fiche récap sortie de la page. `TableRencontre` n'est pas extrait (un seul usage). Objets et guide passent à l'étape 10 | Faible | HTML et styles des 12 onglets identiques à la version précédente, `?tab=` et menu mobile OK |
| 9 | Builder : pages `builder` et `aventurier`, `CreationAventurier` en actes, `FicheVivante` en blocs | Moyen | Tests personnage, création et suivi complets |
| 10 | Fin : entité objet (`data/rules/objets.json` + `TableObjets`), contenu du guide dans `config/guide.ts`, `stats.js` en TypeScript, `npm run type-check` (JSON inclus, `legacy/` exclu) | Faible | `npm run type-check` sans erreur, objets et guide identiques |

---

## 7. Décisions (tranchées)

1. **Architecture** : FSD, avec Atomic Design dans `shared/ui/` et les règles du jeu en fonctions pures dans les entités.
2. **Code ancien** : rangé dans `src/legacy/` avec `git mv`, contenu inchangé.
3. **Pinia** : retiré.
4. **Vues de catégorie** : fusionnées en `CategoriePage`.
5. **Builder** : découpé avec le reste, même s'il reste « Bientôt » dans le menu.
6. **Pas de linter FSD (Steiger)** au départ : aucune nouvelle dépendance. Les règles d'import sont vérifiées à la relecture.
7. **Noms de tranches en français**, segments en anglais (convention FSD).
