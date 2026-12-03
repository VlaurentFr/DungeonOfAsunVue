<script lang="ts" setup>
  // Liste générique d'une catégorie du wiki : type, titres et intro viennent de route.meta.
  // Les filtres sont les zones (« area ») présentes dans les articles de la catégorie.
  import { computed, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import ARTICLES from '@/data/articles_index.json'
  import WikiAsideMenu from '@/components/WikiAsideMenu.vue'
  import WikiBreadcrumbs from '@/components/WikiBreadcrumbs.vue'
  import { useViewArticle } from '@/composables/useViewArticle'
  import { getImageUrl } from '@/composables/useImages'

  const route = useRoute()
  const { isConsulted } = useViewArticle()

  const articles = computed(() => ARTICLES.filter((a) => a.type === route.meta.type))
  const zones = computed(() => [...new Set(articles.value.map((a) => a.area).filter(Boolean))] as string[])

  const filters = ref<string[]>([])
  watch(() => route.meta.type, () => (filters.value = []))
  const toggle = (zone: string) =>
    (filters.value = filters.value.includes(zone)
      ? filters.value.filter((z) => z !== zone)
      : [...filters.value, zone])

  const visibles = computed(() =>
    filters.value.length
      ? articles.value.filter((a) => a.area && filters.value.includes(a.area))
      : articles.value
  )
</script>

<template>
  <WikiAsideMenu></WikiAsideMenu>

  <article
    id="wiki_container"
    class="wiki-list cols-3"
  >
    <WikiBreadcrumbs></WikiBreadcrumbs>
    <header id="wiki_head">
      <h1 class="orn-title page-title">{{ route.meta.titre }}</h1>
      <p class="page-subtitle">{{ route.meta.sousTitre }}</p>
      <p class="page-intro">{{ route.meta.intro }}</p>
    </header>
    <section
      v-if="zones.length > 1"
      id="wiki_filters"
    >
      <h2 class="orn-title section-title">Filtres</h2>
      <div
        class="filters"
        role="group"
        aria-label="Filtres"
      >
        <button
          v-for="zone in zones"
          :key="zone"
          type="button"
          class="chip"
          :aria-pressed="filters.includes(zone)"
          @click="toggle(zone)"
        >
          {{ zone }}
        </button>
      </div>
    </section>
    <section id="wiki_articles">
      <h2 class="orn-title section-title">Articles</h2>
      <p
        v-if="!visibles.length"
        class="wip"
      >
        Rien par ici pour l'instant. Les copistes y travaillent.
      </p>
      <ul class="grid-container">
        <li
          v-for="article in visibles"
          :key="article.id"
          class="grid-item"
        >
          <RouterLink :to="article.url + '/' + article.id">
            <img
              v-if="getImageUrl(article.image)"
              :src="getImageUrl(article.image)"
              alt=""
            />
            <div
              v-if="article.area"
              class="card-tag"
            >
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
    </section>
  </article>
</template>
