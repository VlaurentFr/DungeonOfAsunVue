// Compte connecté : l'état vit ici, la session elle-même est un cookie géré par l'API.
import { ref } from 'vue'
import { api } from '@/shared/api'

export interface Compte {
  id: number
  pseudo: string
}

const compte = ref<Compte | null>(null)

export function useCompte() {
  // Au chargement : retrouve la session existante (401 = pas connecté, pas une erreur).
  async function chargerSession() {
    compte.value = await api<Compte>('/auth/moi').catch(() => null)
  }

  async function inscrire(pseudo: string, motDePasse: string, sitWeb: string) {
    const reponse = await api<Compte & { ok?: boolean }>('/auth/inscription', {
      method: 'POST',
      body: { pseudo, password: motDePasse, site_web: sitWeb }
    })
    // Le champ piège renvoie { ok: true } sans créer de compte : on n'affiche rien dans ce cas.
    compte.value = reponse.pseudo ? reponse : null
  }

  async function connecter(pseudo: string, motDePasse: string) {
    compte.value = await api<Compte>('/auth/connexion', {
      method: 'POST',
      body: { pseudo, password: motDePasse }
    })
  }

  async function deconnecter() {
    await api('/auth/deconnexion', { method: 'POST' })
    compte.value = null
  }

  // Suppression définitive, confirmée par le mot de passe (le serveur efface tout le compte)
  async function supprimerCompte(motDePasse: string) {
    await api('/auth/compte', { method: 'DELETE', body: { password: motDePasse } })
    compte.value = null
  }

  // Les autres appareils sont déconnectés par le serveur ; celui-ci reste connecté
  async function changerMotDePasse(actuel: string, nouveau: string) {
    await api('/auth/mot-de-passe', { method: 'PUT', body: { actuel, nouveau } })
  }

  // Session expirée côté serveur : on quitte l'état connecté, sans appel réseau
  const oublierSession = () => {
    compte.value = null
  }

  return {
    compte,
    chargerSession,
    inscrire,
    connecter,
    deconnecter,
    supprimerCompte,
    changerMotDePasse,
    oublierSession
  }
}
