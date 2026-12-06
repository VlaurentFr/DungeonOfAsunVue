---
type: reference
statut: proposition — à valider
tags: [asun/reference, asun/methodologie]
---
# Convention des articles

Comment écrire une note pour qu'elle devienne un article du site. Le script de génération (étape 6) lit **le frontmatter, les titres `##` et les callouts** ; tout le reste est du texte.

Règle d'or : **une note se lit bien dans Obsidian**. Les callouts inconnus d'Obsidian s'affichent comme des encadrés simples, rien ne casse.

---

## 1. Frontmatter

```yaml
---
type: peuple            # peuple | faction | geographie | personnage | histoire | culte | divinite | univers
statut: canon établi    # canon établi | piste provisoire | à définir — une note « à définir » n'est pas publiée
titre: Les Valm         # facultatif : sinon le nom du fichier
image: Valm_icone.jpeg  # image principale (portrait de la fiche, ou bannière s'il n'y a pas de fiche)
banniere: Catania.png   # facultatif : grande image en tête d'article
zone: Vieux Monde       # facultatif : filtre de la liste (Vieux Monde, Nordheim, Nouveau Monde, Tangfall, Elogos, Autres)
etiquettes: [Peuple & Lignée, Humains]   # étiquettes affichées sous le titre
publier: true           # false pour garder une note hors du site (campagne, brouillon)
site-id: 1              # ne pas toucher : garde l'adresse de l'article sur le site
tags: [asun/peuple]     # tags Obsidian, ignorés par le site
---
```

## 2. Structure d'une note

```markdown
# Les Valm

> [!citation] Dicton ancestral valm
> Nous ne sommes pas nés pour régner. Nous sommes nés pour choisir ce que nous ferons de notre monde.

> [!fiche] « Ceux des terres habitées »
> - Classification : Humaine
> - Répartition : Vieux Monde, Nordheim, Nouveau Monde
> - Présence : 4/5 — Très représentés

## Présentation
Le premier paragraphe devient le résumé de l'article (cartes de la liste, recherche).

## Origines
Du texte. Chaque titre `##` devient une section.
```

- **Le titre `#`** n'est pas lu (le titre vient du frontmatter ou du fichier).
- **`## Présentation`** est obligatoire : c'est l'introduction de l'article.
- **Un callout placé sous un `##`** devient un bloc de cette section, dans l'ordre où il apparaît.
- **Les liens `[[…]]`** deviennent des liens vers l'article correspondant s'il est publié, du texte simple sinon. Les notes liées alimentent « À lire aussi ».
- **`## Articles liés`** reste dans Obsidian mais n'est pas publiée (doublon de « À lire aussi ») : ses liens passent en tête de « À lire aussi ». Les liens écrits dans un `[!secret]` n'y apparaissent jamais.
- **Gras et italique** sont conservés.

---

## 3. Les callouts

Le titre du callout (après `]`) est facultatif sauf mention contraire.

### En-tête

| Callout | Composant du site | Contenu |
|---|---|---|
| `[!citation] Auteur` | Citation d'en-tête | Une seule par note, en haut. |
| `[!fiche] Surnom` | Fiche latérale | Lignes `- Libellé : valeur`. Une ligne `**Groupe**` ouvre un groupe. Une valeur `N/5 — texte` devient une jauge. |
| `[!bandeau]` | Bandeau sous le titre | Lignes `- Libellé : valeur` (3 ou 4 au plus). |

```markdown
> [!fiche] « Le pont qui ne mène nulle part »
> **Situation**
> - Région : [[Le Vieux Monde]]
> - Contrôlé par : personne, officiellement
> **Sur place**
> - Danger : 3/5 — On y va armé
```

### Texte et lecture

| Callout | Composant | Contenu |
|---|---|---|
| `[!exergue] Auteur` | Citation mise en avant, centrée | La phrase. `[!exergue\|marge]` : en marge. |
| `[!remarque] Titre` | Note (plume cuivre) | Un paragraphe. |
| `[!attention] Titre` | Note d'avertissement (cramoisi) | Un paragraphe. |
| `[!rumeur] Titre` | Note « On raconte que… » | Un paragraphe. |
| `[!retenir]` | Encadré « À retenir » | Une liste. |
| `[!versions] Titre` | Versions concurrentes | `- **Titre** (qui y croit) : contenu`. Une ligne simple après la liste = phrase de conclusion. |
| `[!questions]` | Questions repliables | `- **Question ?** réponse` |
| `[!chiffres]` | Chiffres clés | `- **80** ans d'espérance de vie — quand tout va bien` |
| `[!figure] Légende` | Image avec légende | `![[image.png]]`. `[!figure\|marge]` : en marge. |
| `[!voir] [[Note]]` | Renvoi « Voir aussi » | Vide. |

### Relations, structure, temps

