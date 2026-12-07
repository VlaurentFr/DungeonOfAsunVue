// Valeurs dérivées d'un aventurier, tirées des règles (creation.json).
import CREATION from '@/data/rules/creation.json'
import SORTS from '@/data/rules/spellsAndAbilities.json'
import { pvBase, paBase } from '@/entities/regle/@x/aventurier'
import { CLES, LIBELLES, zero, type Attributs, type Aventurier, type Cle } from '../model/types'
import { protectionPortee } from './equipement'

type Rang = (typeof CREATION.rangs)[number]
/** Le plus haut rang dont le seuil d'XP est atteint */
export const rangPourXp = (xp: number): Rang =>
  [...CREATION.rangs].reverse().find((r) => xp >= r.xp) ?? CREATION.rangs[0]

export const peupleDe = (a: Aventurier) => CREATION.peuples.find((p) => p.id === a.peuple)

export function bonusSang(a: Aventurier): Attributs {
  const b = zero()
  const p = peupleDe(a)
  const cle = p?.bonus_sang === 'choix' ? a.sangChoix : (p?.bonus_sang as Cle | undefined)
  if (cle) b[cle] = 1
  return b
}

export function attributsFinaux(a: Aventurier): Attributs {
  const sang = bonusSang(a)
  return Object.fromEntries(
    CLES.map((c) => [c, a.attributs[c] + sang[c] + a.pointsLibres[c]])
  ) as Attributs
}

export const xpTotale = (a: Aventurier) =>
  Object.values(a.maitrises).reduce((t, x) => t + (x || 0), 0)
/** Le Rang du personnage suit l'XP totale de toutes ses maîtrises */
export const rangPersonnage = (a: Aventurier) => rangPourXp(xpTotale(a))

/** PV max = PV de base (règles) +10 Robustesse Épique, −10 Chétif */
export function pvMax(a: Aventurier) {
  const f = attributsFinaux(a)
  return (
    pvBase(f.for, f.agi, rangPersonnage(a).bonus_pv) +
    (a.dons.includes('Robustesse Épique') ? 10 : 0) -
    (a.handicaps.includes('Chétif') ? 10 : 0)
  )
}

/** PA max = PA de base (règles) −4 Lent d'esprit */
export function paMax(a: Aventurier) {
  const f = attributsFinaux(a)
  return paBase(f.int, f.cha) - (a.handicaps.includes("Lent d'esprit") ? 4 : 0)
}

/** Rang, bonus de touche et dé de chaque maîtrise qui a de l'XP */
export const maitrisesActives = (a: Aventurier) =>
  Object.entries(a.maitrises)
    .filter(([, xp]) => xp > 0)
    // xp après le rang : sinon le seuil du rang écrasait l'XP réelle de la maîtrise
    .map(([nom, xp]) => ({ nom, ...rangPourXp(xp), xp }))

export const MARTIAL = 'Compétence Martiale'

/** Points à dépenser : PC pour les maîtrises d'armes, PM pour la maîtrise Magie */
export function pointsCapacites(a: Aventurier) {
  let pc = 0
  let pm = 0
  for (const m of maitrisesActives(a)) {
    if (m.nom === 'Magie') pm += m.pc
    else pc += m.pc
  }
  return { pc, pm }
}
export const estMartiale = (id: string) => SORTS.find((s) => s.id === id)?.category === MARTIAL

export const regleDon = (nom: string) => CREATION.dons.liste.find((d) => d.nom === nom)
/** Prérequis manquants d'un don (vide s'il est accessible) */
export function manqueDon(a: Aventurier, nom: string) {
  const f = attributsFinaux(a)
  return Object.entries((regleDon(nom)?.requis ?? {}) as Partial<Attributs>)
    .filter(([cle, min]) => f[cle as Cle] < (min ?? 0))
    .map(([cle, min]) => `${LIBELLES[cle as Cle]} ${min}`)
}
export const nbDons = (a: Aventurier) =>
  CREATION.dons.initiaux + a.handicaps.length * CREATION.dons.par_handicap
export const maitrisePrincipale = (a: Aventurier) =>
  maitrisesActives(a).sort((x, y) => y.xp - x.xp)[0]?.nom ?? ''

export const prMax = (a: Aventurier) => rangPersonnage(a).pr_max

/** PR des armures équipées, plafonnée par le Rang : au-delà, la protection est sans effet */
export function protection(a: Aventurier) {
  const { pr, malusDex } = protectionPortee(a.equipement)
  const max = prMax(a)
  return { portee: pr, max, efficace: Math.min(pr, max), malusDex }
}

/** Attributs en combat : la DEX subit le malus des armures portées (esquive, jets de DEX), pas les PV */
export function attributsEnCombat(a: Aventurier): Attributs {
  const f = attributsFinaux(a)
  return { ...f, agi: Math.max(0, f.agi + protection(a).malusDex) }
}

export const stadeCorruption = (n: number) =>
  [...CREATION.corruption].reverse().find((s) => n >= s.min)!

/** PV et PA actuels (au maximum tant que rien n'a été noté) */
export const pvActuels = (a: Aventurier) => Math.min(a.etat.pv ?? pvMax(a), pvMax(a))
export const paActuels = (a: Aventurier) => Math.min(a.etat.pa ?? paMax(a), paMax(a))

/** Résumé pour une carte de la liste */
export function resume(a: Aventurier) {
  return {
    peuple: peupleDe(a)?.nom ?? '',
    rang: rangPersonnage(a).rang,
    pv: pvMax(a),
    pa: paMax(a),
    principale: maitrisePrincipale(a)
  }
}
