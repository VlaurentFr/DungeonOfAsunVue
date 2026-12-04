import { describe, expect, it } from 'vitest'
import {
  capacitePression,
  etapeGonfle,
  gainGonfle,
  resoudreEclatement,
  retraitDecompresser,
  seuilZone
} from '../lib/pression'

describe('Pression', () => {
  it('capacité = SAG + 4, zone dès la moitié arrondie au supérieur', () => {
    expect(capacitePression(6)).toBe(10)
    expect(seuilZone(10)).toBe(5)
    expect(seuilZone(9)).toBe(5)
  })

  it('la piste de Gonflé à bloc monte puis plafonne à sa dernière étape', () => {
    expect(etapeGonfle(0).texte).toBe('+1')
    expect(etapeGonfle(1).texte).toBe('+1d3')
    expect(etapeGonfle(9).texte).toBe('+1d6+4')
    const max = (f: number) => f
    expect(gainGonfle(etapeGonfle(0), max)).toBe(1)
    expect(gainGonfle(etapeGonfle(3), max)).toBe(10)
  })

  it('l’Éclatement monte avec l’escalade, sans dépasser 6', () => {
    expect(resoudreEclatement(1, 0).effet.nom).toBe('Hoquet')
    expect(resoudreEclatement(4, 1)).toMatchObject({ total: 5 })
    expect(resoudreEclatement(5, 3).total).toBe(6)
    expect(resoudreEclatement(5, 3).effet.nom).toBe('Éclat')
  })

  it('Décompresser retire la moitié arrondie au supérieur', () => {
    expect(retraitDecompresser(7)).toBe(4)
    expect(retraitDecompresser(0)).toBe(0)
  })
})
