# Architecture de Dungeon of Asun

Ce document explique **comment le code est rangé et pourquoi**. C'est la référence permanente : à lire avant d'ajouter un fichier, et à tenir à jour quand l'architecture évolue.

- Historique de la migration (terminée) et détail fichier par fichier : [docs/archives/PLAN-ARCHI.md](docs/archives/PLAN-ARCHI.md).
- Système visuel (tokens, ornements, composants) : [DESIGN.md](DESIGN.md).
- Produit (public, ton, objectifs) : [PRODUCT.md](PRODUCT.md).

Stack : Vue 3, Vite, TypeScript, vue-router en mode hash, Vitest.

---

## FSD en bref

**Feature-Sliced Design** est une méthodologie d'organisation du code front-end. Elle découpe en trois niveaux : **couches** (layers) → **tranches** (slices) → **segments**.

Il y a six couches, de la plus haute à la plus basse :

| Couche | Rôle | Exemple dans le projet |
|---|---|---|
| `app` | Démarrage, routeur, layouts, styles globaux | `app/router/index.ts`, `app/styles/tokens.css` |
| `pages` | Une tranche par route | `pages/bestiaire`, `pages/regles` |
| `widgets` | Gros blocs autonomes, réutilisables entre pages | `widgets/sections-article`, `widgets/articles-lies` |
| `features` | Actions de l'utilisateur | `features/marquer-article`, `features/filtrer-bestiaire` |
| `entities` | Objets métier : données, règles pures, affichage de base | `entities/monstre`, `entities/regle` |
| `shared` | Outils et interface sans métier | `shared/ui/atoms/BoutonGrand.vue` |

### Règle d'import

Une couche n'importe que les couches **en dessous** d'elle. Deux tranches d'une même couche ne s'importent **jamais** entre elles.

```ts
// Autorisé : une page importe un widget, une feature et une entité
import { SectionsArticle } from '@/widgets/sections-article'
import { BoutonMarquePage } from '@/features/marquer-article'
import { trouverArticle } from '@/entities/article'

// Interdit : deux features qui s'importent (même couche)
import { useFiltresBestiaire } from '@/features/filtrer-bestiaire'   // depuis features/rechercher-article

// Interdit : monter vers une couche supérieure
import { BestiairePage } from '@/pages/bestiaire'                    // depuis entities/monstre

// Interdit : passer outre l'API publique
import { filtrer } from '@/features/filtrer-bestiaire/lib/filtres'
```

### API publique

Chaque tranche expose ce qu'elle partage dans son `index.ts`. On importe `@/entities/monstre`, jamais `@/entities/monstre/lib/stats`. Ce qui n'est pas dans l'`index.ts` est privé à la tranche.

### Exception : l'API croisée `@x`

Une entité peut avoir besoin d'une autre (ex. `aventurier` calcule ses PV avec les formules de `regle`). L'import direct est interdit ; la tranche source expose alors une API dédiée, `@x`, qui ne livre que ce dont la tranche consommatrice a besoin.

```ts
// entities/regle/@x/aventurier.ts : ce que regle donne à aventurier, rien de plus
export { pvBase, paBase } from '../lib/fiche'

// entities/aventurier/lib/calculs.ts
import { pvBase, paBase } from '@/entities/regle/@x/aventurier'
```

Même mécanisme si `rencontre` a besoin de `monstre`. À utiliser avec parcimonie : si l'on multiplie les `@x`, c'est que le découpage des entités est mauvais.

---

## Atomic Design en bref

**Atomic Design** (Brad Frost) classe les composants d'interface selon leur taille : atomes, molécules, organismes, templates, pages. Ici, il sert à ranger l'interface de base ; FSD gère le reste.

| Atomic Design | Définition | Où dans FSD |
|---|---|---|
| Atomes | Éléments indivisibles (bouton, badge) | `shared/ui/atoms/` |
| Molécules | Quelques atomes qui forment un tout simple | `shared/ui/molecules/` |
| Organismes | Gros blocs qui assemblent molécules et logique | `widgets/` (et `ui/` des entités et features) |
| Templates | Gabarits de page avec `<slot>` | `app/layouts/` |
| Pages | Gabarits remplis de vraies données | `pages/` |

Exemples : `BoutonGrand`, `Puce`, `Fleuron` sont des atomes ; `BarreNavigation` est un organisme (widget) ; `DefaultLayout` est un template.

