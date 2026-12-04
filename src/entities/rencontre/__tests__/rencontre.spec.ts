import { describe, expect, it } from 'vitest'
import {
  budgetRencontre,
  composer,
  cout,
  coutSurMesure,
  effectifSurMesure,
  decoder,
  effectifLignes,
  encoder,
  totalLignes,
  verdict,
  type Creature
} from '../lib/rencontre'

const m = (
  id: number,
  menace: number,
  role: string,
  template: string,
  famille = 'F',
  groupe = 'G'
): Creature => ({
  id,
  menace,
  role,
  template,
  famille,
  groupe
})
// Générateur pseudo-aléatoire reproductible
const graine = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646

describe('budget', () => {
  it('reprend le barème des Situations', () => {
    expect(budgetRencontre({ nbPj: 4, rangId: 'debutant', difficulteId: 'standard' })).toBe(6.8)
    expect(budgetRencontre({ nbPj: 4, rangId: 'B', difficulteId: 'standard', modif: 0.9 })).toBe(14)
    expect(
      budgetRencontre({ nbPj: 4, rangId: 'debutant', difficulteId: 'standard', potionsId: 'une' })
    ).toBe(8.2)
  })
})

describe('coût', () => {
  it('Menace × rôle × template', () => {
    expect(cout(m(1, 2, 'Cogneur', 'Menu Fretin'))).toBeCloseTo(1.82)
    expect(cout(m(2, 4, 'Gros Dur', 'Gros Bonnet'))).toBeCloseTo(27)
  })
})

describe('ligne sur mesure', () => {
  it('coûte Menace × rôle × modèle × quantité, et un Menu Fretin compte pour moitié', () => {
    const l = { nom: '', menace: 3, role: 'frappeur', template: 'standard', qte: 2 }
    expect(coutSurMesure(l)).toBeGreaterThan(0)
    expect(coutSurMesure({ ...l, qte: 4 })).toBeCloseTo(coutSurMesure(l) * 2)
    expect(effectifSurMesure({ ...l, template: 'pietaille' })).toBe(1)
    expect(effectifSurMesure(l)).toBe(2)
  })
})

describe('verdict', () => {
  it('suit les seuils des Situations', () => {
    expect(verdict(0, 6.8).niveau).toBe('vide')
    expect(verdict(6.8, 6.8).niveau).toBe('ok')
    expect(verdict(8.5, 6.8).niveau).toBe('dur')
    expect(verdict(12, 6.8).niveau).toBe('danger')
  })
})

describe('composer', () => {
  const pool = [
    m(1, 2, 'Cogneur', 'Menu Fretin', 'Gobelinoïdes', 'Humanoïdes'),
    m(2, 2, 'Gros Dur', 'Ordinaire', 'Gobelinoïdes', 'Humanoïdes'),
    m(3, 3, 'Cracheur', 'Ordinaire', 'Loups', 'Bêtes'),
    m(4, 5, 'Gros Dur', 'Gros Bonnet', 'Dragons rouges', 'Dragons'),
    m(5, 1, 'Embrouilleur', 'Ordinaire', 'Gelées', 'Gelées')
  ]

  it('reste dans le budget, sous le plafond de créatures, sur de nombreux tirages', () => {
    for (let s = 1; s <= 200; s++) {
      const lignes = composer({ candidats: pool, budget: 6.8, alea: graine(s) })
      const total = totalLignes(lignes)
      expect(total).toBeLessThanOrEqual(6.8 * 1.1 + 1e-9)
      expect(effectifLignes(lignes)).toBeLessThanOrEqual(8)
      expect(lignes.some((l) => l.monstre.id === 4)).toBe(false) // le dragon ne tient pas
    }
  })

  it('privilégie la famille de la créature de tête', () => {
    const lignes = composer({ candidats: pool, budget: 6.8, alea: () => 0 })
    expect(new Set(lignes.map((l) => l.monstre.famille)).size).toBe(1)
  })

  it('garde les créatures verrouillées telles quelles', () => {
    const verrou = { monstre: pool[2], qte: 1, verrou: true }
    for (let s = 1; s <= 50; s++) {
      const lignes = composer({ candidats: pool, budget: 6.8, verrous: [verrou], alea: graine(s) })
      expect(lignes[0]).toMatchObject({ monstre: pool[2], qte: 1, verrou: true })
      // Des renforts de la même espèce vont sur une seule ligne à part, non verrouillée
      expect(lignes.filter((l) => l.monstre.id === 3 && l.verrou)).toHaveLength(1)
      expect(lignes.filter((l) => l.monstre.id === 3 && !l.verrou).length).toBeLessThanOrEqual(1)
    }
  })

  it('ne dépense que le budget restant, lignes sur mesure déduites', () => {
    const surMesure = { nom: '', menace: 2, role: 'frappeur', template: 'standard', qte: 2 }
    const depense = coutSurMesure(surMesure)
    for (let s = 1; s <= 50; s++) {
      const lignes = composer({ candidats: pool, budget: 6.8 - depense, alea: graine(s) })
      expect(totalLignes(lignes) + depense).toBeLessThanOrEqual(6.8 * 1.1 + 1e-9)
    }
    // Budget épuisé : seules les lignes verrouillées restent
    const verrou = { monstre: pool[2], qte: 1, verrou: true }
    expect(composer({ candidats: pool, budget: 0, verrous: [verrou] })).toEqual([verrou])
    expect(composer({ candidats: pool, budget: -1 })).toEqual([])
  })

  it('rend une rencontre vide si rien ne tient dans le budget', () => {
    expect(composer({ candidats: [pool[3]], budget: 6.8 })).toEqual([])
  })
})

describe('lien partageable', () => {
  it('fait l’aller-retour et ignore les morceaux invalides', () => {
    const pool = [m(12, 2, 'Cogneur', 'Ordinaire'), m(5, 1, 'Cogneur', 'Ordinaire')]
    const lignes = [
      { monstre: pool[0], qte: 3, verrou: false },
      { monstre: pool[1], qte: 1, verrou: false }
    ]
    expect(encoder(lignes)).toBe('12x3.5x1')
    expect(decoder('12x3.5x1', pool)).toEqual(lignes)
    expect(decoder('12x3.999x1.5x0.abc', pool)).toEqual([lignes[0]])
    expect(decoder('12x1.12x2', pool)).toEqual([lignes[0]])
  })
})
