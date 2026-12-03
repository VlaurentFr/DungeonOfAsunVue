<script setup lang="ts">
  import { getImageUrl } from '@/shared/lib'
  import { lienArticle } from '@/entities/article'

  defineProps<{
    section: any
  }>()
</script>

<template>
  <RouterLink
    v-if="lienArticle(section.link)"
    :to="lienArticle(section.link)!.lien"
    class="renvoi"
  >
    <img
      v-if="getImageUrl(lienArticle(section.link)!.image)"
      :src="getImageUrl(lienArticle(section.link)!.image)"
      alt=""
    />
    <span
      v-else
      class="renvoi-vide"
      aria-hidden="true"
    ></span>
    <span>
      <small>Voir aussi · {{ lienArticle(section.link)!.nomType }}</small>
      <b>{{ lienArticle(section.link)!.title }}</b>
    </span>
    <span
      class="renvoi-fl"
      aria-hidden="true"
      >→</span
    >
  </RouterLink>
</template>

<style scoped>
  /* Renvoi vers un article */
  .renvoi {
    display: grid;
    grid-template-columns: 56px 1fr auto;
    gap: var(--spacing-4);
    align-items: center;
    max-width: 520px;
    padding: var(--spacing-2) var(--spacing-4) var(--spacing-2) var(--spacing-2);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    text-decoration: none;
  }
  .renvoi:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .renvoi img,
  .renvoi-vide {
    width: 56px;
    height: 56px;
    object-fit: cover;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-container-high);
  }
  .renvoi small {
    display: block;
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .renvoi b {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  .renvoi-fl {
    color: var(--text-link);
  }
</style>
