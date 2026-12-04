// Générateur de rencontres : budget et composition.
// Reprend le barème de l'onglet Situations (monsterBuilder.json), sans règle nouvelle.
import BUILDER from '@/data/rules/monsterBuilder.json'

const B = BUILDER.budget
type Id = { id: string }
const trouve = <T extends Id>(liste: T[], id?: string) => liste.find((x) => x.id === id)

export type Reglages = {
  nbPj: number
  rangId: string
  difficulteId: string
  pressionId?: string
  potionsId?: string
  groupeId?: string
  /** Modificateur de la situation (1 sans situation) */
  modif?: number
}

/** Budget = PJ × budget par PJ (rang, difficulté) × Pression × potions × composition × situation */
export function budgetRencontre(r: Reglages): number {
  const rang = trouve(B.rangs, r.rangId) ?? B.rangs[0]
  const budgets = rang.budgets as Record<string, number>
  const parPj = budgets[r.difficulteId] ?? budgets.standard
  const mult =
    (trouve(B.pression_usage, r.pressionId)?.mult ?? 1) *
    (trouve(B.potions_usage, r.potionsId)?.mult ?? 1) *
    (trouve(B.composition_groupe, r.groupeId)?.mult ?? 1)
  return Math.round(Math.max(1, Number(r.nbPj) || 1) * parPj * mult * (r.modif ?? 1) * 10) / 10
}

// Les fiches donnent le nom du rôle et du template (« Cogneur »), le barème leur id
const parNom = <T extends { nom: string }>(o: Record<string, T>) =>
  Object.fromEntries(Object.entries(o).map(([id, v]) => [v.nom, { id, ...v }]))
export const ROLES = parNom(BUILDER.roles)
export const TEMPLATES = parNom(BUILDER.templates)

export type Creature = {
  id: number
  menace: number
  role: string
  template: string
  famille: string
  groupe: string
}

/** Coût = coût de la Menace × coût du rôle × coût du template */
export const cout = (m: Creature) =>
  ((B.cout_menace as Record<string, number>)[String(m.menace)] ?? 0) *
  (ROLES[m.role]?.cout ?? 1) *
  (TEMPLATES[m.template]?.cout ?? 1)

/** Un Menu Fretin compte pour moitié dans le plafond de créatures */
export const poids = (m: Creature) => (m.template === BUILDER.templates.pietaille.nom ? 0.5 : 1)
export const EFFECTIF_MAX = 8

export type Ligne<M extends Creature> = { monstre: M; qte: number; verrou: boolean }

export const totalLignes = <M extends Creature>(lignes: Ligne<M>[]) =>
  lignes.reduce((s, l) => s + cout(l.monstre) * l.qte, 0)
export const effectifLignes = <M extends Creature>(lignes: Ligne<M>[]) =>
  lignes.reduce((s, l) => s + poids(l.monstre) * l.qte, 0)

/** Ligne sur mesure : une créature chiffrée à la main (ids du barème), hors bestiaire */
export type LigneSurMesure = {
  nom: string
  menace: number
  role: string
  template: string
  qte: number
}

/** Même coût que `cout`, d'après les ids du barème (Menace × rôle × modèle) × quantité */
export const coutSurMesure = (l: LigneSurMesure) =>
  ((B.cout_menace as Record<string, number>)[String(l.menace)] ?? 0) *
  ((BUILDER.roles as Record<string, { cout: number }>)[l.role]?.cout ?? 1) *
  ((BUILDER.templates as Record<string, { cout: number }>)[l.template]?.cout ?? 1) *
  l.qte
export const effectifSurMesure = (l: LigneSurMesure) =>
  (l.template === 'pietaille' ? 0.5 : 1) * l.qte

/** Mêmes seuils que l'onglet Situations */
export function verdict(total: number, budget: number) {
  const ecart = budget > 0 ? (total - budget) / budget : 0
  if (total === 0) return { texte: 'Aucun ennemi', niveau: 'vide' }
  if (ecart < -0.2) return { texte: 'Plus facile que prévu', niveau: 'facile' }
  if (ecart <= 0.1) return { texte: 'Dans le budget', niveau: 'ok' }
  if (ecart <= 0.3) return { texte: 'Au-dessus du budget : plus dur que prévu', niveau: 'dur' }
  return { texte: 'Très au-dessus du budget : risque de défaite du groupe', niveau: 'danger' }
}

