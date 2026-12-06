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
const sans = <T>(liste: T[], x: T) => liste.filter((y) => y !== x)

/** Contenu d'un fichier d'export */
export const versJson = (liste: Aventurier[]) =>
  JSON.stringify({ format: FORMAT, version: 1, aventuriers: liste }, null, 2)

// L'import de fichiers est désactivé (Builder en pause) : aucune donnée extérieure n'entre.

/* ---------- Synchro avec le compte ---------- */
// Lien entre l'id local d'une fiche et sa fiche sur le compte (id serveur + version connue).
const liens = useStorage<Record<string, { id: number; version: number }>>('asun-serveur', {})
// Fiches modifiées ici et pas encore acceptées par le serveur (survit à un rechargement)
const enAttente = useStorage<string[]>('asun-en-attente', [])
// Fiches du compte supprimées ici et pas encore supprimées sur le serveur (ids serveur)
const suppressions = useStorage<number[]>('asun-suppressions', [])
// Compte à qui appartiennent les fiches locales : un autre compte repart d'un registre vide
const proprietaire = useStorage<number | null>('asun-proprietaire', null)
const attentes = new Map<string, ReturnType<typeof setTimeout>>()
// Un envoi à la fois par fiche : deux POST simultanés créeraient deux fiches sur le compte
const enCours = new Map<string, Promise<void>>()
let connecte = false
/**
 * ok ; conflit (modifiée ailleurs, rien n'est écrasé) ; supprime (retirée ailleurs) ;
 * session (expirée, l'envoi s'arrête) ; erreur (réseau, serveur)
 */
export const etatSynchro = ref<'ok' | 'conflit' | 'supprime' | 'session' | 'erreur'>('ok')

const nomDe = (a: Aventurier) => a.nom.trim() || 'Sans nom'
const existe = (id: string) => registre.value.some((x) => x.id === id)

type Etat = typeof etatSynchro.value
function etatDe(err: unknown): Etat {
  if (err instanceof ApiError) {
    if (err.status === 401) return 'session'
    if (err.status === 404) return 'supprime'
    if (err.status === 409) return 'conflit'
  }
  return 'erreur'
}
// Une session expirée ne doit pas effacer le navigateur : on arrête seulement l'envoi
function signaler(err: unknown) {
  etatSynchro.value = etatDe(err)
  if (etatSynchro.value === 'session') connecte = false
}

function marquer(id: string) {
  if (!enAttente.value.includes(id)) enAttente.value = [...enAttente.value, id]
}

// Une fiche n'est envoyée qu'après 2 s sans modification (sauvegarde automatique).
function programmerEnvoi(id: string) {
  marquer(id)
  clearTimeout(attentes.get(id))
  attentes.set(
    id,
    setTimeout(() => {
      attentes.delete(id)
      envoyer(id)
    }, 2000)
  )
}

/** Envoie l'état actuel de la fiche, après l'envoi précédent de la même fiche s'il est en cours */
function envoyer(id: string): Promise<void> {
  const suivant = (enCours.get(id) ?? Promise.resolve()).then(() => envoyerMaintenant(id))
  enCours.set(id, suivant)
  void suivant.finally(() => {
    if (enCours.get(id) === suivant) enCours.delete(id)
  })
  return suivant
}

async function envoyerMaintenant(id: string) {
  const a = registre.value.find((x) => x.id === id)
  if (!a || !connecte) return
  const lien = liens.value[id]
  try {
    if (lien) {
      const r = await api<{ version: number }>(`/personnages/${lien.id}`, {
        method: 'PUT',
        body: { nom: nomDe(a), data: a, version: lien.version }
      })
      if (existe(id)) liens.value[id] = { id: lien.id, version: r.version }
    } else {
      const r = await api<{ id: number; version: number }>('/personnages', {
        method: 'POST',
        body: { nom: nomDe(a), data: a }
      })
      // Supprimée ici pendant l'envoi : la fiche tout juste créée sur le compte doit partir aussi
      if (!existe(id)) {
        suppressions.value = [...suppressions.value, r.id]
        return
      }
      liens.value[id] = { id: r.id, version: r.version }
    }
    // Une modification plus récente attend encore son envoi : elle reste en file
    if (!attentes.has(id)) enAttente.value = sans(enAttente.value, id)
    etatSynchro.value = 'ok'
  } catch (err) {
    if (etatDe(err) === 'supprime') {
      // Fiche supprimée depuis un autre appareil : elle disparaît aussi de ce navigateur
      registre.value = registre.value.filter((x) => x.id !== id)
      delete liens.value[id]
      enAttente.value = sans(enAttente.value, id)
    }
    signaler(err)
  }
}

