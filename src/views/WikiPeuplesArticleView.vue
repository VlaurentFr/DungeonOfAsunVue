<script lang="ts" setup>
  import { useScroll } from '@vueuse/core'
  import { capitalize, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { RouterLink, useRoute, useRouter } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import { toast } from 'vue3-toastify'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import WikiSections from '@/components/WikiSections.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'
  import { useShowSecret } from '@/composables/useShowSecret'
  import { useMarkArticle } from '@/composables/useMarkArticle'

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
    if (newValue.path.startsWith('/wiki-peuples/')) initData('peuple')
  })

  onMounted(() => {
    initData('peuple')
  })

  onBeforeUnmount(() => {
    if (errorDetect.value) {
      toast.error('Article non trouvé', {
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
          <button
            v-if="
              markedArticle.findIndex(
                    (art: any) => ARTICLE_BASE.type === art.type && ARTICLE_BASE.id === art.id
                  ) === -1
            "
            type="button"
            class="bookmark"
            aria-label="Ajouter aux signets"
            @click="markArticle(ARTICLE_BASE.type, ARTICLE_BASE.id)"
          >
            <i
              class="far fa-bookmark"
              aria-hidden="true"
            ></i>
          </button>
          <button
            v-else
            type="button"
            class="bookmark"
            aria-label="Retirer des signets"
            @click="unmarkArticle(ARTICLE_BASE.type, ARTICLE_BASE.id)"
          >
            <i
              class="fas fa-bookmark"
              aria-hidden="true"
            ></i>
          </button>
        </div>
        <dl class="fiche-infos">
          <div>
            <dt>Classification</dt>
            <dd>{{ ARTICLE.class }}</dd>
          </div>
          <div>
            <dt>Taille</dt>
            <dd>{{ ARTICLE.height }}</dd>
          </div>
          <div>
            <dt>Âge max</dt>
            <dd>{{ ARTICLE.age }}</dd>
          </div>
          <div>
            <dt>Répartition</dt>
            <dd>{{ ARTICLE.repart }}</dd>
          </div>
          <div>
            <dt>Traits principaux</dt>
            <dd>{{ ARTICLE.trait }}</dd>
          </div>
          <div>
            <dt>Statut</dt>
            <dd>{{ ARTICLE.statut }}</dd>
          </div>
        </dl>
      </aside>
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
