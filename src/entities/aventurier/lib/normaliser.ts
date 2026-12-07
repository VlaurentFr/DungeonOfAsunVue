import CREATION from '@/data/rules/creation.json'
import {
  ACTES,
  CLES,
  SCHEMA,
  TYPES_OBJET,
  zero,
  type Attributs,
  type Aventurier
} from '../model/types'
import { objetDeDepart } from './equipement'

const maintenant = () => new Date().toISOString()
const nouvelId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

export function nouvelAventurier(): Aventurier {
  const t = maintenant()
  return {
    schema: SCHEMA,
    id: nouvelId(),
    creeLe: t,
    modifieLe: t,
    nom: '',
    acte: 0,
    peuple: '',
    sangChoix: null,
    attributs: { for: 1, agi: 1, int: 1, cha: 1 },
    pointsLibres: zero(),
    maitrises: Object.fromEntries(CREATION.maitrises.liste.map((m) => [m, 0])),
    capacites: [],
    dons: [],
    handicaps: [],
    textesPerso: {},
    metier: '',
    metierTexte: '',
    set: '',
    equipement: [],
    ec: 0,
    etat: {
      pv: null,
      pa: null,
      corruption: 0,
      blessures: 0,
      pression: 0,
      gonfles: 0,
      eclatements: 0
    },
    reponses: {},
    notes: ''
  }
}

const estObjet = (v: unknown): v is Record<string, any> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const entier = (v: unknown, min: number, max: number, defaut: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : defaut
const texte = (v: unknown, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '')
const textes = (v: unknown, permis?: string[]) =>
  Array.isArray(v)
    ? v
        .filter((x): x is string => typeof x === 'string' && (!permis || permis.includes(x)))
        .slice(0, 50)
    : []

/** Rend un aventurier propre à partir de n'importe quel objet, ou null s'il est inutilisable */
export function normaliser(brut: unknown): Aventurier | null {
  if (!estObjet(brut) || !estObjet(brut.attributs)) return null
  const base = nouvelAventurier()
  const A = CREATION.attributs
  const attrs = (src: unknown, min: number, max: number, defaut: number) =>
    Object.fromEntries(
      CLES.map((c) => [c, entier(estObjet(src) ? src[c] : undefined, min, max, defaut)])
    ) as Attributs
  const peuples = CREATION.peuples.map((p) => p.id)
  // Dons et handicaps inventés : un nom court qui ne recouvre pas un nom officiel
  const officiels = [
    ...CREATION.dons.liste.map((d) => d.nom),
    ...CREATION.handicaps.map((h) => h.nom)
  ]
  const textesPerso: Record<string, string> = estObjet(brut.textesPerso)
    ? Object.fromEntries(
        Object.entries(brut.textesPerso)
          .filter(([nom]) => nom.trim() && nom.length <= 80 && !officiels.includes(nom))
          .slice(0, 30)
          .map(([nom, t]) => [nom, texte(t, 1000)])
      )
    : {}
  const perso = Object.keys(textesPerso)
  return {
    ...base,
    id: texte(brut.id, 80) || base.id,
    creeLe: texte(brut.creeLe, 40) || base.creeLe,
    modifieLe: texte(brut.modifieLe, 40) || base.modifieLe,
    nom: texte(brut.nom, 80),
    acte: brut.acte === null ? null : entier(brut.acte, 0, ACTES.length - 1, 0),
    peuple: peuples.includes(brut.peuple) ? brut.peuple : '',
    sangChoix: CLES.includes(brut.sangChoix) ? brut.sangChoix : null,
    attributs: attrs(brut.attributs, A.min, A.plafond_brut, A.min),
    pointsLibres: attrs(brut.pointsLibres, 0, A.plafond_absolu, 0),
    maitrises: Object.fromEntries(
      CREATION.maitrises.liste.map((m) => [
        m,
        entier(estObjet(brut.maitrises) ? brut.maitrises[m] : 0, 0, 1_000_000, 0)
      ])
    ),
    capacites: textes(brut.capacites),
    dons: textes(brut.dons, [...CREATION.dons.liste.map((d) => d.nom), ...perso]),
    handicaps: textes(brut.handicaps, [...CREATION.handicaps.map((h) => h.nom), ...perso]),
    textesPerso,
    metier: texte(brut.metier, 80),
    metierTexte: texte(brut.metierTexte, 200),
    set: texte(brut.set, 40),
    equipement: Array.isArray(brut.equipement)
      ? brut.equipement
          .filter(estObjet)
          .slice(0, 200)
          .map((e) => {
            // Objet d'une ancienne fiche : type déduit, armes et armures considérées comme portées
            const o = objetDeDepart(
              texte(e.nom, 120),
              texte(e.detail, 200),
              entier(e.qte, 1, 999, 1)
            )
            if (TYPES_OBJET.includes(e.type)) o.type = e.type
            o.equipe = typeof e.equipe === 'boolean' ? e.equipe : o.type !== 'objet'
            // Objet déjà découpé en champs : on garde ses champs, sans relire le détail
            if (typeof e.degats === 'string') {
              o.detail = texte(e.detail, 200)
              o.degats = texte(e.degats, 20)
              o.attribut = texte(e.attribut, 10)
              o.pr = entier(e.pr, -20, 20, 0)
              o.malusDex = entier(e.malusDex, -20, 0, 0)
            }
            return o
          })
          .filter((e) => e.nom)
      : [],
    ec: entier(brut.ec, 0, 10_000_000, 0),
    etat: {
      pv:
        estObjet(brut.etat) && typeof brut.etat.pv === 'number'
          ? entier(brut.etat.pv, -999, 9999, 0)
          : null,
      pa:
        estObjet(brut.etat) && typeof brut.etat.pa === 'number'
          ? entier(brut.etat.pa, -999, 9999, 0)
          : null,
      corruption: entier(estObjet(brut.etat) ? brut.etat.corruption : 0, 0, 99, 0),
      blessures: entier(estObjet(brut.etat) ? brut.etat.blessures : 0, 0, 6, 0),
      pression: entier(estObjet(brut.etat) ? brut.etat.pression : 0, 0, 99, 0),
      gonfles: entier(estObjet(brut.etat) ? brut.etat.gonfles : 0, 0, 99, 0),
      eclatements: entier(estObjet(brut.etat) ? brut.etat.eclatements : 0, 0, 99, 0)
    },
    reponses: estObjet(brut.reponses)
      ? Object.fromEntries(
          Object.entries(brut.reponses)
            .slice(0, 30)
            .map(([k, v]) => [k.slice(0, 80), texte(v)])
        )
      : {},
    notes: texte(brut.notes, 20000)
  }
}
