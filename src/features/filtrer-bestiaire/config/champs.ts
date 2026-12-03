export const NIVEAUX = [1, 2, 3, 4, 5]

export const CHAMPS = ['q', 'groupe', 'famille', 'habitat', 'taille', 'role', 'template'] as const
export type Champ = (typeof CHAMPS)[number]
export type Filtres = Record<Champ, string>

export const SELECTS = [
  { champ: 'groupe', libelle: 'Groupe', tous: 'Tous' },
  { champ: 'famille', libelle: 'Famille', tous: 'Toutes' },
  { champ: 'habitat', libelle: 'Habitat', tous: 'Tous' },
  { champ: 'taille', libelle: 'Taille', tous: 'Toutes' },
  { champ: 'role', libelle: 'Rôle', tous: 'Tous' },
  { champ: 'template', libelle: 'Template', tous: 'Tous' }
] as const

export type ChampSelect = (typeof SELECTS)[number]['champ']
