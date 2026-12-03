import { describe, expect, it } from 'vitest'
import { decouperTermes } from '../lib/glossaire'

const G = { 'Bag Noz': 'passage', Bag: 'sac' }

describe('decouperTermes', () => {
  it('marque la première occurrence, le terme le plus long gagne', () => {
    expect(decouperTermes('Le Bag Noz et le Bag Noz.', G)).toEqual([
      { texte: 'Le ' },
      { texte: 'Bag Noz', def: 'passage' },
      { texte: ' et le Bag Noz.' }
    ])
  })

  it('ignore un terme collé à un autre mot', () => {
    expect(decouperTermes('Bagage', G)).toEqual([{ texte: 'Bagage' }])
  })

  it('texte sans terme : un seul morceau', () => {
    expect(decouperTermes('Rien ici.', G)).toEqual([{ texte: 'Rien ici.' }])
  })
})
