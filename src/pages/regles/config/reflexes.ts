// Règles réflexes de l'accueil : résumés validés par l'auteur, tirés des onglets.
// `section` est l'ancre du <h3> visé (voir lib/sections.ts, fonction ancre) ;
// `mots` rend la section trouvable par la recherche sous ces noms-là.

export type Reflexe = {
  titre: string
  resume: string
  onglet: string
  section: string
  mots: string
}

export const REFLEXES: Reflexe[] = [
  {
    titre: 'Le jet',
    resume: 'd20 ≤ Attribut + Maîtrise. 1 naturel : critique héroïque ; 20 : échec sombre.',
    onglet: 'tab-engine',
    section: 'le-jet-roll-under-d20',
    mots: 'jet d20 roll-under réussite seuil'
  },
  {
    titre: 'Avantage',
    resume: '2d20, on garde le plus bas ; désavantage, le plus haut. Les deux s’annulent.',
    onglet: 'tab-engine',
    section: 'avantage-et-desavantage',
    mots: 'avantage désavantage 2d20'
  },
  {
    titre: 'Absorption',
    resume:
      'L’armure retire sa PR à chaque coup (3 à 8 selon le rang), mais un coup qui touche fait toujours au moins 1.',
    onglet: 'tab-combat',
    section: 'esquive-et-armure',
    mots: 'absorption PR armure parade bouclier'
  },
  {
    titre: 'À 0 PV',
    resume:
      'Agonie : agir exige un jet de FOR, chaque attaque subie ajoute 2 Blessures. À 6, c’est fini.',
    onglet: 'tab-combat',
    section: 'a-0-pv-l-agonie',
    mots: 'agonie mourant mort 0 PV'
  },
  {
    titre: 'Blessures',
    resume:
      '+1 sur un critique ou un coup grave (la moitié des PV Max). Chaque palier retire 1 à 3 aux seuils.',
    onglet: 'tab-combat',
    section: 'blessures-et-paliers',
    mots: 'blessures paliers coup grave séquelles'
  },
  {
    titre: 'Corruption',
    resume: '6 points : Marques Noires. 16 : plus de soins au repos. 20 : Damnation.',
    onglet: 'tab-corruption',
    section: 'l-emprise-de-neien-les-4-stades-de-la-corruption',
    mots: 'corruption Neien marques noires damnation'
  }
]
