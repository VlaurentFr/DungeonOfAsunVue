import { watch } from 'vue'
import { toast } from 'vue3-toastify'
import { useCompte } from '@/entities/compte'
import { quandSessionExpire } from '@/shared/api'
import {
  activerSynchro,
  effacerLocal,
  etatSynchro,
  modificationsEnAttente,
  synchroniser
} from '@/entities/aventurier'

/** Relie le compte au registre des aventuriers. À appeler une fois, à la racine de l'application. */
export function useSynchroPersonnages() {
  const { compte, chargerSession, oublierSession } = useCompte()

  watch(compte, (c) => {
    // Fin de session : rien n'est effacé, la reconnexion reprendra l'envoi
    activerSynchro(c?.id ?? null)
    if (c) synchroniser()
  })

  // Toute requête refusée pour session expirée (fiches, campagnes…) passe par ici
  quandSessionExpire(() => {
    if (!compte.value) return
    oublierSession()
    toast.warning('Votre session a expiré. Reconnectez-vous : vos modifications seront envoyées.')
  })

  watch(etatSynchro, (etat) => {
    if (etat === 'supprime') {
      toast.warning(
        'Une fiche a été supprimée depuis un autre appareil. Elle a été retirée de ce navigateur.'
      )
    }
    if (etat === 'conflit') {
      toast.warning('Cette fiche a été modifiée depuis un autre appareil. Rien n’a été écrasé.')
    }
    if (etat === 'erreur') {
      toast.error('Sauvegarde impossible pour le moment. Vos fiches restent dans ce navigateur.')
    }
  })

  chargerSession()
}

/**
 * Déconnexion volontaire. Les fiches du navigateur sont effacées pour que la personne suivante
 * ne les envoie pas sur son compte ; on prévient avant si des modifications n'ont pas été envoyées.
 */
export async function seDeconnecter() {
  if (
    modificationsEnAttente() > 0 &&
    !window.confirm(
      'Des modifications ne sont pas encore envoyées au compte. Elles seront effacées de ce navigateur. Se déconnecter quand même ?'
    )
  )
    return
  await useCompte().deconnecter()
  effacerLocal()
}

/** Suppression du compte : le serveur efface les données, il ne reste rien à effacer ici. */
export async function supprimerCompteEtDonnees(motDePasse: string) {
  await useCompte().supprimerCompte(motDePasse)
  effacerLocal()
}
