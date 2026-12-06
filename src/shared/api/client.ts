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

export async function api<T>(chemin: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const reponse = await fetch(BASE + chemin, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers: options.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  })
  // Une réponse non JSON (limitation de débit, par exemple) donne un message générique.
  const json = (await reponse.json().catch(() => ({}))) as { erreur?: string } & Record<string, unknown>
  if (!reponse.ok) {
    throw new ApiError(reponse.status, json.erreur ?? 'Erreur de communication avec le serveur.', json)
  }
  return json as T
}
