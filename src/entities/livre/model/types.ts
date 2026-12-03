import type { Lien } from '@/entities/article/@x/livre'

/** Livre complet de la Bibliothèque d'Eone (généré depuis Obsidian, voir docs/convention-livres.md) */
export type Livre = {
  titre: string
  auteur: { nom: string; lien: Lien | null }
  date: string
  lieu: string
  /** Nature du texte vue par le bibliothécaire : témoignage, propagande, légende… */
  fiabilite: string
  /** Note du bibliothécaire : le seul texte qui n'est pas de l'auteur */
  note: string
  preface: string[]
  chapitres: { titre: string; paragraphes: string[] }[]
}

/** Entrée de l'index : ce qu'affiche la liste de la bibliothèque */
export type LivreIndex = {
  id: number
  titre: string
  auteur: string
  date: string
  lieu: string
  fiabilite: string
  resume: string
}
