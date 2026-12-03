# PLAN — Refonte « grim-burlesque » du site Dungeon of Asun

> **Refonte terminée.** Document conservé comme trace. Les chemins cités (`src/views/…`, `src/components/…`) sont ceux d'avant la migration FSD : voir [ARCHITECTURE.md](../../ARCHITECTURE.md).

Passation pour Claude Code. Ce plan est autonome : il suffit de le lire, puis le code.

- **Dépôt** : `vlaurentfr/DungeonOfAsunVue` (Vue 3 + Vite + Pinia + vue-router, styles `scoped`, SCSS dans quelques vues). Site : https://vlaurentfr.github.io/DungeonOfAsunVue/#/wiki
- **Langue** : tout le site est en français. Les commits et commentaires aussi.
- **Règle d'or** : ne jamais modifier les textes du lore (voir § 2). On change l'apparence, les textes de l'interface et les fiches monstres.

---

## 0. Préalable : intégrer le travail déjà livré

Un travail d'équilibrage a été fait hors du dépôt. **Avant toute refonte**, vérifier que ces fichiers sont bien dans le dépôt (ils ont été fournis à l'utilisateur ; sinon, lui demander de les ajouter) :

| Fichier | Contenu |
|---|---|
| `src/views/RulesView.vue` | 10 onglets, rang du personnage, plafond de PR, Blessures par paliers |
| `src/views/WikiObjectView.vue` | Prix corrigés, livre de sort Nv 4 |
| `src/components/Rules/{CombatTab,CreateTab,GearTab}.vue` | Règles à jour |
| `src/components/Rules/{MonsterBuilderTab,SitrepTab,PressureTab,RewardsTab}.vue` | Onglets MJ ajoutés |
| `src/composables/useMonsterBuilder.js` | Calcul des monstres (Menace × Rôle × Template) |
| `src/data/rules/{monsterBuilder,sitreps,pressure,rewards}.json` | Données de règles |
| `src/data/articles/monstre/article_1..54.json` | Monstres régénérés (sans PR, avec `role` et `template`) |

Contrôle : `npm run build` passe, et la page Règles affiche 10 onglets (le dernier : « X. Récompenses & XP (MJ) »).

Référence des règles : `regles_dungeon_of_asun.md` (fourni à l'utilisateur).

---

## 1. Le ton visé : grim dark sous un vernis burlesque

Univers façon Dofus / Krosmoz : **en surface, c'est coloré, familier, drôle** (noms à jeux de mots, créatures presque mignonnes). **En creusant, c'est sombre** : la Corruption, Neien, ce que cachent les créatures. Il doit toujours rester **quelques indices sombres visibles dès la surface**, pour que le joueur sache où il met les pieds.

Principe pour chaque texte : **le nom fait sourire, le détail fait frissonner.**

| Fait | À éviter |
|---|---|
| « Le Dragon qui sent le jambon » : drôle, avec une vraie menace en dessous | Tout en blagues : plus rien ne fait peur |
| Les sections « Secrets » (MJ) sont le lieu du vrai sombre | Du gore ou du choquant gratuit |
| Un vocabulaire familier pour l'interface (« Gonflé à bloc », « Plus très frais ») | Des clins d'œil dans les textes de règles qui les rendent ambigus |
| Une règle reste claire et précise, même avec un nom drôle | Un ton solennel partout (c'est l'existant à corriger) |

Repères déjà validés par l'utilisateur, à réutiliser tels quels :
- **Pression** : jauge « Pression », « Gonflé à bloc », « Prêt à craquer », « Décompresser », Éclatement (Hoquet, Pschitt, Craquelure, Éclat).
- **Rôles** : Gros Dur, Cogneur, Cracheur, Embrouilleur, Dorloteur. **Templates** : Menu Fretin, Ordinaire, Vieux Routier, Costaud, Gros Bonnet, Barbouillé.
- **Blessures** : Égratigné, Bien abîmé, Plus très frais.

---

## 2. Périmètre

### Dans le périmètre (pages accessibles depuis la navigation)

| Route | Fichier | Remarque |
|---|---|---|
| `/accueil` | `views/HomeView.vue` | |
| `/wiki` | `views/WikiView.vue` | Hub du wiki |
| `/wiki-univers`, `/wiki-divinites/:id` | `WikiUniversView`, `WikiUniversArticleView` | |
| `/wiki-peuples(/:id)` | `WikiPeuplesView`, `WikiPeuplesArticleView` | |
| `/wiki-factions(/:id)` | `WikiFactionsView`, `WikiFactionArticleView` | |
| `/wiki-cults(/:id)` | `WikiCultsView`, `WikiCultArticleView` | |
| `/wiki-histoire(/:id)` | `WikiHistoryView`, `WikiHistoryArticleView` | |
| `/wiki-monstre(/:id)` | `WikiMonstreView`, `WikiMonstreArticleView` | |
| `/wiki-object` | `WikiObjectView` | |
| `/regles` | `RulesView` + `components/Rules/*` | 10 onglets |
| Composants communs | `NavBar`, `BookmarkList`, `WikiAsideMenu`, `WikiBreadcrumbs`, `WikiSearch`, `App.vue` | |

### Hors périmètre : ne pas toucher

- `src/oldViews/`, `src/oldMock/` (V1), les routes commentées.
- `components/MegaNavBar.vue`, `FooterBar.vue`, `SideMenuBestiary.vue`, `SideMenuRules.vue`, `SideMenuUnivers.vue` : plus utilisés.
- **Les textes du lore** : `data/articles/{univers,peuple,faction,cult,histoire,geographie}/*.json`. On peut changer leur mise en page, jamais leur contenu.

### Textes à changer

- Tous les textes d'interface (titres de pages, boutons, libellés, états vides, descriptions de sections, textes des onglets de règles).
- Les fiches monstres `data/articles/monstre/*.json` : `title` dans `articles_index.json`, `surname`, `citation`, `presentation`, et le texte des `sections`. **Ne pas changer** les statistiques (`menace`, `pv`, `attaque`, `attributs`, `role`, `template`) ni le champ `image`.
- Les textes de règles : on garde le sens exact, on peut alléger le ton solennel.

---

## 3. Design system

### 3.1 Les tokens « Cendres & Sang »

L'utilisateur fournit un fichier de tokens (palette charbon / cramoisi / cuivre / parchemin, polices Cinzel + Inter, espacements, ombres, états, préférences d'accessibilité). **Il fait foi.**