Les ornements purement CSS (`.losange`, `.orn-title`, `.framed`) **restent des classes globales** dans `app/styles/components.css`. On n'en fait des composants que s'ils portent du balisage répété.

---

## Règles du jeu : fonctions pures

La logique du jeu (PV, PA, esquive, blessures, corruption, budget de rencontre, stats d'un monstre, calculs d'aventurier) vit dans des segments `lib/` sous forme de **fonctions pures** :

- aucun `import` de Vue (ni `ref`, ni `computed`) ;
- mêmes entrées, mêmes sorties, pas d'effet de bord, pas de `localStorage` ;
- testées avec Vitest, dans le dossier `__tests__/` de la tranche.

```ts
// entities/regle/lib/fiche.ts
/** PV = FOR + DEX + 10 + bonus de Rang */
export const pvBase = (force: number, dex: number, bonusRang: number) => force + dex + 10 + bonusRang
```

Pourquoi :

- **Source unique** : le calculateur des règles, le Builder et le générateur appellent la même fonction. Une règle corrigée l'est partout.
- **Testable** : pas besoin de monter un composant pour vérifier une formule.
- **Lisible** : les vues affichent, elles ne calculent pas.

Un composant (`ui/`) ou un composable (`model/`) appelle ces fonctions ; jamais l'inverse.

---

## Segments

À l'intérieur d'une tranche, le code est rangé par rôle technique. On ne crée un segment que s'il a du contenu.

| Segment | Contenu | Exemple |
|---|---|---|
| `ui/` | Composants Vue | `entities/monstre/ui/CarteMonstre.vue` |
| `model/` | Types, état réactif (composables), constantes métier | `entities/article/model/types.ts` |
| `api/` | Accès aux données : JSON, globs, `localStorage` | `entities/article/api/articles.ts` |
| `lib/` | Fonctions pures : règles, calculs, transformations | `entities/rencontre/lib/butin.ts` |
| `config/` | Données déclaratives : listes d'options, onglets, registres | `pages/regles/config/onglets.ts` |

Deux points d'attention :

- **Un seul lecteur par source de données** : seul `entities/article/api/articles.ts` lit `articles_index.json` et `data/articles/**`. Le reste passe par lui.
- Les adaptateurs de persistance (`api/`) valident ce qu'ils lisent dans le stockage.

---

## Arborescence

Vue condensée : couches et tranches seulement. Le détail fichier par fichier est dans [docs/archives/PLAN-ARCHI.md](docs/archives/PLAN-ARCHI.md).

```
src/
├── app/            main.ts, App.vue, router/, layouts/, styles/
├── pages/
│   ├── accueil/            wiki-accueil/        wiki-categorie/
│   ├── wiki-article/       bestiaire/           monstre/
│   ├── objets/             regles/              premiere-partie/
│   ├── builder/            aventurier/
│   └── bibliotheque/       livre/
├── widgets/
│   ├── barre-navigation/   cadre-wiki/          sections-article/
│   └── articles-lies/
├── features/
│   ├── rechercher-article/ marquer-article/     suivre-lecture/
│   ├── reveler-secret/     filtrer-articles/    filtrer-bestiaire/
│   ├── creer-aventurier/   faire-evoluer-aventurier/
├── entities/
│   ├── article/  monstre/  objet/  regle/  rencontre/  aventurier/  livre/
├── shared/
│   ├── ui/atoms/   lib/          (ui/molecules/ au premier assemblage réutilisé)
├── assets/images/  (images)
└── data/           (contenu JSON, généré)
```

Chaque tranche contient ses segments (`ui/`, `model/`, `api/`, `lib/`, `config/`, `__tests__/`) et un `index.ts`.

---

## Où ranger un nouveau fichier ?

Poser les questions dans l'ordre ; la première réponse « oui » donne l'emplacement.

