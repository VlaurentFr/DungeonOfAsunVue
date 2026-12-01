// Format d'un aventurier du Builder et calculs tirés des règles (creation.json).
import CREATION from '@/data/rules/creation.json'
import PRETIRES from '@/data/guide/pretires.json'
import SORTS from '@/data/rules/spellsAndAbilities.json'

export type Cle = 'for' | 'agi' | 'int' | 'cha'
export const CLES: Cle[] = ['for', 'agi', 'int', 'cha']
export const LIBELLES: Record<Cle, string> = { for: 'FOR', agi: 'DEX', int: 'INT', cha: 'SAG' }
type Attributs = Record<Cle, number>

export const SCHEMA = 1
export const ACTES = ['Le Sang', "L'Âme", "L'Acier", 'Le Corps', 'La Vie', 'Le Passé'] as const

export type Aventurier = {
  schema: number
  id: string
  creeLe: string
  modifieLe: string
  nom: string
  /** Acte de création en cours (0 à 5) ; null une fois le sceau posé */
  acte: number | null
  peuple: string
  /** Attribut choisi pour le +1 « au choix » (Valm) */
  sangChoix: Cle | null
  attributs: Attributs
  /** Points d'attribut gagnés aux rangs B, S et H */
  pointsLibres: Attributs
  /** XP placée dans chaque maîtrise */
  maitrises: Record<string, number>
  capacites: string[]
  dons: string[]
  handicaps: string[]
  metier: string
  set: string
  equipement: { nom: string; detail: string; qte: number }[]
  ec: number
  etat: { pv: number | null; pa: number | null; corruption: number; blessures: number }
  reponses: Record<string, string>
  notes: string
}

const zero = (): Attributs => ({ for: 0, agi: 0, int: 0, cha: 0 })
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
    metier: '',
    set: '',
    equipement: [],
    ec: 0,
    etat: { pv: null, pa: null, corruption: 0, blessures: 0 },
    reponses: {},
    notes: ''
  }
}

/** Un prétiré du guide devient un aventurier complet, prêt à jouer */
export function depuisPretire(pretireId: string): Aventurier | null {
  const p = PRETIRES.personnages.find((x) => x.id === pretireId)
  const peuple = CREATION.peuples.find((x) => x.nom === p?.peuple)
  if (!p || !peuple) return null
  const a = nouvelAventurier()
  const bonus = p.bonus_sang as Partial<Attributs>
  return {
    ...a,
    nom: p.archetype,
    acte: null,
    peuple: peuple.id,
    sangChoix: peuple.bonus_sang === 'choix' ? (Object.keys(bonus)[0] as Cle) : null,
    attributs: { ...(p.attributs as Attributs) },
    maitrises: { ...a.maitrises, ...Object.fromEntries(p.maitrises.map((m) => [m.nom, m.xp])) },
    capacites: [...p.capacites],
    dons: p.dons.map((d) => d.nom),
    handicaps: p.handicaps.map((h) => h.nom),
    metier: p.metier.nom,
    // Équipement propre au prétiré, pas l'un des sets de départ
    set: 'pretire',
    equipement: p.equipement.map((e) => ({ nom: e.nom, detail: e.detail, qte: 1 }))
  }
}

/* ---------- Calculs ---------- */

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

export const xpTotale = (a: Aventurier) => Object.values(a.maitrises).reduce((t, x) => t + (x || 0), 0)
/** Le Rang du personnage suit l'XP totale de toutes ses maîtrises */
export const rangPersonnage = (a: Aventurier) => rangPourXp(xpTotale(a))

/** PV max = FOR + DEX + 10 + bonus de Rang (+10 Robustesse Épique, −10 Chétif) */
export function pvMax(a: Aventurier) {
  const f = attributsFinaux(a)
  return (
    f.for +
    f.agi +
    10 +
    rangPersonnage(a).bonus_pv +
    (a.dons.includes('Robustesse Épique') ? 10 : 0) -
    (a.handicaps.includes('Chétif') ? 10 : 0)
  )
}

/** PA max = (INT + SAG) × 2 (−4 Lent d'esprit) */
export function paMax(a: Aventurier) {
  const f = attributsFinaux(a)
  return (f.int + f.cha) * 2 - (a.handicaps.includes("Lent d'esprit") ? 4 : 0)
}

