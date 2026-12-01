import { beforeEach, describe, expect, it } from 'vitest'
import {
  attributsFinaux,
  depuisPretire,
  erreursActe,
  manqueDon,
  pointsCapacites,
  sceller,
  normaliser,
  nouvelAventurier,
  paMax,
  pvMax,
  rangPersonnage,
  rangPourXp
} from '../usePersonnage'
import { lireJson, useAventuriers, versJson } from '../useAventuriers'

describe('calculs', () => {
  it('retrouve les PV, PA et attributs des prétirés validés', () => {
    const attendus: Record<string, [number, number]> = {
      combattant: [27, 18],
      tireuse: [25, 22],
      canaliseur: [19, 34],
      soigneuse: [19, 34]
    }
    for (const [id, [pv, pa]] of Object.entries(attendus)) {
      const a = depuisPretire(id)!
      expect([pvMax(a), paMax(a)], id).toEqual([pv, pa])
      expect(rangPersonnage(a).rang).toBe('C')
    }
    expect(attributsFinaux(depuisPretire('combattant')!).for).toBe(10)
  })

  it('applique le bonus de Rang et les dons ou handicaps qui touchent PV et PA', () => {
    const a = depuisPretire('combattant')!
    a.maitrises.Hache = 40000 // rang B : +20 PV
    expect(rangPersonnage(a).rang).toBe('B')
    expect(pvMax(a)).toBe(47)
    a.handicaps = ['Chétif', "Lent d'esprit"]
    expect(pvMax(a)).toBe(37)
    expect(paMax(a)).toBe(14)
  })

  it('donne le bon rang pour une XP', () => {
    expect(rangPourXp(0).rang).toBe('E')
    expect(rangPourXp(7999).rang).toBe('E')
    expect(rangPourXp(8000).rang).toBe('D')
    expect(rangPourXp(200000).rang).toBe('H')
  })

  it('le +1 au choix des Valm va dans l’attribut choisi', () => {
    const a = { ...nouvelAventurier(), peuple: 'valm', sangChoix: 'int' as const }
    expect(attributsFinaux(a).int).toBe(2)
  })
})

describe('création en six actes', () => {
  it('un prétiré remplit toutes les exigences', () => {
    for (const id of ['combattant', 'tireuse', 'canaliseur', 'soigneuse']) {
      const a = depuisPretire(id)!
      for (let acte = 0; acte < 6; acte++) expect(erreursActe(a, acte), `${id} acte ${acte}`).toEqual([])
    }
  })

  it('un aventurier vierge est bloqué là où il le faut', () => {
    const a = nouvelAventurier()
    expect(erreursActe(a, 0)).toEqual(['Choisissez un peuple.'])
    expect(erreursActe(a, 1)).toEqual(['Il reste 21 points à répartir.'])
    // fr-FR sépare les milliers par une espace insécable
    expect(erreursActe(a, 2)).toEqual([
      `Il reste ${(20000).toLocaleString('fr-FR')} XP à placer.`,
      'Choisissez un set de départ.'
    ])
    expect(erreursActe(a, 3)).toEqual([])
    expect(erreursActe(a, 4)).toEqual(['Choisissez 1 don (0 choisi).'])
    expect(erreursActe(a, 5)).toEqual(['Choisissez un métier.', 'Donnez-lui un nom.'])
  })

  it('une maîtrise au rang C donne un point de capacité, deux au rang D aucun', () => {
    const a = nouvelAventurier()
    a.maitrises.Magie = 20000
    expect(pointsCapacites(a)).toEqual({ pc: 0, pm: 1 })
    a.maitrises.Magie = 8000
    a.maitrises.Arc = 8000
    a.maitrises.Dague = 4000
    expect(pointsCapacites(a)).toEqual({ pc: 0, pm: 0 })
    a.maitrises.Arc = 28000
    expect(erreursActe({ ...a, set: 'guetteur' }, 2)).toContain('Aucune maîtrise ne dépasse le rang C au départ.')
  })

  it('signale les prérequis manquants d’un don', () => {
    const a = depuisPretire('canaliseur')!
    expect(manqueDon(a, 'Bras de Fer')).toEqual(['FOR 6'])
    expect(manqueDon(a, 'Surchauffe Runique')).toEqual([])
  })

  it('le sceau démarre PV et PA au maximum', () => {
    const a = sceller({ ...depuisPretire('combattant')!, acte: 5 })
    expect(a.acte).toBeNull()
    expect(a.etat).toMatchObject({ pv: 27, pa: 18 })
  })
})

describe('import', () => {
  it('rejette ce qui n’est pas un aventurier et borne les valeurs', () => {
    expect(normaliser(null)).toBeNull()
    expect(normaliser({ nom: 'Sans attributs' })).toBeNull()
    const a = normaliser({
      nom: 'x'.repeat(500),
      peuple: 'inconnu',
      attributs: { for: 99, agi: -3, int: 'six', cha: 5 },
      dons: ['Chanceux', 'Don inventé'],
      etat: { blessures: 40 }
    })!
    expect(a.nom).toHaveLength(80)
    expect(a.peuple).toBe('')
    expect(a.attributs).toEqual({ for: 12, agi: 1, int: 1, cha: 5 })
    expect(a.dons).toEqual(['Chanceux'])
    expect(a.etat.blessures).toBe(6)
  })

  it('fait l’aller-retour export puis import', () => {
    const liste = [depuisPretire('tireuse')!, depuisPretire('soigneuse')!]
    const { valides, ignores } = lireJson(versJson(liste))
    expect(ignores).toBe(0)
    expect(valides).toEqual(liste)
  })

  it('compte un fichier illisible comme ignoré', () => {
    expect(lireJson('pas du json')).toEqual({ valides: [], ignores: 1 })
  })
})

describe('registre', () => {
  beforeEach(() => {
    const { liste, supprimer } = useAventuriers()
    for (const a of liste.value) supprimer(a.id)
  })

  it('crée, duplique, enregistre et supprime', () => {
    const r = useAventuriers()
    const id = r.creer('canaliseur')
    const copieId = r.dupliquer(id)!
    expect(r.liste.value).toHaveLength(2)
    expect(r.trouver(copieId)!.nom).toBe('Le canaliseur (copie)')
    const a = r.trouver(id)!
    r.enregistrer({ ...a, nom: 'Zarek' })
    expect(r.trouver(id)!.nom).toBe('Zarek')
    r.supprimer(copieId)
    expect(r.liste.value.map((x) => x.id)).toEqual([id])
  })

  it('n’écrase rien à l’import d’un aventurier déjà présent', () => {
    const r = useAventuriers()
    const id = r.creer('tireuse')
    const res = r.importer(r.exporter([id]))
    expect(res).toEqual({ ajoutes: 1, ignores: 0 })
    expect(r.liste.value).toHaveLength(2)
    expect(new Set(r.liste.value.map((a) => a.id)).size).toBe(2)
  })
})
