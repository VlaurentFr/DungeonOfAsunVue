import { describe, expect, it } from 'vitest'
import SORTS from '@/data/rules/spellsAndAbilities.json'
import { parents, placerRoue, placerVoie, VOIES_ROUE } from '../lib/arbre-sorts'

describe('arbres de sorts', () => {
  it('chaque prérequis du JSON désigne un sort existant', () => {
    for (const s of SORTS) {
      const attendus = s.req === 'Aucun' ? 0 : s.req.split(' & ').length
      expect(parents(s).length, `${s.name} ← ${s.req}`).toBe(attendus)
    }
  })

  it('la roue place les 32 sorts élémentaires, sans doublon de position', () => {
    const elem = SORTS.filter((s) => VOIES_ROUE.includes(s.subCategory))
    const { pos, aretes } = placerRoue(elem)
    expect(pos.size).toBe(32)
    const cles = [...pos.values()].map((p) => `${Math.round(p.x)},${Math.round(p.y)}`)
    expect(new Set(cles).size).toBe(32)
    expect(aretes.length).toBeGreaterThan(30)
  })

  it('une voie mixte affiche ses prérequis venus d’ailleurs comme renvois', () => {
    const { noeuds, sortants } = placerVoie('Foudre')
    const renvois = noeuds.filter((n) => n.renvoi).map((n) => n.sort.name)
    expect(renvois).toEqual(expect.arrayContaining(['Boule de feu', 'Tornade', 'Bolganone']))
    expect(placerVoie('Feu').sortants.map((s) => s.name)).toContain('Thoron')
    expect(sortants).toEqual([])
  })
})
