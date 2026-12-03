# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Deux publics, à égalité :

- **La table de l'auteur** : les joueurs et le MJ qui consultent les règles, le lore et le bestiaire, et le MJ qui prépare ses séances (rencontres, butin, Monster Builder).
- **Les nouveaux venus** : des curieux qui découvrent le jeu et que l'accueil et le guide « Première partie » doivent amener jusqu'à une première partie.

## Product Purpose

Le site de référence du JDR Dungeon of Asun : son univers (wiki), son système de jeu (règles) et ses créatures (bestiaire), plus des outils de MJ (générateur de rencontres, Monster Builder, récompenses). Il réussit quand un nouveau venu peut lancer une première partie et quand un MJ prépare sa séance sans quitter le site.

## Positioning

Trois piliers, indissociables :

- **Le ton grim-burlesque** : surface colorée et drôle, fond sombre (Corruption, Neien). « Le nom fait sourire, le détail fait frissonner. »
- **Un système tactique simple** : d20 sous l'attribut, quatre attributs (FOR, DEX, INT, SAG), magie de l'Alwu (PA), Pression.
- **Un univers original** : peuples, factions, cultes, dieux et histoire, tirés du vault Obsidian de l'auteur.

## Operating Context

- Usage principal : préparation sur ordinateur (MJ) et lecture tranquille du lore. Le mobile doit fonctionner, mais ce n'est pas l'usage principal.
- Le contenu du lore est rédigé dans Obsidian puis converti en JSON (`npm run articles`, `scripts/obsidian-vers-json.mjs`).
- Certaines pages et sections sont réservées au MJ (« Secrets », tag Dungeon Master).
- Déploiement : GitHub Pages (`npm run deploy`), routage en hash.

## Capabilities and Constraints

- Vue 3 + Vite + vue-router (hash), styles `scoped`, design tokens dans `src/assets/tokens.css`. Pas de nouvelle dépendance sans accord.
- Tout le site est en français : l'interface, les commits et les commentaires.
- Les textes du lore (`src/data/articles/{univers,peuple,faction,cult,histoire,geographie}`) ne sont jamais modifiés par le travail de design.
- Vocabulaire du jeu à respecter : PV, PA (points d'Alwu, anciennement PE), Rang, Maîtrises, Pression (« Gonflé à bloc », « Prêt à craquer »), rôles (Gros Dur, Cogneur, Cracheur, Embrouilleur, Dorloteur), templates (Menu Fretin… Barbouillé), Blessures (Égratigné, Bien abîmé, Plus très frais).
- Le Builder de personnages existe (`/builder`) mais il est **en pause** (« Bientôt » dans le menu, import JSON retiré pour raison de sécurité).
- L'aventure d'initiation est annoncée mais n'existe pas encore (« Bientôt »).

## Brand Commitments

- Nom : Dungeon of Asun, avec le logo dans `src/assets/images/logo/`.
- Voix : des clins d'œil familiers dans les sur-titres, les intros et les états vides ; les règles restent claires, sans ambiguïté.
- Fil rouge : le joueur doit toujours apercevoir un indice sombre dès la surface.

## Evidence on Hand

- Les illustrations de villes, peuples et monstres sont dans `src/assets/images/{city,races,monstres}`.
- Les articles du wiki, une cinquantaine de monstres et les données de règles (`src/data/rules/*.json`) sont en place.
- Aucun témoignage, chiffre d'audience ou retour de joueurs n'est disponible : il ne faut pas en inventer.

## Product Principles

1. Le nom fait sourire, le détail fait frissonner : on garde l'équilibre entre burlesque et sombre.
2. Une règle doit être claire avant d'être drôle.
3. Le site sert la table : le MJ doit pouvoir préparer sa séance et le nouveau venu doit pouvoir jouer.
4. Le lore appartient à l'auteur : on le met en valeur, on ne le réécrit pas.
