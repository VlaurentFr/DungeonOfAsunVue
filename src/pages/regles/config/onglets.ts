// Onglets des règles : trois groupes, libellé court (barre, sans numéro) et long (titre, menu mobile, sommaire).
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
        court: 'Bases',
        long: 'I. Bases du jeu : jets et attributs',
        composant: MoteurOnglet
      },
      {
        id: 'tab-creation',
        court: 'Création',
        long: 'II. Création (étapes 1 à 6)',
        composant: CreationOnglet
      },
      {
        id: 'tab-combat',
        court: 'Combat',
        long: 'III. Combat, dégâts et survie',
        composant: CombatOnglet
      },
      {
        id: 'tab-corruption',
        court: 'Corruption',
        long: 'IV. Corruption et économie',
        composant: CorruptionOnglet
      },
      {
        id: 'tab-gear',
        court: 'Équipement',
        long: 'V. Équipement et consommables',
        composant: EquipementOnglet
      },
      {
        id: 'tab-abilities',
        court: 'Sorts',
        long: 'VI. Sorts et compétences',
        composant: CapacitesOnglet
      },
      {
        id: 'tab-pressure',
        court: 'Pression',
        long: 'VII. La Pression (optionnel)',
        composant: PressionOnglet
      }
    ]
  },
  {
    nom: 'MJ',
    onglets: [
      {
        id: 'tab-monsters',
        court: 'Monstres',
        long: 'VIII. Créer un monstre',
        composant: MonsterBuilderOnglet
      },
      {
        id: 'tab-sitreps',
        court: 'Situations',
        long: 'IX. Situations de combat',
        composant: SituationsOnglet
      },
      {
        id: 'tab-rencontres',
        court: 'Rencontres',
        long: 'X. Générateur de rencontres',
        composant: RencontresOnglet
      },
      {
        id: 'tab-rewards',
        court: 'Récompenses',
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
