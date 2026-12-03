// Création en six actes : ce que chaque acte exige, puis le sceau.
import CREATION from '@/data/rules/creation.json'
import SORTS from '@/data/rules/spellsAndAbilities.json'
import {
  CLES,
  MARTIAL,
  estMartiale,
  manqueDon,
  nbDons,
  paMax,
  peupleDe,
  pointsCapacites,
  pvMax,
  xpTotale,
  type Aventurier
} from '@/entities/aventurier'

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
const fr = (n: number) => n.toLocaleString('fr-FR')

/** À la création, seules les capacités sans prérequis sont accessibles */
export const capacitesDeDepart = (type: 'pc' | 'pm') =>
  SORTS.filter((s) => s.req === 'Aucun' && (s.category === MARTIAL) === (type === 'pc'))

export const xpMaxDepart = () =>
  CREATION.rangs.find((r) => r.rang === CREATION.maitrises.rang_max_depart)!.xp

/** Ce qui manque pour terminer un acte (liste vide : l'acte est complet) */
export function erreursActe(a: Aventurier, acte: number): string[] {
  const e: string[] = []
  const A = CREATION.attributs
  if (acte === 0) {
    const p = peupleDe(a)
    if (!p) e.push('Choisissez un peuple.')
    else if (p.bonus_sang === 'choix' && !a.sangChoix)
      e.push('Choisissez l’attribut qui reçoit le +1 du Sang.')
  }
  if (acte === 1) {
    const total = CLES.reduce((t, c) => t + a.attributs[c], 0)
    if (total < A.points) e.push(`Il reste ${pluriel(A.points - total, 'point')} à répartir.`)
    if (total > A.points) e.push(`${pluriel(total - A.points, 'point')} de trop.`)
    if (CLES.some((c) => a.attributs[c] < A.min || a.attributs[c] > A.max_creation))
      e.push(`Chaque attribut va de ${A.min} à ${A.max_creation} avant le bonus de Sang.`)
  }
  if (acte === 2) {
    const xp = xpTotale(a)
    const depart = CREATION.maitrises.xp_depart
    if (xp < depart) e.push(`Il reste ${fr(depart - xp)} XP à placer.`)
    if (xp > depart) e.push(`${fr(xp - depart)} XP de trop.`)
    if (Object.values(a.maitrises).some((x) => x > xpMaxDepart()))
      e.push(`Aucune maîtrise ne dépasse le rang ${CREATION.maitrises.rang_max_depart} au départ.`)
    const { pc, pm } = pointsCapacites(a)
    const nbPc = a.capacites.filter(estMartiale).length
    const nbPm = a.capacites.length - nbPc
    if (nbPc !== pc)
      e.push(
        `Choisissez ${pluriel(pc, 'compétence')} martiale${pc > 1 ? 's' : ''} (${nbPc} choisie${
          nbPc > 1 ? 's' : ''
        }).`
      )
    if (nbPm !== pm)
      e.push(`Choisissez ${pluriel(pm, 'sort')} (${nbPm} choisi${nbPm > 1 ? 's' : ''}).`)
    if (!a.set) e.push('Choisissez un set de départ.')
  }
  if (acte === 4) {
    const n = nbDons(a)
    if (a.dons.length !== n)
      e.push(
        `Choisissez ${pluriel(n, 'don')} (${a.dons.length} choisi${a.dons.length > 1 ? 's' : ''}).`
      )
    if (a.dons.some((d) => manqueDon(a, d).length))
      e.push('Un don choisi demande un attribut plus élevé.')
  }
  if (acte === 5) {
    if (!a.metier.trim()) e.push('Choisissez un métier.')
    if (!a.nom.trim()) e.push('Donnez-lui un nom.')
  }
  return e
}

/** Pose le sceau : la création est finie, PV et PA démarrent au maximum */
export const sceller = (a: Aventurier): Aventurier => ({
  ...a,
  acte: null,
  etat: { ...a.etat, pv: pvMax(a), pa: paMax(a) }
})
