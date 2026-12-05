// Outils du MJ, dans l'ordre d'une séance : le rail les groupe par moment.
import type { Component } from 'vue'
import MonstresOutil from '../ui/outils/MonstresOutil.vue'
import RencontreOutil from '../ui/outils/RencontreOutil.vue'
import SituationOutil from '../ui/outils/SituationOutil.vue'
import CombatOutil from '../ui/outils/CombatOutil.vue'
import TiragesOutil from '../ui/outils/TiragesOutil.vue'
import RecompensesOutil from '../ui/outils/RecompensesOutil.vue'

export type Outil = { id: string; nom: string; aide: string; composant: Component }
export type Moment = { nom: string; outils: Outil[] }

// `aide` est le sous-titre par défaut ; le rail le remplace par l'état de la séance pour Situation, Rencontre et Combat
export const MOMENTS: Moment[] = [
  {
    nom: 'Préparer',
    outils: [
      {
        id: 'situation',
        nom: 'Situation',
        aide: 'Elle fixe le budget',
        composant: SituationOutil
      },
      {
        id: 'monstres',
        nom: 'Monstres',
        aide: 'Menace × Rôle × Modèle',
        composant: MonstresOutil
      },
      {
        id: 'rencontre',
        nom: 'Rencontre',
        aide: 'Générer ou composer, dans le budget',
        composant: RencontreOutil
      }
    ]
  },
  {
    nom: 'En jeu',
    outils: [
      {
        id: 'combat',
        nom: 'Combat',
        aide: 'PV, états et butin des monstres',
        composant: CombatOutil
      },
      {
        id: 'tirages',
        nom: 'Tirages',
        aide: 'Terrain, coup du sort',
        composant: TiragesOutil
      }
    ]
  },
  {
    nom: 'Après',
    outils: [
      {
        id: 'recompenses',
        nom: 'Récompenses',
        aide: 'XP de fin de séance, butin, Éclats',
        composant: RecompensesOutil
      }
    ]
  }
]

export const OUTILS = MOMENTS.flatMap((m) => m.outils)
