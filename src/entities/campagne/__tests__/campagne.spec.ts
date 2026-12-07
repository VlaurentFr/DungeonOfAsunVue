import { describe, expect, it } from 'vitest'
import { differences } from '../api/campagnes'

describe('differences', () => {
  it('ne signale rien quand les deux fiches sont identiques', () => {
    expect(differences({ pv: 10, nom: 'Thorin' }, { pv: 10, nom: 'Thorin' })).toEqual([])
  })

  it('signale les champs modifiés, avec la valeur de chaque côté', () => {
    expect(differences({ pv: 10 }, { pv: 7 })).toEqual([{ cle: 'pv', actuel: 10, nouveau: 7 }])
  })

  it('signale un champ présent d’un seul côté', () => {
    const lignes = differences({ pv: 10 }, { pv: 10, notes: 'blessé' })
    expect(lignes).toEqual([{ cle: 'notes', actuel: undefined, nouveau: 'blessé' }])
  })

  it('compare les objets et tableaux par leur contenu', () => {
    expect(
      differences({ equipement: [{ nom: 'épée' }] }, { equipement: [{ nom: 'épée' }] })
    ).toEqual([])
    expect(differences({ equipement: [] }, { equipement: [{ nom: 'épée' }] })).toHaveLength(1)
  })
})
