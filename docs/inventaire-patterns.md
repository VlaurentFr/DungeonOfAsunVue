# Inventaire des design patterns Vue

> Généré par `npm run patterns` le 04/12/2026 — **ne pas modifier à la main**.
> Explication de chaque pattern : [patterns-vue.md](patterns-vue.md).

La détection est heuristique : le script lit des indices dans le code (imports, macros, balises, emplacement FSD), il ne comprend pas l’intention. Les patterns « Conteneur » et « Présentation » en particulier sont une estimation : un composant est compté conteneur s’il va chercher lui-même données, route ou état.

177 fichiers analysés dans `src/` (hors tests, données JSON et images).

## Résumé

### Organisation

| Pattern | Fichiers |
|---|---|
| [Page (composant de route)](patterns-vue.md#page) | [14](#page-fichiers) |
| [Layout](patterns-vue.md#layout) | [1](#layout-fichiers) |
| [API publique (index.ts)](patterns-vue.md#api-publique) | [36](#api-publique-fichiers) |
| [API croisée (@x)](patterns-vue.md#api-croisee) | [3](#api-croisee-fichiers) |
| [Configuration déclarative](patterns-vue.md#config) | [7](#config-fichiers) |
| [Routeur et routes paresseuses](patterns-vue.md#routeur) | [2](#routeur-fichiers) |

### Composants

| Pattern | Fichiers |
|---|---|
| [Composition API (`<script setup>`)](patterns-vue.md#script-setup) | [89](#script-setup-fichiers) |
| [Options API](patterns-vue.md#options-api) | aucun |
| [Props (données descendantes)](patterns-vue.md#props) | [56](#props-fichiers) |
| [Événements émis (remontée)](patterns-vue.md#evenements) | [6](#evenements-fichiers) |
| [v-model sur un composant](patterns-vue.md#v-model-composant) | [3](#v-model-composant-fichiers) |
| [Slots (contenu injecté)](patterns-vue.md#slot) | [4](#slot-fichiers) |
| [Slots à portée (scoped slots)](patterns-vue.md#slot-a-portee) | aucun |
| [Composant dynamique / registre](patterns-vue.md#composant-dynamique) | [4](#composant-dynamique-fichiers) |
| [Composant asynchrone](patterns-vue.md#composant-asynchrone) | aucun |
| [Provide / Inject](patterns-vue.md#provide-inject) | aucun |
| [Teleport](patterns-vue.md#teleport) | aucun |
| [Conteneur (smart component)](patterns-vue.md#conteneur) | [19](#conteneur-fichiers) |
| [Présentation (dumb component)](patterns-vue.md#presentation) | [58](#presentation-fichiers) |

### Réactivité

| Pattern | Fichiers |
|---|---|
| [Valeurs calculées (computed)](patterns-vue.md#computed) | [40](#computed-fichiers) |
| [Observateurs (watch)](patterns-vue.md#watch) | [18](#watch-fichiers) |
| [Hooks de cycle de vie](patterns-vue.md#cycle-de-vie) | [13](#cycle-de-vie-fichiers) |

### Logique et données

| Pattern | Fichiers |
|---|---|
| [Composable (useXxx)](patterns-vue.md#composable) | [7](#composable-fichiers) |
| [État partagé au niveau du module](patterns-vue.md#etat-partage) | [7](#etat-partage-fichiers) |
| [Adaptateur de persistance (localStorage)](patterns-vue.md#persistance) | [6](#persistance-fichiers) |
| [Dépôt de données (repository)](patterns-vue.md#depot) | [5](#depot-fichiers) |
| [Logique pure (fonctions sans Vue)](patterns-vue.md#logique-pure) | [24](#logique-pure-fichiers) |

## Fichiers par pattern

<a id="page-fichiers"></a>

### Page (composant de route)

- [pages/accueil/ui/AccueilPage.vue](../src/pages/accueil/ui/AccueilPage.vue)
- [pages/aventurier/ui/AventurierPage.vue](../src/pages/aventurier/ui/AventurierPage.vue)
- [pages/bestiaire/ui/BestiairePage.vue](../src/pages/bestiaire/ui/BestiairePage.vue)
- [pages/bibliotheque/ui/BibliothequePage.vue](../src/pages/bibliotheque/ui/BibliothequePage.vue)
- [pages/builder/ui/BuilderPage.vue](../src/pages/builder/ui/BuilderPage.vue)
- [pages/livre/ui/LivrePage.vue](../src/pages/livre/ui/LivrePage.vue)
- [pages/monstre/ui/MonstrePage.vue](../src/pages/monstre/ui/MonstrePage.vue)
- [pages/objets/ui/ObjetsPage.vue](../src/pages/objets/ui/ObjetsPage.vue)
- [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue)
- [pages/premiere-partie/ui/PremierePartiePage.vue](../src/pages/premiere-partie/ui/PremierePartiePage.vue)
- [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue)
- [pages/wiki-accueil/ui/WikiAccueilPage.vue](../src/pages/wiki-accueil/ui/WikiAccueilPage.vue)
- [pages/wiki-article/ui/ArticlePage.vue](../src/pages/wiki-article/ui/ArticlePage.vue)
- [pages/wiki-categorie/ui/CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue)

<a id="layout-fichiers"></a>

### Layout

- [app/layouts/DefaultLayout.vue](../src/app/layouts/DefaultLayout.vue)

<a id="api-publique-fichiers"></a>

### API publique (index.ts)

- [entities/article/index.ts](../src/entities/article/index.ts)
- [entities/aventurier/index.ts](../src/entities/aventurier/index.ts)
- [entities/livre/index.ts](../src/entities/livre/index.ts)
- [entities/monstre/index.ts](../src/entities/monstre/index.ts)
- [entities/objet/index.ts](../src/entities/objet/index.ts)
- [entities/regle/index.ts](../src/entities/regle/index.ts)
- [entities/rencontre/index.ts](../src/entities/rencontre/index.ts)
- [entities/seance/index.ts](../src/entities/seance/index.ts)
- [features/creer-aventurier/index.ts](../src/features/creer-aventurier/index.ts)
- [features/faire-evoluer-aventurier/index.ts](../src/features/faire-evoluer-aventurier/index.ts)
- [features/filtrer-articles/index.ts](../src/features/filtrer-articles/index.ts)
- [features/filtrer-bestiaire/index.ts](../src/features/filtrer-bestiaire/index.ts)
- [features/marquer-article/index.ts](../src/features/marquer-article/index.ts)
- [features/rechercher-article/index.ts](../src/features/rechercher-article/index.ts)
- [features/reveler-secret/index.ts](../src/features/reveler-secret/index.ts)
- [features/suivre-lecture/index.ts](../src/features/suivre-lecture/index.ts)
- [pages/accueil/index.ts](../src/pages/accueil/index.ts)
- [pages/aventurier/index.ts](../src/pages/aventurier/index.ts)
- [pages/bestiaire/index.ts](../src/pages/bestiaire/index.ts)
- [pages/bibliotheque/index.ts](../src/pages/bibliotheque/index.ts)
- [pages/builder/index.ts](../src/pages/builder/index.ts)
- [pages/livre/index.ts](../src/pages/livre/index.ts)
- [pages/monstre/index.ts](../src/pages/monstre/index.ts)
- [pages/objets/index.ts](../src/pages/objets/index.ts)
- [pages/outils-mj/index.ts](../src/pages/outils-mj/index.ts)
- [pages/premiere-partie/index.ts](../src/pages/premiere-partie/index.ts)
- [pages/regles/index.ts](../src/pages/regles/index.ts)
- [pages/wiki-accueil/index.ts](../src/pages/wiki-accueil/index.ts)
- [pages/wiki-article/index.ts](../src/pages/wiki-article/index.ts)
- [pages/wiki-categorie/index.ts](../src/pages/wiki-categorie/index.ts)
- [shared/lib/index.ts](../src/shared/lib/index.ts)
- [shared/ui/index.ts](../src/shared/ui/index.ts)
- [widgets/articles-lies/index.ts](../src/widgets/articles-lies/index.ts)
- [widgets/barre-navigation/index.ts](../src/widgets/barre-navigation/index.ts)
- [widgets/cadre-wiki/index.ts](../src/widgets/cadre-wiki/index.ts)
- [widgets/sections-article/index.ts](../src/widgets/sections-article/index.ts)

<a id="api-croisee-fichiers"></a>

### API croisée (@x)

- [entities/article/@x/livre.ts](../src/entities/article/@x/livre.ts)
- [entities/article/@x/monstre.ts](../src/entities/article/@x/monstre.ts)
- [entities/regle/@x/aventurier.ts](../src/entities/regle/@x/aventurier.ts)

<a id="config-fichiers"></a>

### Configuration déclarative

- [features/filtrer-bestiaire/config/champs.ts](../src/features/filtrer-bestiaire/config/champs.ts)
- [pages/outils-mj/config/outils.ts](../src/pages/outils-mj/config/outils.ts)
- [pages/premiere-partie/config/guide.ts](../src/pages/premiere-partie/config/guide.ts)
- [pages/regles/config/onglets.ts](../src/pages/regles/config/onglets.ts)
- [pages/regles/config/reflexes.ts](../src/pages/regles/config/reflexes.ts)
- [widgets/cadre-wiki/config/categories.ts](../src/widgets/cadre-wiki/config/categories.ts)
- [widgets/sections-article/config/registre.ts](../src/widgets/sections-article/config/registre.ts)

<a id="routeur-fichiers"></a>

### Routeur et routes paresseuses

- [app/router/fil-ariane.ts](../src/app/router/fil-ariane.ts)
- [app/router/index.ts](../src/app/router/index.ts)

<a id="script-setup-fichiers"></a>

### Composition API (`<script setup>`)

- [app/App.vue](../src/app/App.vue)
- [app/layouts/DefaultLayout.vue](../src/app/layouts/DefaultLayout.vue)
- [entities/article/ui/CarteArticle.vue](../src/entities/article/ui/CarteArticle.vue)
- [entities/article/ui/FicheArticle.vue](../src/entities/article/ui/FicheArticle.vue)
- [entities/article/ui/SommaireArticle.vue](../src/entities/article/ui/SommaireArticle.vue)
- [entities/aventurier/ui/ParcheminFiche.vue](../src/entities/aventurier/ui/ParcheminFiche.vue)
- [entities/monstre/ui/BlocStats.vue](../src/entities/monstre/ui/BlocStats.vue)
- [entities/monstre/ui/CarteMonstre.vue](../src/entities/monstre/ui/CarteMonstre.vue)
- [entities/objet/ui/TableObjets.vue](../src/entities/objet/ui/TableObjets.vue)
- [features/filtrer-articles/ui/FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue)
- [features/filtrer-bestiaire/ui/FiltresBestiaire.vue](../src/features/filtrer-bestiaire/ui/FiltresBestiaire.vue)
- [features/marquer-article/ui/BoutonMarquePage.vue](../src/features/marquer-article/ui/BoutonMarquePage.vue)
- [features/marquer-article/ui/ListeMarquePages.vue](../src/features/marquer-article/ui/ListeMarquePages.vue)
- [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue)
- [features/reveler-secret/ui/SecretRepliable.vue](../src/features/reveler-secret/ui/SecretRepliable.vue)
- [pages/accueil/ui/AccueilPage.vue](../src/pages/accueil/ui/AccueilPage.vue)
- [pages/aventurier/ui/AventurierPage.vue](../src/pages/aventurier/ui/AventurierPage.vue)
- [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue)
- [pages/aventurier/ui/creation/ActeAme.vue](../src/pages/aventurier/ui/creation/ActeAme.vue)
- [pages/aventurier/ui/creation/ActeCorps.vue](../src/pages/aventurier/ui/creation/ActeCorps.vue)
- [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue)
- [pages/aventurier/ui/creation/ActeSang.vue](../src/pages/aventurier/ui/creation/ActeSang.vue)
- [pages/aventurier/ui/creation/ActeVie.vue](../src/pages/aventurier/ui/creation/ActeVie.vue)
- [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue)
- [pages/aventurier/ui/fiche/BlocAttributs.vue](../src/pages/aventurier/ui/fiche/BlocAttributs.vue)
- [pages/aventurier/ui/fiche/BlocCapacites.vue](../src/pages/aventurier/ui/fiche/BlocCapacites.vue)
- [pages/aventurier/ui/fiche/BlocCarnet.vue](../src/pages/aventurier/ui/fiche/BlocCarnet.vue)
- [pages/aventurier/ui/fiche/BlocCorrections.vue](../src/pages/aventurier/ui/fiche/BlocCorrections.vue)
- [pages/aventurier/ui/fiche/BlocDons.vue](../src/pages/aventurier/ui/fiche/BlocDons.vue)
- [pages/aventurier/ui/fiche/BlocEnJeu.vue](../src/pages/aventurier/ui/fiche/BlocEnJeu.vue)
- [pages/aventurier/ui/fiche/BlocEquipement.vue](../src/pages/aventurier/ui/fiche/BlocEquipement.vue)
- [pages/aventurier/ui/fiche/BlocPression.vue](../src/pages/aventurier/ui/fiche/BlocPression.vue)
- [pages/aventurier/ui/fiche/BlocProgression.vue](../src/pages/aventurier/ui/fiche/BlocProgression.vue)
- [pages/aventurier/ui/fiche/BlocTete.vue](../src/pages/aventurier/ui/fiche/BlocTete.vue)
- [pages/aventurier/ui/fiche/FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue)
- [pages/bestiaire/ui/BestiairePage.vue](../src/pages/bestiaire/ui/BestiairePage.vue)
- [pages/bibliotheque/ui/BibliothequePage.vue](../src/pages/bibliotheque/ui/BibliothequePage.vue)
- [pages/builder/ui/BuilderPage.vue](../src/pages/builder/ui/BuilderPage.vue)
- [pages/livre/ui/LivrePage.vue](../src/pages/livre/ui/LivrePage.vue)
- [pages/monstre/ui/MonstrePage.vue](../src/pages/monstre/ui/MonstrePage.vue)
- [pages/objets/ui/ObjetsPage.vue](../src/pages/objets/ui/ObjetsPage.vue)
- [pages/outils-mj/ui/outils/MonstresOutil.vue](../src/pages/outils-mj/ui/outils/MonstresOutil.vue)
- [pages/outils-mj/ui/outils/RecompensesOutil.vue](../src/pages/outils-mj/ui/outils/RecompensesOutil.vue)
- [pages/outils-mj/ui/outils/RencontreOutil.vue](../src/pages/outils-mj/ui/outils/RencontreOutil.vue)
- [pages/outils-mj/ui/outils/SituationOutil.vue](../src/pages/outils-mj/ui/outils/SituationOutil.vue)
- [pages/outils-mj/ui/outils/TiragesOutil.vue](../src/pages/outils-mj/ui/outils/TiragesOutil.vue)
- [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue)
- [pages/premiere-partie/ui/PremierePartiePage.vue](../src/pages/premiere-partie/ui/PremierePartiePage.vue)
- [pages/regles/ui/AccueilRegles.vue](../src/pages/regles/ui/AccueilRegles.vue)
- [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue)
- [pages/regles/ui/onglets/CapacitesOnglet.vue](../src/pages/regles/ui/onglets/CapacitesOnglet.vue)
- [pages/regles/ui/onglets/CombatOnglet.vue](../src/pages/regles/ui/onglets/CombatOnglet.vue)
- [pages/regles/ui/onglets/CreationOnglet.vue](../src/pages/regles/ui/onglets/CreationOnglet.vue)
- [pages/regles/ui/onglets/EquipementOnglet.vue](../src/pages/regles/ui/onglets/EquipementOnglet.vue)
- [pages/regles/ui/onglets/FicheRecapOnglet.vue](../src/pages/regles/ui/onglets/FicheRecapOnglet.vue)
- [pages/regles/ui/onglets/PressionOnglet.vue](../src/pages/regles/ui/onglets/PressionOnglet.vue)
- [pages/regles/ui/onglets/ReglesMjOnglet.vue](../src/pages/regles/ui/onglets/ReglesMjOnglet.vue)
- [pages/regles/ui/RechercheRegles.vue](../src/pages/regles/ui/RechercheRegles.vue)
- [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue)
- [pages/regles/ui/TablePR.vue](../src/pages/regles/ui/TablePR.vue)
- [pages/wiki-accueil/ui/WikiAccueilPage.vue](../src/pages/wiki-accueil/ui/WikiAccueilPage.vue)
- [pages/wiki-article/ui/ArticlePage.vue](../src/pages/wiki-article/ui/ArticlePage.vue)
- [pages/wiki-categorie/ui/CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue)
- [shared/ui/BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue)
- [shared/ui/Puce.vue](../src/shared/ui/Puce.vue)
- [widgets/articles-lies/ui/ArticlesLies.vue](../src/widgets/articles-lies/ui/ArticlesLies.vue)
- [widgets/barre-navigation/ui/BarreNavigation.vue](../src/widgets/barre-navigation/ui/BarreNavigation.vue)
- [widgets/cadre-wiki/ui/FilAriane.vue](../src/widgets/cadre-wiki/ui/FilAriane.vue)
- [widgets/cadre-wiki/ui/MenuWiki.vue](../src/widgets/cadre-wiki/ui/MenuWiki.vue)
- [widgets/sections-article/ui/sections/SectionBanniere.vue](../src/widgets/sections-article/ui/sections/SectionBanniere.vue)
- [widgets/sections-article/ui/sections/SectionBanniereMj.vue](../src/widgets/sections-article/ui/sections/SectionBanniereMj.vue)
- [widgets/sections-article/ui/sections/SectionButin.vue](../src/widgets/sections-article/ui/sections/SectionButin.vue)
- [widgets/sections-article/ui/sections/SectionCaractere.vue](../src/widgets/sections-article/ui/sections/SectionCaractere.vue)
- [widgets/sections-article/ui/sections/SectionCartes.vue](../src/widgets/sections-article/ui/sections/SectionCartes.vue)
- [widgets/sections-article/ui/sections/SectionChiffres.vue](../src/widgets/sections-article/ui/sections/SectionChiffres.vue)
- [widgets/sections-article/ui/sections/SectionChronologie.vue](../src/widgets/sections-article/ui/sections/SectionChronologie.vue)
- [widgets/sections-article/ui/sections/SectionExergue.vue](../src/widgets/sections-article/ui/sections/SectionExergue.vue)
- [widgets/sections-article/ui/sections/SectionHierarchie.vue](../src/widgets/sections-article/ui/sections/SectionHierarchie.vue)
- [widgets/sections-article/ui/sections/SectionImage.vue](../src/widgets/sections-article/ui/sections/SectionImage.vue)
- [widgets/sections-article/ui/sections/SectionLieux.vue](../src/widgets/sections-article/ui/sections/SectionLieux.vue)
- [widgets/sections-article/ui/sections/SectionListe.vue](../src/widgets/sections-article/ui/sections/SectionListe.vue)
- [widgets/sections-article/ui/sections/SectionPolitique.vue](../src/widgets/sections-article/ui/sections/SectionPolitique.vue)
- [widgets/sections-article/ui/sections/SectionQuestions.vue](../src/widgets/sections-article/ui/sections/SectionQuestions.vue)
- [widgets/sections-article/ui/sections/SectionRelations.vue](../src/widgets/sections-article/ui/sections/SectionRelations.vue)
- [widgets/sections-article/ui/sections/SectionRenvoi.vue](../src/widgets/sections-article/ui/sections/SectionRenvoi.vue)
- [widgets/sections-article/ui/sections/SectionRetenir.vue](../src/widgets/sections-article/ui/sections/SectionRetenir.vue)
- [widgets/sections-article/ui/sections/SectionTexte.vue](../src/widgets/sections-article/ui/sections/SectionTexte.vue)
- [widgets/sections-article/ui/sections/SectionVersions.vue](../src/widgets/sections-article/ui/sections/SectionVersions.vue)
- [widgets/sections-article/ui/SectionsArticle.vue](../src/widgets/sections-article/ui/SectionsArticle.vue)

<a id="props-fichiers"></a>

### Props (données descendantes)

- [entities/article/ui/CarteArticle.vue](../src/entities/article/ui/CarteArticle.vue)
- [entities/article/ui/FicheArticle.vue](../src/entities/article/ui/FicheArticle.vue)
- [entities/article/ui/SommaireArticle.vue](../src/entities/article/ui/SommaireArticle.vue)
- [entities/aventurier/ui/ParcheminFiche.vue](../src/entities/aventurier/ui/ParcheminFiche.vue)
- [entities/monstre/ui/BlocStats.vue](../src/entities/monstre/ui/BlocStats.vue)
- [entities/monstre/ui/CarteMonstre.vue](../src/entities/monstre/ui/CarteMonstre.vue)
- [entities/objet/ui/TableObjets.vue](../src/entities/objet/ui/TableObjets.vue)
- [features/filtrer-articles/ui/FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue)
- [features/filtrer-bestiaire/ui/FiltresBestiaire.vue](../src/features/filtrer-bestiaire/ui/FiltresBestiaire.vue)
- [features/marquer-article/ui/BoutonMarquePage.vue](../src/features/marquer-article/ui/BoutonMarquePage.vue)
- [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue)
- [features/reveler-secret/ui/SecretRepliable.vue](../src/features/reveler-secret/ui/SecretRepliable.vue)
- [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue)
- [pages/aventurier/ui/creation/ActeAme.vue](../src/pages/aventurier/ui/creation/ActeAme.vue)
- [pages/aventurier/ui/creation/ActeCorps.vue](../src/pages/aventurier/ui/creation/ActeCorps.vue)
- [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue)
- [pages/aventurier/ui/creation/ActeSang.vue](../src/pages/aventurier/ui/creation/ActeSang.vue)
- [pages/aventurier/ui/creation/ActeVie.vue](../src/pages/aventurier/ui/creation/ActeVie.vue)
- [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue)
- [pages/aventurier/ui/fiche/BlocAttributs.vue](../src/pages/aventurier/ui/fiche/BlocAttributs.vue)
- [pages/aventurier/ui/fiche/BlocCapacites.vue](../src/pages/aventurier/ui/fiche/BlocCapacites.vue)
- [pages/aventurier/ui/fiche/BlocCarnet.vue](../src/pages/aventurier/ui/fiche/BlocCarnet.vue)
- [pages/aventurier/ui/fiche/BlocCorrections.vue](../src/pages/aventurier/ui/fiche/BlocCorrections.vue)
- [pages/aventurier/ui/fiche/BlocDons.vue](../src/pages/aventurier/ui/fiche/BlocDons.vue)
- [pages/aventurier/ui/fiche/BlocEnJeu.vue](../src/pages/aventurier/ui/fiche/BlocEnJeu.vue)
- [pages/aventurier/ui/fiche/BlocEquipement.vue](../src/pages/aventurier/ui/fiche/BlocEquipement.vue)
- [pages/aventurier/ui/fiche/BlocPression.vue](../src/pages/aventurier/ui/fiche/BlocPression.vue)
- [pages/aventurier/ui/fiche/BlocProgression.vue](../src/pages/aventurier/ui/fiche/BlocProgression.vue)
- [pages/aventurier/ui/fiche/BlocTete.vue](../src/pages/aventurier/ui/fiche/BlocTete.vue)
- [pages/aventurier/ui/fiche/FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue)
- [pages/regles/ui/AccueilRegles.vue](../src/pages/regles/ui/AccueilRegles.vue)
- [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue)
- [pages/regles/ui/RechercheRegles.vue](../src/pages/regles/ui/RechercheRegles.vue)
- [shared/ui/BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue)
- [shared/ui/Puce.vue](../src/shared/ui/Puce.vue)
- [widgets/articles-lies/ui/ArticlesLies.vue](../src/widgets/articles-lies/ui/ArticlesLies.vue)
- [widgets/sections-article/ui/sections/SectionBanniere.vue](../src/widgets/sections-article/ui/sections/SectionBanniere.vue)
- [widgets/sections-article/ui/sections/SectionBanniereMj.vue](../src/widgets/sections-article/ui/sections/SectionBanniereMj.vue)
- [widgets/sections-article/ui/sections/SectionButin.vue](../src/widgets/sections-article/ui/sections/SectionButin.vue)
- [widgets/sections-article/ui/sections/SectionCaractere.vue](../src/widgets/sections-article/ui/sections/SectionCaractere.vue)
- [widgets/sections-article/ui/sections/SectionCartes.vue](../src/widgets/sections-article/ui/sections/SectionCartes.vue)
- [widgets/sections-article/ui/sections/SectionChiffres.vue](../src/widgets/sections-article/ui/sections/SectionChiffres.vue)
- [widgets/sections-article/ui/sections/SectionChronologie.vue](../src/widgets/sections-article/ui/sections/SectionChronologie.vue)
- [widgets/sections-article/ui/sections/SectionExergue.vue](../src/widgets/sections-article/ui/sections/SectionExergue.vue)
- [widgets/sections-article/ui/sections/SectionHierarchie.vue](../src/widgets/sections-article/ui/sections/SectionHierarchie.vue)
- [widgets/sections-article/ui/sections/SectionImage.vue](../src/widgets/sections-article/ui/sections/SectionImage.vue)
- [widgets/sections-article/ui/sections/SectionLieux.vue](../src/widgets/sections-article/ui/sections/SectionLieux.vue)
- [widgets/sections-article/ui/sections/SectionListe.vue](../src/widgets/sections-article/ui/sections/SectionListe.vue)
- [widgets/sections-article/ui/sections/SectionPolitique.vue](../src/widgets/sections-article/ui/sections/SectionPolitique.vue)
- [widgets/sections-article/ui/sections/SectionQuestions.vue](../src/widgets/sections-article/ui/sections/SectionQuestions.vue)
- [widgets/sections-article/ui/sections/SectionRelations.vue](../src/widgets/sections-article/ui/sections/SectionRelations.vue)
- [widgets/sections-article/ui/sections/SectionRenvoi.vue](../src/widgets/sections-article/ui/sections/SectionRenvoi.vue)
- [widgets/sections-article/ui/sections/SectionRetenir.vue](../src/widgets/sections-article/ui/sections/SectionRetenir.vue)
- [widgets/sections-article/ui/sections/SectionTexte.vue](../src/widgets/sections-article/ui/sections/SectionTexte.vue)
- [widgets/sections-article/ui/sections/SectionVersions.vue](../src/widgets/sections-article/ui/sections/SectionVersions.vue)
- [widgets/sections-article/ui/SectionsArticle.vue](../src/widgets/sections-article/ui/SectionsArticle.vue)

<a id="evenements-fichiers"></a>

### Événements émis (remontée)

- [features/filtrer-articles/ui/FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue)
- [features/filtrer-bestiaire/ui/FiltresBestiaire.vue](../src/features/filtrer-bestiaire/ui/FiltresBestiaire.vue)
- [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue)
- [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue)
- [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue)
- [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue)

<a id="v-model-composant-fichiers"></a>

### v-model sur un composant

- [features/filtrer-articles/ui/FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue)
- [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue)
- [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue)

<a id="slot-fichiers"></a>

### Slots (contenu injecté)

- [app/layouts/DefaultLayout.vue](../src/app/layouts/DefaultLayout.vue)
- [features/reveler-secret/ui/SecretRepliable.vue](../src/features/reveler-secret/ui/SecretRepliable.vue)
- [shared/ui/BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue)
- [shared/ui/Puce.vue](../src/shared/ui/Puce.vue)

<a id="composant-dynamique-fichiers"></a>

### Composant dynamique / registre

- [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue)
- [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue)
- [shared/ui/BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue)
- [widgets/sections-article/ui/SectionsArticle.vue](../src/widgets/sections-article/ui/SectionsArticle.vue)

<a id="conteneur-fichiers"></a>

### Conteneur (smart component)

- [app/App.vue](../src/app/App.vue)
- [features/marquer-article/ui/BoutonMarquePage.vue](../src/features/marquer-article/ui/BoutonMarquePage.vue)
- [features/marquer-article/ui/ListeMarquePages.vue](../src/features/marquer-article/ui/ListeMarquePages.vue)
- [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue)
- [features/reveler-secret/ui/SecretRepliable.vue](../src/features/reveler-secret/ui/SecretRepliable.vue)
- [pages/aventurier/ui/creation/ActeSang.vue](../src/pages/aventurier/ui/creation/ActeSang.vue)
- [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue)
- [pages/aventurier/ui/fiche/BlocProgression.vue](../src/pages/aventurier/ui/fiche/BlocProgression.vue)
- [pages/aventurier/ui/fiche/FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue)
- [pages/outils-mj/ui/outils/MonstresOutil.vue](../src/pages/outils-mj/ui/outils/MonstresOutil.vue)
- [pages/outils-mj/ui/outils/RecompensesOutil.vue](../src/pages/outils-mj/ui/outils/RecompensesOutil.vue)
- [pages/outils-mj/ui/outils/RencontreOutil.vue](../src/pages/outils-mj/ui/outils/RencontreOutil.vue)
- [pages/outils-mj/ui/outils/SituationOutil.vue](../src/pages/outils-mj/ui/outils/SituationOutil.vue)
- [pages/outils-mj/ui/outils/TiragesOutil.vue](../src/pages/outils-mj/ui/outils/TiragesOutil.vue)
- [pages/regles/ui/onglets/CapacitesOnglet.vue](../src/pages/regles/ui/onglets/CapacitesOnglet.vue)
- [pages/regles/ui/RechercheRegles.vue](../src/pages/regles/ui/RechercheRegles.vue)
- [widgets/barre-navigation/ui/BarreNavigation.vue](../src/widgets/barre-navigation/ui/BarreNavigation.vue)
- [widgets/cadre-wiki/ui/FilAriane.vue](../src/widgets/cadre-wiki/ui/FilAriane.vue)
- [widgets/cadre-wiki/ui/MenuWiki.vue](../src/widgets/cadre-wiki/ui/MenuWiki.vue)

<a id="presentation-fichiers"></a>

### Présentation (dumb component)

- [entities/article/ui/CarteArticle.vue](../src/entities/article/ui/CarteArticle.vue)
- [entities/article/ui/FicheArticle.vue](../src/entities/article/ui/FicheArticle.vue)
- [entities/article/ui/SommaireArticle.vue](../src/entities/article/ui/SommaireArticle.vue)
- [entities/aventurier/ui/ParcheminFiche.vue](../src/entities/aventurier/ui/ParcheminFiche.vue)
- [entities/monstre/ui/BlocStats.vue](../src/entities/monstre/ui/BlocStats.vue)
- [entities/monstre/ui/CarteMonstre.vue](../src/entities/monstre/ui/CarteMonstre.vue)
- [entities/objet/ui/TableObjets.vue](../src/entities/objet/ui/TableObjets.vue)
- [features/filtrer-articles/ui/FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue)
- [features/filtrer-bestiaire/ui/FiltresBestiaire.vue](../src/features/filtrer-bestiaire/ui/FiltresBestiaire.vue)
- [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue)
- [pages/aventurier/ui/creation/ActeAme.vue](../src/pages/aventurier/ui/creation/ActeAme.vue)
- [pages/aventurier/ui/creation/ActeCorps.vue](../src/pages/aventurier/ui/creation/ActeCorps.vue)
- [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue)
- [pages/aventurier/ui/creation/ActeVie.vue](../src/pages/aventurier/ui/creation/ActeVie.vue)
- [pages/aventurier/ui/fiche/BlocAttributs.vue](../src/pages/aventurier/ui/fiche/BlocAttributs.vue)
- [pages/aventurier/ui/fiche/BlocCapacites.vue](../src/pages/aventurier/ui/fiche/BlocCapacites.vue)
- [pages/aventurier/ui/fiche/BlocCarnet.vue](../src/pages/aventurier/ui/fiche/BlocCarnet.vue)
- [pages/aventurier/ui/fiche/BlocCorrections.vue](../src/pages/aventurier/ui/fiche/BlocCorrections.vue)
- [pages/aventurier/ui/fiche/BlocDons.vue](../src/pages/aventurier/ui/fiche/BlocDons.vue)
- [pages/aventurier/ui/fiche/BlocEnJeu.vue](../src/pages/aventurier/ui/fiche/BlocEnJeu.vue)
- [pages/aventurier/ui/fiche/BlocEquipement.vue](../src/pages/aventurier/ui/fiche/BlocEquipement.vue)
- [pages/aventurier/ui/fiche/BlocPression.vue](../src/pages/aventurier/ui/fiche/BlocPression.vue)
- [pages/aventurier/ui/fiche/BlocTete.vue](../src/pages/aventurier/ui/fiche/BlocTete.vue)
- [pages/regles/ui/AccueilRegles.vue](../src/pages/regles/ui/AccueilRegles.vue)
- [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue)
- [pages/regles/ui/onglets/CombatOnglet.vue](../src/pages/regles/ui/onglets/CombatOnglet.vue)
- [pages/regles/ui/onglets/CorruptionOnglet.vue](../src/pages/regles/ui/onglets/CorruptionOnglet.vue)
- [pages/regles/ui/onglets/CreationOnglet.vue](../src/pages/regles/ui/onglets/CreationOnglet.vue)
- [pages/regles/ui/onglets/EquipementOnglet.vue](../src/pages/regles/ui/onglets/EquipementOnglet.vue)
- [pages/regles/ui/onglets/FicheRecapOnglet.vue](../src/pages/regles/ui/onglets/FicheRecapOnglet.vue)
- [pages/regles/ui/onglets/MoteurOnglet.vue](../src/pages/regles/ui/onglets/MoteurOnglet.vue)
- [pages/regles/ui/onglets/PressionOnglet.vue](../src/pages/regles/ui/onglets/PressionOnglet.vue)
- [pages/regles/ui/onglets/ReglesMjOnglet.vue](../src/pages/regles/ui/onglets/ReglesMjOnglet.vue)
- [pages/regles/ui/TablePR.vue](../src/pages/regles/ui/TablePR.vue)
- [shared/ui/BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue)
- [shared/ui/Fleuron.vue](../src/shared/ui/Fleuron.vue)
- [shared/ui/Puce.vue](../src/shared/ui/Puce.vue)
- [widgets/articles-lies/ui/ArticlesLies.vue](../src/widgets/articles-lies/ui/ArticlesLies.vue)
- [widgets/sections-article/ui/sections/SectionBanniere.vue](../src/widgets/sections-article/ui/sections/SectionBanniere.vue)
- [widgets/sections-article/ui/sections/SectionBanniereMj.vue](../src/widgets/sections-article/ui/sections/SectionBanniereMj.vue)
- [widgets/sections-article/ui/sections/SectionButin.vue](../src/widgets/sections-article/ui/sections/SectionButin.vue)
- [widgets/sections-article/ui/sections/SectionCaractere.vue](../src/widgets/sections-article/ui/sections/SectionCaractere.vue)
- [widgets/sections-article/ui/sections/SectionCartes.vue](../src/widgets/sections-article/ui/sections/SectionCartes.vue)
- [widgets/sections-article/ui/sections/SectionChiffres.vue](../src/widgets/sections-article/ui/sections/SectionChiffres.vue)
- [widgets/sections-article/ui/sections/SectionChronologie.vue](../src/widgets/sections-article/ui/sections/SectionChronologie.vue)
- [widgets/sections-article/ui/sections/SectionExergue.vue](../src/widgets/sections-article/ui/sections/SectionExergue.vue)
- [widgets/sections-article/ui/sections/SectionHierarchie.vue](../src/widgets/sections-article/ui/sections/SectionHierarchie.vue)
- [widgets/sections-article/ui/sections/SectionImage.vue](../src/widgets/sections-article/ui/sections/SectionImage.vue)
- [widgets/sections-article/ui/sections/SectionLieux.vue](../src/widgets/sections-article/ui/sections/SectionLieux.vue)
- [widgets/sections-article/ui/sections/SectionListe.vue](../src/widgets/sections-article/ui/sections/SectionListe.vue)
- [widgets/sections-article/ui/sections/SectionPolitique.vue](../src/widgets/sections-article/ui/sections/SectionPolitique.vue)
- [widgets/sections-article/ui/sections/SectionQuestions.vue](../src/widgets/sections-article/ui/sections/SectionQuestions.vue)
- [widgets/sections-article/ui/sections/SectionRelations.vue](../src/widgets/sections-article/ui/sections/SectionRelations.vue)
- [widgets/sections-article/ui/sections/SectionRenvoi.vue](../src/widgets/sections-article/ui/sections/SectionRenvoi.vue)
- [widgets/sections-article/ui/sections/SectionRetenir.vue](../src/widgets/sections-article/ui/sections/SectionRetenir.vue)
- [widgets/sections-article/ui/sections/SectionTexte.vue](../src/widgets/sections-article/ui/sections/SectionTexte.vue)
- [widgets/sections-article/ui/sections/SectionVersions.vue](../src/widgets/sections-article/ui/sections/SectionVersions.vue)
- [widgets/sections-article/ui/SectionsArticle.vue](../src/widgets/sections-article/ui/SectionsArticle.vue)

<a id="computed-fichiers"></a>

### Valeurs calculées (computed)

- [entities/article/ui/SommaireArticle.vue](../src/entities/article/ui/SommaireArticle.vue)
- [entities/aventurier/api/aventuriers.ts](../src/entities/aventurier/api/aventuriers.ts)
- [entities/aventurier/ui/ParcheminFiche.vue](../src/entities/aventurier/ui/ParcheminFiche.vue)
- [entities/monstre/ui/BlocStats.vue](../src/entities/monstre/ui/BlocStats.vue)
- [entities/objet/ui/TableObjets.vue](../src/entities/objet/ui/TableObjets.vue)
- [features/filtrer-bestiaire/model/useFiltresBestiaire.ts](../src/features/filtrer-bestiaire/model/useFiltresBestiaire.ts)
- [features/marquer-article/api/marquePages.ts](../src/features/marquer-article/api/marquePages.ts)
- [features/marquer-article/ui/BoutonMarquePage.vue](../src/features/marquer-article/ui/BoutonMarquePage.vue)
- [features/marquer-article/ui/ListeMarquePages.vue](../src/features/marquer-article/ui/ListeMarquePages.vue)
- [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue)
- [pages/aventurier/ui/AventurierPage.vue](../src/pages/aventurier/ui/AventurierPage.vue)
- [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue)
- [pages/aventurier/ui/creation/ActeAme.vue](../src/pages/aventurier/ui/creation/ActeAme.vue)
- [pages/aventurier/ui/creation/ActeCorps.vue](../src/pages/aventurier/ui/creation/ActeCorps.vue)
- [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue)
- [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue)
- [pages/aventurier/ui/fiche/BlocAttributs.vue](../src/pages/aventurier/ui/fiche/BlocAttributs.vue)
- [pages/aventurier/ui/fiche/BlocCapacites.vue](../src/pages/aventurier/ui/fiche/BlocCapacites.vue)
- [pages/aventurier/ui/fiche/BlocEnJeu.vue](../src/pages/aventurier/ui/fiche/BlocEnJeu.vue)
- [pages/aventurier/ui/fiche/BlocPression.vue](../src/pages/aventurier/ui/fiche/BlocPression.vue)
- [pages/aventurier/ui/fiche/BlocProgression.vue](../src/pages/aventurier/ui/fiche/BlocProgression.vue)
- [pages/livre/ui/LivrePage.vue](../src/pages/livre/ui/LivrePage.vue)
- [pages/monstre/ui/MonstrePage.vue](../src/pages/monstre/ui/MonstrePage.vue)
- [pages/objets/ui/ObjetsPage.vue](../src/pages/objets/ui/ObjetsPage.vue)
- [pages/outils-mj/model/rencontre.ts](../src/pages/outils-mj/model/rencontre.ts)
- [pages/outils-mj/ui/outils/MonstresOutil.vue](../src/pages/outils-mj/ui/outils/MonstresOutil.vue)
- [pages/outils-mj/ui/outils/RecompensesOutil.vue](../src/pages/outils-mj/ui/outils/RecompensesOutil.vue)
- [pages/outils-mj/ui/outils/RencontreOutil.vue](../src/pages/outils-mj/ui/outils/RencontreOutil.vue)
- [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue)
- [pages/regles/ui/onglets/CapacitesOnglet.vue](../src/pages/regles/ui/onglets/CapacitesOnglet.vue)
- [pages/regles/ui/onglets/ReglesMjOnglet.vue](../src/pages/regles/ui/onglets/ReglesMjOnglet.vue)
- [pages/regles/ui/RechercheRegles.vue](../src/pages/regles/ui/RechercheRegles.vue)
- [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue)
- [pages/wiki-article/ui/ArticlePage.vue](../src/pages/wiki-article/ui/ArticlePage.vue)
- [pages/wiki-categorie/ui/CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue)
- [shared/lib/useOngletUrl.ts](../src/shared/lib/useOngletUrl.ts)
- [widgets/articles-lies/ui/ArticlesLies.vue](../src/widgets/articles-lies/ui/ArticlesLies.vue)
- [widgets/barre-navigation/ui/BarreNavigation.vue](../src/widgets/barre-navigation/ui/BarreNavigation.vue)
- [widgets/cadre-wiki/ui/FilAriane.vue](../src/widgets/cadre-wiki/ui/FilAriane.vue)
- [widgets/cadre-wiki/ui/MenuWiki.vue](../src/widgets/cadre-wiki/ui/MenuWiki.vue)

<a id="watch-fichiers"></a>

### Observateurs (watch)

- [app/App.vue](../src/app/App.vue)
- [features/filtrer-bestiaire/model/useFiltresBestiaire.ts](../src/features/filtrer-bestiaire/model/useFiltresBestiaire.ts)
- [features/marquer-article/ui/ListeMarquePages.vue](../src/features/marquer-article/ui/ListeMarquePages.vue)
- [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue)
- [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue)
- [pages/aventurier/ui/fiche/FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue)
- [pages/livre/ui/LivrePage.vue](../src/pages/livre/ui/LivrePage.vue)
- [pages/monstre/ui/MonstrePage.vue](../src/pages/monstre/ui/MonstrePage.vue)
- [pages/objets/ui/ObjetsPage.vue](../src/pages/objets/ui/ObjetsPage.vue)
- [pages/outils-mj/ui/outils/RecompensesOutil.vue](../src/pages/outils-mj/ui/outils/RecompensesOutil.vue)
- [pages/outils-mj/ui/outils/RencontreOutil.vue](../src/pages/outils-mj/ui/outils/RencontreOutil.vue)
- [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue)
- [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue)
- [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue)
- [pages/wiki-article/ui/ArticlePage.vue](../src/pages/wiki-article/ui/ArticlePage.vue)
- [pages/wiki-categorie/ui/CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue)
- [shared/lib/useNavbar.ts](../src/shared/lib/useNavbar.ts)
- [widgets/barre-navigation/ui/BarreNavigation.vue](../src/widgets/barre-navigation/ui/BarreNavigation.vue)

<a id="cycle-de-vie-fichiers"></a>

### Hooks de cycle de vie

- [features/marquer-article/ui/ListeMarquePages.vue](../src/features/marquer-article/ui/ListeMarquePages.vue)
- [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue)
- [pages/livre/ui/LivrePage.vue](../src/pages/livre/ui/LivrePage.vue)
- [pages/monstre/ui/MonstrePage.vue](../src/pages/monstre/ui/MonstrePage.vue)
- [pages/objets/ui/ObjetsPage.vue](../src/pages/objets/ui/ObjetsPage.vue)
- [pages/outils-mj/ui/outils/RencontreOutil.vue](../src/pages/outils-mj/ui/outils/RencontreOutil.vue)
- [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue)
- [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue)
- [pages/regles/ui/onglets/CapacitesOnglet.vue](../src/pages/regles/ui/onglets/CapacitesOnglet.vue)
- [pages/regles/ui/RechercheRegles.vue](../src/pages/regles/ui/RechercheRegles.vue)
- [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue)
- [pages/wiki-article/ui/ArticlePage.vue](../src/pages/wiki-article/ui/ArticlePage.vue)
- [widgets/barre-navigation/ui/BarreNavigation.vue](../src/widgets/barre-navigation/ui/BarreNavigation.vue)

<a id="composable-fichiers"></a>

### Composable (useXxx)

- [entities/aventurier/api/aventuriers.ts](../src/entities/aventurier/api/aventuriers.ts)
- [entities/seance/api/seance.ts](../src/entities/seance/api/seance.ts)
- [features/filtrer-bestiaire/model/useFiltresBestiaire.ts](../src/features/filtrer-bestiaire/model/useFiltresBestiaire.ts)
- [features/marquer-article/api/marquePages.ts](../src/features/marquer-article/api/marquePages.ts)
- [pages/outils-mj/model/rencontre.ts](../src/pages/outils-mj/model/rencontre.ts)
- [shared/lib/useNavbar.ts](../src/shared/lib/useNavbar.ts)
- [shared/lib/useOngletUrl.ts](../src/shared/lib/useOngletUrl.ts)

<a id="etat-partage-fichiers"></a>

### État partagé au niveau du module

- [entities/aventurier/api/aventuriers.ts](../src/entities/aventurier/api/aventuriers.ts)
- [entities/seance/api/seance.ts](../src/entities/seance/api/seance.ts)
- [features/marquer-article/api/marquePages.ts](../src/features/marquer-article/api/marquePages.ts)
- [features/rechercher-article/model/recherche.ts](../src/features/rechercher-article/model/recherche.ts)
- [features/reveler-secret/api/secretsReveles.ts](../src/features/reveler-secret/api/secretsReveles.ts)
- [features/suivre-lecture/api/articlesLus.ts](../src/features/suivre-lecture/api/articlesLus.ts)
- [shared/lib/useNavbar.ts](../src/shared/lib/useNavbar.ts)

<a id="persistance-fichiers"></a>

### Adaptateur de persistance (localStorage)

- [entities/aventurier/api/aventuriers.ts](../src/entities/aventurier/api/aventuriers.ts)
- [entities/seance/api/seance.ts](../src/entities/seance/api/seance.ts)
- [features/marquer-article/api/marquePages.ts](../src/features/marquer-article/api/marquePages.ts)
- [features/reveler-secret/api/secretsReveles.ts](../src/features/reveler-secret/api/secretsReveles.ts)
- [features/suivre-lecture/api/articlesLus.ts](../src/features/suivre-lecture/api/articlesLus.ts)
- [pages/regles/ui/onglets/CapacitesOnglet.vue](../src/pages/regles/ui/onglets/CapacitesOnglet.vue)

<a id="depot-fichiers"></a>

### Dépôt de données (repository)

- [entities/article/api/articles.ts](../src/entities/article/api/articles.ts)
- [entities/aventurier/api/pretires.ts](../src/entities/aventurier/api/pretires.ts)
- [entities/livre/api/livres.ts](../src/entities/livre/api/livres.ts)
- [entities/monstre/api/monstres.ts](../src/entities/monstre/api/monstres.ts)
- [entities/objet/api/objets.ts](../src/entities/objet/api/objets.ts)

<a id="logique-pure-fichiers"></a>

### Logique pure (fonctions sans Vue)

- [entities/article/lib/glossaire.ts](../src/entities/article/lib/glossaire.ts)
- [entities/article/lib/lienArticle.ts](../src/entities/article/lib/lienArticle.ts)
- [entities/aventurier/lib/calculs.ts](../src/entities/aventurier/lib/calculs.ts)
- [entities/aventurier/lib/normaliser.ts](../src/entities/aventurier/lib/normaliser.ts)
- [entities/aventurier/model/types.ts](../src/entities/aventurier/model/types.ts)
- [entities/monstre/lib/stats.ts](../src/entities/monstre/lib/stats.ts)
- [entities/objet/lib/objets.ts](../src/entities/objet/lib/objets.ts)
- [entities/regle/lib/fiche.ts](../src/entities/regle/lib/fiche.ts)
- [entities/regle/lib/pression.ts](../src/entities/regle/lib/pression.ts)
- [entities/rencontre/lib/butin.ts](../src/entities/rencontre/lib/butin.ts)
- [entities/rencontre/lib/rencontre.ts](../src/entities/rencontre/lib/rencontre.ts)
- [entities/seance/lib/seance.ts](../src/entities/seance/lib/seance.ts)
- [features/creer-aventurier/lib/creation.ts](../src/features/creer-aventurier/lib/creation.ts)
- [features/faire-evoluer-aventurier/lib/suivi.ts](../src/features/faire-evoluer-aventurier/lib/suivi.ts)
- [features/filtrer-bestiaire/config/champs.ts](../src/features/filtrer-bestiaire/config/champs.ts)
- [features/filtrer-bestiaire/lib/filtres.ts](../src/features/filtrer-bestiaire/lib/filtres.ts)
- [pages/aventurier/lib/format-nombre.ts](../src/pages/aventurier/lib/format-nombre.ts)
- [pages/premiere-partie/config/guide.ts](../src/pages/premiere-partie/config/guide.ts)
- [pages/regles/config/reflexes.ts](../src/pages/regles/config/reflexes.ts)
- [pages/regles/lib/sections.ts](../src/pages/regles/lib/sections.ts)
- [shared/lib/images.ts](../src/shared/lib/images.ts)
- [widgets/cadre-wiki/config/categories.ts](../src/widgets/cadre-wiki/config/categories.ts)
- [widgets/sections-article/lib/figures.ts](../src/widgets/sections-article/lib/figures.ts)
- [widgets/sections-article/lib/paragraphes.ts](../src/widgets/sections-article/lib/paragraphes.ts)

## Patterns par fichier

### app — démarrage, routeur, layouts

| Fichier | Patterns |
|---|---|
| [app/App.vue](../src/app/App.vue) | Composition API (`<script setup>`), Conteneur (smart component), Observateurs (watch) |
| [app/layouts/DefaultLayout.vue](../src/app/layouts/DefaultLayout.vue) | Layout, Composition API (`<script setup>`), Slots (contenu injecté) |
| [app/main.ts](../src/app/main.ts) | — |
| [app/router/fil-ariane.ts](../src/app/router/fil-ariane.ts) | Routeur et routes paresseuses |
| [app/router/index.ts](../src/app/router/index.ts) | Routeur et routes paresseuses |

### pages — une tranche par route

| Fichier | Patterns |
|---|---|
| [pages/accueil/index.ts](../src/pages/accueil/index.ts) | API publique (index.ts) |
| [pages/accueil/ui/AccueilPage.vue](../src/pages/accueil/ui/AccueilPage.vue) | Page (composant de route), Composition API (`<script setup>`) |
| [pages/aventurier/index.ts](../src/pages/aventurier/index.ts) | API publique (index.ts) |
| [pages/aventurier/lib/format-nombre.ts](../src/pages/aventurier/lib/format-nombre.ts) | Logique pure (fonctions sans Vue) |
| [pages/aventurier/ui/AventurierPage.vue](../src/pages/aventurier/ui/AventurierPage.vue) | Page (composant de route), Composition API (`<script setup>`), Valeurs calculées (computed) |
| [pages/aventurier/ui/creation/ActeAcier.vue](../src/pages/aventurier/ui/creation/ActeAcier.vue) | Composition API (`<script setup>`), Props (données descendantes), Événements émis (remontée), v-model sur un composant, Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/creation/ActeAme.vue](../src/pages/aventurier/ui/creation/ActeAme.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/creation/ActeCorps.vue](../src/pages/aventurier/ui/creation/ActeCorps.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/creation/ActePasse.vue](../src/pages/aventurier/ui/creation/ActePasse.vue) | Composition API (`<script setup>`), Props (données descendantes), Événements émis (remontée), v-model sur un composant, Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/creation/ActeSang.vue](../src/pages/aventurier/ui/creation/ActeSang.vue) | Composition API (`<script setup>`), Props (données descendantes), Conteneur (smart component) |
| [pages/aventurier/ui/creation/ActeVie.vue](../src/pages/aventurier/ui/creation/ActeVie.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/aventurier/ui/creation/CreationAventurier.vue](../src/pages/aventurier/ui/creation/CreationAventurier.vue) | Composition API (`<script setup>`), Props (données descendantes), Événements émis (remontée), Conteneur (smart component), Valeurs calculées (computed), Observateurs (watch) |
| [pages/aventurier/ui/fiche/BlocAttributs.vue](../src/pages/aventurier/ui/fiche/BlocAttributs.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/fiche/BlocCapacites.vue](../src/pages/aventurier/ui/fiche/BlocCapacites.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/fiche/BlocCarnet.vue](../src/pages/aventurier/ui/fiche/BlocCarnet.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/aventurier/ui/fiche/BlocCorrections.vue](../src/pages/aventurier/ui/fiche/BlocCorrections.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/aventurier/ui/fiche/BlocDons.vue](../src/pages/aventurier/ui/fiche/BlocDons.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/aventurier/ui/fiche/BlocEnJeu.vue](../src/pages/aventurier/ui/fiche/BlocEnJeu.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/fiche/BlocEquipement.vue](../src/pages/aventurier/ui/fiche/BlocEquipement.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/aventurier/ui/fiche/BlocPression.vue](../src/pages/aventurier/ui/fiche/BlocPression.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/aventurier/ui/fiche/BlocProgression.vue](../src/pages/aventurier/ui/fiche/BlocProgression.vue) | Composition API (`<script setup>`), Props (données descendantes), Conteneur (smart component), Valeurs calculées (computed) |
| [pages/aventurier/ui/fiche/BlocTete.vue](../src/pages/aventurier/ui/fiche/BlocTete.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/aventurier/ui/fiche/FicheVivante.vue](../src/pages/aventurier/ui/fiche/FicheVivante.vue) | Composition API (`<script setup>`), Props (données descendantes), Conteneur (smart component), Observateurs (watch) |
| [pages/bestiaire/index.ts](../src/pages/bestiaire/index.ts) | API publique (index.ts) |
| [pages/bestiaire/ui/BestiairePage.vue](../src/pages/bestiaire/ui/BestiairePage.vue) | Page (composant de route), Composition API (`<script setup>`) |
| [pages/bibliotheque/index.ts](../src/pages/bibliotheque/index.ts) | API publique (index.ts) |
| [pages/bibliotheque/ui/BibliothequePage.vue](../src/pages/bibliotheque/ui/BibliothequePage.vue) | Page (composant de route), Composition API (`<script setup>`) |
| [pages/builder/index.ts](../src/pages/builder/index.ts) | API publique (index.ts) |
| [pages/builder/ui/BuilderPage.vue](../src/pages/builder/ui/BuilderPage.vue) | Page (composant de route), Composition API (`<script setup>`) |
| [pages/livre/index.ts](../src/pages/livre/index.ts) | API publique (index.ts) |
| [pages/livre/ui/LivrePage.vue](../src/pages/livre/ui/LivrePage.vue) | Page (composant de route), Composition API (`<script setup>`), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/monstre/index.ts](../src/pages/monstre/index.ts) | API publique (index.ts) |
| [pages/monstre/ui/MonstrePage.vue](../src/pages/monstre/ui/MonstrePage.vue) | Page (composant de route), Composition API (`<script setup>`), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/objets/index.ts](../src/pages/objets/index.ts) | API publique (index.ts) |
| [pages/objets/ui/ObjetsPage.vue](../src/pages/objets/ui/ObjetsPage.vue) | Page (composant de route), Composition API (`<script setup>`), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/outils-mj/config/outils.ts](../src/pages/outils-mj/config/outils.ts) | Configuration déclarative |
| [pages/outils-mj/index.ts](../src/pages/outils-mj/index.ts) | API publique (index.ts) |
| [pages/outils-mj/model/rencontre.ts](../src/pages/outils-mj/model/rencontre.ts) | Valeurs calculées (computed), Composable (useXxx) |
| [pages/outils-mj/ui/outils/MonstresOutil.vue](../src/pages/outils-mj/ui/outils/MonstresOutil.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed) |
| [pages/outils-mj/ui/outils/RecompensesOutil.vue](../src/pages/outils-mj/ui/outils/RecompensesOutil.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed), Observateurs (watch) |
| [pages/outils-mj/ui/outils/RencontreOutil.vue](../src/pages/outils-mj/ui/outils/RencontreOutil.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/outils-mj/ui/outils/SituationOutil.vue](../src/pages/outils-mj/ui/outils/SituationOutil.vue) | Composition API (`<script setup>`), Conteneur (smart component) |
| [pages/outils-mj/ui/outils/TiragesOutil.vue](../src/pages/outils-mj/ui/outils/TiragesOutil.vue) | Composition API (`<script setup>`), Conteneur (smart component) |
| [pages/outils-mj/ui/OutilsMjPage.vue](../src/pages/outils-mj/ui/OutilsMjPage.vue) | Page (composant de route), Composition API (`<script setup>`), Composant dynamique / registre, Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/premiere-partie/config/guide.ts](../src/pages/premiere-partie/config/guide.ts) | Configuration déclarative, Logique pure (fonctions sans Vue) |
| [pages/premiere-partie/index.ts](../src/pages/premiere-partie/index.ts) | API publique (index.ts) |
| [pages/premiere-partie/ui/PremierePartiePage.vue](../src/pages/premiere-partie/ui/PremierePartiePage.vue) | Page (composant de route), Composition API (`<script setup>`) |
| [pages/regles/config/onglets.ts](../src/pages/regles/config/onglets.ts) | Configuration déclarative |
| [pages/regles/config/reflexes.ts](../src/pages/regles/config/reflexes.ts) | Configuration déclarative, Logique pure (fonctions sans Vue) |
| [pages/regles/index.ts](../src/pages/regles/index.ts) | API publique (index.ts) |
| [pages/regles/lib/sections.ts](../src/pages/regles/lib/sections.ts) | Logique pure (fonctions sans Vue) |
| [pages/regles/ui/AccueilRegles.vue](../src/pages/regles/ui/AccueilRegles.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [pages/regles/ui/BarreOnglets.vue](../src/pages/regles/ui/BarreOnglets.vue) | Composition API (`<script setup>`), Props (données descendantes), Événements émis (remontée), Présentation (dumb component), Observateurs (watch), Hooks de cycle de vie |
| [pages/regles/ui/onglets/CapacitesOnglet.vue](../src/pages/regles/ui/onglets/CapacitesOnglet.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed), Hooks de cycle de vie, Adaptateur de persistance (localStorage) |
| [pages/regles/ui/onglets/CombatOnglet.vue](../src/pages/regles/ui/onglets/CombatOnglet.vue) | Composition API (`<script setup>`), Présentation (dumb component) |
| [pages/regles/ui/onglets/CorruptionOnglet.vue](../src/pages/regles/ui/onglets/CorruptionOnglet.vue) | Présentation (dumb component) |
| [pages/regles/ui/onglets/CreationOnglet.vue](../src/pages/regles/ui/onglets/CreationOnglet.vue) | Composition API (`<script setup>`), Présentation (dumb component) |
| [pages/regles/ui/onglets/EquipementOnglet.vue](../src/pages/regles/ui/onglets/EquipementOnglet.vue) | Composition API (`<script setup>`), Présentation (dumb component) |
| [pages/regles/ui/onglets/FicheRecapOnglet.vue](../src/pages/regles/ui/onglets/FicheRecapOnglet.vue) | Composition API (`<script setup>`), Présentation (dumb component) |
| [pages/regles/ui/onglets/MoteurOnglet.vue](../src/pages/regles/ui/onglets/MoteurOnglet.vue) | Présentation (dumb component) |
| [pages/regles/ui/onglets/PressionOnglet.vue](../src/pages/regles/ui/onglets/PressionOnglet.vue) | Composition API (`<script setup>`), Présentation (dumb component) |
| [pages/regles/ui/onglets/ReglesMjOnglet.vue](../src/pages/regles/ui/onglets/ReglesMjOnglet.vue) | Composition API (`<script setup>`), Présentation (dumb component), Valeurs calculées (computed) |
| [pages/regles/ui/RechercheRegles.vue](../src/pages/regles/ui/RechercheRegles.vue) | Composition API (`<script setup>`), Props (données descendantes), Conteneur (smart component), Valeurs calculées (computed), Hooks de cycle de vie |
| [pages/regles/ui/ReglesPage.vue](../src/pages/regles/ui/ReglesPage.vue) | Page (composant de route), Composition API (`<script setup>`), Composant dynamique / registre, Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/regles/ui/TablePR.vue](../src/pages/regles/ui/TablePR.vue) | Composition API (`<script setup>`), Présentation (dumb component) |
| [pages/wiki-accueil/index.ts](../src/pages/wiki-accueil/index.ts) | API publique (index.ts) |
| [pages/wiki-accueil/ui/WikiAccueilPage.vue](../src/pages/wiki-accueil/ui/WikiAccueilPage.vue) | Page (composant de route), Composition API (`<script setup>`) |
| [pages/wiki-article/index.ts](../src/pages/wiki-article/index.ts) | API publique (index.ts) |
| [pages/wiki-article/ui/ArticlePage.vue](../src/pages/wiki-article/ui/ArticlePage.vue) | Page (composant de route), Composition API (`<script setup>`), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [pages/wiki-categorie/index.ts](../src/pages/wiki-categorie/index.ts) | API publique (index.ts) |
| [pages/wiki-categorie/ui/CategoriePage.vue](../src/pages/wiki-categorie/ui/CategoriePage.vue) | Page (composant de route), Composition API (`<script setup>`), Valeurs calculées (computed), Observateurs (watch) |

### widgets — blocs réutilisés par plusieurs pages

| Fichier | Patterns |
|---|---|
| [widgets/articles-lies/index.ts](../src/widgets/articles-lies/index.ts) | API publique (index.ts) |
| [widgets/articles-lies/ui/ArticlesLies.vue](../src/widgets/articles-lies/ui/ArticlesLies.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [widgets/barre-navigation/index.ts](../src/widgets/barre-navigation/index.ts) | API publique (index.ts) |
| [widgets/barre-navigation/ui/BarreNavigation.vue](../src/widgets/barre-navigation/ui/BarreNavigation.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [widgets/cadre-wiki/config/categories.ts](../src/widgets/cadre-wiki/config/categories.ts) | Configuration déclarative, Logique pure (fonctions sans Vue) |
| [widgets/cadre-wiki/index.ts](../src/widgets/cadre-wiki/index.ts) | API publique (index.ts) |
| [widgets/cadre-wiki/ui/FilAriane.vue](../src/widgets/cadre-wiki/ui/FilAriane.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed) |
| [widgets/cadre-wiki/ui/MenuWiki.vue](../src/widgets/cadre-wiki/ui/MenuWiki.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed) |
| [widgets/sections-article/config/registre.ts](../src/widgets/sections-article/config/registre.ts) | Configuration déclarative |
| [widgets/sections-article/index.ts](../src/widgets/sections-article/index.ts) | API publique (index.ts) |
| [widgets/sections-article/lib/figures.ts](../src/widgets/sections-article/lib/figures.ts) | Logique pure (fonctions sans Vue) |
| [widgets/sections-article/lib/paragraphes.ts](../src/widgets/sections-article/lib/paragraphes.ts) | Logique pure (fonctions sans Vue) |
| [widgets/sections-article/ui/sections/SectionBanniere.vue](../src/widgets/sections-article/ui/sections/SectionBanniere.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionBanniereMj.vue](../src/widgets/sections-article/ui/sections/SectionBanniereMj.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionButin.vue](../src/widgets/sections-article/ui/sections/SectionButin.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionCaractere.vue](../src/widgets/sections-article/ui/sections/SectionCaractere.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionCartes.vue](../src/widgets/sections-article/ui/sections/SectionCartes.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionChiffres.vue](../src/widgets/sections-article/ui/sections/SectionChiffres.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionChronologie.vue](../src/widgets/sections-article/ui/sections/SectionChronologie.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionExergue.vue](../src/widgets/sections-article/ui/sections/SectionExergue.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionHierarchie.vue](../src/widgets/sections-article/ui/sections/SectionHierarchie.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionImage.vue](../src/widgets/sections-article/ui/sections/SectionImage.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionLieux.vue](../src/widgets/sections-article/ui/sections/SectionLieux.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionListe.vue](../src/widgets/sections-article/ui/sections/SectionListe.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionPolitique.vue](../src/widgets/sections-article/ui/sections/SectionPolitique.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionQuestions.vue](../src/widgets/sections-article/ui/sections/SectionQuestions.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionRelations.vue](../src/widgets/sections-article/ui/sections/SectionRelations.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionRenvoi.vue](../src/widgets/sections-article/ui/sections/SectionRenvoi.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionRetenir.vue](../src/widgets/sections-article/ui/sections/SectionRetenir.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionTexte.vue](../src/widgets/sections-article/ui/sections/SectionTexte.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/sections/SectionVersions.vue](../src/widgets/sections-article/ui/sections/SectionVersions.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [widgets/sections-article/ui/SectionsArticle.vue](../src/widgets/sections-article/ui/SectionsArticle.vue) | Composition API (`<script setup>`), Props (données descendantes), Composant dynamique / registre, Présentation (dumb component) |

### features — actions de l’utilisateur

| Fichier | Patterns |
|---|---|
| [features/creer-aventurier/index.ts](../src/features/creer-aventurier/index.ts) | API publique (index.ts) |
| [features/creer-aventurier/lib/creation.ts](../src/features/creer-aventurier/lib/creation.ts) | Logique pure (fonctions sans Vue) |
| [features/faire-evoluer-aventurier/index.ts](../src/features/faire-evoluer-aventurier/index.ts) | API publique (index.ts) |
| [features/faire-evoluer-aventurier/lib/suivi.ts](../src/features/faire-evoluer-aventurier/lib/suivi.ts) | Logique pure (fonctions sans Vue) |
| [features/filtrer-articles/index.ts](../src/features/filtrer-articles/index.ts) | API publique (index.ts) |
| [features/filtrer-articles/ui/FiltresArticles.vue](../src/features/filtrer-articles/ui/FiltresArticles.vue) | Composition API (`<script setup>`), Props (données descendantes), Événements émis (remontée), v-model sur un composant, Présentation (dumb component) |
| [features/filtrer-bestiaire/config/champs.ts](../src/features/filtrer-bestiaire/config/champs.ts) | Configuration déclarative, Logique pure (fonctions sans Vue) |
| [features/filtrer-bestiaire/index.ts](../src/features/filtrer-bestiaire/index.ts) | API publique (index.ts) |
| [features/filtrer-bestiaire/lib/filtres.ts](../src/features/filtrer-bestiaire/lib/filtres.ts) | Logique pure (fonctions sans Vue) |
| [features/filtrer-bestiaire/model/useFiltresBestiaire.ts](../src/features/filtrer-bestiaire/model/useFiltresBestiaire.ts) | Valeurs calculées (computed), Observateurs (watch), Composable (useXxx) |
| [features/filtrer-bestiaire/ui/FiltresBestiaire.vue](../src/features/filtrer-bestiaire/ui/FiltresBestiaire.vue) | Composition API (`<script setup>`), Props (données descendantes), Événements émis (remontée), Présentation (dumb component) |
| [features/marquer-article/api/marquePages.ts](../src/features/marquer-article/api/marquePages.ts) | Valeurs calculées (computed), Composable (useXxx), État partagé au niveau du module, Adaptateur de persistance (localStorage) |
| [features/marquer-article/index.ts](../src/features/marquer-article/index.ts) | API publique (index.ts) |
| [features/marquer-article/ui/BoutonMarquePage.vue](../src/features/marquer-article/ui/BoutonMarquePage.vue) | Composition API (`<script setup>`), Props (données descendantes), Conteneur (smart component), Valeurs calculées (computed) |
| [features/marquer-article/ui/ListeMarquePages.vue](../src/features/marquer-article/ui/ListeMarquePages.vue) | Composition API (`<script setup>`), Conteneur (smart component), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [features/rechercher-article/index.ts](../src/features/rechercher-article/index.ts) | API publique (index.ts) |
| [features/rechercher-article/model/recherche.ts](../src/features/rechercher-article/model/recherche.ts) | État partagé au niveau du module |
| [features/rechercher-article/ui/RechercheArticle.vue](../src/features/rechercher-article/ui/RechercheArticle.vue) | Composition API (`<script setup>`), Props (données descendantes), Conteneur (smart component), Valeurs calculées (computed), Observateurs (watch), Hooks de cycle de vie |
| [features/reveler-secret/api/secretsReveles.ts](../src/features/reveler-secret/api/secretsReveles.ts) | État partagé au niveau du module, Adaptateur de persistance (localStorage) |
| [features/reveler-secret/index.ts](../src/features/reveler-secret/index.ts) | API publique (index.ts) |
| [features/reveler-secret/ui/SecretRepliable.vue](../src/features/reveler-secret/ui/SecretRepliable.vue) | Composition API (`<script setup>`), Props (données descendantes), Slots (contenu injecté), Conteneur (smart component) |
| [features/suivre-lecture/api/articlesLus.ts](../src/features/suivre-lecture/api/articlesLus.ts) | État partagé au niveau du module, Adaptateur de persistance (localStorage) |
| [features/suivre-lecture/index.ts](../src/features/suivre-lecture/index.ts) | API publique (index.ts) |

### entities — objets métier

| Fichier | Patterns |
|---|---|
| [entities/article/@x/livre.ts](../src/entities/article/@x/livre.ts) | API croisée (@x) |
| [entities/article/@x/monstre.ts](../src/entities/article/@x/monstre.ts) | API croisée (@x) |
| [entities/article/api/articles.ts](../src/entities/article/api/articles.ts) | Dépôt de données (repository) |
| [entities/article/index.ts](../src/entities/article/index.ts) | API publique (index.ts) |
| [entities/article/lib/glossaire.ts](../src/entities/article/lib/glossaire.ts) | Logique pure (fonctions sans Vue) |
| [entities/article/lib/lienArticle.ts](../src/entities/article/lib/lienArticle.ts) | Logique pure (fonctions sans Vue) |
| [entities/article/ui/CarteArticle.vue](../src/entities/article/ui/CarteArticle.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [entities/article/ui/FicheArticle.vue](../src/entities/article/ui/FicheArticle.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [entities/article/ui/SommaireArticle.vue](../src/entities/article/ui/SommaireArticle.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [entities/aventurier/api/aventuriers.ts](../src/entities/aventurier/api/aventuriers.ts) | Valeurs calculées (computed), Composable (useXxx), État partagé au niveau du module, Adaptateur de persistance (localStorage) |
| [entities/aventurier/api/pretires.ts](../src/entities/aventurier/api/pretires.ts) | Dépôt de données (repository) |
| [entities/aventurier/index.ts](../src/entities/aventurier/index.ts) | API publique (index.ts) |
| [entities/aventurier/lib/calculs.ts](../src/entities/aventurier/lib/calculs.ts) | Logique pure (fonctions sans Vue) |
| [entities/aventurier/lib/normaliser.ts](../src/entities/aventurier/lib/normaliser.ts) | Logique pure (fonctions sans Vue) |
| [entities/aventurier/model/types.ts](../src/entities/aventurier/model/types.ts) | Logique pure (fonctions sans Vue) |
| [entities/aventurier/ui/ParcheminFiche.vue](../src/entities/aventurier/ui/ParcheminFiche.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [entities/livre/api/livres.ts](../src/entities/livre/api/livres.ts) | Dépôt de données (repository) |
| [entities/livre/index.ts](../src/entities/livre/index.ts) | API publique (index.ts) |
| [entities/livre/model/types.ts](../src/entities/livre/model/types.ts) | — |
| [entities/monstre/api/monstres.ts](../src/entities/monstre/api/monstres.ts) | Dépôt de données (repository) |
| [entities/monstre/index.ts](../src/entities/monstre/index.ts) | API publique (index.ts) |
| [entities/monstre/lib/stats.ts](../src/entities/monstre/lib/stats.ts) | Logique pure (fonctions sans Vue) |
| [entities/monstre/ui/BlocStats.vue](../src/entities/monstre/ui/BlocStats.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [entities/monstre/ui/CarteMonstre.vue](../src/entities/monstre/ui/CarteMonstre.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component) |
| [entities/objet/api/objets.ts](../src/entities/objet/api/objets.ts) | Dépôt de données (repository) |
| [entities/objet/index.ts](../src/entities/objet/index.ts) | API publique (index.ts) |
| [entities/objet/lib/objets.ts](../src/entities/objet/lib/objets.ts) | Logique pure (fonctions sans Vue) |
| [entities/objet/ui/TableObjets.vue](../src/entities/objet/ui/TableObjets.vue) | Composition API (`<script setup>`), Props (données descendantes), Présentation (dumb component), Valeurs calculées (computed) |
| [entities/regle/@x/aventurier.ts](../src/entities/regle/@x/aventurier.ts) | API croisée (@x) |
| [entities/regle/index.ts](../src/entities/regle/index.ts) | API publique (index.ts) |
| [entities/regle/lib/fiche.ts](../src/entities/regle/lib/fiche.ts) | Logique pure (fonctions sans Vue) |
| [entities/regle/lib/pression.ts](../src/entities/regle/lib/pression.ts) | Logique pure (fonctions sans Vue) |
| [entities/rencontre/index.ts](../src/entities/rencontre/index.ts) | API publique (index.ts) |
| [entities/rencontre/lib/butin.ts](../src/entities/rencontre/lib/butin.ts) | Logique pure (fonctions sans Vue) |
| [entities/rencontre/lib/rencontre.ts](../src/entities/rencontre/lib/rencontre.ts) | Logique pure (fonctions sans Vue) |
| [entities/seance/api/seance.ts](../src/entities/seance/api/seance.ts) | Composable (useXxx), État partagé au niveau du module, Adaptateur de persistance (localStorage) |
| [entities/seance/index.ts](../src/entities/seance/index.ts) | API publique (index.ts) |
| [entities/seance/lib/seance.ts](../src/entities/seance/lib/seance.ts) | Logique pure (fonctions sans Vue) |

### shared — outils et interface sans métier

| Fichier | Patterns |
|---|---|
| [shared/lib/images.ts](../src/shared/lib/images.ts) | Logique pure (fonctions sans Vue) |
| [shared/lib/index.ts](../src/shared/lib/index.ts) | API publique (index.ts) |
| [shared/lib/useNavbar.ts](../src/shared/lib/useNavbar.ts) | Observateurs (watch), Composable (useXxx), État partagé au niveau du module |
| [shared/lib/useOngletUrl.ts](../src/shared/lib/useOngletUrl.ts) | Valeurs calculées (computed), Composable (useXxx) |
| [shared/ui/BoutonGrand.vue](../src/shared/ui/BoutonGrand.vue) | Composition API (`<script setup>`), Props (données descendantes), Slots (contenu injecté), Composant dynamique / registre, Présentation (dumb component) |
| [shared/ui/Fleuron.vue](../src/shared/ui/Fleuron.vue) | Présentation (dumb component) |
| [shared/ui/index.ts](../src/shared/ui/index.ts) | API publique (index.ts) |
| [shared/ui/Puce.vue](../src/shared/ui/Puce.vue) | Composition API (`<script setup>`), Props (données descendantes), Slots (contenu injecté), Présentation (dumb component) |
