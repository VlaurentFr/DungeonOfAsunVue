import { useStorage } from '@vueuse/core'

type Secret = { type: string; id: number; index: number }

// Même clé qu'avant le déplacement : les secrets déjà ouverts le restent
const state = useStorage<Secret[]>('showed-secret', [], localStorage, { mergeDefaults: true })

const trouver = (type: string, id: number, i: number) =>
  state.value.findIndex((item) => item.type === type && item.id === id && item.index === i)

export const useShowSecret = () => {
  const isShowed = (type: string, id: number, i: number) => trouver(type, id, i) !== -1

  const toggleSecret = (type: string, id: number, i: number) => {
    const index = trouver(type, id, i)
    if (index !== -1) state.value.splice(index, 1)
    else state.value.push({ type, id, index: i })
  }

  return { isShowed, toggleSecret }
}
