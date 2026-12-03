import { describe, expect, it } from 'vitest'
import { malusEsquive, paBase, pvBase } from '../lib/fiche'

describe('ressources de la fiche', () => {
  it('PV = FOR + DEX + 10 + bonus de Rang', () => {
    expect(pvBase(6, 7, 0)).toBe(23)
    expect(pvBase(6, 7, 20)).toBe(43)
  })

  it('PA = (INT + SAG) × 2', () => {
    expect(paBase(6, 6)).toBe(24)
    expect(paBase(7, 9)).toBe(32)
  })

  it('malus d’esquive par paliers de DEX', () => {
    expect([1, 4, 5, 7, 8, 9, 10, 11, 12, 15].map(malusEsquive)).toEqual([
      0, 0, -1, -1, -2, -2, -3, -3, -4, -4
    ])
  })
})
