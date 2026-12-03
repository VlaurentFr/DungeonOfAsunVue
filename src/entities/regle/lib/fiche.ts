// Ressources d'une fiche, tirées des règles (creation.json). Fonctions pures, sans Vue.
import CREATION from '@/data/rules/creation.json'

/** PV = FOR + DEX + 10 + bonus de Rang */
export const pvBase = (force: number, dex: number, bonusRang: number) =>
  force + dex + 10 + bonusRang

/** PA = (INT + SAG) × 2 */
export const paBase = (int: number, sag: number) => (int + sag) * 2

/** Malus infligé au seuil de l'assaillant selon la DEX du défenseur */
export const malusEsquive = (dex: number) =>
  CREATION.esquive.find((p) => dex >= p.dex_min)?.malus ?? 0
