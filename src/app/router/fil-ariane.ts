import type { RouteLocationNormalized } from 'vue-router'
import ARTICLES from '@/data/articles_index.json'

/** Fil d'Ariane d'un article : son titre, trouvé par type et identifiant de route */
export const titreArticle = (type: string) => (route: RouteLocationNormalized) =>
  ARTICLES.find((a) => a.type === type && a.id.toString() === route.params.id)?.title
