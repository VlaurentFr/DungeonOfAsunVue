# Les design patterns Vue du projet

Ce guide explique **chaque pattern Vue** qu'on rencontre (ou qu'on pourrait rencontrer) dans Dungeon of Asun : ce que c'est, quand s'en servir, où le voir dans le code, et les pièges déjà rencontrés.

- Quel fichier utilise quel pattern : [inventaire-patterns.md](inventaire-patterns.md), généré par `npm run patterns`.
- Où ranger un fichier (couches FSD) : [ARCHITECTURE.md](../ARCHITECTURE.md).

Les sections suivent les mêmes identifiants que l'inventaire : un lien de l'un mène à la bonne section de l'autre.

---

## Organisation

<a id="page"></a>

### Page (composant de route)

**Ce que c'est.** Le composant qu'affiche une route. Il lit l'URL (`useRoute`), va chercher les données et assemble widgets, features et entités. C'est le chef d'orchestre de l'écran.

**Quand.** Une page par adresse. Elle peut être réutilisée par plusieurs routes si seule la configuration change : `CategoriePage` sert à six catégories du wiki, réglée par `route.meta`.

**Dans le projet.** [CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue), [LivrePage.vue](../src/pages/livre/ui/LivrePage.vue).

**Piège.** Quand deux routes utilisent le même composant (`/wiki-factions` → `/wiki-cults`), Vue **réutilise l'instance** au lieu de la recréer : il faut surveiller la route (`watch(() => route.path, …)`) pour remettre l'état à zéro.

<a id="layout"></a>

### Layout

**Ce que c'est.** Un gabarit commun à plusieurs pages (navigation, zone principale) qui affiche la page dans un `<slot>`.

**Dans le projet.** [DefaultLayout.vue](../src/app/layouts/DefaultLayout.vue) : barre de navigation + `<main>`.

**Piège.** Un composant à plusieurs racines ne transmet pas les styles scopés de son parent. On a renoncé à un « cadre wiki » commun pour cette raison : il aurait cassé les styles des pages.

<a id="api-publique"></a>

### API publique (index.ts)

**Ce que c'est.** Chaque tranche FSD expose ce qu'elle partage dans un `index.ts`. Le reste est privé.

**Pourquoi.** On peut réorganiser l'intérieur d'une tranche sans casser ceux qui l'utilisent. Exemple : quand `shared/ui/atoms/` a été aplati, aucun import du site n'a changé.

**Dans le projet.** [entities/monstre/index.ts](../src/entities/monstre/index.ts).

<a id="api-croisee"></a>

### API croisée (@x)

**Ce que c'est.** L'exception FSD qui permet à une entité d'en utiliser une autre : la tranche source expose, dans `@x/<consommateur>.ts`, uniquement ce dont l'autre a besoin.

**Dans le projet.** [entities/regle/@x/aventurier.ts](../src/entities/regle/@x/aventurier.ts) : l'aventurier calcule ses PV avec les formules des règles.

**Signal d'alerte.** Beaucoup de `@x` veut dire que les entités sont mal découpées.

<a id="config"></a>

### Configuration déclarative

**Ce que c'est.** Une liste ou une table qui décrit *quoi* afficher, lue par un composant qui sait *comment* l'afficher.

**Dans le projet.** [pages/regles/config/onglets.ts](../src/pages/regles/config/onglets.ts) (les 12 onglets des règles), [widgets/sections-article/config/registre.ts](../src/widgets/sections-article/config/registre.ts) (type de section → composant).

**Bénéfice.** Ajouter un onglet = une ligne dans la config, pas une balise de plus dans la page.

<a id="routeur"></a>

### Routeur et routes paresseuses

**Ce que c'est.** `vue-router` associe une adresse à une page. Avec `component: () => import(…)`, la page n'est téléchargée qu'au premier passage (*lazy loading*).

