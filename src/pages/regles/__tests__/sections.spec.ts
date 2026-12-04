import { describe, expect, it } from 'vitest'
import { ancre, enrichir, indexerSections, rechercher } from '../lib/sections'
import { REFLEXES } from '../config/reflexes'

describe('sections des règles', () => {
  it('fabrique des ancres sans accents ni ponctuation', () => {
    expect(ancre("À 0 PV : l'Agonie")).toBe('a-0-pv-l-agonie')
    expect(ancre('Le jet roll-under (d20)')).toBe('le-jet-roll-under-d20')
  })

  it('indexe les <h3> des onglets et dédouble les ancres identiques', () => {
    const racine = document.createElement('div')
    racine.innerHTML = `
      <div data-onglet="a"><h3>Soins</h3><h3>Blessures</h3></div>
      <div data-onglet="b"><h3>Soins</h3></div>`
    const sections = indexerSections(racine)
    expect(sections.map((s) => s.id)).toEqual(['soins', 'blessures', 'soins-2'])
    expect(sections[2].onglet).toBe('b')
    expect(racine.querySelector('#soins-2')?.textContent).toBe('Soins')
  })

  it('cherche sans tenir compte des accents ni de la casse', () => {
    const sections = [
      { id: 'a', titre: "À 0 PV : l'Agonie", onglet: 'x' },
      { id: 'b', titre: 'Agonie Psychique', onglet: 'y' },
      { id: 'c', titre: 'Soins', onglet: 'x' }
    ]
    expect(rechercher(sections, 'agonie').map((s) => s.id)).toEqual(['a', 'b'])
    expect(rechercher(sections, 'pv AGONIE').map((s) => s.id)).toEqual(['a'])
    expect(rechercher(sections, '  ')).toEqual([])
  })

  it('chaque règle réflexe vise une ancre bien formée', () => {
    for (const r of REFLEXES) expect(r.section).toBe(ancre(r.section))
  })

  it('le nom de chaque réflexe trouve sa section, sans doublon', () => {
    const base = REFLEXES.map((r) => ({
      id: r.section,
      titre: `Titre ${r.section}`,
      onglet: r.onglet
    }))
    const sections = enrichir(
      base,
      REFLEXES.map((r) => ({ section: r.section, mots: `${r.titre} ${r.mots}` }))
    )
    for (const r of REFLEXES)
      expect(rechercher(sections, r.titre).map((s) => s.id)).toContain(r.section)
    expect(rechercher(sections, 'absorption').map((s) => s.id)).toEqual(['esquive-et-armure'])
  })

  it('ignore les titres marqués data-no-index', () => {
    const racine = document.createElement('div')
    racine.innerHTML = `<div data-onglet="a"><h3>Fixe</h3><h3 data-no-index>Bestiole</h3></div>`
    expect(indexerSections(racine).map((s) => s.titre)).toEqual(['Fixe'])
  })
})
