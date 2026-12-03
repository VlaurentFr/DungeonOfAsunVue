// Registre des aventuriers : enregistré dans le navigateur, sans compte.
import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
import type { Aventurier } from '../model/types'
import { normaliser, nouvelAventurier } from '../lib/normaliser'
import { depuisPretire } from './pretires'

const FORMAT = 'asun-aventuriers'
const registre = useStorage<Aventurier[]>('asun-aventuriers', [])
// Des données abîmées (édition à la main, ancienne version) ne doivent pas casser la page
registre.value = (Array.isArray(registre.value) ? registre.value : [])
  .map(normaliser)
  .filter((a): a is Aventurier => !!a)

const copie = <T>(v: T): T => JSON.parse(JSON.stringify(v))
const horodater = (a: Aventurier) => ({ ...a, modifieLe: new Date().toISOString() })

/** Contenu d'un fichier d'export */
export const versJson = (liste: Aventurier[]) =>
  JSON.stringify({ format: FORMAT, version: 1, aventuriers: liste }, null, 2)

// L'import de fichiers est désactivé (Builder en pause) : aucune donnée extérieure n'entre.

export function useAventuriers() {
  const liste = computed(() =>
    [...registre.value].sort((a, b) => b.modifieLe.localeCompare(a.modifieLe))
  )
  const trouver = (id: string) => registre.value.find((a) => a.id === id)

  function ajouter(a: Aventurier) {
    registre.value = [...registre.value, a]
    return a.id
  }
  const creer = (pretireId?: string) =>
    ajouter((pretireId && depuisPretire(pretireId)) || nouvelAventurier())

  function dupliquer(id: string) {
    const source = trouver(id)
    if (!source) return null
    const neuf = nouvelAventurier()
    return ajouter({
      ...copie(source),
      id: neuf.id,
      creeLe: neuf.creeLe,
      modifieLe: neuf.modifieLe,
      nom: `${source.nom || 'Sans nom'} (copie)`
    })
  }

  const supprimer = (id: string) => (registre.value = registre.value.filter((a) => a.id !== id))

  function enregistrer(a: Aventurier) {
    registre.value = registre.value.map((x) => (x.id === a.id ? horodater(copie(a)) : x))
  }

  const exporter = (ids?: string[]) =>
    versJson(ids ? registre.value.filter((a) => ids.includes(a.id)) : registre.value)

  return { liste, trouver, creer, dupliquer, supprimer, enregistrer, exporter }
}
