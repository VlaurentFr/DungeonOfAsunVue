// Arbres de prérequis des sorts : liens, roue élémentaire et arbre par voie.
import SORTS from '@/data/rules/spellsAndAbilities.json'
// Sans accents ni casse : « Boule de feu » et « boule de Feu » désignent le même sort
const normaliser = (texte: string) => texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export type Sort = (typeof SORTS)[number]

const PAR_NOM = new Map(SORTS.map((s) => [normaliser(s.name).trim(), s]))

/** Prérequis d'un sort : « Aucun » ou « A & B » (toujours tous requis) */
export const parents = (s: Sort): Sort[] =>
  s.req === 'Aucun'
    ? []
    : s.req.split(' & ').flatMap((n) => PAR_NOM.get(normaliser(n).trim()) ?? [])

/** Mémorisé, accessible (tous les prérequis mémorisés) ou verrouillé */
export const etatSort = (s: Sort, appris: string[]) =>
  appris.includes(s.id)
    ? 'appris'
    : parents(s).every((p) => appris.includes(p.id))
      ? 'accessible'
      : 'verrou'

/** Le sort et tous ses prérequis, en remontant */
export function ancetres(s: Sort | null) {
  const vus = new Set<string>()
  const monter = (x: Sort) => {
    vus.add(x.id)
    parents(x).forEach(monter)
  }
  if (s) monter(s)
  return vus
}

/** Sorts mémorisés qui dépendent, même de loin, de `id` : on les oublie avec lui */
export function dependants(id: string, appris: string[]) {
  const oublies = new Set([id])
  let ajout = true
  while (ajout) {
    ajout = false
    for (const s of SORTS)
      if (
        appris.includes(s.id) &&
        !oublies.has(s.id) &&
        parents(s).some((p) => oublies.has(p.id))
      ) {
        oublies.add(s.id)
        ajout = true
      }
  }
  oublies.delete(id)
  return SORTS.filter((s) => oublies.has(s.id))
}

/** Couleur de chaque voie élémentaire (les autres voies prennent le cuivre) */
export const COULEUR_VOIE: Record<string, string> = {
  Feu: 'var(--palette-crimson-400)',
  Foudre: 'var(--palette-warning-light)',
  Air: 'var(--palette-parchment-300)',
  Glace: 'var(--palette-info-light)',
  Eau: 'var(--palette-info)',
  Poison: '#a995c4', // pas de violet dans la palette
  Terre: 'var(--palette-success-light)',
  Druidyque: 'var(--palette-success)',
  'Voie Noire & Nécromancie': 'var(--palette-crimson-600)',
  'Voie Céleste': 'var(--palette-copper-200)',
  'Voie Stellaire': 'var(--palette-info-light)',
  // Écoles martiales : la FOR dans les rouges et cuivres, la DEX dans les autres teintes
  Impact: 'var(--palette-crimson-400)',
  Berserker: 'var(--palette-crimson-600)',
  Finesse: 'var(--palette-copper-200)',
  Tactique: 'var(--palette-parchment-300)',
  'Danse de combat': 'var(--palette-warning-light)',
  'Arts Martiaux': 'var(--palette-success-light)',
  Assassinat: '#a995c4',
  Archerie: 'var(--palette-info-light)'
}
export const couleurVoie = (v: string) => COULEUR_VOIE[v] ?? 'var(--palette-copper-600)'

