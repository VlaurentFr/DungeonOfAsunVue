import BUILDER from '@/data/rules/monsterBuilder.json'

// Couleurs reprises de tes fiches monstres existantes
const COULEURS: Record<string, string> = {
  Passive: '#6f9fd8',
  Attaque: '#e8553d',
  Réaction: '#c2660a',
  Action: '#34D399'
}

// Malus imposé au joueur pour toucher, selon la DEX du monstre (clé JSON : agi)
// (même barème que la fiche de monstre, entities/monstre/ui/BlocStats.vue)
export function malusJoueur(agi: number) {
  if (agi <= 5) return 0
  if (agi <= 8) return -2
  return -4
}

// Échelle d'expressions de dégâts, dans le style de tes fiches (1d6+2, 2d6+4...)
const ECHELLE_DEGATS: [string, number][] = [
  ['1d4', 2.5],
  ['1d6', 3.5],
  ['1d6+1', 4.5],
  ['1d6+2', 5.5],
  ['1d8+2', 6.5],
  ['1d6+4', 7.5],
  ['2d6+1', 8],
  ['2d6+2', 9],
  ['1d10+4', 9.5],
  ['2d6+3', 10],
  ['2d6+4', 11],
  ['2d8+3', 12],
  ['2d8+4', 13],
  ['2d10+3', 14],
  ['2d10+4', 15],
  ['2d10+5', 16],
  ['3d8+3', 16.5],
  ['3d8+5', 18.5],
  ['3d10+3', 19.5],
  ['3d10+5', 21.5],
  ['4d8+6', 24],
  ['4d10+4', 26],
  ['4d10+8', 30],
  ['4d10+10', 32],
  ['5d10+8', 35.5],
  ['5d10+12', 39.5]
]

// Trouve l'expression de dégâts la plus proche d'une moyenne visée
export function formatDegats(moyenne: number) {
  let meilleur = ECHELLE_DEGATS[0]
  for (const entree of ECHELLE_DEGATS) {
    if (Math.abs(entree[1] - moyenne) < Math.abs(meilleur[1] - moyenne)) meilleur = entree
  }
  return { expression: meilleur[0], moyenne: meilleur[1] }
}

function bornes(valeur: number, min: number, max: number) {
  return Math.max(min, Math.min(max, valeur))
}

// Calcule les stats d'un monstre à partir de Menace x Rôle x Template
type Choix = { nom?: string; menace?: number; role?: string; template?: string }
// Le barème JSON est lu par clé (menace, rôle, template) : on l'indexe sans le typer finement
type Bareme = Record<string, any>

export function buildMonster(
  { nom = '', menace = 1, role = 'frappeur', template = 'standard' }: Choix,
  cfg: Bareme = BUILDER
) {
  const base = cfg.menace[String(menace)]
  const r = cfg.roles[role]
  const t = cfg.templates[template]
  if (!base || !r || !t) throw new Error('Menace, rôle ou template inconnu')

  const pv = Math.max(1, Math.round(base.pv * r.pv_mult * (t.pv_mult ?? 1)))
  const bonus = bornes(
    base.bonus + r.bonus_mod + (t.bonus_mod ?? 0),
    0,
    cfg.plafonds.bonus_attaque_max
  )
  const cible = base.degats * r.degats_mult * (t.degats_mult ?? 1)
  const degats = formatDegats(cible)
  const agi = bornes(r.agi, 1, cfg.plafonds.agi_max)

  const attributs = {
    for: bornes(r.attributs.for, 1, cfg.plafonds.attribut_max),
    agi,
    int: bornes(r.attributs.int, 1, cfg.plafonds.attribut_max),
    cha: bornes(r.attributs.cha, 1, cfg.plafonds.attribut_max)
  }

  const remplace = (txt: string) =>
    txt.replace('{menace}', String(menace)).replace('{soin}', String(menace * 3))

  const capacites: { headline: string; title: string; content: string }[] = [
    {
      headline: 'Attaque',
      title: 'Attaque de base',
      content: `Inflige ${degats.expression} dégâts.`
    },
    { ...r.capacite, content: remplace(r.capacite.content) }
  ]
  if (t.capacites_supp) {
    for (let i = 0; i < t.capacites_supp; i++) {
      capacites.push({
        headline: 'Passive',
        title: `À définir (${t.nom})`,
        content: 'Capacité supplémentaire à écrire par le MJ.'
      })
    }
  }
  for (const trait of t.traits) capacites.push({ ...trait })

  return {
    nom,
    menace,
    role,
    template,
    roleNom: r.nom,
    templateNom: t.nom,
    pv,
    bonus,
    seuil: bonus + 10, // le MJ touche si d20 <= seuil ; >= 20 = touche automatique
    degats: degats.expression,
    degatsMoyens: Math.round(degats.moyenne * 10) / 10,
    agi,
    malusJoueur: malusJoueur(agi),
    attributs,
    capacites,
    cout: Math.round(cfg.budget.cout_menace[String(menace)] * (r.cout ?? 1) * t.cout * 100) / 100
  }
}

