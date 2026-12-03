<script setup lang="ts">
  import { getImageUrl } from '@/shared/lib'
  import { numFigure } from '../../lib/figures'

  defineProps<{
    section: any
    sections: any[]
    index: number
  }>()
</script>

<template>
  <figure
    class="figure"
    :class="{ 'figure-side': section.layout === 'side' }"
  >
    <img
      :src="getImageUrl(section.content)"
      :alt="section.caption ?? ''"
    />
    <figcaption v-if="section.caption">
      <b>Fig. {{ numFigure(sections, index) }}</b
      >{{ section.caption }}
    </figcaption>
  </figure>
</template>

<style scoped>
  /* Figure : pleine largeur ou en marge (le texte suivant coule autour) */
  .figure {
    margin: var(--spacing-2) 0 var(--spacing-4);
  }
  .figure img {
    display: block;
    width: 100%;
    border-radius: var(--radius-sm);
  }
  .figure figcaption {
    display: flex;
    gap: var(--spacing-2);
    margin-top: var(--spacing-2);
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  .figure figcaption b {
    font-family: var(--font-family-heading);
    font-style: normal;
    font-weight: var(--font-weight-regular);
    color: var(--color-secondary);
  }
  .figure-side {
    float: left;
    width: min(240px, 45%);
    margin: var(--spacing-1) var(--spacing-5) var(--spacing-3) 0;
  }

  @media (max-width: 640px) {
    .figure-side {
      float: none;
      width: auto;
      margin: var(--spacing-3) 0;
    }
  }
</style>
