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
    return ARTICLES.filter((article) => article.type === 'divinites')
  })
  const origines = computed(() => ARTICLES.filter((article) => article.type === 'univers'))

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

  <article id="wiki_container" class="wiki-list">
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <header id="wiki_head">
      <h1 class="orn-title page-title">Un univers</h1>
      <p class="page-subtitle">de sang, de pactes et de révolte</p>
      <p class="page-intro">Découvrez l'univers de Dungeon of Asun</p>
    </header>
    <section id="wiki_articles">
      <h2 class="orn-title section-title">Origines</h2>
      <p
        v-if="!origines.length"
        class="wip"
      >
        En cours d'écriture. Les scribes y travaillent.
      </p>
      <ul
        v-else
        class="grid-container"
      >
        <li
          v-for="article in origines"
          :key="article.id"
          class="grid-item"
        >
          <RouterLink :to="{ path: article.url + '/' + article.id }">
            <img
              v-if="getImageUrl(article.image)"
              :src="getImageUrl(article.image)"
              alt=""
            />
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
    </section>
    <section id="wiki_articles">
      <h2 class="orn-title section-title">Divinité</h2>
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

