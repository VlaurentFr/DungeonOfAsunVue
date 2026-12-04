import { describe, expect, it } from 'vitest'
import { OBJETS } from '../api/objets'
import { filtrer, idSection, plat, raretesPresentes, trier } from '../lib/objets'

const conso = OBJETS.find((t) => t.titre === 'Consommables')!
const noms = (l: string[][]) => l.map((x) => x[0])

describe("recherche d'objets", () => {
  it('ignore accents et casse', () => {
    expect(plat('  ÉLIXIR ')).toBe('elixir')
    expect(noms(filtrer(conso, 'elixir'))).toEqual(['Élixir des Héros'])
  })
  it('cherche aussi dans les propriétés', () => {
    expect(filtrer(conso, 'feu').length).toBeGreaterThan(0)
    expect(filtrer(conso, 'zzzz')).toEqual([])
  })
  it('filtre par rareté (libellés homogènes)', () => {
    expect(raretesPresentes(OBJETS)).toEqual(['Commun', 'Rare', 'Très rare'])
    const rares = filtrer(conso, '', ['Très rare'])
    expect(rares.length).toBeGreaterThan(0)
    expect(rares.every((l) => l[3] === 'Très rare')).toBe(true)
  })
  it('écarte les tables sans rareté quand un filtre est actif', () => {
    const armes = OBJETS.find((t) => t.titre === 'Armes')!
    expect(filtrer(armes, '', ['Rare'])).toEqual([])
  })
})

describe('tri et ancres', () => {
  it('trie le prix comme un nombre', () => {
    const prix = trier(conso.lignes, { colonne: 2, sens: 'asc' }, conso).map((l) => l[2])
    expect(prix[0]).toBe('5 EC')
    expect(prix.at(-1)).toBe('3500 EC')
  })
  it('construit des ancres lisibles', () => {
    expect(idSection('Armures et boucliers')).toBe('armures-et-boucliers')
  })
})
