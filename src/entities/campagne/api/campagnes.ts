// Campagnes : appels à l'API. Chaque fonction correspond à une route de /campagnes.
import { api } from '@/shared/api'

export type Role = 'mj' | 'membre' | 'invitation'

export interface Campagne {
  id: number
  nom: string
  role: Role
}

/** Copie d'une fiche dans une campagne. Les données complètes ne sont envoyées que pour le MJ et son propriétaire. */
export interface FicheCampagne {
  id: number
  pseudo: string
  nom: string
  base_version?: number
  data?: Record<string, unknown>
}

export interface PersonnageCompte {
  id: number
  nom: string
  version: number
}

export const listerCampagnes = () => api<Campagne[]>('/campagnes')

export const creerCampagne = (nom: string) =>
  api<{ id: number; nom: string }>('/campagnes', { method: 'POST', body: { nom } })

/** Supprime la campagne (MJ seulement) : membres, invitations et copies avec ; les fiches d'origine restent */
export const supprimerCampagne = (id: number) => api(`/campagnes/${id}`, { method: 'DELETE' })

export const inviter = (id: number, pseudo: string) =>
  api(`/campagnes/${id}/invitations`, { method: 'POST', body: { pseudo } })

export const accepterInvitation = (id: number) =>
  api(`/campagnes/${id}/accepter`, { method: 'POST' })

export const refuserInvitation = (id: number) => api(`/campagnes/${id}/refuser`, { method: 'POST' })

export const listerFiches = (id: number) => api<FicheCampagne[]>(`/campagnes/${id}/fiches`)

export const ajouterFiche = (id: number, personnageId: number) =>
  api<{ id: number }>(`/campagnes/${id}/fiches`, {
    method: 'POST',
    body: { personnage_id: personnageId }
  })

/** forcer : écrase la fiche d'origine même si elle a changé (à faire après avoir vu les différences) */
export const reporterFiche = (id: number, ficheId: number, forcer = false) =>
  api<{ version: number }>(`/campagnes/${id}/fiches/${ficheId}/reporter`, {
    method: 'POST',
    body: { forcer }
  })

/** Remplace ma copie par la fiche d'origine actuelle */
export const actualiserFiche = (id: number, ficheId: number) =>
  api<{ data: Record<string, unknown>; version: number }>(
    `/campagnes/${id}/fiches/${ficheId}/actualiser`,
    {
      method: 'POST'
    }
  )

/** Retire une copie de la campagne (son propriétaire ou le MJ) ; la fiche d'origine reste intacte */
export const retirerFiche = (id: number, ficheId: number) =>
  api(`/campagnes/${id}/fiches/${ficheId}`, { method: 'DELETE' })

/** Enregistre les modifications faites sur ma copie */
export const modifierFiche = (id: number, ficheId: number, data: unknown) =>
  api(`/campagnes/${id}/fiches/${ficheId}`, { method: 'PUT', body: { data } })

export const listerPersonnages = () => api<PersonnageCompte[]>('/personnages')

/**
 * Ce qui changerait sur la fiche d'origine si la copie la remplaçait.
 * Seules les clés de premier niveau sont comparées : suffisant pour un aperçu lisible.
 */
export function differences(origine: Record<string, unknown>, copie: Record<string, unknown>) {
  const cles = [...new Set([...Object.keys(origine), ...Object.keys(copie)])]
  return cles
    .filter((cle) => JSON.stringify(origine[cle]) !== JSON.stringify(copie[cle]))
    .map((cle) => ({ cle, actuel: origine[cle], nouveau: copie[cle] }))
}