/**
 * Compose une rencontre : une créature de tête (la plus forte qui tienne dans ~60 % du budget),
 * puis des renforts de la même famille, à défaut du même groupe, à défaut de l'habitat,
 * jusqu'à atteindre au moins 90 % du budget sans dépasser 110 % ni le plafond de créatures.
 * Les lignes verrouillées sont gardées telles quelles.
 * `budget` et `effectifMax` sont ce qui reste une fois les lignes sur mesure déduites.
 */
export function composer<M extends Creature>({
  candidats,
  budget,
  verrous = [],
  melange = false,
  alea = Math.random,
  effectifMax = EFFECTIF_MAX
}: {
  candidats: M[]
  budget: number
  verrous?: Ligne<M>[]
  melange?: boolean
  alea?: () => number
  effectifMax?: number
}): Ligne<M>[] {
  const pioche = <T>(l: T[]) => l[Math.floor(alea() * l.length)]
  const lignes: Ligne<M>[] = verrous.map((l) => ({ ...l, verrou: true }))
  // Une ligne verrouillée garde sa quantité ; des renforts de la même espèce vont sur une ligne à part
  const libres = candidats
  const plafond = budget * 1.1

  if (!lignes.length) {
    const sousSoixante = libres.filter((m) => cout(m) <= budget * 0.6)
    const base = sousSoixante.length ? sousSoixante : libres.filter((m) => cout(m) <= plafond)
    if (!base.length) return []
    const plusFort = Math.max(...base.map(cout))
    lignes.push({
      monstre: pioche(base.filter((m) => cout(m) >= plusFort * 0.5)),
      qte: 1,
      verrou: false
    })
  }
  const tete = lignes[0].monstre

  // Garde-fou : chaque tour ajoute une créature, l'effectif est plafonné
  for (let tour = 0; tour < 50 && totalLignes(lignes) < budget * 0.9; tour++) {
    const reste = plafond - totalLignes(lignes)
    const effectif = effectifLignes(lignes)
    const options = libres.filter((m) => cout(m) <= reste && effectif + poids(m) <= effectifMax)
    if (!options.length) break
    const preferees = melange
      ? options
      : [
          options.filter((m) => m.famille === tete.famille),
          options.filter((m) => m.groupe === tete.groupe),
          options
        ].find((l) => l.length)!
    // Une fois sur deux, on renforce une espèce déjà présente : des bandes plutôt qu'un zoo
    const presentes = preferees.filter((m) =>
      lignes.some((l) => !l.verrou && l.monstre.id === m.id)
    )
    const choix = presentes.length && alea() < 0.5 ? pioche(presentes) : pioche(preferees)
    const ligne = lignes.find((l) => !l.verrou && l.monstre.id === choix.id)
    if (ligne) ligne.qte++
    else lignes.push({ monstre: choix, qte: 1, verrou: false })
  }
  return lignes
}

/** Lien partageable : « 12x3.5x1 » (id x quantité) */
export const encoder = <M extends Creature>(lignes: Ligne<M>[]) =>
  lignes.map((l) => `${l.monstre.id}x${l.qte}`).join('.')
export function decoder<M extends Creature>(texte: string, monstres: M[]): Ligne<M>[] {
  const lignes: Ligne<M>[] = []
  for (const [id, qte] of texte.split('.').map((bout) => bout.split('x').map(Number))) {
    const monstre = monstres.find((m) => m.id === id)
    if (!monstre || !(qte > 0 && qte <= 99)) continue
    // Une même espèce citée deux fois (ligne verrouillée + renforts) redevient une seule ligne
    const deja = lignes.find((l) => l.monstre.id === id)
    if (deja) deja.qte = Math.min(99, deja.qte + qte)
    else lignes.push({ monstre, qte, verrou: false })
  }
  return lignes
}