| Callout | Composant | Contenu |
|---|---|---|
| `[!relations] Titre` | Échiquier + liste | `- [[Cible]] (2, Tendu) : texte`. Le chiffre va de 1 (Hostile) à 5 (Allié) ; le mot est la nuance affichée. `[!relations\|liste]` ou `\|echiquier` pour n'afficher qu'une vue. |
| `[!hierarchie] Titre` | Organigramme | Une ligne par niveau, éléments séparés par ` ; ` : `1. L'Empereur (Greil Valcior III)` puis `2. Haut Conseil (7 sièges) ; Légions` |
| `[!chronologie] Titre` | Frise | `**Ère**` sur une ligne seule ouvre une ère. `- **1178 A.L.** — Titre : contenu`. Ajouter `#majeur` ou `#sombre` en fin de ligne pour le poids. |
| `[!cartes] Titre` | Cartes | `- **Étiquette** — Titre : contenu`. `[!cartes\|embleme]` : cartes à emblème. |

### Personnages et lieux

| Callout | Composant | Contenu |
|---|---|---|
| `[!caractere] Titre` | Caractère et motivations | `Traits : Méticuleuse, Drôle, !Rancunière` (`!` = défaut). Puis des groupes : `**Ce qu'il veut**` suivi d'une liste. |
| `[!lieux] Titre` | Lieux notables | `- [[Lieu]] (ville, 2) — Sous-titre : texte`. Genres : ville, ruine, sanctuaire, antre, nature. Le chiffre est le danger (1 à 5). |

### MJ et travail

| Callout | Composant | Contenu |
|---|---|---|
| `[!secret]- Titre` | Secrets du MJ (repliés) | Du texte. Le `-` replie le callout dans Obsidian aussi. |
| `[!proposition] Titre` | **Rien : ignoré par le site** | Une invention à valider. Une fois validée, retirer le callout et garder le texte (ou le passer dans le bon callout). |
| `[!question] Titre` | **Rien : ignoré par le site** | Une question ouverte pour l'auteur. |

---

## 4. Vocabulaire et ton

- Respecter [[Chronologie des décisions]], [[Glossaire]], [[Chronologie maîtresse]] et [[Généalogie divine]].
- **Asun** = l'univers, **Milleforme** = le monde. **Alwu** et canalisation plutôt que « magie » (« mage » reste familier). **Aelys** pour la nature, **Reliques** pour leur forme historique et le jargon cytanique.
- **Ton grim-burlesque** : le nom fait sourire, le détail fait frissonner. Familier et coloré en surface (sur-titres, exergues, rumeurs, surnoms), sombre en profondeur (secrets, conséquences). Jamais de clin d'œil qui rend une information ambiguë. Pas de gore gratuit.
- **Dates** : en A.L., d'après la [[Chronologie maîtresse]] uniquement. Une nouvelle date passe d'abord par un `[!proposition]`.

---

## 5. Générer les articles du site

Depuis le dossier du projet :

```bash
npm run articles
```

- Lit toutes les notes qui ont un `type` de la convention et `publier: true` (et dont le `statut` n'est pas « à définir »). `08 - Campagnes` et `_archives` ne sont jamais lus.
- Écrit les JSON dans `src/data/articles/` et reconstruit l'index ; **le bestiaire n'est pas touché**.
- Une note sans `site-id` en reçoit un : le script l'écrit dans la note pour que l'adresse de l'article ne change plus.
- Un article dont la note a disparu est supprimé du site.
- `wip: true` : la note n'apparaît que comme carte dans la liste, sans article.
- `npm run articles -- --essai` : affiche le bilan sans rien écrire.
- Le bilan signale les images introuvables et les lignes de callout mal formées : corrige la note et relance.

---

## Bestiaire (créatures)

Les créatures ont leur propre format et leur propre script : `npm run creatures`. Une note par créature dans `10 - Bestiaire/<Groupe>/`, avec `type: creature`.

- **Modèle** : copie une note existante (par exemple `Humanoïdes/Gobelutin.md`) et garde les titres `##` tels quels : le script s'appuie dessus.
- **Frontmatter** : statistiques (`menace`, `pv`, `for`, `agi`, `int`, `cha`, `attaque-bonus`, `attaque-degats`, `role`, `template`). `etiquettes` sont séparées par des `;`, pas de crochets.
- **Lignes de liste** : `- **Intitulé** : texte`. Capacités : `**Type — Nom**` (Action, Attaque, Invocation, Passive, Réaction). Butin : `**Nom** (Type, Rareté, Fréquence)`. Les couleurs viennent du type ou de la rareté.
- **`Milieux (filtre)`** dans la fiche : les milieux du filtre du bestiaire, séparés par des `;`.
- Une créature sans note garde son JSON : rien n'est supprimé.
- `npm run creatures -- --essai` affiche le bilan sans rien écrire. `npm run creatures -- --exporter` crée les notes des créatures qui n'en ont pas encore, sans jamais écraser une note.
