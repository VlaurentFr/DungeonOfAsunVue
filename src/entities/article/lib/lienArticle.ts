import { ARTICLES } from '../api/articles'

// Nom affiché et URL de liste de chaque type d'article
export const TYPES: Record<string, { nom: string; url: string }> = {
  histoire: { nom: 'Histoire', url: '/wiki-histoire' },
  cult: { nom: 'Culte', url: '/wiki-cults' },
  faction: { nom: 'Faction', url: '/wiki-factions' },
  peuple: { nom: 'Peuple', url: '/wiki-peuples' },
  divinites: { nom: 'Divinité', url: '/wiki-divinites' },
  monstre: { nom: 'Créature', url: '/wiki-monstre' },
  personnage: { nom: 'Personnage', url: '/wiki-personnages' },
  geographie: { nom: 'Lieu', url: '/wiki-geographie' },
  univers: { nom: 'Univers', url: '/wiki-univers' }
}

export type Lien = { type: string; id: number }

// Article de l'index + son URL, ou null si le lien pointe dans le vide
export const lienArticle = (l?: Lien | null) => {
  if (!l) return null
  const a = ARTICLES.find((x) => x.type === l.type && x.id === l.id)
  if (!a) return null
  return {
    ...a,
    nomType: TYPES[a.type]?.nom ?? a.type,
    lien: `${a.url ?? TYPES[a.type]?.url ?? '/wiki'}/${a.id}`
  }
}
