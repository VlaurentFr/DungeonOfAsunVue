// Appels à l'API. Les cookies de session sont envoyés à chaque requête (credentials: 'include').
// En production, VITE_API_URL doit être défini au moment du build.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Corps de la réponse d'erreur, par exemple l'état de la fiche d'origine en cas de conflit */
    public donnees: Record<string, unknown> = {}
  ) {
    super(message)
  }
}

// Prévenu quand une requête reçoit 401 hors des routes /auth/ : la session a expiré côté serveur.
let surSessionExpiree: (() => void) | null = null
export const quandSessionExpire = (rappel: () => void) => {
  surSessionExpiree = rappel
}

export async function api<T>(
  chemin: string,
  options: { method?: string; body?: unknown } = {}
): Promise<T> {
  const reponse = await fetch(BASE + chemin, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  })
  // Une réponse non JSON (limitation de débit, par exemple) donne un message générique.
  const json = (await reponse.json().catch(() => ({}))) as { erreur?: string } & Record<
    string,
    unknown
  >
  if (!reponse.ok) {
    if (reponse.status === 401 && !chemin.startsWith('/auth/')) surSessionExpiree?.()
    throw new ApiError(
      reponse.status,
      json.erreur ?? 'Erreur de communication avec le serveur.',
      json
    )
  }
  return json as T
}
