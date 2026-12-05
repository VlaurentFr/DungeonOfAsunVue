import { describe, expect, it } from 'vitest'
import { MONSTRES } from '@/entities/monstre'
import { ajouterDon, ajusterNoms, individusDeRencontre, nomPj } from '../lib/combat'
import { normaliserSeance } from '../lib/seance'

describe('noms des PJ', () => {
  it('suivent nbPj sans perdre les noms existants', () => {
    expect(ajusterNoms(['Aldo', ' ', 3], 4)).toEqual(['Aldo', 'PJ 2', 'PJ 3', 'PJ 4'])
    expect(ajusterNoms(['Aldo', 'Bea', 'Cyr'], 2)).toEqual(['Aldo', 'Bea'])
    expect(normaliserSeance({ nbPj: 3, nomsPj: ['Aldo'] }).nomsPj).toEqual(['Aldo', 'PJ 2', 'PJ 3'])
    expect(nomPj(['', 'Bea'], 0)).toBe('PJ 1')
  })
})

describe('individus du combat', () => {
  const m = MONSTRES[0]
  const surMesure = { nom: 'Rôdeur', menace: 3, role: 'frappeur', template: 'standard', qte: 2 }

  it('crée une ligne par individu, numérotée quand le nom se répète', () => {
    const ind = individusDeRencontre({
      creatures: [
        { id: m.id, qte: 3, verrou: false },
        { id: -1, qte: 2, verrou: false } // inconnu : ignoré
      ],
      surMesure: [surMesure, { ...surMesure, nom: ' ', qte: 1 }]
    })
    expect(ind.map((i) => i.nom)).toEqual([
      `${m.title} 1`,
      `${m.title} 2`,
      `${m.title} 3`,
      'Rôdeur 1',
      'Rôdeur 2',
      'Sur mesure'
    ])
    expect(ind[0]).toMatchObject({ pvMax: m.pv, pv: m.pv, etats: [], vaincu: false })
    expect(new Set(ind.map((i) => i.id)).size).toBe(6)
    expect(individusDeRencontre({ creatures: [], surMesure: [] })).toEqual([])
    expect(
      individusDeRencontre({ creatures: [{ id: m.id, qte: 1, verrou: false }], surMesure: [] })[0]
        .nom
    ).toBe(m.title)
  })
})

describe('combat et butin enregistrés', () => {
  const bon = { id: 'i0', nom: 'Gobelin 1', pvMax: 10, pv: 4, etats: ['À terre'], vaincu: false }

  it('relit les individus : bornes, types, doublons, vaincu à 0 PV', () => {
    const { combat } = normaliserSeance({
      combat: {
        individus: [
          bon,
          { ...bon }, // id en double
          { ...bon, id: 'i1', pv: 50, etats: ['A', 'A', 3, ''] },
          { ...bon, id: 'i2', pv: 0 },
          { ...bon, id: 'i3', pv: -5, vaincu: 'oui' },
          { ...bon, id: 'i4', pvMax: 'x' },
          { ...bon, id: 'i6', pvMax: 0 },
          { ...bon, id: 'i5', pv: 'x' },
          { ...bon, id: '' },
          null
        ]
      }
    })
    expect(combat.individus).toEqual([
      bon,
      { ...bon, id: 'i1', pv: 10, etats: ['A'] },
      { ...bon, id: 'i2', pv: 0, vaincu: true },
      { ...bon, id: 'i3', pv: 0, vaincu: true },
      { ...bon, id: 'i6', pvMax: 1, pv: 1 } // PV max ramené à 1 au moins
    ])
    expect(normaliserSeance({ combat: 'x' }).combat).toEqual({ individus: [] })
  })

  it('relit le butin donné : rareté connue, PJ borné, quantité 1-99, anciennes données', () => {
    const don = { nom: 'Dague', rarete: 'Rare', pj: 1, origine: 'Gobelin', qte: 3 }
    const { butinDonne } = normaliserSeance({
      butinDonne: [
        don,
        { ...don, rarete: 'Mythique' },
        { ...don, nom: '' },
        { ...don, pj: 99, origine: 4, qte: 500 },
        { ...don, pj: 'x' },
        { ...don, qte: undefined }, // ancienne donnée sans quantité
        { ...don, qte: 0 },
        'x'
      ]
    })
    expect(butinDonne).toEqual([
      don,
      { ...don, pj: 7, origine: '', qte: 99 },
      { ...don, qte: 1 },
      { ...don, qte: 1 }
    ])
    expect(normaliserSeance({ butinDonne: 3 }).butinDonne).toEqual([])
  })

  it('fusionne un même objet donné au même PJ, sépare les PJ', () => {
    const os = { nom: 'Os', rarete: 'Commun', pj: 0, origine: 'Ossoldat', qte: 3 }
    const l = [] as (typeof os)[]
    ajouterDon(l, os)
    ajouterDon(l, { ...os, pj: 1, qte: 1 })
    ajouterDon(l, { ...os, qte: 2 })
    ajouterDon(l, { ...os, qte: 98 })
    expect(l).toEqual([
      { ...os, qte: 99 },
      { ...os, pj: 1, qte: 1 }
    ])
  })
})