/** Rang, bonus de touche et dé de chaque maîtrise qui a de l'XP */
export const maitrisesActives = (a: Aventurier) =>
  Object.entries(a.maitrises)
    .filter(([, xp]) => xp > 0)
    .map(([nom, xp]) => ({ nom, xp, ...rangPourXp(xp) }))

/* ---------- Création : ce que chaque acte exige ---------- */

const MARTIAL = 'Compétence Martiale'
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
const fr = (n: number) => n.toLocaleString('fr-FR')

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
/** À la création, seules les capacités sans prérequis sont accessibles */
export const capacitesDeDepart = (type: 'pc' | 'pm') =>
  SORTS.filter((s) => s.req === 'Aucun' && (s.category === MARTIAL) === (type === 'pc'))

export const regleDon = (nom: string) => CREATION.dons.liste.find((d) => d.nom === nom)
/** Prérequis manquants d'un don (vide s'il est accessible) */
export function manqueDon(a: Aventurier, nom: string) {
  const f = attributsFinaux(a)
  return Object.entries((regleDon(nom)?.requis ?? {}) as Partial<Attributs>)
    .filter(([cle, min]) => f[cle as Cle] < (min ?? 0))
    .map(([cle, min]) => `${LIBELLES[cle as Cle]} ${min}`)
}
export const nbDons = (a: Aventurier) => CREATION.dons.initiaux + a.handicaps.length * CREATION.dons.par_handicap
export const xpMaxDepart = () => CREATION.rangs.find((r) => r.rang === CREATION.maitrises.rang_max_depart)!.xp
export const maitrisePrincipale = (a: Aventurier) => maitrisesActives(a).sort((x, y) => y.xp - x.xp)[0]?.nom ?? ''

/** Ce qui manque pour terminer un acte (liste vide : l'acte est complet) */
export function erreursActe(a: Aventurier, acte: number): string[] {
  const e: string[] = []
  const A = CREATION.attributs
  if (acte === 0) {
    const p = peupleDe(a)
    if (!p) e.push('Choisissez un peuple.')
    else if (p.bonus_sang === 'choix' && !a.sangChoix) e.push('Choisissez l’attribut qui reçoit le +1 du Sang.')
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
    if (nbPc !== pc) e.push(`Choisissez ${pluriel(pc, 'compétence')} martiale${pc > 1 ? 's' : ''} (${nbPc} choisie${nbPc > 1 ? 's' : ''}).`)
    if (nbPm !== pm) e.push(`Choisissez ${pluriel(pm, 'sort')} (${nbPm} choisi${nbPm > 1 ? 's' : ''}).`)
    if (!a.set) e.push('Choisissez un set de départ.')
  }
  if (acte === 4) {
    const n = nbDons(a)
    if (a.dons.length !== n) e.push(`Choisissez ${pluriel(n, 'don')} (${a.dons.length} choisi${a.dons.length > 1 ? 's' : ''}).`)
    if (a.dons.some((d) => manqueDon(a, d).length)) e.push('Un don choisi demande un attribut plus élevé.')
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

/* ---------- Suivi de campagne ---------- */

const rangAtteint = (a: Aventurier, r: string) => rangPersonnage(a).xp >= (CREATION.rangs.find((x) => x.rang === r)?.xp ?? Infinity)
const somme = (o: Record<string, number>) => Object.values(o).reduce((t, v) => t + v, 0)

/** Points d'attribut libres gagnés (rangs B, S, H) et pas encore placés */
export const pointsLibresRestants = (a: Aventurier) =>
  CREATION.attributs.point_libre_aux_rangs.filter((r) => rangAtteint(a, r)).length - somme(a.pointsLibres)

/** Un point libre ne fait dépasser ni le plafond brut ni le plafond absolu */
export const peutMonter = (a: Aventurier, c: Cle) =>
  pointsLibresRestants(a) > 0 &&
  a.attributs[c] + a.pointsLibres[c] < CREATION.attributs.plafond_brut &&
  attributsFinaux(a)[c] < CREATION.attributs.plafond_absolu

/** Dons permis : initial, un par handicap, un aux rangs A et M */
export const donsPermis = (a: Aventurier) =>
  nbDons(a) + CREATION.dons.sans_handicap_aux_rangs.filter((r) => rangAtteint(a, r)).length

export const prMax = (a: Aventurier) => rangPersonnage(a).pr_max

export const stadeCorruption = (n: number) => [...CREATION.corruption].reverse().find((s) => n >= s.min)!

/** Prérequis d'une capacité : « Aucun », un nom, « A & B » (les deux) ou « A / B » (l'un des deux) */
export function prerequisRemplis(req: string, connues: string[]) {
  if (req === 'Aucun') return true
  const sait = (nom: string) => connues.some((c) => plat(c) === plat(nom))
  if (req.includes(' / ')) return req.split(' / ').some(sait)
  return req.split(' & ').every(sait)
}
const plat = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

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

/** PV et PA actuels (au maximum tant que rien n'a été noté) */
export const pvActuels = (a: Aventurier) => Math.min(a.etat.pv ?? pvMax(a), pvMax(a))
export const paActuels = (a: Aventurier) => Math.min(a.etat.pa ?? paMax(a), paMax(a))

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
    aventurier: { ...a, etat: { ...a.etat, pv: Math.min(pvMax(a), pvActuels(a) + pv), pa: Math.min(paMax(a), paActuels(a) + pa) } }
  }
}

