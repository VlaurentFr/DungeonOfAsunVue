import { describe, expect, it } from 'vitest'
import { detecter, emplacement } from './detecter.mjs'

describe('emplacement', () => {
  it('lit la couche et la tranche FSD', () => {
    expect(emplacement('src/entities/monstre/lib/stats.ts')).toEqual({ couche: 'entities', tranche: 'monstre' })
    expect(emplacement('src/app/router/index.ts')).toEqual({ couche: 'app', tranche: '' })
    expect(emplacement('scripts/outil.mjs')).toEqual({ couche: '', tranche: '' })
  })
})

describe('detecter', () => {
  it('composant de présentation : props, événements, v-model, slot à portée', () => {
    const r = detecter({
      chemin: 'src/features/x/ui/Filtre.vue',
      scriptSetup: true,
      script: `defineProps<{ modelValue: string[] }>()
const emit = defineEmits<{ 'update:modelValue': [v: string[]] }>()`,
      template: `<div><slot :item="x" /></div>`
    })
    expect(r).toEqual(['script-setup', 'props', 'evenements', 'v-model-composant', 'slot', 'slot-a-portee', 'presentation'])
  })

  it('composant conteneur : il lit la route et charge ses données', () => {
    const r = detecter({
      chemin: 'src/widgets/y/ui/Bloc.vue',
      scriptSetup: true,
      script: `import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const a = computed(() => route.params.id)
watch(a, () => chargerArticle(a.value))`,
      template: '<component :is="X" />'
    })
    expect(r).toEqual(['script-setup', 'composant-dynamique', 'conteneur', 'computed', 'watch'])
  })

  it('page : rôle donné par l’emplacement, pas de conteneur/présentation', () => {
    const r = detecter({ chemin: 'src/pages/accueil/ui/AccueilPage.vue', scriptSetup: true, script: '', template: '<div />' })
    expect(r).toEqual(['page', 'script-setup'])
  })

  it('composable avec état partagé et persistance', () => {
    const r = detecter({
      chemin: 'src/features/z/api/marques.ts',
      script: `import { computed } from 'vue'
import { useStorage } from '@vueuse/core'
const state = useStorage('cle', [])
export const useMarques = () => ({ liste: computed(() => state.value) })`
    })
    expect(r).toEqual(['computed', 'composable', 'etat-partage', 'persistance'])
  })

  it('dépôt, logique pure, API publique et API croisée', () => {
    expect(detecter({ chemin: 'src/entities/a/api/a.ts', script: "import X from '@/data/a.json'\nexport const A = X" })).toEqual(['depot'])
    expect(detecter({ chemin: 'src/entities/a/lib/calc.ts', script: 'export const double = (n) => n * 2' })).toEqual(['logique-pure'])
    expect(detecter({ chemin: 'src/entities/a/index.ts', script: "export { A } from './api/a'" })).toEqual(['api-publique'])
    expect(detecter({ chemin: 'src/entities/a/@x/b.ts', script: "export { A } from '../api/a'" })).toEqual(['api-croisee'])
  })

  it('v-model nommé : une prop et son événement update:prop', () => {
    const r = detecter({
      chemin: 'src/pages/p/ui/Acte.vue',
      scriptSetup: true,
      script: `defineProps<{ metierLibre: string }>()
const emit = defineEmits<{ 'update:metierLibre': [v: string] }>()`,
      template: '<p />'
    })
    expect(r).toContain('v-model-composant')
  })

  it('les macros et hooks de Vue ne font pas d’un composant un conteneur', () => {
    const r = detecter({ chemin: 'src/shared/ui/B.vue', scriptSetup: true, script: 'const attrs = useAttrs()', template: '<b />' })
    expect(r).toContain('presentation')
  })
})
