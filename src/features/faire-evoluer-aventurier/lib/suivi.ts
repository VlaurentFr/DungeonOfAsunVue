// Progression en campagne : rang, dons, capacités et repos.
import CREATION from '@/data/rules/creation.json'
import SORTS from '@/data/rules/spellsAndAbilities.json'
import {
  MARTIAL,
  attributsFinaux,
  estMartiale,
  nbDons,
  paActuels,
  paMax,
  pointsCapacites,
  pvActuels,
  pvMax,
  rangPersonnage,
  type Aventurier,
  type Cle
} from '@/entities/aventurier'

const rangAtteint = (a: Aventurier, r: string) =>
  rangPersonnage(a).xp >= (CREATION.rangs.find((x) => x.rang === r)?.xp ?? Infinity)
const somme = (o: Record<string, number>) => Object.values(o).reduce((t, v) => t + v, 0)

/** Points d'attribut libres gagnés (rangs B, S, H) et pas encore placés */
export const pointsLibresRestants = (a: Aventurier) =>
  CREATION.attributs.point_libre_aux_rangs.filter((r) => rangAtteint(a, r)).length -
  somme(a.pointsLibres)

/** Un point libre ne fait dépasser ni le plafond brut ni le plafond absolu */
export const peutMonter = (a: Aventurier, c: Cle) =>
  pointsLibresRestants(a) > 0 &&
  a.attributs[c] + a.pointsLibres[c] < CREATION.attributs.plafond_brut &&
  attributsFinaux(a)[c] < CREATION.attributs.plafond_absolu

/** Dons permis : initial, un par handicap, un aux rangs A et M */
export const donsPermis = (a: Aventurier) =>
  nbDons(a) + CREATION.dons.sans_handicap_aux_rangs.filter((r) => rangAtteint(a, r)).length

/** Prérequis d'une capacité : « Aucun », un nom, « A & B » (les deux) ou « A / B » (l'un des deux) */
export function prerequisRemplis(req: string, connues: string[]) {
  if (req === 'Aucun') return true
  const sait = (nom: string) => connues.some((c) => plat(c) === plat(nom))
  if (req.includes(' / ')) return req.split(' / ').some(sait)
  return req.split(' & ').every(sait)
}
const plat = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export const nomsCapacites = (a: Aventurier) =>
  a.capacites.map((id) => SORTS.find((s) => s.id === id)?.name ?? '').filter(Boolean)

/** Capacités qu'on peut apprendre maintenant (prérequis remplis, pas déjà sues) */
export const capacitesAccessibles = (a: Aventurier, type: 'pc' | 'pm') =>
  SORTS.filter(
    (s) =>
      (s.category === MARTIAL) === (type === 'pc') &&
      !a.capacites.includes(s.id) &&
      prerequisRemplis(s.req, nomsCapacites(a))
  )

/** Points de capacité gagnés et pas encore dépensés */
export function pointsCapacitesRestants(a: Aventurier) {
  const { pc, pm } = pointsCapacites(a)
  const nbPc = a.capacites.filter(estMartiale).length
  return { pc: pc - nbPc, pm: pm - (a.capacites.length - nbPc) }
}

/** À partir de la Corruption Sombre, le repos ne soigne plus les PV */
const SEUIL_SOMBRE = CREATION.corruption.find((s) => s.stade === 'Sombre')!.min

const lancer = (de: string, alea: () => number) => {
  const [n, f] = de.split('d').map(Number)
  let t = 0
  for (let i = 0; i < n; i++) t += 1 + Math.floor(alea() * f)
  return t
}

/** Repos court : 1d6 PV et 1d4 PA (pas de PV en Corruption Sombre ou pire) */
export function reposCourt(a: Aventurier, alea = Math.random) {
  const soinPossible = a.etat.corruption < SEUIL_SOMBRE
  const pv = soinPossible ? lancer(CREATION.repos.court.pv, alea) : 0
  const pa = lancer(CREATION.repos.court.pa, alea)
  return {
    gain: { pv, pa },
    aventurier: {
      ...a,
      etat: {
        ...a.etat,
        pv: Math.min(pvMax(a), pvActuels(a) + pv),
        pa: Math.min(paMax(a), paActuels(a) + pa)
      }
    }
  }
}

/** Repos long : tout revient (pas de PV en Corruption Sombre ou pire) */
export const reposLong = (a: Aventurier): Aventurier => ({
  ...a,
  etat: {
    ...a.etat,
    pv: a.etat.corruption < SEUIL_SOMBRE ? pvMax(a) : pvActuels(a),
    pa: paMax(a),
    // La Pression retombe et la piste de Gonflé à bloc se remet à zéro
    pression: 0,
    gonfles: 0,
    eclatements: 0
  }
})