1. **Règle du jeu, sans interface ?** (formule, calcul, validation) → `entities/<x>/lib/`, avec un test.
2. **Lecture ou écriture des données d'un objet métier ?** (JSON, `localStorage`) → `entities/<x>/api/`.
3. **Type TypeScript d'un objet métier ?** → `entities/<x>/model/types.ts`.
4. **Affichage de base d'un objet métier, sans action ?** (carte, fiche, tableau) → `entities/<x>/ui/`.
5. **Action de l'utilisateur ?** (rechercher, filtrer, marquer, révéler) → `features/<verbe-objet>/`.
6. **Gros bloc réutilisé par au moins deux pages ?** → `widgets/<nom>/ui/`. Sinon, il reste dans `pages/<page>/ui/` (règle de promotion : on monte en `widgets/` le jour où une deuxième page l'utilise, pas avant).
7. **Composant d'une route ?** → `pages/<page>/ui/`.
8. **Interface générique, sans sens métier ?** → `shared/ui/atoms/` (un élément) ou `shared/ui/molecules/` (un assemblage simple).
9. **Outil technique sans métier ?** (images, défilement, onglet dans l'URL) → `shared/lib/`.
10. **Routes, démarrage, gabarit global, CSS global ?** → `app/`.

### Exemples

**Ajouter l'« aventure d'initiation » (nouvelle page de guide).**
La page est propre à une route : `pages/aventure-initiation/ui/AventureInitiationPage.vue`, son contenu déclaratif dans `config/` (comme `premiere-partie/config/guide.ts`), la route dans `app/router/index.ts`. Les blocs répétés restent dans `ui/` de la page. Si `EtapeGuide` sert aussi à cette page, c'est le signal pour le promouvoir en widget.

**Ajouter un type de section aux articles.**
Créer `widgets/sections-article/ui/sections/SectionXxx.vue` (présentationnel : il reçoit la section en prop), puis l'importer et **l'ajouter au registre** `widgets/sections-article/config/registre.ts` :

```ts
import SectionXxx from '../ui/sections/SectionXxx.vue'
// …
xxx: SectionXxx,
```

Les imports restent statiques : un chargement différé décalerait le sommaire de l'article.

`SectionsArticle.vue` ne change pas.

**Ajouter un filtre au bestiaire.**
Tout se passe dans `features/filtrer-bestiaire/` : le champ et ses options dans `config/champs.ts`, la logique de filtre dans `lib/filtres.ts` (avec un test), la synchronisation URL dans `model/useFiltresBestiaire.ts`, la puce ou le menu dans `ui/FiltresBestiaire.vue`. Si le champ n'existe pas sur le monstre, le type va dans `entities/monstre/model/types.ts`.

**Ajouter un onglet aux règles.**
Créer `pages/regles/ui/onglets/XxxOnglet.vue`, puis l'ajouter dans `pages/regles/config/onglets.ts` (groupe, numéro, composant). La barre et `?tab=` s'en occupent. Si l'onglet contient une formule, elle va en `entities/regle/lib/`, pas dans le composant.

---

## Conventions

| Sujet | Règle |
|---|---|
| Noms de tranches | Français, kebab-case : `marquer-article`, `sections-article` |
| Noms de segments | Anglais : `ui`, `model`, `api`, `lib`, `config` |
| Composants | PascalCase : `CarteMonstre.vue` |
| Composables | `useXxx` **seulement** s'ils portent un état réactif. Une fonction pure ne commence pas par `use` |
| Langage | TypeScript uniquement, plus de nouveau `.js` |
| Imports | Via l'alias `@/` et l'API publique de la tranche (`index.ts`) |
| Couleurs | Jamais en dur : uniquement les tokens (voir [DESIGN.md](DESIGN.md)) |
| Dépendances | Aucune nouvelle sans accord préalable |
| Textes de lore | `src/data/articles/{univers,peuple,faction,cult,histoire,geographie}` ne sont **jamais édités à la main** : ils sont générés depuis Obsidian par `npm run articles` |
| Commits | Un par étape logique, en français |

---

## Vérifier avant de commiter

```bash
npm run build          # vite build : le bundle se construit
npm run type-check     # vérification des types (vue-tsc), doit finir sans erreur
npx vitest run         # tests des fonctions pures
```

Puis, **à la relecture**, vérifier les règles d'import (il n'y a pas de linter FSD, type Steiger, pour l'instant) :

- aucun import vers une couche supérieure ;
- aucun import entre deux tranches de la même couche (hors `@x` entre entités) ;
- aucun import de l'intérieur d'une tranche : toujours son `index.ts` ;
- aucun import de Vue dans un fichier `lib/` ;
- aucune couleur en dur, aucune modification des textes de lore.

Enfin, ouvrir la page touchée dans le navigateur : le rendu ne doit pas changer sans raison.
