<script setup lang="ts">
  // Carte d'un article dans une liste du wiki (styles .grid-item dans app/styles/wiki.css)
  import { getImageUrl } from '@/shared/lib'
  import type { ArticleIndex } from '../api/articles'

  withDefaults(
    defineProps<{
      article: ArticleIndex
      etiquette?: string
      dejaVu?: boolean
      description?: boolean
    }>(),
    { etiquette: undefined, dejaVu: false, description: true }
  )
</script>

<template>
  <RouterLink :to="article.url + '/' + article.id">
    <img
      v-if="getImageUrl(article.image)"
      :src="getImageUrl(article.image)"
      alt=""
    />
    <div
      v-if="etiquette"
      class="card-tag"
      :class="{ mj: etiquette === 'Dungeon Master' }"
    >
      <p>{{ etiquette }}</p>
    </div>
    <p
      v-if="dejaVu"
      class="consulted"
    >
      <span
        ><i
          class="far fa-eye"
          aria-hidden="true"
        ></i>
        Déjà vu</span
      >
    </p>
    <h5>{{ article.title }}</h5>
    <p v-if="description">{{ article.description }}</p>
  </RouterLink>
</template>
