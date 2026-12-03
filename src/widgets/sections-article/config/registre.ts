import type { Component } from 'vue'
import SectionBanniere from '../ui/sections/SectionBanniere.vue'
import SectionBanniereMj from '../ui/sections/SectionBanniereMj.vue'
import SectionButin from '../ui/sections/SectionButin.vue'
import SectionCaractere from '../ui/sections/SectionCaractere.vue'
import SectionCartes from '../ui/sections/SectionCartes.vue'
import SectionChiffres from '../ui/sections/SectionChiffres.vue'
import SectionChronologie from '../ui/sections/SectionChronologie.vue'
import SectionExergue from '../ui/sections/SectionExergue.vue'
import SectionHierarchie from '../ui/sections/SectionHierarchie.vue'
import SectionImage from '../ui/sections/SectionImage.vue'
import SectionLieux from '../ui/sections/SectionLieux.vue'
import SectionListe from '../ui/sections/SectionListe.vue'
import SectionPolitique from '../ui/sections/SectionPolitique.vue'
import SectionQuestions from '../ui/sections/SectionQuestions.vue'
import SectionRelations from '../ui/sections/SectionRelations.vue'
import SectionRenvoi from '../ui/sections/SectionRenvoi.vue'
import SectionRetenir from '../ui/sections/SectionRetenir.vue'
import SectionTexte from '../ui/sections/SectionTexte.vue'
import SectionVersions from '../ui/sections/SectionVersions.vue'

// Type de section (champ `type` des données) → composant d'affichage
export const registre: Record<string, Component> = {
  text: SectionTexte,
  list: SectionListe,
  image: SectionImage,
  exergue: SectionExergue,
  chiffres: SectionChiffres,
  retenir: SectionRetenir,
  versions: SectionVersions,
  questions: SectionQuestions,
  relations: SectionRelations,
  hierarchie: SectionHierarchie,
  chronologie: SectionChronologie,
  renvoi: SectionRenvoi,
  caractere: SectionCaractere,
  lieux: SectionLieux,
  'dm-banner': SectionBanniereMj,
  banner: SectionBanniere,
  cards: SectionCartes,
  politique_list: SectionPolitique,
  politique_list_long: SectionPolitique,
  loot: SectionButin
}