**Dans le projet.** [app/router/index.ts](../src/app/router/index.ts), en mode hash (`#/…`, compatible GitHub Pages). Le fil d'Ariane vient de `meta.breadcrumb`, qui peut être une fonction ([fil-ariane.ts](../src/app/router/fil-ariane.ts)).

**Piège.** En mode hash, un lien `#ancre` change de route : on fait défiler en JavaScript (`scrollIntoView`) au lieu d'un lien d'ancre.

---

## Composants

<a id="script-setup"></a>

### Composition API (`<script setup>`)

**Ce que c'est.** La syntaxe moderne de Vue 3 : la logique s'écrit en fonctions (`ref`, `computed`, `watch`) directement dans `<script setup>`, et tout ce qui y est déclaré est utilisable dans le template.

**Dans le projet.** Tous les composants avec du script l'utilisent.

**Piège (Vue 3.3).** `defineModel` n'est pas encore activé : un `v-model` sur un composant s'écrit avec une prop et un événement (voir [v-model sur un composant](#v-model-composant)).

<a id="options-api"></a>

### Options API

**Ce que c'est.** L'ancienne syntaxe (`export default { data(), methods, computed }`). Toujours valide, mais elle regroupe le code par type plutôt que par sujet.

**Dans le projet.** Aucun fichier : tout a été écrit ou migré en `<script setup>`. À ne pas réintroduire.

<a id="props"></a>

### Props (données descendantes)

**Ce que c'est.** Ce qu'un parent transmet à un enfant (`defineProps`). Le flux va **du haut vers le bas**.

**Dans le projet.** [CarteMonstre.vue](../src/entities/monstre/ui/CarteMonstre.vue) reçoit le monstre et l'affiche.

**Règle et exception.** En principe, un enfant ne modifie pas ses props. Les actes et les blocs du Builder modifient pourtant *l'intérieur* de l'objet aventurier reçu : c'est un choix assumé (commenté dans chaque fichier), car le conteneur sauvegarde ce même objet. Ne pas généraliser.

<a id="evenements"></a>

### Événements émis (remontée)

**Ce que c'est.** L'enfant prévient son parent (`defineEmits`, puis `emit('nom', valeur)`). Les données descendent par les props, les actions remontent par les événements.

**Dans le projet.** [BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue) émet `changer` ; c'est la page qui met à jour l'URL.

<a id="v-model-composant"></a>

### v-model sur un composant

**Ce que c'est.** Un raccourci pour « une prop + l'événement qui la met à jour » : `v-model="x"` équivaut à `:modelValue="x" @update:modelValue="x = $event"`. Il existe aussi en version nommée : `v-model:titre`.

**Dans le projet.** [FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue) (simple), [ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue) (nommé : `metierLibre`).

<a id="slot"></a>

### Slots (contenu injecté)

**Ce que c'est.** Un trou dans le gabarit d'un composant, rempli par le parent (`<slot />`). Le composant fournit la forme, le parent fournit le contenu.

**Dans le projet.** [BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue) (le texte du bouton), [SecretRepliable.vue](../src/features/reveler-secret/ui/SecretRepliable.vue) (le texte du secret).

**Piège.** Le contenu d'un slot est compilé chez le parent : ce sont les styles scopés **du parent** qui s'y appliquent.

<a id="slot-a-portee"></a>

### Slots à portée (scoped slots)

**Ce que c'est.** Un slot qui renvoie des données au parent (`<slot :item="x" />`, reçu par `v-slot="{ item }"`). Utile pour une liste générique dont le parent décide du rendu de chaque ligne.

**Dans le projet.** Aucun pour l'instant.

<a id="composant-dynamique"></a>

### Composant dynamique / registre

**Ce que c'est.** `<component :is="X" />` affiche le composant `X` choisi à l'exécution. Couplé à une table « type → composant », c'est le pattern **Registry / Strategy** : ajouter un cas = une ligne dans la table, pas un `v-if` de plus.

**Dans le projet.** [SectionsArticle.vue](../src/widgets/sections-article/ui/SectionsArticle.vue) (19 types de section), [ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue) (les onglets), [BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue) (lien ou bouton selon `to`).

**Piège.** Garder des imports statiques dans le registre : un chargement différé décalerait le sommaire de l'article.

<a id="composant-asynchrone"></a>

### Composant asynchrone

**Ce que c'est.** `defineAsyncComponent(() => import(…))` : le composant n'est téléchargé qu'au moment où il s'affiche.

**Dans le projet.** Aucun composant ; le même principe sert aux pages via les [routes paresseuses](#routeur) et aux fiches JSON (`import.meta.glob` sans `eager`).

<a id="provide-inject"></a>

### Provide / Inject

**Ce que c'est.** Un ancêtre fournit une valeur (`provide`) que n'importe quel descendant récupère (`inject`) sans passer par toutes les props intermédiaires.

**Dans le projet.** Aucun. À envisager si une donnée doit traverser plus de deux niveaux de composants.

<a id="teleport"></a>

### Teleport

**Ce que c'est.** `<Teleport to="body">` affiche un morceau du composant ailleurs dans la page (fenêtre modale, infobulle) tout en gardant sa logique dans le composant.

**Dans le projet.** Aucun.

<a id="conteneur"></a>

### Conteneur (smart component)

**Ce que c'est.** Un composant qui **gère un état ou dépend de l'extérieur** : route, stockage, chargement de données. Il prépare tout puis délègue l'affichage à des composants de présentation.

**Dans le projet.** [BoutonMarquePage.vue](../src/features/marquer-article/ui/BoutonMarquePage.vue) (lit et écrit les marque-pages), [FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue).

**Dans l'inventaire.** Estimation : un composant est compté conteneur s'il lit la route, utilise un composable, charge des données ou touche au `localStorage`. Lire un JSON de règles statique ne compte pas.

<a id="presentation"></a>

### Présentation (dumb component)

**Ce que c'est.** Un composant qui **affiche ce qu'on lui donne** (props) et signale ce qui se passe (événements), sans rien aller chercher. Facile à réutiliser et à tester.

**Dans le projet.** Les 19 sections d'article ([SectionTexte.vue](../src/widgets/sections-article/ui/sections/SectionTexte.vue)…), [CarteArticle.vue](../src/entities/article/ui/CarteArticle.vue).

**Piège.** Les styles scopés d'un parent n'atteignent pas l'intérieur d'un enfant : en découpant un gros composant, chaque règle CSS doit suivre l'élément qu'elle stylise.

---

## Réactivité

<a id="computed"></a>

### Valeurs calculées (computed)

**Ce que c'est.** Une valeur déduite d'autres valeurs réactives, recalculée seulement quand elles changent (`computed(() => …)`).

**Dans le projet.** [CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue) : les filtres disponibles se calculent à partir des articles de la catégorie.

**Règle.** Un `computed` ne doit rien modifier : c'est une lecture.

<a id="watch"></a>

### Observateurs (watch)

**Ce que c'est.** Une réaction à un changement (`watch(source, action)`) : charger des données, synchroniser l'URL, sauvegarder.

**Dans le projet.** [LivrePage.vue](../src/pages/livre/ui/LivrePage.vue) recharge le livre quand l'identifiant de l'URL change ; [FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue) sauvegarde à chaque modification.

**Règle.** Si une valeur peut être *calculée*, préférer `computed` à un `watch` qui recopie.

<a id="cycle-de-vie"></a>

### Hooks de cycle de vie

**Ce que c'est.** Du code lancé à un moment précis de la vie du composant : `onMounted` (affiché), `onBeforeUnmount` (sur le point de disparaître)…

**Dans le projet.** [LivrePage.vue](../src/pages/livre/ui/LivrePage.vue) affiche « Ce livre a été emprunté et jamais rendu » en quittant une page introuvable.

---

## Logique et données

<a id="composable"></a>

### Composable (useXxx)

**Ce que c'est.** Une fonction `useXxx()` qui regroupe de l'**état réactif** et la logique qui va avec, réutilisable par plusieurs composants.

**Dans le projet.** [useOngletUrl.ts](../src/shared/lib/useOngletUrl.ts) (onglet actif lu dans `?tab=`), [useFiltresBestiaire.ts](../src/features/filtrer-bestiaire/model/useFiltresBestiaire.ts).

**Règle du projet.** Le préfixe `use` est réservé aux fonctions qui contiennent de la réactivité. Une fonction pure ne s'appelle pas `use…` (voir [Logique pure](#logique-pure)).

<a id="etat-partage"></a>

### État partagé au niveau du module

**Ce que c'est.** Un `ref` (ou `useStorage`) déclaré **en dehors** de toute fonction : il est créé une fois, et tous les fichiers qui importent le module voient le même. C'est un mini « store » sans bibliothèque.

**Dans le projet.** [useNavbar.ts](../src/shared/lib/useNavbar.ts) (barre visible ou masquée), [recherche.ts](../src/features/rechercher-article/model/recherche.ts) (texte de recherche partagé).

**Quand passer à Pinia.** Si l'état devient gros, très partagé ou a besoin d'outils de débogage. Ce n'est pas le cas aujourd'hui, c'est pourquoi Pinia a été retiré.

<a id="persistance"></a>

### Adaptateur de persistance (localStorage)

**Ce que c'est.** Un module qui lit et écrit le stockage du navigateur (via `useStorage` de VueUse) et **valide** ce qu'il lit, pour que le reste du code n'ait pas à s'en soucier.

**Dans le projet.** [marquePages.ts](../src/features/marquer-article/api/marquePages.ts), [aventuriers.ts](../src/entities/aventurier/api/aventuriers.ts) (avec normalisation des personnages lus).

**Piège.** Le stockage est séparé par **origine** : `localhost:5173` et `localhost:5174` n'ont pas les mêmes données. Et changer la clé de stockage fait « perdre » les données des visiteurs.

<a id="depot"></a>

### Dépôt de données (repository)

**Ce que c'est.** Le **seul** point d'accès à une source de données. Les composants appellent `chargerArticle(type, id)` sans savoir que les articles viennent de fichiers JSON.

**Dans le projet.** [articles.ts](../src/entities/article/api/articles.ts), [livres.ts](../src/entities/livre/api/livres.ts). `import.meta.glob` y crée un fichier par article, téléchargé seulement à l'ouverture.

**Bénéfice.** Si un jour les articles viennent d'une API, seul le dépôt change.

<a id="logique-pure"></a>

### Logique pure (fonctions sans Vue)

**Ce que c'est.** Des fonctions sans aucun import de Vue : mêmes entrées, mêmes sorties, pas d'effet de bord. C'est là que vivent les règles du jeu.

**Dans le projet.** [fiche.ts](../src/entities/regle/lib/fiche.ts) (PV, PA, esquive), [rencontre.ts](../src/entities/rencontre/lib/rencontre.ts) (budget et composition), [filtres.ts](../src/features/filtrer-bestiaire/lib/filtres.ts).

**Bénéfice.** Testables sans navigateur (Vitest), réutilisables par plusieurs pages, et une règle corrigée l'est partout.

---

## Pièges propres à l'outillage

- **Prettier et les templates Vue.** Prettier peut retirer les parenthèses de `v-for="x in ([…] as const)"` ou le `;` entre deux instructions d'un `@click` sur plusieurs lignes, ce qui casse la compilation. Solution adoptée : mettre ce code dans le script (une constante, une fonction).
- **Espaces entre balises.** Vue supprime l'espace entre deux balises dès qu'il y a un retour à la ligne entre elles. Pour garder un espace visible (`<strong>Nom</strong> <small>coût</small>`), écrire `{{ ' ' }}` entre les deux.
- **Icônes Font Awesome.** Le script remplace chaque `<i>` par un `<svg>` : une règle CSS qui vise `i` ne s'applique plus, viser `:is(i, svg)`.
