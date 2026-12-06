import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { depuisNote, RARETES, versNote } from './creature.mjs'

const DOSSIER = path.resolve(__dirname, '../../src/data/articles/monstre')
const INDEX = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../src/data/articles_index.json'), 'utf8'))
const titreDe = (l) => (typeof l === 'number' ? INDEX.find((a) => a.type === 'monstre' && a.id === l) : INDEX.find((a) => a.type === l.type && a.id === l.id))?.title ?? null
const lien = (nom) => {
  const a = INDEX.find((x) => x.title.normalize('NFC') === nom)
  return a ? { type: a.type, id: a.id } : null
}

describe('créature : JSON → note → JSON', () => {
  for (const f of fs.readdirSync(DOSSIER)) {
    it(f, () => {
      const a = JSON.parse(fs.readFileSync(path.join(DOSSIER, f), 'utf8'))
      const id = Number(f.match(/\d+/)[0])
      const entree = INDEX.find((x) => x.type === 'monstre' && x.id === id)
      const { article, avertissements } = depuisNote(versNote(a, entree, titreDe), { lien })
      // La couleur du butin vient de la rareté : une couleur hors table est normalisée
      for (const c of a.sections[3].content) c.color = RARETES[c.rarity]
      expect(avertissements).toEqual([])
      expect(article).toEqual(a)
    })
  }
})

describe('créature : saisie à la main', () => {
  it('signale ce qui manque ou est mal écrit', () => {
    const { avertissements } = depuisNote('---\ntype: creature\n---\n## Butin et dépouilles\n- Épée rouillée\n')
    expect(avertissements).toContain('pas de ## Présentation')
    expect(avertissements.some((m) => m.includes('« menace » manquant'))).toBe(true)
    expect(avertissements.some((m) => m.includes('ligne ignorée « Épée rouillée »'))).toBe(true)
  })
})
