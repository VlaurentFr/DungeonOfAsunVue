import { beforeEach, describe, expect, it } from 'vitest'
import {
  attributsEnCombat,
  attributsFinaux,
  CATALOGUE,
  depuisPretire,
  manqueDon,
  normaliser,
  nouvelAventurier,
  objetDeDepart,
  paMax,
  pointsCapacites,
  protection,
  protectionPortee,
  pvMax,
  rangPersonnage,
  rangPourXp,
  stadeCorruption,
  typeObjet,
  useAventuriers,
  versJson,
  versObjet
} from '..'
import { erreursActe, sceller } from '@/features/creer-aventurier'
import {
  capacitesAccessibles,
  donsPermis,
  peutMonter,
  pointsCapacitesRestants,
  pointsLibresRestants,
  prerequisRemplis,
  reposCourt,
  reposLong
} from '@/features/faire-evoluer-aventurier'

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
      for (let acte = 0; acte < 6; acte++)
        expect(erreursActe(a, acte), `${id} acte ${acte}`).toEqual([])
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
    expect(erreursActe({ ...a, set: 'guetteur' }, 2)).toContain(
      'Aucune maîtrise ne dépasse le rang C au départ.'
    )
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

describe('suivi de campagne', () => {
  it('le passage au rang B donne un point d’attribut libre, borné par les plafonds', () => {
    const a = depuisPretire('combattant')!
    expect(pointsLibresRestants(a)).toBe(0)
    a.maitrises.Hache = 40000
    expect(pointsLibresRestants(a)).toBe(1)
    expect(peutMonter(a, 'int')).toBe(true)
    a.pointsLibres.int = 1
    expect(pointsLibresRestants(a)).toBe(0)
    expect(peutMonter(a, 'for')).toBe(false)
  })

  it('les rangs A et M donnent un don de plus', () => {
    const a = depuisPretire('tireuse')!
    expect(donsPermis(a)).toBe(1)
    a.maitrises.Arc = 62000
    expect(donsPermis(a)).toBe(2)
  })

  it('les prérequis « & » sont tous requis, sans tenir compte de la casse', () => {
    expect(prerequisRemplis('Aucun', [])).toBe(true)
    expect(prerequisRemplis('Boule de feu & Tornade', ['Boule de feu'])).toBe(false)
    expect(prerequisRemplis('Boule de feu & Tornade', ['boule de feu', 'Tornade'])).toBe(true)
  })

  it('montée de rang : de nouvelles capacités se débloquent', () => {
    const a = depuisPretire('canaliseur')!
    expect(pointsCapacitesRestants(a)).toEqual({ pc: 0, pm: 0 })
    a.maitrises.Magie = 40000
    expect(pointsCapacitesRestants(a)).toEqual({ pc: 0, pm: 1 })
    expect(capacitesAccessibles(a, 'pm').some((s) => s.name === 'Bolganone')).toBe(true)
    expect(capacitesAccessibles(a, 'pm').some((s) => s.name === 'Météore')).toBe(false)
  })

  it('les repos respectent la Corruption Sombre', () => {
    const a = {
      ...depuisPretire('combattant')!,
      etat: { pv: 5, pa: 2, corruption: 0, blessures: 0, pression: 6, gonfles: 3, eclatements: 1 }
    }
    const court = reposCourt(a, () => 0.99)
    expect(court.gain).toEqual({ pv: 6, pa: 4 })
    expect(court.aventurier.etat).toMatchObject({ pv: 11, pa: 6 })
    expect(reposLong(a).etat).toMatchObject({
      pv: 27,
      pa: 18,
      pression: 0,
      gonfles: 0,
      eclatements: 0
    })
    const sombre = { ...a, etat: { ...a.etat, corruption: 16 } }
    expect(reposCourt(sombre, () => 0.99).gain.pv).toBe(0)
    expect(reposLong(sombre).etat).toMatchObject({ pv: 5, pa: 18 })
    expect(stadeCorruption(16).stade).toBe('Sombre')
    expect(stadeCorruption(5).stade).toBe('Pur')
  })
})

