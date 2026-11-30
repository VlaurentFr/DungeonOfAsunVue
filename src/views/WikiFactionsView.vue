<script lang="ts" setup>
  import { useScroll } from '@vueuse/core'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import WikiSearch from '@/components/WikiSearch.vue'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'

  const isDisplayed = ref(true)
  const route = useRoute()
  const { directions } = useScroll(document)

  watch(directions, (newValue) => {
    if (newValue) {
      if (newValue.top) {
        isDisplayed.value = true
      } else if (newValue.bottom) {
        isDisplayed.value = false
      }
    }
  })

  const filters = ref<string[]>([])
  const comp__ARTICLES = computed(() => {
    if (filters.value.length === 0) return ARTICLES.filter((article) => article.type === 'faction')
    else
      return ARTICLES.filter(
        (article) =>
          article.type === 'faction' && article.area && filters.value.includes(article.area)
      )
  })

  const filterArticles = (tag: string) => {
    if (filters.value.includes(tag)) {
      filters.value = filters.value.filter((t) => t !== tag)
    } else {
      filters.value.push(tag)
    }
  }

  const { isConsulted } = useViewArticle()
</script>

<template>
  <WikiAsideMenu></WikiAsideMenu>

  <article id="wiki_container" class="wiki-list cols-3">
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <header id="wiki_head">
      <h1 class="orn-title page-title">Une géopolitique</h1>
      <p class="page-subtitle">qui tient debout par habitude et par peur</p>
      <p class="page-intro">Découvrez les factions de Dungeon of Asun</p>
    </header>
    <section id="wiki_filters">
      <h2 class="orn-title section-title">Filtres</h2>
      <div class="filters" role="group" aria-label="Filtres">
        <button
          type="button"
          class="chip"
          :aria-pressed="filters.includes('Vieux Monde')"
          @click="filterArticles('Vieux Monde')"
        >
          Vieux Monde
        </button>
        <button
          type="button"
          class="chip"
          :aria-pressed="filters.includes('Nordheim')"
          @click="filterArticles('Nordheim')"
        >
          Nordheim
        </button>
        <button
          type="button"
          class="chip"
          :aria-pressed="filters.includes('Nouveau Monde')"
          @click="filterArticles('Nouveau Monde')"
        >
          Nouveau Monde
        </button>
        <button
          type="button"
          class="chip"
          :aria-pressed="filters.includes('Tangfall')"
          @click="filterArticles('Tangfall')"
        >
          Tangfall
        </button>
        <button
          type="button"
          class="chip"
          :aria-pressed="filters.includes('Elogos')"
          @click="filterArticles('Elogos')"
        >
          Elogos
        </button>
        <button
          type="button"
          class="chip"
          :aria-pressed="filters.includes('Autres')"
          @click="filterArticles('Autres')"
        >
          Autres
        </button>
      </div>
    </section>
    <section id="wiki_articles">
      <h2 class="orn-title section-title">Articles</h2>
      <div>
        <ul class="grid-container">
          <li
            v-for="article in comp__ARTICLES"
            :key="article.url"
            class="grid-item"
          >
            <RouterLink :to="{ path: article.url + '/' + article.id }">
              <img
                v-if="getImageUrl(article.image)"
                :src="getImageUrl(article.image)"
                alt=""
              />
              <div class="card-tag">
                <p>{{ article.area }}</p>
              </div>
              <p
                class="consulted"
                v-if="isConsulted(article.type, article.id)"
              >
                <span><i class="far fa-eye" aria-hidden="true"></i> Déjà vu</span>
              </p>
              <h5>{{ article.title }}</h5>
              <p>{{ article.description }}</p>
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>
  </article>
</template>

