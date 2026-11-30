<script setup lang="ts">
  // Bouton « Sauvegarder » d'un article (signets), commun au lore et au bestiaire.
  import { computed } from 'vue'
  import { useMarkArticle } from '@/composables/useMarkArticle'

  const props = defineProps<{ articleType: string; articleId: number }>()
  const { markedArticle, markArticle, unmarkArticle } = useMarkArticle()

  const estMarque = computed(() =>
    markedArticle.value.some(
      (art: any) => art.type === props.articleType && art.id === props.articleId
    )
  )
  const basculer = () =>
    estMarque.value
      ? unmarkArticle(props.articleType, props.articleId)
      : markArticle(props.articleType, props.articleId)
</script>

<template>
  <button
    type="button"
    class="save"
    :class="{ saved: estMarque }"
    :aria-pressed="estMarque"
    @click="basculer"
  >
    <!-- Font Awesome remplace <i> par un <svg> : on bascule les conteneurs, pas l'icône -->
    <span
      v-show="estMarque"
      aria-hidden="true"
      ><i class="fas fa-bookmark"></i
    ></span>
    <span
      v-show="!estMarque"
      aria-hidden="true"
      ><i class="far fa-bookmark"></i
    ></span>
    {{ estMarque ? 'Sauvegardé' : 'Sauvegarder' }}
  </button>
</template>

<style scoped>
  .save {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    margin-top: var(--spacing-4);
    padding: 0 var(--spacing-4);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .save:hover {
    background: var(--state-hover-overlay);
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
  .save.saved {
    border-color: var(--color-secondary-active);
    color: var(--text-link);
  }
</style>
