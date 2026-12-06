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

export const inviter = (id: number, pseudo: string) =>
  api(`/campagnes/${id}/invitations`, { method: 'POST', body: { pseudo } })

export const accepterInvitation = (id: number) => api(`/campagnes/${id}/accepter`, { method: 'POST' })

export const listerFiches = (id: number) => api<FicheCampagne[]>(`/campagnes/${id}/fiches`)

export const ajouterFiche = (id: number, personnageId: number) =>
  api<{ id: number }>(`/campagnes/${id}/fiches`, { method: 'POST', body: { personnage_id: personnageId } })

export const reporterFiche = (id: number, ficheId: number) =>
  api<{ version: number }>(`/campagnes/${id}/fiches/${ficheId}/reporter`, { method: 'POST' })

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
