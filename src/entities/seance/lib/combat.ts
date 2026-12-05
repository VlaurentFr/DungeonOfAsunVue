// Combat et butin de la séance : individus issus de la rencontre, objets donnés aux PJ nommés.
import REWARDS from '@/data/rules/rewards.json'
import { MONSTRES, buildMonster } from '@/entities/monstre'
import type { RencontreSeance } from './seance'

/** Un monstre du combat : une ligne par individu (« Gobelin 1 », « Gobelin 2 »…) */
export type Individu = {
  id: string
  nom: string
  pvMax: number
  pv: number
  etats: string[]
  vaincu: boolean
}
/** Objet donné à un PJ : `pj` est son rang (0 = « PJ 1 »), le nom se lit dans `nomsPj` */
export type ButinDonne = { nom: string; rarete: string; pj: number; origine: string; qte: number }
export const MAX_QTE = 99

export const RARETES: string[] = REWARDS.butin.map((b) => b.rarete)
// shortcut: plafond de 60 individus par combat, bien au-dessus d'une rencontre réelle (8 d'effectif)
export const MAX_INDIVIDUS = 60
const MAX_BUTIN = 100
const MAX_PJ = 8

export const entier = (v: unknown, min: number, max: number) => {
  const n = Math.round(Number(v))
  return v === null || v === '' || !Number.isFinite(n) ? null : Math.min(max, Math.max(min, n))
}
export const objets = (v: unknown, max = 40): Record<string, unknown>[] =>
  Array.isArray(v)
    ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').slice(0, max)
    : []
const texte = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

/** Nom d'un PJ : celui saisi, sinon « PJ n » */
export const nomPj = (noms: string[], i: number) => noms[i]?.trim() || `PJ ${i + 1}`

/** Une liste de noms de la longueur du groupe : on garde les noms existants, on complète par défaut */
export const ajusterNoms = (noms: unknown, nb: number): string[] => {
  const l = Array.isArray(noms) ? noms : []
  return Array.from({ length: nb }, (_, i) => texte(l[i], 30) || `PJ ${i + 1}`)
}

const parId = new Map(MONSTRES.map((m) => [m.id, m]))

/** Construit les individus d'une rencontre : une ligne par créature, numérotée si le nom se répète */
export function individusDeRencontre(r: RencontreSeance): Individu[] {
  const sources = [
    ...r.creatures.flatMap((c) => {
      const m = parId.get(c.id)
      return m ? Array.from({ length: c.qte }, () => ({ nom: m.title, pvMax: m.pv || 1 })) : []
    }),
    ...r.surMesure.flatMap((l) => {
      const pvMax = buildMonster(l).pv
      return Array.from({ length: l.qte }, () => ({ nom: l.nom.trim() || 'Sur mesure', pvMax }))
    })
  ].slice(0, MAX_INDIVIDUS)
  const total = new Map<string, number>()
  for (const s of sources) total.set(s.nom, (total.get(s.nom) ?? 0) + 1)
  const rang = new Map<string, number>()
  return sources.map((s, i) => {
    const n = (rang.get(s.nom) ?? 0) + 1
    rang.set(s.nom, n)
    const nom = total.get(s.nom)! > 1 ? `${s.nom} ${n}` : s.nom
    return { id: `i${i}`, nom, pvMax: s.pvMax, pv: s.pvMax, etats: [], vaincu: false }
  })
}

export function normaliserIndividus(brut: unknown): Individu[] {
  const vus = new Set<string>()
  return objets(brut, MAX_INDIVIDUS).flatMap((x) => {
    const id = texte(x.id, 20)
    const pvMax = entier(x.pvMax, 1, 9999)
    const pv = entier(x.pv, 0, 9999)
    if (!id || vus.has(id) || pvMax === null || pv === null) return []
    vus.add(id)
    const etats = Array.isArray(x.etats)
      ? [...new Set(x.etats.map((e) => texte(e, 30)).filter(Boolean))].slice(0, 12)
      : []
    const pvOk = Math.min(pv, pvMax)
    return [
      {
        id,
        nom: texte(x.nom, 60) || 'Créature',
        pvMax,
        pv: pvOk,
        etats,
        vaincu: x.vaincu === true || pvOk === 0
      }
    ]
  })
}

export function normaliserButinDonne(brut: unknown): ButinDonne[] {
  return objets(brut, MAX_BUTIN).flatMap((x) => {
    const nom = texte(x.nom, 80)
    const pj = entier(x.pj, 0, MAX_PJ - 1)
    if (!nom || pj === null || typeof x.rarete !== 'string' || !RARETES.includes(x.rarete))
      return []
    return [
      {
        nom,
        rarete: x.rarete,
        pj,
        origine: texte(x.origine, 60),
        qte: entier(x.qte, 1, MAX_QTE) ?? 1 // anciennes données sans quantité : 1
      }
    ]
  })
}

/** Ajoute un don : même objet (nom + origine) pour le même PJ → on additionne (plafond 99) */
export function ajouterDon(liste: ButinDonne[], don: ButinDonne) {
  const qte = entier(don.qte, 1, MAX_QTE) ?? 1
  const l = liste.find((d) => d.nom === don.nom && d.origine === don.origine && d.pj === don.pj)
  if (l) l.qte = Math.min(MAX_QTE, l.qte + qte)
  else if (liste.length < MAX_BUTIN) liste.push({ ...don, qte })
}
