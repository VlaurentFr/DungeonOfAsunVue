// Registre des aventuriers. Le navigateur est la copie de travail ; quand le joueur est connecté,
// chaque fiche est aussi envoyée sur son compte (voir « Synchro » plus bas).
import { computed, ref } from 'vue'
import { useStorage } from '@vueuse/core'
import type { Aventurier } from '../model/types'
import { normaliser, nouvelAventurier } from '../lib/normaliser'
import { depuisPretire } from './pretires'
import { api, ApiError } from '@/shared/api'

const FORMAT = 'asun-aventuriers'
const registre = useStorage<Aventurier[]>('asun-aventuriers', [])
// Des données abîmées (édition à la main, ancienne version) ne doivent pas casser la page
registre.value = (Array.isArray(registre.value) ? registre.value : [])
  .map(normaliser)
  .filter((a): a is Aventurier => !!a)

const copie = <T>(v: T): T => JSON.parse(JSON.stringify(v))
const horodater = (a: Aventurier) => ({ ...a, modifieLe: new Date().toISOString() })

/** Contenu d'un fichier d'export */
export const versJson = (liste: Aventurier[]) =>
  JSON.stringify({ format: FORMAT, version: 1, aventuriers: liste }, null, 2)

// L'import de fichiers est désactivé (Builder en pause) : aucune donnée extérieure n'entre.

/* ---------- Synchro avec le compte ---------- */
// Lien entre l'id local d'une fiche et sa fiche sur le compte (id serveur + version connue).
const liens = useStorage<Record<string, { id: number; version: number }>>('asun-serveur', {})
const attentes = new Map<string, ReturnType<typeof setTimeout>>()
let connecte = false
/** ok, conflit (fiche modifiée ailleurs : rien n'est écrasé), erreur (réseau, serveur) */
export const etatSynchro = ref<'ok' | 'conflit' | 'erreur'>('ok')

const nomDe = (a: Aventurier) => a.nom.trim() || 'Sans nom'

// Une fiche n'est envoyée qu'après 2 s sans modification (sauvegarde automatique).
function programmerEnvoi(id: string) {
  clearTimeout(attentes.get(id))
  attentes.set(
    id,
    setTimeout(() => {
      attentes.delete(id)
      const a = registre.value.find((x) => x.id === id)
      if (a) envoyer(a)
    }, 2000)
  )
}

async function envoyer(a: Aventurier) {
  const lien = liens.value[a.id]
  try {
    if (lien) {
      const r = await api<{ version: number }>(`/personnages/${lien.id}`, {
        method: 'PUT',
        body: { nom: nomDe(a), data: a, version: lien.version }
      })
      liens.value[a.id] = { id: lien.id, version: r.version }
    } else {
      const r = await api<{ id: number; version: number }>('/personnages', {
        method: 'POST',
        body: { nom: nomDe(a), data: a }
      })
      liens.value[a.id] = { id: r.id, version: r.version }
    }
    etatSynchro.value = 'ok'
  } catch (err) {
    etatSynchro.value = err instanceof ApiError && err.status === 409 ? 'conflit' : 'erreur'
  }
}

/**
 * Connexion ou déconnexion. À la déconnexion, les fiches du navigateur sont effacées :
 * sinon la personne suivante les enverrait sur son propre compte.
 */
export function activerSynchro(actif: boolean) {
  connecte = actif
  if (actif) return
  attentes.forEach((t) => clearTimeout(t))
  attentes.clear()
  registre.value = []
  liens.value = {}
}

/** À la connexion : envoie les fiches locales, puis récupère celles du compte absentes ou plus récentes */
export async function synchroniser() {
  if (!connecte) return
  try {
    for (const a of registre.value) if (!liens.value[a.id]) await envoyer(a)

    const distantes = await api<{ id: number; version: number }[]>('/personnages')
    for (const d of distantes) {
      const locale = Object.entries(liens.value).find(([, l]) => l.id === d.id)
      if (locale && locale[1].version >= d.version) continue
      if (locale && attentes.has(locale[0])) continue // modification locale en attente : elle a priorité
      const detail = await api<{ data: unknown }>(`/personnages/${d.id}`)
      const a = normaliser(detail.data)
      if (!a) continue
      const id = locale ? locale[0] : a.id
      registre.value = locale
        ? registre.value.map((x) => (x.id === id ? { ...a, id } : x))
        : [...registre.value.filter((x) => x.id !== id), a]
      liens.value[id] = { id: d.id, version: d.version }
    }
    etatSynchro.value = 'ok'
  } catch {
    etatSynchro.value = 'erreur'
  }
}

export function useAventuriers() {
  const liste = computed(() =>
    [...registre.value].sort((a, b) => b.modifieLe.localeCompare(a.modifieLe))
  )
  const trouver = (id: string) => registre.value.find((a) => a.id === id)

  function ajouter(a: Aventurier) {
    registre.value = [...registre.value, a]
    if (connecte) programmerEnvoi(a.id)
    return a.id
  }
  const creer = (pretireId?: string) =>
    ajouter((pretireId && depuisPretire(pretireId)) || nouvelAventurier())

  function dupliquer(id: string) {
    const source = trouver(id)
    if (!source) return null
    const neuf = nouvelAventurier()
    return ajouter({
      ...copie(source),
      id: neuf.id,
      creeLe: neuf.creeLe,
      modifieLe: neuf.modifieLe,
      nom: `${source.nom || 'Sans nom'} (copie)`
    })
  }

  function supprimer(id: string) {
    const lien = liens.value[id]
    registre.value = registre.value.filter((a) => a.id !== id)
    if (!connecte || !lien) return
    delete liens.value[id]
    api(`/personnages/${lien.id}`, { method: 'DELETE' }).catch(() => (etatSynchro.value = 'erreur'))
  }

  function enregistrer(a: Aventurier) {
    registre.value = registre.value.map((x) => (x.id === a.id ? horodater(copie(a)) : x))
    if (connecte) programmerEnvoi(a.id)
  }

  const exporter = (ids?: string[]) =>
    versJson(ids ? registre.value.filter((a) => ids.includes(a.id)) : registre.value)

  return { liste, trouver, creer, dupliquer, supprimer, enregistrer, exporter }
}
