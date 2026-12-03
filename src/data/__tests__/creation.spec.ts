import { describe, expect, it } from 'vitest'
import CREATION from '../rules/creation.json'
import PRETIRES from '../guide/pretires.json'
import ECOLES from '../rules/ecoles.json'
import SORTS from '../rules/spellsAndAbilities.json'

const CLES = ['for', 'agi', 'int', 'cha']
const total = (attrs: Record<string, number>) => Object.values(attrs).reduce((a, b) => a + b, 0)

describe('données de création', () => {
  it('chaque peuple a un bonus de Sang valide', () => {
    for (const p of CREATION.peuples) expect(['choix', ...CLES]).toContain(p.bonus_sang)
  })

  it('les rangs montent dans l’ordre', () => {
    const xp = CREATION.rangs.map((r) => r.xp)
    expect(xp).toEqual([...xp].sort((a, b) => a - b))
  })

  it('chaque maîtrise a un set de départ d’environ 100 EC', () => {
    for (const m of CREATION.maitrises.liste) {
      const set = CREATION.sets_depart.find((s) => s.maitrise === m)
      expect(set, m).toBeDefined()
      const valeur = set!.objets.reduce((t, o) => t + o.qte * o.prix, 0)
      expect(valeur).toBeGreaterThanOrEqual(90)
      expect(valeur).toBeLessThanOrEqual(105)
    }
  })

  it('les prérequis des dons portent sur un attribut connu', () => {
    for (const d of CREATION.dons.liste)
      for (const cle of Object.keys(d.requis ?? {})) expect(CLES).toContain(cle)
  })

  it('chaque école martiale a un attribut', () => {
    const ecoles = new Set(
      SORTS.filter((s) => s.category === 'Compétence Martiale').map((s) => s.subCategory)
    )
    for (const e of ecoles)
      expect(['for', 'agi'], e).toContain((ECOLES.martial as Record<string, string>)[e])
  })
})

describe('prétirés', () => {
  it('respectent la création : 25 points, 1 à 10, dons accessibles, capacités connues', () => {
    const A = CREATION.attributs
    for (const p of PRETIRES.personnages) {
      expect(total(p.attributs), p.id).toBe(A.points)
      for (const v of Object.values(p.attributs)) {
        expect(v).toBeGreaterThanOrEqual(A.min)
        expect(v).toBeLessThanOrEqual(A.max_creation)
      }
      const final = { ...p.attributs } as Record<string, number>
      for (const [k, v] of Object.entries(p.bonus_sang)) final[k] += v as number
      for (const don of p.dons) {
        const regle = CREATION.dons.liste.find((d) => d.nom === don.nom)
        expect(regle, don.nom).toBeDefined()
        for (const [k, min] of Object.entries(regle!.requis ?? {}))
          expect(final[k], `${p.id} ${don.nom}`).toBeGreaterThanOrEqual(min as number)
      }
      expect(p.dons.length).toBe(
        CREATION.dons.initiaux + p.handicaps.length * CREATION.dons.par_handicap
      )
      for (const id of p.capacites)
        expect(
          SORTS.some((s) => s.id === id),
          id
        ).toBe(true)
      expect(p.maitrises.reduce((t, m) => t + m.xp, 0)).toBe(CREATION.maitrises.xp_depart)
    }
  })
})