export type MonstreCalcule = ReturnType<typeof buildMonster>

// Squelette de fiche JSON au format des fiches de monstre (data/articles/monstre)
export function buildMonsterJson(m: MonstreCalcule) {
  return {
    citation: '',
    citation_author: '',
    tags: ['Famille à définir', 'Habitat à définir', `Menace ${m.menace}`],
    surname: m.nom || 'Nom à définir',
    image: '',
    menace: m.menace,
    role: m.roleNom,
    template: m.templateNom,
    pv: m.pv,
    attributs: m.attributs,
    attaque: { bonus: m.bonus, degats: m.degats },
    infos: [
      { label: 'Groupe', value: 'À définir' },
      { label: 'Famille', value: 'À définir' },
      { label: 'Habitat', value: 'À définir' },
      { label: 'Taille', value: 'À définir' },
      { label: 'Mode de vie', value: 'À définir' },
      { label: 'Activité', value: 'À définir' }
    ],
    habitats: [],
    presentation: ['À écrire.'],
    link_articles: [],
    sections: [
      {
        title: 'Habitat et comportement',
        title_border: '#34D399',
        type: 'cards',
        content: [
          { headline: 'Où', title: 'Habitat', content: 'À écrire.', color: '#e8553d' },
          { headline: 'Comment', title: 'Comportement', content: 'À écrire.', color: '#c2660a' },
          {
            headline: 'Indices',
            title: 'Signes de présence',
            content: 'À écrire.',
            color: '#6f9fd8'
          }
        ]
      },
      {
        title: 'Forces et faiblesses',
        type: 'cards',
        content: [
          { headline: 'Faiblesses', title: '', content: 'À écrire.', color: '#c2660a' },
          {
            headline: 'Résistances',
            title: '',
            content: 'Aucune résistance notable.',
            color: '#6f9fd8'
          },
          {
            headline: 'Immunités',
            title: '',
            content: 'Aucune immunité notable.',
            color: '#a3a9b1'
          }
        ]
      },
      {
        title: 'Capacités',
        type: 'politique_list_long',
        content: m.capacites.map((c) => ({ ...c, color: COULEURS[c.headline] || '#a3a9b1' }))
      },
      {
        title: 'Butin et dépouilles',
        type: 'loot',
        content: [
          {
            title: 'À définir',
            rarity: 'Commun',
            color: '#5fb37c',
            kind: 'Objets divers',
            rate: 'Fréquent',
            content: 'À écrire.',
            link_article: null
          }
        ]
      },
      { title: '', type: 'banner', subtitle: 'Conseil de chasseur', content: 'À écrire.' },
      { title: 'Secrets', type: 'dm-banner', content: 'À écrire.' }
    ]
  }
}
