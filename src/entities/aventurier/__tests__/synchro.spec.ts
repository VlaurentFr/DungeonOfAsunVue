import { beforeEach, describe, expect, it, vi } from 'vitest'

// Faux serveur : chaque test lit les appels et règle les réponses
const appels: { chemin: string; method: string; body?: any }[] = []
let reponse: (chemin: string, method: string) => unknown = () => ({})

vi.mock('@/shared/api', () => {
  class ApiError extends Error {
    constructor(
      public status: number,
      message = ''
    ) {
      super(message)
    }
  }
  return {
    ApiError,
    quandSessionExpire: () => {},
    api: async (chemin: string, options: { method?: string; body?: unknown } = {}) => {
      const method = options.method ?? 'GET'
      appels.push({ chemin, method, body: options.body })
      return reponse(chemin, method)
    }
  }
})

// Le module garde son état (registre, file d'attente) : un module neuf par test
async function charger() {
  vi.resetModules()
  const m = await import('../api/aventuriers')
  const { ApiError } = await import('@/shared/api')
  return { ...m, ApiError }
}

// Node 26 expose un localStorage natif (vide sans --localstorage-file) qui masque celui de jsdom
function stockageMemoire(): Storage {
  const m = new Map<string, string>()
  return {
    get length() {
      return m.size
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear()
  }
}

beforeEach(() => {
  vi.stubGlobal('localStorage', stockageMemoire())
  appels.length = 0
  reponse = () => ({})
})

describe('synchro des aventuriers', () => {
  it('une suppression hors connexion part à la reconnexion', async () => {
    reponse = (c, m) => (m === 'POST' ? { id: 7, version: 1 } : c === '/personnages' ? [] : {})
    const m = await charger()
    m.activerSynchro(1)
    const { creer, supprimer } = m.useAventuriers()
    const id = creer()
    await m.synchroniser() // crée la fiche sur le compte (id 7)

    m.activerSynchro(null) // session expirée
    supprimer(id)
    expect(appels.some((a) => a.method === 'DELETE')).toBe(false)
    expect(m.modificationsEnAttente()).toBe(1)

    m.activerSynchro(1)
    await m.synchroniser()
    expect(appels.some((a) => a.method === 'DELETE' && a.chemin === '/personnages/7')).toBe(true)
    expect(m.modificationsEnAttente()).toBe(0)
  })

  it('une modification refusée (conflit) n’est pas écrasée par la fiche du serveur', async () => {
    const m = await charger()
    reponse = (c, meth) =>
      meth === 'POST' ? { id: 3, version: 1 } : c === '/personnages' ? [] : {}
    m.activerSynchro(1)
    const { creer, enregistrer, trouver } = m.useAventuriers()
    const id = creer()
    await m.synchroniser()

    m.activerSynchro(null)
    enregistrer({ ...trouver(id)!, nom: 'Version locale' })
    expect(m.modificationsEnAttente()).toBe(1) // en file malgré la session expirée

    reponse = (c, meth) => {
      if (meth === 'PUT') throw new m.ApiError(409)
      if (c === '/personnages') return [{ id: 3, version: 5 }]
      return { data: { ...trouver(id)!, nom: 'Version serveur' } }
    }
    m.activerSynchro(1)
    await m.synchroniser()
    expect(trouver(id)!.nom).toBe('Version locale')
    expect(m.etatSynchro.value).toBe('conflit')
    expect(appels.some((a) => a.chemin === '/personnages/3' && a.method === 'GET')).toBe(false)
  })

  it('deux envois de la même fiche ne créent qu’une fiche sur le compte', async () => {
    const m = await charger()
    let posts = 0
    reponse = (c, meth) => {
      if (meth === 'POST') return { id: ++posts, version: 1 }
      if (meth === 'PUT') return { version: 2 }
      return c === '/personnages' ? [] : {}
    }
    m.activerSynchro(1)
    m.useAventuriers().creer()
    await Promise.all([m.synchroniser(), m.synchroniser()])
    expect(posts).toBe(1)
  })
})
