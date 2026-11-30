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
  const { isConsulted } = useViewArticle()
</script>

<template>
  <WikiAsideMenu></WikiAsideMenu>

  <article id="wiki_container" class="wiki-list">
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <header id="wiki_head">
      <h1 class="orn-title page-title">Des Peuples</h1>
      <p class="page-subtitle">de sang, de pactes et de révolte</p>
      <p class="page-intro">Découvrez les peuples de Dungeon of Asun</p>
    </header>
    <section id="wiki_articles">
      <h2 class="orn-title section-title">Peuples</h2>
      <div>
        <ul class="grid-container">
          <li
            v-for="article in ARTICLES.filter((art) => art.type === 'peuple')"
            :key="article.url"
            class="grid-item"
          >
            <RouterLink :to="{ path: article.url + '/' + article.id }">
              <img :src="getImageUrl(article.image)" alt="" />
              <p
                class="consulted"
                v-if="isConsulted(article.type, article.id)"
              >
                <span><i class="far fa-eye" aria-hidden="true"></i> Déjà vu</span>
              </p>
              <h5 :style="{ color: article.color }">{{ article.title }}</h5>
              <!-- <p>{{ article.description }}</p> -->
            </RouterLink>
          </li>
        </ul>
      </div>
    </section>
  </article>
</template>

