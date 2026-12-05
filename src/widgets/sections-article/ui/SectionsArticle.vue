<script setup lang="ts">
  // Rendu commun des sections d'un article du wiki (lore et bestiaire).
  // Chaque type de section a son composant, déclaré dans config/registre.ts.
  import { registre } from '../config/registre'

  const props = defineProps<{
    sections: any[]
    articleType: string
    articleId: number
  }>()

  // Chaque composant ne reçoit que ses props : un attribut en trop tomberait sur son élément racine
  const liaisons = (section: any, index: number) => {
    if (section.type === 'image') return { section, sections: props.sections, index }
    if (section.type === 'dm-banner')
      return { section, index, articleType: props.articleType, articleId: props.articleId }
    return { section }
  }
</script>

<template>
  <div class="wiki-sections">
    <section
      v-for="(section, sIndex) in sections"
      :key="sIndex"
      :id="section.title || `section-${sIndex}`"
      class="wiki-section"
      :class="`type-${section.type}`"
    >
      <h2
        v-if="section.title?.length && section.type !== 'dm-banner'"
        class="orn-title section-title"
      >
        {{ section.title }}
      </h2>

      <component
        :is="registre[section.type]"
        v-if="registre[section.type]"
        v-bind="liaisons(section, sIndex)"
      />
    </section>
  </div>
</template>

<style scoped>
  /* Bloc (pas flex) : une figure ou un exergue en marge doit flotter sur les sections suivantes */
  .wiki-sections {
    display: flow-root;
  }
  .section-title {
    margin: var(--spacing-10) 0 var(--spacing-4);
    font-size: var(--font-size-2xl);
  }
  /* Seul le texte coule autour d'un élément en marge ; les blocs composés passent dessous */
  .wiki-section:not(.type-text):not(.type-image):not(.type-exergue) {
    margin: 16px 0;
    clear: both;
  }

  .type-dm-banner,
  .type-retenir,
  .type-renvoi {
    margin-top: var(--spacing-6);
  }
</style>
