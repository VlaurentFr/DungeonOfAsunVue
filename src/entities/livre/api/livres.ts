// Seul accès aux livres : l'index (léger) et chaque livre complet, chargé à la demande
import INDEX from '@/data/livres_index.json'
import type { Livre, LivreIndex } from '../model/types'

export const LIVRES = INDEX as LivreIndex[]

export const trouverLivre = (id: number | string) => LIVRES.find((l) => l.id === Number(id))

// Un chunk par livre : seul celui qu'on ouvre est téléchargé
const FICHIERS = import.meta.glob<Livre>('@/data/livres/livre_*.json', { import: 'default' })

export const chargerLivre = (id: number | string): Promise<Livre> => {
  const charger = Object.entries(FICHIERS).find(([k]) => k.endsWith(`/livre_${id}.json`))?.[1]
  return charger ? charger() : Promise.reject(new Error(`Livre introuvable : ${id}`))
}
