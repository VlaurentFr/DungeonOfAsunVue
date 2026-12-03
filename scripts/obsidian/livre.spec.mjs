import { describe, expect, it } from 'vitest'
import { convertirLivre } from './livre.mjs'

// Note fictive de test : ce n'est pas du lore
const NOTE = `---
type: livre
titre: Carnet de test
auteur: "[[Personne Test]]"
date: 100 A.L.
lieu: "[[Ville Test]]"
fiabilite: Témoignage
publier: true
---
# Carnet de test

Une préface en **deux** lignes
qui se suivent.

> [!bibliothecaire]
> L'auteur exagère volontiers.

## Premier chapitre
Premier paragraphe.

Second paragraphe avec un lien vers [[Ville Test|la ville]].

## Second chapitre
Dernier mot.
`

describe('convertirLivre', () => {
  const lien = (nom) => (nom === 'Personne Test' ? { type: 'personnage', id: 7 } : null)
  const { livre, resume, avertissements } = convertirLivre(NOTE, { lien })

  it('lit le frontmatter : titre, auteur et son lien, date, lieu, fiabilité', () => {
    expect(livre.titre).toBe('Carnet de test')
    expect(livre.auteur).toEqual({ nom: 'Personne Test', lien: { type: 'personnage', id: 7 } })
    expect(livre.date).toBe('100 A.L.')
    expect(livre.lieu).toBe('Ville Test')
    expect(livre.fiabilite).toBe('Témoignage')
  })

  it('sépare préface, note du bibliothécaire et chapitres', () => {
    expect(livre.preface).toEqual(['Une préface en deux lignes qui se suivent.'])
    expect(livre.note).toBe("L'auteur exagère volontiers.")
    expect(livre.chapitres.map((c) => c.titre)).toEqual(['Premier chapitre', 'Second chapitre'])
    expect(livre.chapitres[0].paragraphes).toEqual([
      'Premier paragraphe.',
      'Second paragraphe avec un lien vers la ville.'
    ])
  })

  it('résume par la préface et ne signale rien sur une note complète', () => {
    expect(resume).toBe('Une préface en deux lignes qui se suivent.')
    expect(avertissements).toEqual([])
  })

  it('signale ce qui manque', () => {
    const { avertissements: a } = convertirLivre('---\ntype: livre\n---\nDu texte sans chapitre.')
    expect(a).toEqual(expect.arrayContaining(['aucun chapitre (« ## »)']))
    expect(a.some((x) => x.startsWith('pas de titre'))).toBe(true)
    expect(a.some((x) => x.startsWith('pas d’auteur'))).toBe(true)
  })
})
