import { describe, expect, it } from 'vitest'
import { MONSTRES } from '@/entities/monstre'
import { normaliserSeance, nouvelleSeance, rangRecompenses, seancePourGroupe } from '../lib/seance'

describe('séance préparée pour un groupe de campagne', () => {
  it('reprend le nombre et les noms des PJ, et le rang médian du groupe', () => {
    const s = seancePourGroupe([
      { nom: 'Aelys', rang: 'H' },
      { nom: 'Brom', rang: 'E' },
      { nom: '', rang: 'B' }
    ])
    expect(s.nbPj).toBe(3)
    expect(s.nomsPj).toEqual(['Aelys', 'Brom', 'PJ 3'])
    expect(s.rangId).toBe('B')
  })

  it('compte E à C comme débutants, prend le rang bas en cas d’égalité et plafonne à 8 PJ', () => {
    expect(
      seancePourGroupe([
        { nom: 'A', rang: 'D' },
        { nom: 'B', rang: 'A' }
      ]).rangId
    ).toBe('debutant')
    const dix = Array.from({ length: 10 }, (_, i) => ({ nom: `P${i}`, rang: null }))
    const s = seancePourGroupe(dix)
    expect(s.nbPj).toBe(8)
    expect(s.rangId).toBe(nouvelleSeance().rangId)
  })

  it('sans fiche, repart d’une séance neuve', () => {
    expect(seancePourGroupe([])).toEqual(nouvelleSeance())
  })
})

describe('séance des outils du MJ', () => {
  it('repart des défauts quand la donnée enregistrée est absente ou abîmée', () => {
    expect(normaliserSeance(null)).toEqual(nouvelleSeance())
    const s = normaliserSeance({
      nbPj: 40,
      rangId: 'Z',
      difficulteId: 'difficile',
      sitrepId: 'inconnue',
      visites: ['rencontre', 3]
    })
    expect(s.nbPj).toBe(8)
    expect(s.rangId).toBe(nouvelleSeance().rangId)
    expect(s.difficulteId).toBe('difficile')
    expect(s.sitrepId).toBe('')
    expect(s.visites).toEqual(['rencontre'])
  })

  it('relit la rencontre : ids connus, menace 1-5, rôle et modèle du barème, quantités bornées', () => {
    const id = MONSTRES[0].id
    const bonne = { nom: 'Rôdeur', menace: 3, role: 'frappeur', template: 'standard', qte: 2 }
    const { rencontre } = normaliserSeance({
      rencontre: {
        creatures: [
          { id, qte: 500, verrou: true },
          { id, qte: 2, verrou: true }, // doublon
          { id: -1, qte: 1, verrou: false }, // inconnu
          { id, qte: 'x', verrou: false },
          { id, qte: 0, verrou: 'oui' },
          null
        ],
        surMesure: [
          bonne,
          { ...bonne, menace: 9 },
          { ...bonne, role: 'inconnu' },
          { ...bonne, template: 'toString' },
          { ...bonne, qte: null },
          { ...bonne, nom: 42, qte: 0 }
        ]
      }
    })
    expect(rencontre.creatures).toEqual([
      { id, qte: 99, verrou: true },
      { id, qte: 1, verrou: false }
    ])
    expect(rencontre.surMesure).toEqual([bonne, { ...bonne, nom: '', qte: 1 }])
    expect(normaliserSeance({ rencontre: 'x' }).rencontre).toEqual(nouvelleSeance().rencontre)
  })

  it('traduit le rang de budget en rang de récompenses', () => {
    expect(rangRecompenses('debutant')).toBe('C')
    expect(rangRecompenses('A')).toBe('A')
  })
})
