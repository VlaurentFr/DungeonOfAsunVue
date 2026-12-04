// Recherche, filtre de rareté et tri du catalogue d'objets (logique pure, testée)
import type { TableObjets } from '../api/objets'

export type Tri = { colonne: number; sens: 'asc' | 'desc' }

// Du plus courant au plus précieux : ordre des pastilles de filtre
export const ORDRE_RARETES = ['Commun', 'Peu commun', 'Rare', 'Très rare']

// Sans accents ni casse : « Élixir » se trouve avec « elixir »
export const plat = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export const idSection = (titre: string) => plat(titre).replace(/[^a-z0-9]+/g, '-')

export const colonneRarete = (t: TableObjets) => t.colonnes.indexOf('Rareté')
export const colonnePrix = (t: TableObjets) => t.colonnes.indexOf('Prix')

// Raretés réellement présentes dans les données, dans l'ordre de ORDRE_RARETES
export const raretesPresentes = (tables: TableObjets[]) => {
  const vues = new Set<string>()
  for (const t of tables) {
    const c = colonneRarete(t)
    if (c >= 0) t.lignes.forEach((l) => vues.add(l[c]))
  }
  return [...vues].sort((a, b) => ORDRE_RARETES.indexOf(a) - ORDRE_RARETES.indexOf(b))
}

// Une ligne passe si son texte contient la requête ET si sa rareté est cochée
// (aucune rareté cochée = pas de filtre ; une table sans rareté est écartée si un filtre est actif)
export const filtrer = (t: TableObjets, requete: string, raretes: string[] = []) => {
  const q = plat(requete)
  const c = colonneRarete(t)
  return t.lignes.filter((l) => {
    if (raretes.length && (c < 0 || !raretes.includes(l[c]))) return false
    return !q || plat(l.join(' ')).includes(q)
  })
}

const nombre = (s: string) => Number.parseFloat(s.replace(/[^\d.+-]/g, ''))

export const trier = (lignes: string[][], tri: Tri | null, t: TableObjets) => {
  if (!tri) return lignes
  const prix = tri.colonne === colonnePrix(t)
  const signe = tri.sens === 'asc' ? 1 : -1
  return [...lignes].sort((a, b) => {
    const x = a[tri.colonne]
    const y = b[tri.colonne]
    return signe * (prix ? nombre(x) - nombre(y) : x.localeCompare(y, 'fr'))
  })
}
