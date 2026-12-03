import { describe, expect, it } from 'vitest'
import { CHAMPS, type Filtres } from '../config/champs'
import { ancre, filtrer, grouper, type Filtrable } from '../lib/filtres'

const m = (
  title: string,
  groupe: string,
  famille: string,
  menace: number,
  extra: Partial<Filtrable> = {}
): Filtrable => ({
  title,
  surnom: '',
  groupe,
  famille,
  menace,
  habitats: ['Forêt'],
  taille: 'Petite',
  role: 'Brute',
  template: 'Standard',
  ...extra
})
const vide = () => Object.fromEntries(CHAMPS.map((c) => [c, ''])) as Filtres

const LISTE = [
  m('Gobelutin', 'Humanoïdes', 'Gobelins', 2, { surnom: 'le Chapardeur' }),
  m('Gélatine', 'Gelées', 'Gelées', 1, { habitats: ['Caverne'], taille: 'Moyenne' }),
  m('Brutalin', 'Humanoïdes', 'Gobelins', 1)
]

describe('filtrer', () => {
  it('garde tout sans critère', () => {
    expect(filtrer(LISTE, vide(), [])).toHaveLength(3)
  })
  it('filtre par un champ', () => {
    expect(filtrer(LISTE, { ...vide(), habitat: 'Caverne' }, []).map((x) => x.title)).toEqual([
      'Gélatine'
    ])
  })
  it('filtre par menace', () => {
    expect(filtrer(LISTE, vide(), [1]).map((x) => x.title)).toEqual(['Gélatine', 'Brutalin'])
  })
  it('cherche sans tenir compte des accents ni de la casse', () => {
    expect(filtrer(LISTE, { ...vide(), q: ' GELATINE ' }, []).map((x) => x.title)).toEqual([
      'Gélatine'
    ])
    expect(filtrer(LISTE, { ...vide(), q: 'chapardeur' }, [])).toHaveLength(1)
  })
})

describe('grouper', () => {
  it('range par groupe, famille, puis menace croissante', () => {
    const g = grouper(LISTE)
    expect(g.map((x) => [x.groupe, x.nb])).toEqual([
      ['Gelées', 1],
      ['Humanoïdes', 2]
    ])
    expect(g[1].familles[0].monstres.map((x) => x.title)).toEqual(['Brutalin', 'Gobelutin'])
  })
})

describe('ancre', () => {
  it('produit un identifiant sans accent', () => {
    expect(ancre('Humanoïdes rares')).toBe('groupe-humanoides-rares')
  })
})
