// Une seule séance en cours, gardée dans le navigateur (comme les aventuriers).
import { computed, watch, type WritableComputedRef } from 'vue'
import { useStorage } from '@vueuse/core'
import { ajusterNoms } from '../lib/combat'
import { normaliserSeance, nouvelleSeance, type Seance } from '../lib/seance'

const seance = useStorage('asun-seance', nouvelleSeance(), undefined, { mergeDefaults: true })
// Données abîmées ou d'une ancienne version : on les remet d'aplomb avant tout usage
seance.value = normaliserSeance(seance.value)
// Les noms des PJ suivent toujours leur nombre (un champ vidé en cours de saisie est ignoré)
watch(
  () => seance.value.nbPj,
  (n) => {
    const nb = Math.round(Number(n))
    if (Number.isFinite(nb) && nb >= 1 && nb <= 8 && seance.value.nomsPj.length !== nb)
      seance.value.nomsPj = ajusterNoms(seance.value.nomsPj, nb)
  }
)

// Une ref par réglage, qui lit et écrit TOUJOURS dans la séance actuelle. Pas de toRefs(seance.value) :
// quand un autre onglet modifie la séance, useStorage remplace l'objet, et des refs figées sur l'ancien
// écrivaient dans le vide (modifications perdues au rechargement).
type Reglages = { [K in keyof Seance]: WritableComputedRef<Seance[K]> }
const reglages = Object.fromEntries(
  (Object.keys(nouvelleSeance()) as (keyof Seance)[]).map((cle) => [
    cle,
    computed({
      get: () => seance.value[cle],
      set: (v) => {
        ;(seance.value as Record<keyof Seance, unknown>)[cle] = v
      }
    })
  ])
) as Reglages

export function useSeance() {
  return {
    seance,
    /** Réglages en refs modifiables, liés à la séance enregistrée */
    reglages,
    /** Vide la séance sur place : les refs déjà distribuées restent valides */
    recommencer: () => Object.assign(seance.value, nouvelleSeance()),
    marquerVisite: (outil: string) => {
      if (!seance.value.visites.includes(outil)) seance.value.visites.push(outil)
    }
  }
}
