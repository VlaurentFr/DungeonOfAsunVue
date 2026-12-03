import type { RouteLocationNormalized } from 'vue-router'
import { ARTICLES } from '@/entities/article'
import { trouverLivre } from '@/entities/livre'

/** Fil d'Ariane d'un article : son titre, trouvé par type et identifiant de route */
export const titreArticle = (type: string) => (route: RouteLocationNormalized) =>
  ARTICLES.find((a) => a.type === type && a.id.toString() === route.params.id)?.title

/** Fil d'Ariane d'un livre de la Bibliothèque d'Eone */
export const titreLivre = (route: RouteLocationNormalized) =>
  trouverLivre(route.params.id as string)?.titre