1. Le copier tel quel dans `src/assets/tokens.css` (fichier `tokens.css` joint à ce plan).
2. L'importer **en premier** dans `src/assets/main.css` (`@import './tokens.css';`).
3. Vérifier que Cinzel, Cinzel Decorative et Inter sont chargées (`index.html` ou `@import` Google Fonts). Sinon, les ajouter.

### 3.2 La dette actuelle à résorber

Trois générations de variables coexistent, et plusieurs sont **utilisées sans être définies globalement** :

| Problème | Où |
|---|---|
| Variables de `base.css` (`--red-text`, `--text-strong`, `--bg-card`, `--font-display`…) | Global |
| Variables définies **dans des composants scoped** puis utilisées ailleurs : `--surface-container*`, `--secondary`, `--text-main` (dans `RulesView` et `WikiObjectView`), `--border-ash`, `--text-parchment` (seulement dans `AbilitiesTab`) | Les vues qui ne les définissent pas affichent des couleurs par défaut |
| Fautes de frappe : `var(----surface-container-highestt)`, `--heigt` | À corriger |
| Classes partagées **dupliquées** dans `RulesView.vue` et `WikiObjectView.vue` (styles scoped) : `.card-container`, `.sub-box`, `.data-table`, `.tab-btn`, `.stack-y`, `.grid-2`, `.btn-surface`, `.rank-pill`, `.flex-between`, `.text-*` | Les onglets de règles en dépendent |

### 3.3 Stratégie de migration (sans rien casser)

1. **Couche de compatibilité** : dans `tokens.css` (bloc séparé, commenté `/* alias legacy — à supprimer en fin de chantier */`), définir chaque ancienne variable utilisée par le code comme alias d'un token. Exemples : `--red-text: var(--palette-crimson-400)`, `--surface-container: var(--bg-surface-container)`, `--text-main: var(--text-primary)`, `--secondary: var(--color-secondary)`, `--font-display: var(--font-family-heading)`. Lister toutes les variables avec `grep -oh "var(--[a-z0-9-]*" src/{views,components,assets} -r | sort -u`.
2. **Styles partagés** : déplacer les classes dupliquées dans `src/assets/components.css` (global, importé par `main.css`), en tokens. Supprimer les doublons des deux vues. Vérifier les onglets de règles et la page objets.
3. **Migration composant par composant** vers les tokens directs (`--text-primary`, `--card-bg`, `--button-primary-bg`…).
4. **Fin de chantier** : supprimer les alias inutilisés et les variables mortes de `base.css`.

---

## 4. Direction visuelle

Garder l'esprit actuel (sombre, inscriptions Cinzel, découpes inclinées `--skew-*`) et ajouter le vernis burlesque **en un seul endroit fort**, pas partout.

