// Tables d'objets (consommables, armes, focalisateurs, équipement) : une ligne = une liste de cellules,
// « classes » donne la classe d'affichage de chaque colonne
import OBJETS_BRUTS from '@/data/rules/objets.json'

export type TableObjets = {
  titre: string
  colonnes: string[]
  classes: string[]
  lignes: string[][]
}

export const OBJETS: TableObjets[] = OBJETS_BRUTS
