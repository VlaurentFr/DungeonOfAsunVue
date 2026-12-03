<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <div class="cards">
    <div
      v-for="(card, i) in section.content"
      :key="i"
      class="mini-card"
      :class="{ emblem: section.style === 'emblem' }"
      :style="{ '--accent': card.color }"
    >
      <span
        v-if="section.style === 'emblem'"
        class="emblem-ico"
        aria-hidden="true"
        ><span>{{
          (card.title || card.headline || '?').replace(/^(L[ae] |L'|Les )/, '')[0]
        }}</span></span
      >
      <h3 class="mini-card-head">{{ card.headline }}</h3>
      <p
        v-if="card.title"
        class="mini-card-title"
      >
        {{ card.title }}
      </p>
      <p>{{ card.content }}</p>
    </div>
  </div>
</template>

<style scoped>
  /* Cartes avec emblème */
  .mini-card.emblem {
    display: grid;
    grid-template-columns: 40px 1fr;
    column-gap: var(--spacing-3);
  }
  .mini-card.emblem > :not(.emblem-ico) {
    grid-column: 2;
  }
  .emblem-ico {
    grid-row: span 3;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1px solid var(--color-secondary-active);
    transform: rotate(45deg) scale(0.75);
  }
  .emblem-ico span {
    transform: rotate(-45deg);
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-xl);
    color: var(--color-secondary);
  }
  .mini-card.emblem .mini-card-head::before {
    display: none;
  }

  /* Cartes : la couleur du lore passe par un losange devant le titre */
  .cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: var(--spacing-3);
  }
  .mini-card {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .mini-card-head {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-primary);
  }
  .mini-card-head::before {
    content: '';
    flex: none;
    width: 11px;
    height: 11px;
    background: var(--accent, var(--color-secondary));
    -webkit-mask: var(--noeud-salomon) center / contain no-repeat;
    mask: var(--noeud-salomon) center / contain no-repeat;
  }
  .mini-card-title {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .mini-card p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
</style>
