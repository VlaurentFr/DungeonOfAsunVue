<script lang="ts" setup>
  // Article générique (tout le lore sauf les monstres) : le type vient de route.meta.type.
  // Tout l'affichage est piloté par le JSON (fiche, bandeau, sections).
  import { computed, onBeforeUnmount, ref, watch } from 'vue'
  import { getImageUrl } from '@/composables/useImages'
  import { useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import ARTICLES from '@/data/articles_index.json'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import WikiSections from '@/components/WikiSections.vue'
  import WikiRelated from '@/components/WikiRelated.vue'
  import WikiSaveButton from '@/components/WikiSaveButton.vue'
  import WikiFiche from '@/components/WikiFiche.vue'
  import WikiSommaire from '@/components/WikiSommaire.vue'
  import { useViewArticle } from '@/composables/useViewArticle'

  const route = useRoute()
  const router = useRouter()
  const ARTICLE = ref<any>(null)
  const ARTICLE_BASE = ref<any>(null)
  const errorDetect = ref(false)

  // Les monstres ont leur propre vue (bloc de stats) : exclus pour ne pas alourdir le bundle
  const FICHIERS = import.meta.glob(['@/data/articles/**/article_*.json', '!**/monstre/**'])

  // Présentation : celle de l'article si elle existe (divinités), sinon le résumé de l'index
  const presentation = computed(() =>
    ([] as string[]).concat(ARTICLE.value?.presentation ?? ARTICLE_BASE.value?.description ?? '')
  )
  // Grande image en bandeau quand elle n'est pas déjà le portrait de la fiche
  const banniere = computed(() => {
    const img = ARTICLE_BASE.value?.image
    return img && img !== ARTICLE.value?.fiche?.image ? getImageUrl(img) : ''
  })

  const initData = () => {
    const type = route.meta.type as string
    const articleId = route.params.id as string
    ARTICLE.value = null
    ARTICLE_BASE.value = ARTICLES.find((a) => a.id === Number(articleId) && a.type === type)

    // Chemin cherché par sa fin : les divinités vivent dans univers/divinites
    const charger = Object.entries(FICHIERS).find(([k]) =>
      k.endsWith(`/${type}/article_${articleId}.json`)
    )?.[1]
    ;(charger ? charger() : Promise.reject())
      .then((module: any) => {
        ARTICLE.value = module.default
        if (!useViewArticle().isConsulted(type, articleId)) {
          useViewArticle().consultArticle(type, articleId)
        }
      })
      .catch(() => {
        errorDetect.value = true
        router.push({ name: 'wiki' })
      })
  }

  // Le chemin entier : /wiki-personnages/1 → /wiki-geographie/1 réutilise la vue avec le même id
  watch(
    () => route.path,
    () => route.params.id && route.meta.type && initData(),
    { immediate: true }
  )

  onBeforeUnmount(() => {
    if (errorDetect.value) {
      toast.error("Cet article s'est perdu dans les archives.", { theme: 'dark' })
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
          v-for="value in ARTICLE.tags"
          :key="value"
          class="tag"
          >{{ value }}</span
        >
      </div>
      <h1 class="article-title">{{ ARTICLE_BASE.title }}</h1>
      <p
        v-if="ARTICLE_BASE.area"
        class="article-meta"
      >
        <span>Zone : <strong>{{ ARTICLE_BASE.area }}</strong></span>
      </p>
      <blockquote
        v-if="ARTICLE.citation"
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

    <dl
      v-if="ARTICLE.bandeau?.length"
      class="bandeau"
    >
      <div
        v-for="b in ARTICLE.bandeau"
        :key="b.label"
      >
        <dt>{{ b.label }}</dt>
        <dd>{{ b.value }}</dd>
      </div>
    </dl>

    <div class="corps">
      <div class="principal">
        <img
          v-if="banniere"
          class="banner"
          :src="banniere"
          alt=""
        />
        <section class="presentation-text lettrine">
          <h2 class="orn-title section-title">Présentation</h2>
          <p
            v-for="(p, i) in presentation"
            :key="i"
          >
            {{ p }}
          </p>
        </section>
        <WikiSections
          :sections="ARTICLE.sections"
          :article-type="ARTICLE_BASE.type"
          :article-id="ARTICLE_BASE.id"
        ></WikiSections>
      </div>
      <div class="cote">
        <WikiFiche
          v-if="ARTICLE.fiche"
          :fiche="ARTICLE.fiche"
          :titre="ARTICLE_BASE.title"
        ></WikiFiche>
        <WikiSommaire
          :sections="ARTICLE.sections"
          :intro="presentation.join(' ')"
        ></WikiSommaire>
      </div>
    </div>

    <WikiRelated
      :links="ARTICLE.link_articles"
      :type="ARTICLE_BASE.type"
      :id="ARTICLE_BASE.id"
    ></WikiRelated>
  </div>
</template>

<style scoped>
  /* Bandeau : les faits qu'on cherche du regard, sous le titre */
  .bandeau {
    display: flex;
    flex-wrap: wrap;
    margin: 0;
    overflow: hidden;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .bandeau > div {
    flex: 1 1 150px;
    margin: 0 -1px -1px 0;
    padding: var(--spacing-3) var(--spacing-4);
    border-right: 1px solid var(--divider-color);
    border-bottom: 1px solid var(--divider-color);
  }
  .bandeau dt {
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .bandeau dd {
    margin: 2px 0 0;
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }

  /* Texte à gauche, fiche + sommaire collants à droite */
  .corps {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: var(--spacing-8);
    align-items: start;
  }
  /* La fiche défile avec la page ; le sommaire reste collé une fois atteint */
  .cote {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    align-self: stretch;
  }
  /* Ni fiche ni sommaire : le texte prend toute la largeur */
  .corps:has(> .cote:empty) {
    grid-template-columns: 1fr;
  }
  .banner {
    margin-bottom: var(--spacing-6);
  }
  .presentation-text p + p {
    margin-top: var(--spacing-3);
  }
  .cote > :last-child {
    position: sticky;
    top: calc(var(--header-height) + var(--spacing-4));
  }
  @media (max-width: 1024px) {
    .corps {
      grid-template-columns: 1fr;
    }
    .cote {
      order: -1;
    }
    .cote > :last-child {
      position: static;
    }
  }
</style>
