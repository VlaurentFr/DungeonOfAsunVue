<script setup lang="ts">
  import { decouperTermes } from '@/entities/article'
  import { paragraphes } from '../../lib/paragraphes'

  defineProps<{
    section: any
  }>()
</script>

<template>
  <p
    v-for="(paragraph, i) in paragraphes(section.content)"
    :key="i"
  >
    <template
      v-for="(m, j) in decouperTermes(paragraph)"
      :key="j"
      ><span
        v-if="m.def"
        class="terme"
        tabindex="0"
        :data-def="m.def"
        >{{ m.texte }}</span
      ><template v-else>{{ m.texte }}</template></template
    >
  </p>
</template>

<style scoped>
  /* Glossaire : définition au survol ou au focus */
  .terme {
    position: relative;
    color: var(--text-primary);
    border-bottom: 1px dotted var(--color-secondary);
    cursor: help;
  }
  .terme:hover::after,
  .terme:focus::after {
    content: attr(data-def);
    position: absolute;
    left: 0;
    top: calc(100% + 6px);
    z-index: 3;
    width: min(260px, 70vw);
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    line-height: var(--line-height-normal);
    color: var(--text-secondary);
  }
</style>
