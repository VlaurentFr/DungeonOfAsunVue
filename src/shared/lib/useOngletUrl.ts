import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * Onglet actif lu dans ?tab= de l'adresse : lien partageable, bouton Retour.
 * Un identifiant inconnu ou absent retombe sur le premier onglet.
 */
export function useOngletUrl(ids: string[]) {
  const route = useRoute()
  const router = useRouter()

  const actif = computed(() => {
    const tab = route.query.tab
    return typeof tab === 'string' && ids.includes(tab) ? tab : ids[0]
  })

  const changer = (id: string) => {
    if (id !== actif.value) router.push({ query: { ...route.query, tab: id } })
  }

  return { actif, changer }
}
