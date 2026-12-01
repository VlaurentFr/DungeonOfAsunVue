<script lang="ts" setup>
  import { useScroll } from '@vueuse/core'
  import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import { toast } from 'vue3-toastify'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import WikiSections from '@/components/WikiSections.vue'
  import WikiRelated from '@/components/WikiRelated.vue'
  import WikiSaveButton from '@/components/WikiSaveButton.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'
  import { useShowSecret } from '@/composables/useShowSecret'
  import { useMarkArticle } from '@/composables/useMarkArticle'

  const ARTICLE_TYPE = 'divinites'

  const isDisplayed = ref(true)
  const route = useRoute()
  const router = useRouter()
  const { directions } = useScroll(document)
  const { isShowed, toggleSecret } = useShowSecret()
  const key = ref(0)
  const { markedArticle, markArticle, unmarkArticle } = useMarkArticle()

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
  const initData = (type: string) => {
    isLoadingData.value = true

    const articleId = route.params.id

    ARTICLE_BASE.value = ARTICLES.find(
      (article) => article.id === Number(articleId) && article.type === type
    )

    import(`@/data/articles/univers/${type}/article_${articleId}.json`)
      .then((module) => {
        ARTICLE.value = module.default
        console.log('ARTICLE.value', ARTICLE.value)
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

  // À adapter si la route des divinités porte un autre chemin
  watch(route, (newValue) => {
    if (newValue.path.startsWith('/wiki-divinites/')) initData(ARTICLE_TYPE)
  })

  onMounted(() => {
    initData(ARTICLE_TYPE)
  })

  onBeforeUnmount(() => {
    if (errorDetect.value) {
      toast.error("Cet article s'est perdu dans les archives.", {
        theme: 'dark'
      })
    }
  })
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
      <aside
        class="fiche framed"
      >
        <img
          class="medaillon"
          :src="getImageUrl(ARTICLE_BASE.image)"
          alt=""
        />
        <div class="fiche-head">
          <h2>{{ ARTICLE.surname }}</h2>
        </div>
        <dl class="fiche-infos">
          <div
            v-for="info in ARTICLE.infos"
            :key="info.label"
          >
            <dt>{{ info.label }}</dt>
            <dd>{{ info.value }}</dd>
          </div>
        </dl>
      </aside>
      <div class="presentation-text lettrine">
        <h2 class="orn-title section-title">Présentation</h2>
        <p>{{ Array.isArray(ARTICLE.presentation) ? ARTICLE.presentation.join(' ') : ARTICLE.presentation }}</p>
      </div>
    </section>

    <WikiSections
      :sections="ARTICLE.sections"
      :article-type="ARTICLE_BASE.type"
      :article-id="ARTICLE_BASE.id"
    ></WikiSections>
    <WikiRelated
      :links="ARTICLE.link_articles"
      :type="ARTICLE_BASE.type"
      :id="ARTICLE_BASE.id"
    ></WikiRelated>
  </div>
</template>
