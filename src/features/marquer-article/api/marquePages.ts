import { computed } from 'vue'
import { useStorage } from '@vueuse/core'

type Marque = { type: string; id: string | number }

// Même clé qu'avant le déplacement : les marque-pages existants sont conservés
const state = useStorage<Marque[]>('marked-article', [], localStorage, { mergeDefaults: true })

export const useMarkArticle = () => {
  const markedArticle = computed(() => state.value)

  const markArticle = (type: string, id: Marque['id']) => {
    state.value.push({ type, id })
  }

  const unmarkArticle = (type: string, id: Marque['id']) => {
    const index = state.value.findIndex((item) => item.type === type && item.id === id)
    if (index !== -1) state.value.splice(index, 1)
  }

  return { markedArticle, markArticle, unmarkArticle }
}
