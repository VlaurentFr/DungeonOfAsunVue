<script setup lang="ts">
  import { paragraphes } from '../../lib/paragraphes'

  defineProps<{
    section: any
  }>()
</script>

<template>
  <details
    v-for="(q, i) in section.content"
    :key="i"
    class="question"
  >
    <summary>
      <span class="q">{{ q.q }}</span
      ><span class="q-action"
        ><span class="s-show">Afficher</span><span class="s-hide">Masquer</span></span
      >
    </summary>
    <p
      v-for="(paragraph, j) in paragraphes(q.a)"
      :key="j"
    >
      {{ paragraph }}
    </p>
  </details>
</template>

<style scoped>
  /* Questions repliables : verbe + chevron, comme les secrets */
  .question {
    border-bottom: 1px solid var(--divider-color);
  }
  .question:first-of-type {
    border-top: 1px solid var(--divider-color);
  }
  .question summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 48px;
    list-style: none;
    cursor: pointer;
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .question summary::-webkit-details-marker {
    display: none;
  }
  .question .q {
    flex: 1;
  }
  .q-action {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    color: var(--text-link);
  }
  .q-action::after {
    content: '';
    width: 6px;
    height: 6px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .question[open] .q-action::after {
    transform: translateY(1px) rotate(-135deg);
  }
  .question .s-hide,
  .question[open] .s-show {
    display: none;
  }
  .question[open] .s-hide {
    display: inline;
  }
  .question summary:hover .q-action {
    color: var(--text-link-hover);
  }
  .question > p {
    margin: 0 0 var(--spacing-3) var(--spacing-5);
    max-width: 75ch;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }
</style>