/** Courbe en S entre deux points, du parent vers l'enfant */
const courbeH = (x1: number, y1: number, x2: number, y2: number) => {
  const mx = (x1 + x2) / 2
  return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`
}

/* ---------- Roues ---------- */

/** Une part égale par voie, dans l'ordre ; les voies « primaires » ont un nom plus grand et un fond
 *  teinté (`fonds` : parts teintées, si elles diffèrent des primaires) */
export type Roue = {
  voies: string[]
  primaires: string[]
  fonds?: string[]
  courts?: Record<string, string>
}

// Chaque voie mixte est entre ses deux voies mères (Foudre = Feu + Air…) : les liens restent courts
export const ROUE_ELEMENTAIRE: Roue = {
  voies: ['Feu', 'Foudre', 'Air', 'Glace', 'Eau', 'Poison', 'Terre', 'Druidyque'],
  primaires: ['Feu', 'Air', 'Eau', 'Terre']
}
// La Voie Stellaire naît de la Noire et de la Céleste : elle est entre les deux
export const ROUE_OCCULTE: Roue = {
  voies: ['Voie Stellaire', 'Voie Céleste', 'Voie Noire & Nécromancie'],
  primaires: ['Voie Céleste', 'Voie Noire & Nécromancie'],
  courts: { 'Voie Noire & Nécromancie': 'Voie Noire' }
}
// Écoles sans lien entre elles : celles de la FOR d'un côté, celles de la DEX de l'autre ;
// une part sur deux teintée pour les distinguer
export const ROUE_MARTIALE: Roue = {
  voies: [
    'Impact',
    'Berserker',
    'Finesse',
    'Tactique',
    'Danse de combat',
    'Arts Martiaux',
    'Assassinat',
    'Archerie'
  ],
  primaires: [],
  fonds: ['Impact', 'Finesse', 'Danse de combat', 'Assassinat'],
  courts: { 'Danse de combat': 'Danse', 'Arts Martiaux': 'Arts martiaux' }
}
/** Section de la liste → roue qui l'affiche */
export const ROUES: Record<string, Roue> = {
  elemental: ROUE_ELEMENTAIRE,
  occult_celestial: ROUE_OCCULTE,
  martial: ROUE_MARTIALE
}

export const TAILLE_ROUE = 860
const C = TAILLE_ROUE / 2
/** Rayon de chaque anneau, index = palier */
export const ANNEAUX = [0, 92, 178, 262, 340]
const RAYON_NOEUD = 19

/** Largeur d'une part, en radians */
export const largeurPart = (roue: Roue) => (2 * Math.PI) / roue.voies.length
/** Angle du milieu de la part d'une voie ; la première est en haut */
export const angleVoie = (roue: Roue, v: string) =>
  -Math.PI / 2 + roue.voies.indexOf(v) * largeurPart(roue)
export const polaire = (r: number, a: number) => ({
  x: C + r * Math.cos(a),
  y: C + r * Math.sin(a)
})

type Point = { x: number; y: number; a: number; r: number }

export function placerRoue(sorts: Sort[], roue: Roue) {
  const pos = new Map<string, Point>()
  for (const t of [1, 2, 3, 4])
    for (const v of roue.voies) {
      const a0 = angleVoie(roue, v)
      // Deux sorts dans la même case : celui dont les parents penchent à gauche passe à gauche
      const penche = (s: Sort) => {
        const p = parents(s).flatMap((x) => pos.get(x.id) ?? [])
        return (
          p.reduce((m, x) => m + Math.atan2(Math.sin(x.a - a0), Math.cos(x.a - a0)), 0) /
          (p.length || 1)
        )
      }
      const grp = sorts
        .filter((s) => s.tier === t && s.subCategory === v)
        .sort((a, b) => penche(a) - penche(b))
      // Les sorts d'une même case se partagent les trois quarts de la part ; à trois (écoles
      // martiales), presque toute la part, sinon ils se chevauchent sur l'anneau 2
      const pas = (largeurPart(roue) * (grp.length > 2 ? 0.95 : 0.75)) / grp.length
      grp.forEach((s, i) => {
        const a = a0 + (i - (grp.length - 1) / 2) * pas
        pos.set(s.id, { a, r: ANNEAUX[t], ...polaire(ANNEAUX[t], a) })
      })
    }
  const aretes = sorts.flatMap((s) =>
    parents(s).flatMap((p) => {
      const a = pos.get(p.id)
      const b = pos.get(s.id)!
      if (!a) return []
      const rm = (a.r + b.r) / 2
      const [p1, c1, c2, p2] = [
        polaire(a.r + RAYON_NOEUD, a.a),
        polaire(rm, a.a),
        polaire(rm, b.a),
        polaire(b.r - RAYON_NOEUD, b.a)
      ]
      const d = `M${p1.x} ${p1.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`
      return [{ de: p.id, vers: s.id, d }]
    })
  )
  return { pos, aretes }
}

/* ---------- Arbre d'une voie ---------- */

export const COLONNE = 210
export const LIGNE = 56
export const NOEUD = { l: 180, h: 44 }

/** Une colonne par palier ; les prérequis d'autres voies deviennent des renvois */
export function placerVoie(voie: string) {
  const propres = SORTS.filter((s) => s.subCategory === voie)
  const renvois = new Map<string, Sort>()
  propres.forEach((s) => parents(s).forEach((p) => p.subCategory !== voie && renvois.set(p.id, p)))
  const tous = [...propres, ...renvois.values()]
  const pos = new Map<string, { i: number; x: number; y: number }>()
  const cols = [1, 2, 3, 4].map((t) => tous.filter((s) => s.tier === t))
  cols.forEach((col, c) => {
    // Barycentre des parents : limite les croisements sans moteur de mise en page
    const bary = (s: Sort) => {
      const p = parents(s).flatMap((x) => pos.get(x.id) ?? [])
      return p.length ? p.reduce((t, x) => t + x.i, 0) / p.length : renvois.has(s.id) ? -1 : 99
    }
    col.sort((a, b) => bary(a) - bary(b))
    col.forEach((s, i) => pos.set(s.id, { i, x: c * COLONNE, y: i * LIGNE }))
  })
  const hauteur = Math.max(...cols.map((c) => c.length)) * LIGNE - (LIGNE - NOEUD.h)
  // Colonnes centrées verticalement
  cols.forEach((col) =>
    col.forEach(
      (s) => (pos.get(s.id)!.y += (hauteur - (col.length * LIGNE - (LIGNE - NOEUD.h))) / 2)
    )
  )
  const noeuds = tous.map((s) => ({ sort: s, renvoi: renvois.has(s.id), ...pos.get(s.id)! }))
  const aretes = propres.flatMap((s) =>
    parents(s).map((p) => {
      const a = pos.get(p.id)!
      const b = pos.get(s.id)!
      return {
        de: p.id,
        vers: s.id,
        renvoi: renvois.has(p.id),
        d: courbeH(a.x + NOEUD.l, a.y + NOEUD.h / 2, b.x, b.y + NOEUD.h / 2)
      }
    })
  )
  // Sorts d'autres voies qui dépendent de celle-ci
  const sortants = SORTS.filter(
    (s) => s.subCategory !== voie && parents(s).some((p) => p.subCategory === voie)
  )
  return { noeuds, aretes, sortants, largeur: 3 * COLONNE + NOEUD.l, hauteur }
}
