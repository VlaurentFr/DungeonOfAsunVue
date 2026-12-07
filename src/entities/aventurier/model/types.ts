// Format d'un aventurier du Builder et constantes du personnage.
export type Cle = 'for' | 'agi' | 'int' | 'cha'
export const CLES: Cle[] = ['for', 'agi', 'int', 'cha']
export const LIBELLES: Record<Cle, string> = { for: 'FOR', agi: 'DEX', int: 'INT', cha: 'SAG' }
export type Attributs = Record<Cle, number>

export type TypeObjet = 'arme' | 'armure' | 'objet'
export const TYPES_OBJET: TypeObjet[] = ['arme', 'armure', 'objet']
export type Objet = {
  nom: string
  /** Propriétés ou effet, en texte libre */
  detail: string
  qte: number
  type: TypeObjet
  /** Porté ou en main ; sinon dans le sac */
  equipe: boolean
  /** Arme : dés de dégâts (« 1d8 ») et attribut de touche (« FOR ») */
  degats: string
  attribut: string
  /** Armure ou bouclier : protection et malus de DEX (négatif ou 0) */
  pr: number
  malusDex: number
}

export const SCHEMA = 1
// Ici et non dans la feature de création : normaliser en a besoin pour borner l'acte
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
  /** Dons et handicaps inventés par le joueur : nom → description (le nom figure aussi dans dons ou handicaps) */
  textesPerso: Record<string, string>
  metier: string
  /** Avantage d'un métier inventé (les métiers officiels ont le leur dans les règles) */
  metierTexte: string
  set: string
  equipement: Objet[]
  ec: number
  etat: {
    pv: number | null
    pa: number | null
    corruption: number
    blessures: number
    /** Module optionnel de la Pression : jauge du combat en cours */
    pression: number
    /** Utilisations de Gonflé à bloc depuis le dernier repos long (piste) */
    gonfles: number
    /** Éclatements subis dans le combat en cours (escalade du d6) */
    eclatements: number
  }
  reponses: Record<string, string>
  notes: string
}

export const zero = (): Attributs => ({ for: 0, agi: 0, int: 0, cha: 0 })
