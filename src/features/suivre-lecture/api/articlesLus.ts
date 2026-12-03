import { useStorage } from '@vueuse/core'

type Lu = { type: string; id: string }

// Même clé qu'avant le déplacement : les pastilles « Déjà vu » sont conservées
const state = useStorage<Lu[]>('consulted-article', [], localStorage, {
  mergeDefaults: true,
  listenToStorageChanges: false // coupe la boucle entre onglets
})

export const useViewArticle = () => {
  const isConsulted = (type: string, id: string | number) =>
    state.value.findIndex((item) => item.type === type && item.id === id.toString()) !== -1

  const consultArticle = (type: string, id: string | number) => {
    state.value.push({ type, id: id.toString() })
  }

  return { isConsulted, consultArticle }
}
