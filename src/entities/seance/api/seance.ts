// Une seule séance en cours, gardée dans le navigateur (comme les aventuriers).
import { toRefs } from 'vue'
import { useStorage } from '@vueuse/core'
import { normaliserSeance, nouvelleSeance } from '../lib/seance'

const seance = useStorage('asun-seance', nouvelleSeance(), undefined, { mergeDefaults: true })
// Données abîmées ou d'une ancienne version : on les remet d'aplomb avant tout usage
seance.value = normaliserSeance(seance.value)

export function useSeance() {
  return {
    seance,
    /** Réglages en refs modifiables, liés à la séance enregistrée */
    reglages: toRefs(seance.value),
    /** Vide la séance sur place : les refs déjà distribuées restent valides */
    recommencer: () => Object.assign(seance.value, nouvelleSeance()),
    marquerVisite: (outil: string) => {
      if (!seance.value.visites.includes(outil)) seance.value.visites.push(outil)
    }
  }
}