- **Où mettre l'audace : les fiches et cartes de monstres.** Le nom burlesque en grand (Cinzel Decorative), l'épithète inquiétante en dessous en plus petit, une étiquette de Menace qui ressemble à un tampon ou une étiquette de bocal de collectionneur. Les sections « Secrets » (MJ) en cramoisi sombre, comme un revers taché.
- **Partout ailleurs : sobre et discipliné.** Surfaces charbon, texte parchemin, cuivre pour les liens et le focus, cramoisi pour l'action principale et le danger.
- **Hiérarchie** : un seul rayon de bordure par niveau (cartes `--card-radius`, éléments internes `--radius-sm`), pas les mêmes ombres sur tout.
- **Pas** de dégradés décoratifs généralisés, pas d'animations d'entrée sur chaque section, pas de libellés en capitales au-dessus de chaque titre (défauts « générés »).
- **Option** : avant de coder les pages, produire une maquette des 3 écrans clés (accueil, fiche monstre, onglet de règles) et la faire valider par l'utilisateur.

### Améliorations de disposition attendues

| Endroit | Problème | Piste |
|---|---|---|
| `RulesView` : barre d'onglets | 10 onglets en ligne, illisible sur mobile | Deux groupes « Joueurs » (I à VII) et « MJ » (VIII à X), défilement horizontal ou menu déroulant sous 768 px |
| Listes du wiki (`Wiki*View`, ~210 lignes de style chacune, presque identiques) | Style dupliqué 6 fois | Styles communs dans `components.css`, pas de nouveau composant sauf besoin réel |
| Fiche monstre | Stats, capacités et butin mélangés | Bloc de stats compact en haut (PV, touche, dégâts, AGI, rôle, template), puis texte |
| Mobile | `#container` avec `padding: 0 97px` | Gouttière `--spacing-4` sous 768 px, aucun défilement horizontal à 375 px |

---

## 5. Renommage des monstres

`title` = nom dans `src/data/articles_index.json` (entrée `type: "monstre"`). Le fichier de fiche est `data/articles/monstre/article_<id>.json`. **Ne pas renommer les images.**

| id | Nom actuel | Nouveau nom |
|---|---|---|
| 1 | Gobelin | Gobelutin |
| 2 | Mimic | Coffrignard |
| 9 | Kobold | Koboulot |
| 12 | Ogre | Ogrignoteur |
| 14 | Harpie | Harpignasse |
| 15 | Squelette | Osquelette |
| 16 | Zombie | Zombidon |
| 17 | Goule | Goulafe |
| 22 | Loup | Loupignol *(petit loup façon corgi)* |
| 25 | Sanglier | Bourrasson |
| 26 | Araignée géante | Araignouille |
| 28 | Crocodile | Krocodalle |
| 30 | Mammouth | Mamouflard |
| 31 | Ours polaire | Ourskimo |
| 35 | Gelée bleue | Myrtillette |
| 36 | Gelée menthe | Mentholée |
| 37 | Gelée fraise | Fraisouille |
| 38 | Gelée citron | Citrronouille *(orthographe à confirmer)* |
| 41 | Blop cerise | Blopcerise |
| 42 | Blop prune | Bloprune |
| 43 | Blop noix | Blopnoix |
| 44 | Blop pomme | Blopomme |
| 46 | Blop royal multicolore | Blopicolore |
| 52 | Plante vicieuse | Pétardelle |
| 53 | Champignon hilare | Rigolignon |

