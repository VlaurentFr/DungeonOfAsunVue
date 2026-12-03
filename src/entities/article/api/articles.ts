// Seul accès aux articles : l'index (léger, chargé partout) et les fiches complètes (à la demande).
import INDEX from '@/data/articles_index.json'

export const ARTICLES = INDEX
export type ArticleIndex = (typeof INDEX)[number]

export const trouverArticle = (type: string, id: number | string) =>
  ARTICLES.find((a) => a.type === type && a.id === Number(id))

// Un chunk par fiche : seule celle qu'on ouvre est téléchargée
const FICHES = import.meta.glob<any>('@/data/articles/**/article_*.json', { import: 'default' })

/** Fiche complète d'un article ; le chemin est cherché par sa fin (les divinités vivent dans univers/divinites) */
export const chargerArticle = (type: string, id: number | string): Promise<any> => {
  const charger = Object.entries(FICHES).find(([k]) =>
    k.endsWith(`/${type}/article_${id}.json`)
  )?.[1]
  return charger ? charger() : Promise.reject(new Error(`Article introuvable : ${type} ${id}`))
}
