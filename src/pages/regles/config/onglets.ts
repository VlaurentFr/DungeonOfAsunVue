// Onglets des règles : trois groupes, libellé court (barre) et long (titre, menu mobile).
// L'ordre ici est celui de la barre et du rendu.
import type { Component } from 'vue'
import MoteurOnglet from '../ui/onglets/MoteurOnglet.vue'
import CreationOnglet from '../ui/onglets/CreationOnglet.vue'
import CombatOnglet from '../ui/onglets/CombatOnglet.vue'
import CorruptionOnglet from '../ui/onglets/CorruptionOnglet.vue'
import EquipementOnglet from '../ui/onglets/EquipementOnglet.vue'
import CapacitesOnglet from '../ui/onglets/CapacitesOnglet.vue'
import MonsterBuilderOnglet from '../ui/onglets/MonsterBuilderOnglet.vue'
import SituationsOnglet from '../ui/onglets/SituationsOnglet.vue'
import RencontresOnglet from '../ui/onglets/RencontresOnglet.vue'
import PressionOnglet from '../ui/onglets/PressionOnglet.vue'
import RecompensesOnglet from '../ui/onglets/RecompensesOnglet.vue'
import FicheRecapOnglet from '../ui/onglets/FicheRecapOnglet.vue'

export type Onglet = { id: string; court: string; long: string; composant: Component }
export type Groupe = { nom: string; onglets: Onglet[] }

export const GROUPES: Groupe[] = [
  {
    nom: 'Joueurs',
    onglets: [
      {
        id: 'tab-engine',
        court: 'I. Moteur',
        long: 'I. Moteur de jeu et attributs',
        composant: MoteurOnglet
      },
      {
        id: 'tab-creation',
        court: 'II. Création',
        long: 'II. Création (étapes 1 à 6)',
        composant: CreationOnglet
      },
      {
        id: 'tab-combat',
        court: 'III. Combat',
        long: 'III. Combat, dégâts et survie',
        composant: CombatOnglet
      },
      {
        id: 'tab-corruption',
        court: 'IV. Corruption',
        long: 'IV. Corruption et économie',
        composant: CorruptionOnglet
      },
      {
        id: 'tab-gear',
        court: 'V. Arsenal',
        long: 'V. Arsenal et consommables',
        composant: EquipementOnglet
      },
      {
        id: 'tab-abilities',
        court: 'VI. Sorts',
        long: 'VI. Sorts et compétences',
        composant: CapacitesOnglet
      }
    ]
  },
  {
    nom: 'MJ',
    onglets: [
      {
        id: 'tab-monsters',
        court: 'VII. Monstres',
        long: 'VII. Créer un monstre',
        composant: MonsterBuilderOnglet
      },
      {
        id: 'tab-sitreps',
        court: 'VIII. Situations',
        long: 'VIII. Situations de combat',
        composant: SituationsOnglet
      },
      {
        id: 'tab-rencontres',
        court: 'IX. Rencontres',
        long: 'IX. Générateur de rencontres',
        composant: RencontresOnglet
      },
      {
        id: 'tab-pressure',
        court: 'X. Pression',
        long: 'X. La Pression (optionnel)',
        composant: PressionOnglet
      },
      {
        id: 'tab-rewards',
        court: 'XI. Récompenses',
        long: 'XI. Récompenses et XP',
        composant: RecompensesOnglet
      }
    ]
  },
  {
    nom: 'Mémo',
    onglets: [
      {
        id: 'tab-sheet',
        court: 'Fiche récap',
        long: 'Fiche récap et mémento',
        composant: FicheRecapOnglet
      }
    ]
  }
]

export const ONGLETS = GROUPES.flatMap((g) => g.onglets)
