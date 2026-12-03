# Dungeon of Asun

Site du JDR Dungeon of Asun : le wiki de l'univers, les règles du jeu, le bestiaire et des outils pour le MJ (générateur de rencontres, Monster Builder, récompenses), avec un guide « Première partie » et un Builder de personnages.

En ligne : https://vlaurentfr.github.io/DungeonOfAsunVue/

## Commandes

```sh
npm install          # dépendances
npm run dev          # serveur de développement
npm run build        # build de production dans dist/
npm run type-check   # vérification des types (vue-tsc)
npm run test:unit    # tests Vitest
npm run articles     # régénère les articles depuis le vault Obsidian (data_sources/)
npm run patterns     # inventaire des design patterns Vue (docs/inventaire-patterns.md)
npm run deploy       # build puis publication sur GitHub Pages (branche gh-pages)
```

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) : comment le code est rangé (Feature-Sliced Design) et où ajouter un fichier.
- [DESIGN.md](DESIGN.md) : système visuel (couleurs, typographie, ornements, composants).
- [PRODUCT.md](PRODUCT.md) : public, ton et principes du site.
- [docs/patterns-vue.md](docs/patterns-vue.md) : les design patterns Vue du projet, et [l'inventaire](docs/inventaire-patterns.md) de qui utilise quoi.
- [docs/convention-livres.md](docs/convention-livres.md) : écrire un livre de la Bibliothèque d'Eone dans Obsidian.
- [docs/archives/](docs/archives/) : plans terminés (refonte visuelle, migration d'architecture).

## Stack

Vue 3, Vite, TypeScript, vue-router (mode hash), Vitest. Le contenu du wiki est écrit dans Obsidian puis converti en JSON dans `src/data/`.
