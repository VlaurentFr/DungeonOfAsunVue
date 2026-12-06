import { watch } from 'vue'
import { toast } from 'vue3-toastify'
import { useCompte } from '@/entities/compte'
import { activerSynchro, etatSynchro, synchroniser } from '@/entities/aventurier'

/** Relie le compte au registre des aventuriers. À appeler une fois, à la racine de l'application. */
export function useSynchroPersonnages() {
  const { compte, chargerSession } = useCompte()

  watch(compte, (c) => {
    activerSynchro(!!c)
    if (c) synchroniser()
  })

  watch(etatSynchro, (etat) => {
    if (etat === 'conflit') {
      toast.warning('Cette fiche a été modifiée depuis un autre appareil. Rien n’a été écrasé.')
    }
    if (etat === 'erreur') {
      toast.error('Sauvegarde impossible pour le moment. Vos fiches restent dans ce navigateur.')
    }
  })

  chargerSession()
}
