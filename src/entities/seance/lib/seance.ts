// Séance en cours des outils du MJ : les réglages communs que chaque outil lit et complète.
import BUILDER from '@/data/rules/monsterBuilder.json'
import SITREPS from '@/data/rules/sitreps.json'
import { MONSTRES } from '@/entities/monstre'
import type { LigneSurMesure } from '@/entities/rencontre'

const B = BUILDER.budget

/** Rencontre de la séance : créatures du bestiaire (par id) et lignes chiffrées à la main */
export type RencontreSeance = {
  creatures: { id: number; qte: number; verrou: boolean }[]
  surMesure: LigneSurMesure[]
}

export type Seance = {
  nbPj: number
  /** Rang du groupe, au sens du budget de rencontre (debutant = rangs E à C, puis B, A, S) */
  rangId: string
  difficulteId: string
  /** Situation de combat ; '' = aucune */
  sitrepId: string
  pressionId: string
  potionsId: string
  compositionId: string
  rencontre: RencontreSeance
  /** Outils déjà ouverts dans cette séance (nœuds pleins du rail) */
  visites: string[]
}

export const nouvelleSeance = (): Seance => ({
  nbPj: 4,
  rangId: B.rangs[0].id,
  difficulteId: 'standard',
  sitrepId: '',
  pressionId: B.pression_usage[0].id,
  potionsId: B.potions_usage[0].id,
  compositionId: B.composition_groupe[0].id,
  rencontre: { creatures: [], surMesure: [] },
  visites: []
})

const parmi = (v: unknown, ids: { id: string }[], defaut: string) =>
  typeof v === 'string' && ids.some((x) => x.id === v) ? v : defaut

const IDS_MONSTRES = new Set(MONSTRES.map((m) => m.id))
const entier = (v: unknown, min: number, max: number) => {
  const n = Math.round(Number(v))
  return v === null || v === '' || !Number.isFinite(n) ? null : Math.min(max, Math.max(min, n))
}
const objets = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v)
    ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object').slice(0, 40)
    : []

function normaliserRencontre(brut: unknown): RencontreSeance {
  const r = (brut && typeof brut === 'object' ? brut : {}) as Record<string, unknown>
  const vus = new Set<string>()
  const creatures = objets(r.creatures).flatMap((c) => {
    const id = Number(c.id)
    const qte = entier(c.qte, 1, 99)
    const verrou = c.verrou === true
    // Une espèce a au plus une ligne libre et une ligne verrouillée
    if (!IDS_MONSTRES.has(id) || qte === null || vus.has(`${id}-${verrou}`)) return []
    vus.add(`${id}-${verrou}`)
    return [{ id, qte, verrou }]
  })
  const surMesure = objets(r.surMesure).flatMap((l) => {
    // Une Menace hors de 1 à 5 n'a pas de coût : la ligne est écartée plutôt que ramenée à 5
    const menace =
      Number.isInteger(l.menace) && (l.menace as number) >= 1 && (l.menace as number) <= 5
        ? (l.menace as number)
        : null
    const qte = entier(l.qte, 1, 99)
    if (menace === null || qte === null) return []
    if (typeof l.role !== 'string' || !Object.keys(BUILDER.roles).includes(l.role)) return []
    if (typeof l.template !== 'string' || !Object.keys(BUILDER.templates).includes(l.template))
      return []
    const nom = typeof l.nom === 'string' ? l.nom.slice(0, 60) : ''
    return [{ nom, menace, role: l.role, template: l.template, qte }]
  })
  return { creatures, surMesure }
}

/** Relit une séance enregistrée : toute valeur inconnue ou abîmée retombe sur le défaut */
export function normaliserSeance(brut: unknown): Seance {
  const d = nouvelleSeance()
  if (!brut || typeof brut !== 'object') return d
  const s = brut as Record<string, unknown>
  const nb = Number(s.nbPj)
  return {
    nbPj: Number.isFinite(nb) ? Math.min(8, Math.max(1, Math.round(nb))) : d.nbPj,
    rangId: parmi(s.rangId, B.rangs, d.rangId),
    difficulteId: parmi(s.difficulteId, B.difficultes, d.difficulteId),
    sitrepId: s.sitrepId === '' ? '' : parmi(s.sitrepId, SITREPS.sitreps, ''),
    pressionId: parmi(s.pressionId, B.pression_usage, d.pressionId),
    potionsId: parmi(s.potionsId, B.potions_usage, d.potionsId),
    compositionId: parmi(s.compositionId, B.composition_groupe, d.compositionId),
    rencontre: normaliserRencontre(s.rencontre),
    visites: Array.isArray(s.visites)
      ? s.visites.filter((v): v is string => typeof v === 'string').slice(0, 20)
      : []
  }
}

/** Rang des récompenses (C, B, A, S) correspondant au rang de budget de la séance */
export const rangRecompenses = (rangId: string) => (rangId === 'debutant' ? 'C' : rangId)