**Les autres monstres** (Liche, dragons rouges, Hobgobelin, Gnoll, Orc, Troll, Spectre, Revenant, Banshee, Vampire, Loup géant, Ours des cavernes, Serpent géant, Loup des neiges, Wyvern, Drake, Cocatrix, Gelée royale, Rakthar, Biblop, Légionnaire d'os, Ancien des bois, Gardien de pierre, Mouflard, Plumeron, Porcodrake) : proposer un nom dans le même esprit, **à faire valider** avant de l'appliquer.

### Questions à poser à l'utilisateur avant d'appliquer

1. **Troncognon** est proposé pour « Tronc qui mord », mais « Le Tronc qui mord » est l'épithète du **Crocodile** (id 28), renommé Krocodalle. Troncognon vise-t-il plutôt l'Ancien des bois (id 48) ou un nouveau monstre ?
2. **Champignol** est proposé pour « Rieur des sous-bois », qui est l'épithète du **Champignon hilare** (id 53), renommé Rigolignon. Lequel garder ?
3. **Gelée royale** (id 39) : quel nom ?
4. **Citrronouille** : double « r » voulu ?
5. **Loupignol** : Loup (id 22) ou Loup géant (id 23) ?

### Nouveaux monstres proposés par l'utilisateur

À créer **après validation**, avec l'onglet « Créer un Monstre » (`buildMonsterJson` dans `useMonsterBuilder.js`) : demander à l'utilisateur la Menace, le rôle et le template de chacun, puis ajouter le JSON et l'entrée d'index.

- **Corbwack** (petit) / **Corkwack** (adulte) : corbeau (façon corbac de Dofus).
- **Noixreuil** / **Noigoureuil** → **Egoureuil** : écureuil (stades d'évolution).
- **Crôapule** : gros amphibien pustuleux couvert de mousse ; gonfle son corps pour intimider, crache une bave irritante.
- **Fongusard** : champignon ambulant, libère des nuages de spores quand on le dérange, se déplace en groupe.
- **Piqueboule** : petite boule de poils hérissée de piquants, roule sur ses ennemis.
- **Carapoulet** : petit quadrupède à carapace ronde, se roule en boule et dévale les pentes comme un boulet.
- **Voltigeuse** : méduse terrestre flottante aux filaments électriques ; en groupe, forme des orages ambulants.

---

## 6. Étapes

Une étape = une branche ou un commit lisible. **Les points d'arrêt sont obligatoires** : présenter le résultat et attendre l'accord de l'utilisateur.

| # | Étape | Contenu | Fin d'étape |
|---|---|---|---|
| 0 | Préalable | § 0. Capture d'écran de chaque page du périmètre (référence avant/après) | `npm run build` passe |
| 1 | Tokens | § 3.1 et couche de compatibilité § 3.3-1. Corriger les fautes de frappe de variables | Le site s'affiche avec la nouvelle palette, sans régression de mise en page |
| 2 | Styles partagés | § 3.3-2 : `components.css`, suppression des doublons | Onglets de règles et page objets identiques à avant (hors couleurs) |
| 3 | Maquettes | Accueil, fiche monstre, onglet de règles : maquette ou page de démonstration | **Arrêt : validation de la direction visuelle** |
| 4 | Navigation et cadre | `App.vue` (écran de chargement), `NavBar`, `BookmarkList`, `WikiAsideMenu`, `WikiBreadcrumbs`, `WikiSearch`, responsive du `#container` | Navigable au clavier, focus visible, OK à 375 px |
| 5 | Accueil et hub wiki | `HomeView`, `WikiView` | |
| 6 | Pages du wiki | Listes puis articles (univers, peuples, factions, cultes, histoire, objets). **Mise en page seulement**, textes du lore intacts | Diff des JSON de lore = vide |
| 7 | Bestiaire (mise en page) | `WikiMonstreView`, `WikiMonstreArticleView` : bloc de stats compact, nom burlesque mis en valeur, rôle et template affichés | |
| 8 | Règles | `RulesView` et ses 10 onglets : barre d'onglets groupée, tableaux lisibles sur mobile | Tous les calculateurs fonctionnent (budget, monstre, Pression, récompenses) |
| 9 | Textes de l'interface | Relecture de tous les textes d'interface dans le ton § 1 | **Arrêt : validation d'un échantillon** (accueil + un onglet) |
| 10 | Fiches monstres : échantillon | Renommage § 5 puis réécriture de 3 fiches (Gobelutin, Rigolignon, Bourrasson) | **Arrêt : validation du ton** |
| 11 | Fiches monstres : le reste | Les autres fiches par lots de 10, puis les nouveaux monstres | Chaque JSON valide (`JSON.parse`), aucune stat modifiée |
| 12 | Nettoyage et contrôle | Suppression des alias legacy inutilisés, contrôle final § 7 | Build OK, contrôle § 7 vert |

---

## 7. Contrôles de fin

- `npm run build` sans erreur ni avertissement nouveau.
- Aucun fichier de lore modifié : `git diff --stat src/data/articles/{univers,peuple,faction,cult,histoire,geographie}` vide.
- Fiches monstres : pour chaque fichier, `menace`, `pv`, `attaque`, `attributs`, `role`, `template`, `image` identiques à avant (petit script de comparaison).
- Accessibilité (WCAG AA) : contraste du texte ≥ 4,5:1, focus visible partout, navigation au clavier, `prefers-reduced-motion` respecté (déjà dans les tokens).
- Responsive : aucun défilement horizontal à 375 px, barre d'onglets des règles utilisable au doigt (cibles ≥ 44 px).
- Liens : `/wiki-personnages` et `/wiki-geographie` sont liés depuis `WikiView` et `WikiAsideMenu` mais **n'ont pas de route**. Demander à l'utilisateur : masquer les liens ou créer les pages (hors périmètre par défaut).

---

## 8. Conventions

- Pas de nouvelle dépendance sans accord.
- Garder la structure existante : vues dans `views/`, onglets de règles dans `components/Rules/`, données dans `data/`.
- Styles `scoped` dans les composants, styles partagés dans `assets/components.css`, tokens dans `assets/tokens.css`. Composants : uniquement des tokens, jamais de couleurs en dur ni de variables `--palette-*`.
- Les JSON de données gardent leur indentation d'origine.
- Commits en français, un par étape.