// normaliser nettoie aussi ce qui est relu depuis le stockage du navigateur
describe('données enregistrées', () => {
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

  it('garde les dons et handicaps inventés qui ont leur description, sans écraser un nom officiel', () => {
    const a = normaliser({
      attributs: { for: 5, agi: 5, int: 5, cha: 5 },
      dons: ['Chanceux', 'Œil du faucon', 'Sans texte'],
      handicaps: ['Peur du noir'],
      textesPerso: { 'Œil du faucon': 'Voit loin.', 'Peur du noir': 'Tremble.', Chanceux: 'piège' }
    })!
    expect(a.dons).toEqual(['Chanceux', 'Œil du faucon'])
    expect(a.handicaps).toEqual(['Peur du noir'])
    expect(a.textesPerso).toEqual({ 'Œil du faucon': 'Voit loin.', 'Peur du noir': 'Tremble.' })
  })

  it('range chaque objet en arme, armure ou autre, et reprend le catalogue du wiki', () => {
    expect(depuisPretire('combattant')!.equipement.map((o) => o.type)).toContain('armure')
    expect(typeObjet('Baguette en Bois-Fiel')).toBe('arme')
    expect(typeObjet('Bandages', 'Soigne 1d4 PV')).toBe('objet')
    expect(typeObjet('Brigandine', 'PR 3')).toBe('armure')
    expect(CATALOGUE.find((o) => o.nom === 'Cotte de Mailles')).toMatchObject({
      type: 'armure',
      pr: 4,
      malusDex: -1,
      prix: '150 EC'
    })
    expect(CATALOGUE.find((o) => o.nom === 'Bouclier léger')).toMatchObject({ pr: 1 })
    // Un détail d'un bloc (sets, anciennes fiches) est découpé en champs
    expect(
      objetDeDepart('Arc Composite Lythari', '1d8 · DEX · Portée 20 m, 2 mains')
    ).toMatchObject({
      degats: '1d8',
      attribut: 'DEX',
      detail: 'Portée 20 m, 2 mains',
      equipe: true
    })
    expect(objetDeDepart('Brigandine', 'PR 3 · Malus DEX -1 · Bruyante')).toMatchObject({
      type: 'armure',
      pr: 3,
      malusDex: -1,
      detail: 'Bruyante'
    })
    const a = normaliser({
      attributs: { for: 5, agi: 5, int: 5, cha: 5 },
      equipement: [
        { nom: 'Masse Brise-Os', detail: '1d6 · FOR' },
        { nom: 'Lettre', detail: '', type: 'inconnu' },
        { nom: 'Bâton gravé', detail: '', type: 'arme' }
      ]
    })!
    expect(a.equipement.map((o) => o.type)).toEqual(['arme', 'objet', 'arme'])
    // Ancienne fiche sans « équipé » : armes et armures sont portées, le reste au sac
    expect(a.equipement.map((o) => o.equipe)).toEqual([true, false, true])
  })

  it('additionne la PR et le malus de DEX des seules armures équipées', () => {
    const a = depuisPretire('soigneuse')!
    expect(protectionPortee(a.equipement)).toEqual({ pr: 3, malusDex: 0 })
    a.equipement.push({ ...versObjet(CATALOGUE.find((o) => o.nom === 'Cotte de Mailles')!) })
    expect(protectionPortee(a.equipement).pr).toBe(3)
    a.equipement.at(-1)!.equipe = true
    expect(protectionPortee(a.equipement)).toEqual({ pr: 7, malusDex: -1 })
    // Rang C : PR plafonnée à 3, le surplus ne protège pas
    expect(protection(a)).toEqual({ portee: 7, max: 3, efficace: 3, malusDex: -1 })
    // Le malus touche la DEX de combat, pas les PV
    const pv = pvMax(a)
    expect(attributsEnCombat(a).agi).toBe(attributsFinaux(a).agi - 1)
    expect(pvMax(a)).toBe(pv)
  })

  it('l’export se relit à l’identique', () => {
    const liste = [depuisPretire('tireuse')!, depuisPretire('soigneuse')!]
    expect(JSON.parse(versJson(liste)).aventuriers.map(normaliser)).toEqual(liste)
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
})
