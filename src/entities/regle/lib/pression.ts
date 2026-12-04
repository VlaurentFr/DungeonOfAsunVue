// Module optionnel de la Pression : calculs purs (les dés arrivent de l'appelant).
import PRESSION from '@/data/rules/pressure.json'

export type EtapeGonfle = (typeof PRESSION.piste)[number]
export type EffetEclatement = (typeof PRESSION.eclatement.table)[number]

/** Capacité de Pression = SAG + base */
export const capacitePression = (sag: number) => sag + PRESSION.capacite.base

/** « Prêt à craquer » dès la moitié de la capacité, arrondie au supérieur */
export const seuilZone = (capacite: number) => Math.ceil(capacite * PRESSION.zone_ratio)

/** Étape de la piste pour la prochaine utilisation de Gonflé à bloc (dernière étape au-delà) */
export const etapeGonfle = (gonfles: number): EtapeGonfle =>
  PRESSION.piste[Math.min(gonfles, PRESSION.piste.length - 1)]

/** Pression gagnée : bonus fixe + n dés à f faces ; `d(f)` renvoie un résultat de 1 à f */
export function gainGonfle(etape: EtapeGonfle, d: (faces: number) => number) {
  let gain = etape.b
  for (let i = 0; i < etape.n; i++) gain += d(etape.f)
  return gain
}

/** Éclatement : jet de d6 + escalade par Éclatement déjà subi ce combat, plafonné à 6 */
export function resoudreEclatement(jet: number, eclatementsAvant: number) {
  const total = Math.min(6, jet + eclatementsAvant * PRESSION.eclatement.escalade)
  const effet = PRESSION.eclatement.table.find((e) => total >= e.min && total <= e.max)!
  return { total, effet }
}

/** Décompresser : retire la moitié de la Pression, arrondie au supérieur */
export const retraitDecompresser = (pression: number) => Math.ceil(pression / 2)
