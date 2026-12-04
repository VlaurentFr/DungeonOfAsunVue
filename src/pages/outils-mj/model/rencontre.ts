// Ce que les outils lisent de la séance : la situation, le budget et la rencontre en cours.
import { computed } from 'vue'
import SITREPS from '@/data/rules/sitreps.json'
import { MONSTRES, type Monstre } from '@/entities/monstre'
import {
  budgetRencontre,
  coutSurMesure,
  effectifLignes,
  effectifSurMesure,
  totalLignes,
  verdict,
  type Ligne
} from '@/entities/rencontre'
import { useSeance } from '@/entities/seance'

const parId = new Map(MONSTRES.map((m) => [m.id, m]))
export const monstreDe = (id: number) => parId.get(id)
export const arrondi = (n: number) => Math.round(n * 100) / 100

export function useRencontreSeance() {
  const { reglages: r } = useSeance()
  const sitrep = computed(() => SITREPS.sitreps.find((s) => s.id === r.sitrepId.value))
  const budget = computed(() =>
    budgetRencontre({
      nbPj: r.nbPj.value,
      rangId: r.rangId.value,
      difficulteId: r.difficulteId.value,
      pressionId: r.pressionId.value,
      potionsId: r.potionsId.value,
      groupeId: r.compositionId.value,
      modif: sitrep.value?.modif_budget ?? 1
    })
  )
  const creatures = computed(() => r.rencontre.value.creatures)
  const surMesure = computed(() => r.rencontre.value.surMesure)
  // Les entrées de la séance sont des ids : on les rend en créatures du bestiaire
  const lignes = computed<Ligne<Monstre>[]>(() =>
    creatures.value.flatMap((c) => {
      const monstre = parId.get(c.id)
      return monstre ? [{ monstre, qte: c.qte, verrou: c.verrou }] : []
    })
  )
  const depenseSurMesure = computed(() => surMesure.value.reduce((s, l) => s + coutSurMesure(l), 0))
  const total = computed(() => totalLignes(lignes.value) + depenseSurMesure.value)
  const poidsSurMesure = computed(() =>
    surMesure.value.reduce((s, l) => s + effectifSurMesure(l), 0)
  )
  const effectif = computed(() => effectifLignes(lignes.value) + poidsSurMesure.value)
  const avis = computed(() => verdict(total.value, budget.value))
  const vide = computed(() => !creatures.value.length && !surMesure.value.length)

  return {
    rencontre: r.rencontre,
    reglages: r,
    sitrep,
    budget,
    creatures,
    surMesure,
    lignes,
    depenseSurMesure,
    poidsSurMesure,
    total,
    effectif,
    avis,
    vide
  }
}
