import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { titreArticle, titreLivre } from './fil-ariane'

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
      component: () => import('@/pages/accueil').then((m) => m.AccueilPage)
    },
    {
      path: '/wiki',
      name: 'wiki',
      component: () => import('@/pages/wiki-accueil').then((m) => m.WikiAccueilPage),
      meta: {
        breadcrumb: 'Accueil'
      }
    },
    {
      path: '/wiki-histoire',
      name: 'wiki-histoire',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Histoire',
        type: 'histoire',
        champ: 'tag',
        titre: 'Une chronologie',
        sousTitre: 'écrite par ceux qui ont survécu',
        intro: "Découvrez l'histoire de Dungeon of Asun, de la création du monde à nos jours"
      }
    },
    {
      path: '/wiki-histoire/:id',
      name: 'wiki-histoire-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'histoire',
        breadcrumb: titreArticle('histoire')
      }
    },
    {
      path: '/wiki-cults',
      name: 'wiki-cults',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Cultes & Religions',
        type: 'cult',
        titre: 'Des cultes et religions',
        sousTitre: 'on prie beaucoup ici, et pas toujours les bons',
        intro: 'Découvrez les cultes et religions de Dungeon of Asun'
      }
    },
    {
      path: '/wiki-cults/:id',
      name: 'wiki-cults-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'cult',
        breadcrumb: titreArticle('cult')
      }
    },
    {
      path: '/wiki-factions',
      name: 'wiki-factions',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Factions',
        type: 'faction',
        champ: 'area',
        titre: 'Une géopolitique',
        sousTitre: 'qui tient debout par habitude et par peur',
        intro: 'Découvrez les factions de Dungeon of Asun'
      }
    },
    {
      path: '/wiki-factions/:id',
      name: 'wiki-factions-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'faction',
        breadcrumb: titreArticle('faction')
      }
    },
    {
      path: '/wiki-peuples',
      name: 'wiki-peuples',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Peuples',
        type: 'peuple',
        titre: 'Des peuples',
        sousTitre: 'onze façons de survivre à Asun',
        intro: 'Découvrez les peuples de Dungeon of Asun',
        groupes: [{ titre: 'Peuples', type: 'peuple' }],
        colonnes: 4,
        description: false
      }
    },
    {
      path: '/wiki-peuples/:id',
      name: 'wiki-peuples-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'peuple',
        breadcrumb: titreArticle('peuple')
      }
    },
    {
      path: '/wiki-univers',
      name: 'wiki-univers',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Univers',
        type: 'univers',
        titre: 'Un univers',
        sousTitre: 'de sang, de pactes et de révolte',
        intro: "Découvrez l'univers de Dungeon of Asun",
        groupes: [
          { titre: 'Origines', type: 'univers' },
          { titre: 'Divinité', type: 'divinites' }
        ],
        colonnes: 4
      }
    },
    {
      path: '/wiki-univers/:id',
      name: 'wiki-univers-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'univers',
        breadcrumb: titreArticle('univers')
      }
    },
    {
      path: '/wiki-divinites/:id',
      name: 'wiki-divinites-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'divinites',
        breadcrumb: titreArticle('divinites')
      }
    },
    {
      path: '/wiki-personnages',
      name: 'wiki-personnages',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Personnages',
        type: 'personnage',
        champ: 'area',
        titre: 'Les gens du coin',
        sousTitre: 'et ceux qu’il vaut mieux ne pas croiser',
        intro: 'Découvrez les personnages de Dungeon of Asun, leurs histoires et leurs secrets.'
      }
    },
    {
      path: '/wiki-personnages/:id',
      name: 'wiki-personnages-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'personnage',
        breadcrumb: titreArticle('personnage')
      }
    },
    {
      path: '/wiki-geographie',
      name: 'wiki-geographie',
      component: () => import('@/pages/wiki-categorie').then((m) => m.CategoriePage),
      meta: {
        breadcrumb: 'Géographie',
        type: 'geographie',
        champ: 'area',
        titre: 'Un monde à arpenter',
        sousTitre: 'en regardant où l’on met les pieds',
        intro: 'Découvrez la géographie de Dungeon of Asun, ses régions, ses villes et ses ruines.'
      }
    },
    {
      path: '/wiki-geographie/:id',
      name: 'wiki-geographie-article',
      component: () => import('@/pages/wiki-article').then((m) => m.ArticlePage),
      meta: {
        type: 'geographie',
        breadcrumb: titreArticle('geographie')
      }
    },
    {
      path: '/wiki-monstre',
      name: 'wiki-monstre',
      component: () => import('@/pages/bestiaire').then((m) => m.BestiairePage),
      meta: {
        breadcrumb: 'Créatures & Monstres'
      }
    },
    {
      path: '/wiki-monstre/:id',
      name: 'wiki-monstre-article',
      component: () => import('@/pages/monstre').then((m) => m.MonstrePage),
      meta: {
        breadcrumb: titreArticle('monstre')
      }
    },
    {
      path: '/bibliotheque',
      name: 'bibliotheque',
      component: () => import('@/pages/bibliotheque').then((m) => m.BibliothequePage),
      meta: {
        breadcrumb: "Bibliothèque d'Eone"
      }
    },
    {
      path: '/bibliotheque/:id',
      name: 'livre',
      component: () => import('@/pages/livre').then((m) => m.LivrePage),
      meta: {
        breadcrumb: titreLivre
      }
    },
    {
      path: '/wiki-object',
      name: 'wiki-object',
      component: () => import('@/pages/objets').then((m) => m.ObjetsPage),
      meta: {
        breadcrumb: 'Objets'
      }
    },
    {
      path: '/regles',
      name: 'regles',
      component: () => import('@/pages/regles').then((m) => m.ReglesPage)
    },
    {
      path: '/outils-mj',
      name: 'outils-mj',
      component: () => import('@/pages/outils-mj').then((m) => m.OutilsMjPage)
    },
    {
      path: '/premiere-partie',
      name: 'premiere-partie',
      component: () => import('@/pages/premiere-partie').then((m) => m.PremierePartiePage)
    },
    {
      path: '/builder',
      name: 'builder',
      component: () => import('@/pages/builder').then((m) => m.BuilderPage)
    },
    {
      path: '/builder/:id',
      name: 'aventurier',
      component: () => import('@/pages/aventurier').then((m) => m.AventurierPage)
    },
    {
      path: '/compte',
      name: 'compte',
      component: () => import('@/pages/compte').then((m) => m.ComptePage)
    },
    {
      path: '/campagnes',
      name: 'campagnes',
      component: () => import('@/pages/campagne').then((m) => m.CampagnesPage)
    },
    {
      path: '/compte/campagnes/:id',
      name: 'campagne',
      meta: { recharger: true },
      component: () => import('@/pages/campagne').then((m) => m.CampagnePage)
    },
    {
      path: '/mentions-legales',
      name: 'mentions',
      component: () => import('@/pages/legal').then((m) => m.LegalPage),
      props: { document: 'mentions' }
    },
    {
      path: '/confidentialite',
      name: 'confidentialite',
      component: () => import('@/pages/legal').then((m) => m.LegalPage),
      props: { document: 'confidentialite' }
    },
    {
      path: '/cgu',
      name: 'cgu',
      component: () => import('@/pages/legal').then((m) => m.LegalPage),
      props: { document: 'cgu' }
    },
    {
      path: '/compte/campagnes/:id/fiches/:fid',
      name: 'fiche-campagne',
      meta: { recharger: true },
      component: () => import('@/pages/campagne').then((m) => m.FicheCampagnePage)
    }
  ]
})

export default router
