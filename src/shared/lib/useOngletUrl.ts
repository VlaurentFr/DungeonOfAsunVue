import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * Onglet actif lu dans ?tab= de l'adresse : lien partageable, bouton Retour.
 * Un identifiant inconnu ou absent retombe sur le premier onglet.
 * `cle` : autre paramètre que ?tab= quand la page en a déjà un (ex. ?vue=).
 */
export function useOngletUrl(ids: string[], cle = 'tab') {
  const route = useRoute()
  const router = useRouter()

  const actif = computed(() => {
    const tab = route.query[cle]
    return typeof tab === 'string' && ids.includes(tab) ? tab : ids[0]
  })

  const changer = (id: string) => {
    if (id !== actif.value) router.push({ query: { ...route.query, [cle]: id } })
  }

  return { actif, changer }
}