/** Repos long : tout revient (pas de PV en Corruption Sombre ou pire) */
export const reposLong = (a: Aventurier): Aventurier => ({
  ...a,
  etat: {
    ...a.etat,
    pv: a.etat.corruption < SEUIL_SOMBRE ? pvMax(a) : pvActuels(a),
    pa: paMax(a)
  }
})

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

/* ---------- Validation (import JSON : données venues de l'extérieur) ---------- */

const estObjet = (v: unknown): v is Record<string, any> => typeof v === 'object' && v !== null && !Array.isArray(v)
const entier = (v: unknown, min: number, max: number, defaut: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : defaut
const texte = (v: unknown, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '')
const textes = (v: unknown, permis?: string[]) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && (!permis || permis.includes(x))).slice(0, 50) : []

/** Rend un aventurier propre à partir de n'importe quel objet, ou null s'il est inutilisable */
export function normaliser(brut: unknown): Aventurier | null {
  if (!estObjet(brut) || !estObjet(brut.attributs)) return null
  const base = nouvelAventurier()
  const A = CREATION.attributs
  const attrs = (src: unknown, min: number, max: number, defaut: number) =>
    Object.fromEntries(CLES.map((c) => [c, entier(estObjet(src) ? src[c] : undefined, min, max, defaut)])) as Attributs
  const peuples = CREATION.peuples.map((p) => p.id)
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
      CREATION.maitrises.liste.map((m) => [m, entier(estObjet(brut.maitrises) ? brut.maitrises[m] : 0, 0, 1_000_000, 0)])
    ),
    capacites: textes(brut.capacites),
    dons: textes(brut.dons, CREATION.dons.liste.map((d) => d.nom)),
    handicaps: textes(brut.handicaps, CREATION.handicaps.map((h) => h.nom)),
    metier: texte(brut.metier, 80),
    set: texte(brut.set, 40),
    equipement: Array.isArray(brut.equipement)
      ? brut.equipement
          .filter(estObjet)
          .slice(0, 200)
          .map((e) => ({ nom: texte(e.nom, 120), detail: texte(e.detail, 200), qte: entier(e.qte, 1, 999, 1) }))
          .filter((e) => e.nom)
      : [],
    ec: entier(brut.ec, 0, 10_000_000, 0),
    etat: {
      pv: estObjet(brut.etat) && typeof brut.etat.pv === 'number' ? entier(brut.etat.pv, -999, 9999, 0) : null,
      pa: estObjet(brut.etat) && typeof brut.etat.pa === 'number' ? entier(brut.etat.pa, -999, 9999, 0) : null,
      corruption: entier(estObjet(brut.etat) ? brut.etat.corruption : 0, 0, 99, 0),
      blessures: entier(estObjet(brut.etat) ? brut.etat.blessures : 0, 0, 6, 0)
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
