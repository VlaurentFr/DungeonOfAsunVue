# Convention des livres — Bibliothèque d'Eone

Comment écrire, dans Obsidian, un livre qui apparaîtra dans la **Bibliothèque d'Eone** du site (`/bibliotheque`).

Un livre n'est pas un article : il est écrit **par quelqu'un de l'univers**, avec son point de vue, ses erreurs et ses partis pris. Le site l'affiche tel quel. La seule voix extérieure est la **note du bibliothécaire**.

À recopier dans le coffre, par exemple dans `00 - Références/Convention des livres.md`, à côté de la convention des articles.

---

## 1. Où ranger la note

N'importe quel dossier du coffre, sauf `_archives` et `08 - Campagnes`. Conseil : un dossier dédié, par exemple `10 - Bibliothèque d'Eone`.

## 2. Frontmatter

```yaml
---
type: livre                 # obligatoire : c'est ce qui en fait un livre
titre: Chroniques du siège  # titre affiché
auteur: "[[Nom du personnage]]"   # lien vers sa note s'il en a une, sinon texte simple
date: 612 A.L.              # facultatif : date d'écriture, dans le calendrier de l'univers
lieu: "[[Koven]]"           # facultatif : lieu d'écriture
fiabilite: Témoignage       # facultatif : nature du texte (Témoignage, Propagande, Légende, Traité savant, Carnet intime…)
publier: true               # false pour garder le livre hors du site
site-id: 1                  # ne pas toucher : ajouté par le script, garde l'adresse du livre
---
```

Les guillemets autour d'un lien `[[…]]` sont nécessaires dans le frontmatter.

## 3. Corps de la note

```markdown
# Chroniques du siège

Un ou plusieurs paragraphes avant le premier chapitre : c'est la préface (affichée en italique).
Son premier paragraphe sert de résumé dans la liste des livres.

> [!bibliothecaire]
> Ce que le bibliothécaire d'Eone sait de ce texte : qui l'a écrit, pour qui, ce qu'il oublie de dire.

## Le premier jour
Le texte du chapitre. Chaque paragraphe est séparé par une ligne vide.

## La chute des remparts
Chaque titre `##` ouvre un nouveau chapitre.
```

- **Le titre `#`** n'est pas lu : le titre vient du frontmatter.
- **`> [!bibliothecaire]`** : la note du bibliothécaire, affichée à part, avant le texte. Une seule par livre.
- **`## Titre`** : un chapitre. À partir de deux chapitres, une table des chapitres apparaît.
- **Les liens `[[…]]`** dans le texte deviennent du texte simple (un livre ne renvoie pas vers le wiki). Le lien de l'**auteur** dans le frontmatter, lui, mène à sa page s'il est publié.
- **Gras et italique** sont retirés : le texte est affiché comme une page imprimée.

## 4. Publier

```sh
npm run articles -- --essai   # vérifie sans rien écrire : bilan et avertissements
npm run articles              # écrit src/data/livres/ et src/data/livres_index.json
```

Le bilan signale ce qui manque : titre, auteur, chapitre vide ou absence de chapitre.
