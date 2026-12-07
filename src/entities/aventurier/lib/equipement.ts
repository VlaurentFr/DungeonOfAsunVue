// Équipement de la fiche : armes, armures et autres objets, pris dans le catalogue du wiki ou inventés
import OBJETS from '@/data/rules/objets.json'
import { LIBELLES, type Objet, type TypeObjet } from '../model/types'

export type ObjetCatalogue = Omit<Objet, 'qte' | 'equipe'> & { prix: string }

/** Attributs de touche possibles pour une arme */
export const ATTRIBUTS_ARME = Object.values(LIBELLES)

const vide = { degats: '', attribut: '', pr: 0, malusDex: 0, detail: '' }
const nombre = (s = '') => Number.parseInt(s.replace('+', ''), 10) || 0
const col = (t: { colonnes: string[] }, debut: string) =>
  t.colonnes.findIndex((c) => c.startsWith(debut))

// Chaque table du wiki devient des objets de fiche, champ par champ
function depuisTable(t: (typeof OBJETS)[number]): ObjetCatalogue[] {
  const prix = col(t, 'Prix')
  return t.lignes.map((l): ObjetCatalogue => {
    const base = { ...vide, nom: l[0], prix: prix >= 0 ? l[prix] : '' }
    if (t.titre === 'Armes')
      return {
        ...base,
        type: 'arme',
        degats: l[col(t, 'Dégâts')],
        attribut: l[col(t, 'Attribut')],
        detail: l[col(t, 'Propriétés')]
      }
    if (t.titre === 'Focalisateurs')
      return { ...base, type: 'arme', detail: `Focalisateur · ${l[col(t, 'Propriétés')]}` }
    if (t.titre.startsWith('Armures'))
      return {
        ...base,
        type: 'armure',
        pr: nombre(l[col(t, 'Protection')]),
        malusDex: nombre(l[col(t, 'Malus')])
      }
    return { ...base, type: 'objet', detail: l[col(t, 'Propriétés')] ?? '' }
  })
}

export const CATALOGUE: ObjetCatalogue[] = OBJETS.flatMap(depuisTable)

/** Type d'un objet sans type (anciennes fiches, sets, prétirés) : le catalogue d'abord, puis son détail */
export function typeObjet(nom: string, detail = ''): TypeObjet {
  const connu = CATALOGUE.find((o) => o.nom === nom)
  if (connu) return connu.type
  if (/^\d+d\d+/.test(detail) || detail.startsWith('Focalisateur')) return 'arme'
  if (/^PR\b/.test(detail)) return 'armure'
  return 'objet'
}

/**
 * Sépare un détail écrit d'un bloc (« 1d8 · FOR · Polyvalente », « PR 4 · Malus DEX -1 »)
 * en champs : dégâts, attribut, PR, malus ; le reste demeure le détail libre.
 */
export function decouperDetail(detail: string) {
  const champs = { ...vide }
  const reste: string[] = []
  for (const part of detail
    .split('·')
    .map((p) => p.trim())
    .filter(Boolean)) {
    const pr = part.match(/^PR\s*([+-]?\d+)$/)
    const malus = part.match(/^Malus DEX\s*(-?\d+)$/)
    if (!champs.degats && /^\d+d\d+([+-]\d+)?$/.test(part)) champs.degats = part
    else if (!champs.attribut && ATTRIBUTS_ARME.includes(part)) champs.attribut = part
    else if (pr) champs.pr = nombre(pr[1])
    else if (malus) champs.malusDex = nombre(malus[1])
    else reste.push(part)
  }
  champs.detail = reste.join(' · ')
  return champs
}

/** Objet ajouté en cours de partie (wiki ou inventé) : il arrive dans le sac */
export function versObjet(o: Partial<ObjetCatalogue> & Pick<Objet, 'nom' | 'type'>): Objet {
  return {
    ...vide,
    nom: o.nom,
    type: o.type,
    degats: o.degats ?? '',
    attribut: o.attribut ?? '',
    pr: o.pr ?? 0,
    malusDex: o.malusDex ?? 0,
    detail: o.detail ?? '',
    qte: 1,
    equipe: false
  }
}

/** Objet d'un set de départ ou d'un prétiré : armes et armures sont déjà portées */
export function objetDeDepart(nom: string, detail: string, qte = 1): Objet {
  const type = typeObjet(nom, detail)
  return { ...decouperDetail(detail), nom, qte, type, equipe: type !== 'objet' }
}

/** Les champs d'un objet en une ligne courte (« 1d8 · FOR · Polyvalente », « PR 4 · Malus DEX -1 ») */
export function resumeObjet(
  o: Pick<Objet, 'degats' | 'attribut' | 'pr' | 'malusDex' | 'detail' | 'type'>
) {
  const parts =
    o.type === 'arme'
      ? [o.degats, o.attribut]
      : o.type === 'armure'
        ? [`PR ${o.pr}`, o.malusDex ? `Malus DEX ${o.malusDex}` : '']
        : []
  return [...parts, o.detail].filter(Boolean).join(' · ')
}

/** PR et malus de DEX des armures et boucliers équipés */
export function protectionPortee(equipement: Objet[]) {
  const portees = equipement.filter((o) => o.equipe && o.type === 'armure')
  return {
    pr: portees.reduce((t, o) => t + o.pr, 0),
    malusDex: portees.reduce((t, o) => t + o.malusDex, 0)
  }
}
