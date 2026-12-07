// Nombre d'invitations en attente, partagé entre la barre de navigation et les pages qui les acceptent ou refusent.
import { ref } from 'vue'
import { listerCampagnes } from '../api/campagnes'

export const nbInvitations = ref(0)

/** Relit le nombre d'invitations ; hors connexion ou en cas d'erreur, la pastille disparaît */
export async function rafraichirInvitations() {
  nbInvitations.value = await listerCampagnes()
    .then((cs) => cs.filter((c) => c.role === 'invitation').length)
    .catch(() => 0)
}
