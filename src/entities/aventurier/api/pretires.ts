import CREATION from '@/data/rules/creation.json'
import PRETIRES from '@/data/guide/pretires.json'
import { nouvelAventurier } from '../lib/normaliser'
import { objetDeDepart } from '../lib/equipement'
import type { Attributs, Aventurier, Cle } from '../model/types'

/** Un prétiré du guide devient un aventurier complet, prêt à jouer */
export function depuisPretire(pretireId: string): Aventurier | null {
  const p = PRETIRES.personnages.find((x) => x.id === pretireId)
  const peuple = CREATION.peuples.find((x) => x.nom === p?.peuple)
  if (!p || !peuple) return null
  const a = nouvelAventurier()
  const bonus = p.bonus_sang as Partial<Attributs>
  return {
    ...a,
    nom: p.archetype,
    acte: null,
    peuple: peuple.id,
    sangChoix: peuple.bonus_sang === 'choix' ? (Object.keys(bonus)[0] as Cle) : null,
    attributs: { ...(p.attributs as Attributs) },
    maitrises: { ...a.maitrises, ...Object.fromEntries(p.maitrises.map((m) => [m.nom, m.xp])) },
    capacites: [...p.capacites],
    dons: p.dons.map((d) => d.nom),
    handicaps: p.handicaps.map((h) => h.nom),
    metier: p.metier.nom,
    // Équipement propre au prétiré, pas l'un des sets de départ
    set: 'pretire',
    equipement: p.equipement.map((e) => objetDeDepart(e.nom, e.detail))
  }
}
