// Contenu du guide « Première partie » : rappel des règles et sommaire de la page

export const REGLES = [
  {
    titre: 'Un d20, et il faut faire petit',
    lignes: [
      'Pour réussir, lancez un d20 : il faut faire <strong>moins ou autant que votre Attribut + votre Maîtrise</strong>.',
      'Un <strong>1 naturel</strong> est un Critique Héroïque, un <strong>20 naturel</strong> un Échec Sombre.',
      'Avec l’avantage, lancez 2d20 et gardez le plus bas ; avec le désavantage, le plus haut.'
    ],
    lien: { texte: 'Les bases du jeu', to: '/regles?tab=tab-engine' }
  },
  {
    titre: 'Quatre attributs, de 1 à 10',
    lignes: [
      '<strong>FOR</strong> : frapper fort, porter lourd, tenir debout.',
      '<strong>DEX</strong> : esquiver, viser, se faufiler.',
      '<strong>INT</strong> : comprendre, déchiffrer, incanter.',
      '<strong>SAG</strong> : percevoir, survivre, résister à Neien.'
    ],
    lien: { texte: 'Les bases du jeu', to: '/regles?tab=tab-engine' }
  },
  {
    titre: 'Ce qui vous garde en vie',
    lignes: [
      '<strong>PV = [FOR + DEX] + 10</strong> au départ : les coups que vous pouvez encaisser.',
      '<strong>PA = [INT + SAG] × 2</strong> : l’Alwu que vous pouvez canaliser pour vos sorts et techniques.',
      'À 0 PV, c’est l’Agonie. À 6 Blessures, la mort, sans deuxième chance.'
    ],
    lien: { texte: 'La création', to: '/regles?tab=tab-creation' }
  },
  {
    titre: 'Un tour de combat',
    lignes: [
      'L’initiative se fait sur un jet de DEX.',
      'À votre tour : <strong>1 déplacement</strong> (jusqu’à 9 m) et <strong>1 action</strong> (attaque, sort, objet ou fuite).',
      'L’esquive est automatique : votre DEX complique les attaques adverses. L’armure (PR) réduit les dégâts reçus.'
    ],
    lien: { texte: 'Le combat', to: '/regles?tab=tab-combat' }
  },
  {
    titre: 'La Corruption de Neien',
    lignes: [
      'Elle monte quand on s’attarde dans les failles.',
      'Quatre stades : Pur, Entaché, Sombre, Perdu.',
      'À 20 points, votre personnage devient un PNJ monstrueux, au service du MJ.'
    ],
    lien: { texte: 'Corruption et économie', to: '/regles?tab=tab-corruption' }
  },
  {
    titre: 'Les créatures',
    lignes: [
      'Chaque créature a une <strong>Menace de 1 à 5</strong> : plus elle est haute, plus il faut courir.',
      'Le bestiaire présente toutes celles que vous risquez de croiser.'
    ],
    lien: { texte: 'Le bestiaire', to: '/wiki-monstre' }
  }
]

export const SOMMAIRE = [
  { id: 'asun', titre: 'Asun en une minute' },
  { id: 'regles', titre: 'Les règles en cinq minutes' },
  { id: 'pretires', titre: 'Quatre personnages prêts à jouer' },
  { id: 'aventure', titre: 'L’aventure d’initiation' },
  { id: 'apres', titre: 'Et après ?' }
]
