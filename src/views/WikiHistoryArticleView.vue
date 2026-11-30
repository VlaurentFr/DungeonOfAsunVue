<script lang="ts" setup>
  import { useScroll } from '@vueuse/core'
  import { capitalize, computed, onBeforeUnmount, onMounted, onUnmounted, ref, watch } from 'vue'
  import { RouterLink, useRoute, useRouter } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import WikiSearch from '@/components/WikiSearch.vue'
  import { toast } from 'vue3-toastify'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import WikiSections from '@/components/WikiSections.vue'
  import WikiSaveButton from '@/components/WikiSaveButton.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'
  import { useShowSecret } from '@/composables/useShowSecret'

  const isDisplayed = ref(true)
  const route = useRoute()
  const router = useRouter()
  const { directions } = useScroll(document)
  const { isShowed, toggleSecret } = useShowSecret()

  const ARTICLE = ref<any>(null)
  const ARTICLE_BASE = ref<any>(null)

  watch(directions, (newValue) => {
    if (newValue) {
      if (newValue.top) {
        isDisplayed.value = true
      } else if (newValue.bottom) {
        isDisplayed.value = false
      }
    }
  })

  const isLoadingData = ref(false)
  const errorDetect = ref(false)
  const initData = (type: String) => {
    isLoadingData.value = true

    const articleId = route.params.id

    ARTICLE_BASE.value = ARTICLES.find(
      (article) => article.id === Number(articleId) && article.type === type
    )

    import(`@/data/articles/${type}/article_${articleId}.json`)
      .then((module) => {
        ARTICLE.value = module.default
      })
      .catch(() => {
        errorDetect.value = true
        router.push({ name: 'wiki' })
      })
      .finally(() => {
        isLoadingData.value = false
        if (!useViewArticle().isConsulted(type, articleId) && !errorDetect.value) {
          useViewArticle().consultArticle(type, articleId)
        }
      })
  }

  watch(route, (newValue) => {
    if (newValue.path.startsWith('/wiki-histoire/')) initData('histoire')
  })

  onMounted(() => {
    initData('histoire')
  })

  onBeforeUnmount(() => {
    if (errorDetect.value) {
      toast.error("Cet article s'est perdu dans les archives.", {
        theme: 'dark'
      })
    }
  })

  const key = ref(0)
</script>

<template>
  <WikiAsideMenu></WikiAsideMenu>

  <div
    id="wiki_container"
    class="wiki-article"
    v-if="ARTICLE_BASE && ARTICLE"
  >
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <header class="article-head">
      <div class="tags">
        <span
          v-for="value in ARTICLE?.tags"
          :key="value"
          class="tag"
          >{{ value }}</span
        >
      </div>
      <h1 class="article-title">{{ ARTICLE_BASE.title }}</h1>
      <p class="article-meta">
        <span v-if="ARTICLE_BASE.type">Catégorie : <strong>{{ capitalize(ARTICLE_BASE.type) }}</strong></span>
        <span v-if="ARTICLE.era">Ère : <strong>{{ capitalize(ARTICLE.era) }}</strong></span>
        <span v-if="ARTICLE.statut">Statut : <strong>{{ capitalize(ARTICLE.statut) }}</strong></span>
      </p>
      <blockquote
        v-if="ARTICLE?.citation"
        class="citation"
      >
        <p>{{ ARTICLE.citation }}</p>
        <p
          v-if="ARTICLE.citation_author"
          class="citation-author"
        >
          {{ ARTICLE.citation_author }}
        </p>
      </blockquote>
      <WikiSaveButton
        :article-type="ARTICLE_BASE.type"
        :article-id="ARTICLE_BASE.id"
      ></WikiSaveButton>
    </header>

    <section class="presentation">
      <img
        class="banner"
        :src="getImageUrl(ARTICLE_BASE.image)"
        alt=""
      />
      <div class="presentation-text lettrine">
        <h2 class="orn-title section-title">Présentation</h2>
        <p>{{ ARTICLE_BASE.description }}</p>
      </div>
    </section>
    <WikiSections
      :sections="ARTICLE.sections"
      :article-type="ARTICLE_BASE.type"
      :article-id="ARTICLE_BASE.id"
    ></WikiSections>

    <!-- <h4 class="linked_articles">Articles liées</h4>
    <section id="article_cards">
      <RouterLink
        :to="ARTICLES.find((article) => article.id === id)?.url + '/' + id"
        v-for="id in ARTICLE?.link_articles"
        :key="id"
        class="article_card"
      >
        <div>
          <h4>{{ ARTICLES.find((article) => article.id === id)?.type }}</h4>
          <div class="tag">{{ ARTICLES.find((article) => article.id === id)?.tag }}</div>
        </div>
        <h5>{{ ARTICLES.find((article) => article.id === id)?.title }}</h5>
        <p>{{ ARTICLES.find((article) => article.id === id)?.description }}</p>
        <p>Lire l'article</p>
      </RouterLink>
    </section> -->
  </div>
</template>
