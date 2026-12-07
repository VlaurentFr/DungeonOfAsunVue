import { describe, expect, it } from 'vitest'
import SORTS from '@/data/rules/spellsAndAbilities.json'
import {
  dependants,
  parents,
  placerRoue,
  placerVoie,
  ROUE_ELEMENTAIRE,
  ROUE_MARTIALE,
  ROUE_OCCULTE
} from '..'

describe('arbres de sorts', () => {
  it('chaque prérequis du JSON désigne un sort existant', () => {
    for (const s of SORTS) {
      const attendus = s.req === 'Aucun' ? 0 : s.req.split(' & ').length
      expect(parents(s).length, `${s.name} ← ${s.req}`).toBe(attendus)
    }
  })

  it.each([
    ['élémentaire', ROUE_ELEMENTAIRE, 32],
    ['occulte', ROUE_OCCULTE, 18],
    ['martiale', ROUE_MARTIALE, 67]
  ])('la roue %s place tous ses sorts, sans doublon de position', (_, roue, total) => {
    const sorts = SORTS.filter((s) => roue.voies.includes(s.subCategory))
    const { pos, aretes } = placerRoue(sorts, roue)
    expect(pos.size).toBe(total)
    const cles = [...pos.values()].map((p) => `${Math.round(p.x)},${Math.round(p.y)}`)
    expect(new Set(cles).size).toBe(total)
    // Chaque lien de prérequis reste dans la roue
    expect(aretes.length).toBe(sorts.reduce((n, s) => n + parents(s).length, 0))
  })

  it('oublier un sort entraîne les sorts mémorisés qui en dépendent, même de loin', () => {
    const appris = ['feu-01', 'feu-02', 'feu-03b', 'feu-04', 'air-01']
    const noms = dependants('feu-02', appris).map((s) => s.name)
    expect(noms).toEqual(['Météore', 'Ragnarok'])
    expect(dependants('air-01', appris)).toEqual([])
  })

  it('une voie mixte affiche ses prérequis venus d’ailleurs comme renvois', () => {
    const { noeuds, sortants } = placerVoie('Foudre')
    const renvois = noeuds.filter((n) => n.renvoi).map((n) => n.sort.name)
    expect(renvois).toEqual(expect.arrayContaining(['Boule de feu', 'Tornade', 'Bolganone']))
    expect(placerVoie('Feu').sortants.map((s) => s.name)).toContain('Thoron')
    expect(sortants).toEqual([])
  })
})