/** Supprime sur le compte les fiches supprimées ici ; une fiche déjà absente compte comme faite */
async function envoyerSuppressions() {
  for (const sid of [...suppressions.value]) {
    try {
      await api(`/personnages/${sid}`, { method: 'DELETE' })
    } catch (err) {
      if (etatDe(err) !== 'supprime') throw err
    }
    suppressions.value = sans(suppressions.value, sid)
  }
}

/** Vide le navigateur. Appelé à la déconnexion volontaire, ou quand un autre compte se connecte. */
export function effacerLocal() {
  attentes.forEach((t) => clearTimeout(t))
  attentes.clear()
  registre.value = []
  liens.value = {}
  enAttente.value = []
  suppressions.value = []
  proprietaire.value = null
  connecte = false
}

/** Connexion (compteId) ou fin de session (null). La fin de session ne touche pas aux fiches. */
export function activerSynchro(compteId: number | null) {
  if (compteId === null) {
    connecte = false
    return
  }
  if (proprietaire.value !== null && proprietaire.value !== compteId) effacerLocal()
  proprietaire.value = compteId
  connecte = true
}

/** Modifications et suppressions faites ici qui n'ont pas encore atteint le compte */
export const modificationsEnAttente = () => enAttente.value.length + suppressions.value.length

/**
 * À la connexion : envoie les suppressions, les fiches nouvelles et celles en file,
 * puis récupère celles du compte absentes ou plus récentes.
 */
export async function synchroniser() {
  if (!connecte) return
  try {
    await envoyerSuppressions()
    for (const a of [...registre.value])
      if (!liens.value[a.id] || enAttente.value.includes(a.id)) await envoyer(a.id)
    if (!connecte) return // session expirée pendant l'envoi

    const distantes = await api<{ id: number; version: number }[]>('/personnages')
    for (const d of distantes) {
      if (suppressions.value.includes(d.id)) continue
      const locale = Object.entries(liens.value).find(([, l]) => l.id === d.id)
      if (locale && locale[1].version >= d.version) continue
      // Modification locale pas encore acceptée (conflit, réseau) : la fiche du serveur ne l'écrase pas
      if (locale && enAttente.value.includes(locale[0])) continue
      const detail = await api<{ data: unknown }>(`/personnages/${d.id}`)
      const a = normaliser(detail.data)
      if (!a) continue
      const id = locale ? locale[0] : a.id
      registre.value = locale
        ? registre.value.map((x) => (x.id === id ? { ...a, id } : x))
        : [...registre.value.filter((x) => x.id !== id), a]
      liens.value[id] = { id: d.id, version: d.version }
    }
    if (etatSynchro.value !== 'conflit') etatSynchro.value = 'ok'
  } catch (err) {
    signaler(err)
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
    clearTimeout(attentes.get(id))
    attentes.delete(id)
    registre.value = registre.value.filter((a) => a.id !== id)
    enAttente.value = sans(enAttente.value, id)
    if (!lien) return
    // Hors connexion, la suppression attend la prochaine synchro au lieu d'être oubliée
    delete liens.value[id]
    suppressions.value = [...suppressions.value, lien.id]
    if (connecte) envoyerSuppressions().catch(signaler)
  }

  function enregistrer(a: Aventurier) {
    registre.value = registre.value.map((x) => (x.id === a.id ? horodater(copie(a)) : x))
    if (connecte) programmerEnvoi(a.id)
    // Session expirée : la fiche du compte est en retard, elle partira à la reconnexion
    else if (liens.value[a.id]) marquer(a.id)
  }

  const exporter = (ids?: string[]) =>
    versJson(ids ? registre.value.filter((a) => ids.includes(a.id)) : registre.value)

  return { liste, trouver, creer, dupliquer, supprimer, enregistrer, exporter }
}
