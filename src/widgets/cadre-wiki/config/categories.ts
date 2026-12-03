// Catégories du wiki : une seule liste pour le menu latéral et la page Sommaire.
import { ARTICLES } from '@/entities/article'
import { LIVRES } from '@/entities/livre'

export type Categorie = {
  label: string
  to: string
  icon: string
  /** Phrase d'accroche affichée sur la page Sommaire */
  texte: string
  /** Segment d'URL qui rend la catégorie active dans le menu */
  match?: string
  count?: number
  /** Page pas encore créée : lien grisé et badge « Bientôt » */
  bientot?: boolean
  /** « jeu » : bestiaire, sorts, objets (règles) ; sinon le lore */
  jeu?: boolean
  /** Page hors du wiki : on l'annonce à la place du compteur */
  vers?: string
}

const compte = (...types: string[]) => ARTICLES.filter((a) => types.includes(a.type)).length

export const CATEGORIES: Categorie[] = [
  {
    label: 'Univers',
    to: '/wiki-univers',
    match: 'wiki-univers',
    icon: 'fas fa-globe-europe',
    count: compte('univers', 'divinites'),
    texte: "Découvrez l'univers de Dungeon of Asun, sa cosmologie et ses divinités."
  },
  {
    label: 'Histoire',
    to: '/wiki-histoire',
    match: 'wiki-histoire',
    icon: 'fas fa-book',
    count: compte('histoire'),
    texte: "Découvrez l'histoire de Dungeon of Asun, de la création du monde à nos jours."
  },
  // Pas encore d'article de lieu : « Bientôt » jusqu'au premier publié
  {
    label: 'Géographie',
    to: '/wiki-geographie',
    match: 'wiki-geographie',
    icon: 'fas fa-map-marked-alt',
    count: compte('geographie'),
    bientot: !compte('geographie'),
    texte: 'Découvrez la géographie de Dungeon of Asun, ses continents et ses régions.'
  },
  {
    label: 'Peuples',
    to: '/wiki-peuples',
    match: 'wiki-peuples',
    icon: 'fas fa-users',
    count: compte('peuple'),
    texte: 'Découvrez les peuples de Dungeon of Asun, leurs cultures et leurs sociétés.'
  },
  {
    label: 'Factions',
    to: '/wiki-factions',
    match: 'wiki-factions',
    icon: 'fas fa-user-shield',
    count: compte('faction'),
    texte: 'Découvrez les factions de Dungeon of Asun, leurs objectifs et leurs relations.'
  },
  {
    label: 'Cultes et religions',
    to: '/wiki-cults',
    match: 'wiki-cults',
    icon: 'fas fa-praying-hands',
    count: compte('cult'),
    texte:
      'Découvrez les cultes et religions de Dungeon of Asun, leurs croyances et leurs pratiques.'
  },
  {
    label: 'Personnages',
    to: '/wiki-personnages',
    match: 'wiki-personnages',
    icon: 'fas fa-user',
    count: compte('personnage'),
    texte:
      'Découvrez les personnages de Dungeon of Asun, leurs histoires et leurs caractéristiques.'
  },
  {
    label: 'Créatures',
    to: '/wiki-monstre',
    match: 'wiki-monstre',
    icon: 'fas fa-skull',
    count: compte('monstre'),
    jeu: true,
    texte:
      'Découvrez les monstres et créatures de Dungeon of Asun, leurs habitats et leurs comportements.'
  },
  {
    label: `Sorts d'Alwu`,
    to: '/regles?tab=tab-abilities',
    icon: 'fas fa-burn',
    vers: 'Règles',
    jeu: true,
    texte:
      "Découvrez les sorts d'Alwu et les compétences de Dungeon of Asun, leurs effets et leurs utilisations."
  },
  {
    label: 'Objets',
    to: '/wiki-object',
    match: 'wiki-object',
    icon: 'fas fa-boxes',
    jeu: true,
    texte: 'Découvrez les objets de Dungeon of Asun, leurs propriétés et leurs utilisations.'
  }
]

export const GROUPES = [
  { id: 'monde', titre: 'Le monde', categories: CATEGORIES.filter((c) => !c.jeu) },
  { id: 'jeu', titre: 'Pour jouer', categories: CATEGORIES.filter((c) => c.jeu) }
]

/** Entrée à part : des livres écrits dans l'univers, pas des articles */
export const BIBLIOTHEQUE = {
  label: "Bibliothèque d'Eone",
  sousTitre: "Écrits de l'univers",
  to: '/bibliotheque',
  icon: 'fab fa-octopus-deploy',
  count: LIVRES.length
}
