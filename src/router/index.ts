import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import ARTICLES from '@/data/articles_index.json'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (to.meta.scrollToTop) {
      return { el: to.meta.scrollToTop, top: 80 }
    }
  },
  routes: [
    {
      path: '/',
      redirect: '/accueil'
    },
    {
      path: '/accueil',
      name: 'accueil',
      component: () => import('../views/HomeView.vue')
    },
    {
      path: '/wiki',
      name: 'wiki',
      component: () => import('../views/WikiView.vue'),
      meta: {
        breadcrumb: 'Accueil'
      }
    },
    {
      path: '/wiki-histoire',
      name: 'wiki-histoire',
      component: () => import('../views/WikiHistoryView.vue'),
      meta: {
        breadcrumb: 'Histoire'
      }
    },
    {
      path: '/wiki-histoire/:id',
      name: 'wiki-histoire-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'histoire',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'histoire'
          )?.title
      }
    },
    {
      path: '/wiki-cults',
      name: 'wiki-cults',
      component: () => import('../views/WikiCultsView.vue'),
      meta: {
        breadcrumb: 'Cultes & Religions'
      }
    },
    {
      path: '/wiki-cults/:id',
      name: 'wiki-cults-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'cult',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'cult'
          )?.title
      }
    },
    {
      path: '/wiki-factions',
      name: 'wiki-factions',
      component: () => import('../views/WikiFactionsView.vue'),
      meta: {
        breadcrumb: 'Factions'
      }
    },
    {
      path: '/wiki-factions/:id',
      name: 'wiki-factions-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'faction',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'faction'
          )?.title
      }
    },
    {
      path: '/wiki-peuples',
      name: 'wiki-peuples',
      component: () => import('../views/WikiPeuplesView.vue'),
      meta: {
        breadcrumb: 'Peuples'
      }
    },
    {
      path: '/wiki-peuples/:id',
      name: 'wiki-peuples-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'peuple',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'peuple'
          )?.title
      }
    },
    {
      path: '/wiki-univers',
      name: 'wiki-univers',
      component: () => import('../views/WikiUniversView.vue'),
      meta: {
        breadcrumb: 'Univers'
      }
    },
    {
      path: '/wiki-univers/:id',
      name: 'wiki-univers-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'univers',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'univers'
          )?.title
      }
    },
    {
      path: '/wiki-divinites/:id',
      name: 'wiki-divinites-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'divinites',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'divinites'
          )?.title
      }
    },
    {
      path: '/wiki-personnages',
      name: 'wiki-personnages',
      component: () => import('../views/WikiCategoryView.vue'),
      meta: {
        breadcrumb: 'Personnages',
        type: 'personnage',
        titre: 'Les gens du coin',
        sousTitre: 'et ceux qu’il vaut mieux ne pas croiser',
        intro: 'Découvrez les personnages de Dungeon of Asun, leurs histoires et leurs secrets.'
      }
    },
    {
      path: '/wiki-personnages/:id',
      name: 'wiki-personnages-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'personnage',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'personnage'
          )?.title
      }
    },
    {
      path: '/wiki-geographie',
      name: 'wiki-geographie',
      component: () => import('../views/WikiCategoryView.vue'),
      meta: {
        breadcrumb: 'Géographie',
        type: 'geographie',
        titre: 'Un monde à arpenter',
        sousTitre: 'en regardant où l’on met les pieds',
        intro: 'Découvrez la géographie de Dungeon of Asun, ses régions, ses villes et ses ruines.'
      }
    },
    {
      path: '/wiki-geographie/:id',
      name: 'wiki-geographie-article',
      component: () => import('../views/WikiArticleView.vue'),
      meta: {
        type: 'geographie',
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'geographie'
          )?.title
      }
    },
    {
      path: '/wiki-monstre',
      name: 'wiki-monstre',
      component: () => import('../views/WikiMonstreView.vue'),
      meta: {
        breadcrumb: 'Créatures & Monstres'
      }
    },
    {
      path: '/wiki-monstre/:id',
      name: 'wiki-monstre-article',
      component: () => import('../views/WikiMonstreArticleView.vue'),
      meta: {
        breadcrumb: (route: any) =>
          ARTICLES.find(
            (article) => article.id.toString() === route.params.id && article.type === 'monstre'
          )?.title
      }
    },
    {
      path: '/wiki-object',
      name: 'wiki-object',
      component: () => import('../views/WikiObjectView.vue'),
      meta: {
        breadcrumb: 'Objets'
      }
    },
    {
      path: '/regles',
      name: 'regles',
      component: () => import('../views/RulesView.vue')
    },
    {
      path: '/premiere-partie',
      name: 'premiere-partie',
      component: () => import('../views/PremierePartieView.vue')
    },
    {
      path: '/builder',
      name: 'builder',
      component: () => import('../views/BuilderView.vue')
    },
    {
      path: '/builder/:id',
      name: 'aventurier',
      component: () => import('../views/AventurierView.vue')
    }
  ]
})

export default router
