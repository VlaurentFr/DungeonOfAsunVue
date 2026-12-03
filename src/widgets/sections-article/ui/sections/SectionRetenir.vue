<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <div
    class="retenir framed"
  >
    <p class="retenir-titre">
      <span
        class="losange plein"
        aria-hidden="true"
      ></span
      >{{ section.label || 'À retenir' }}
    </p>
    <ul>
      <li
        v-for="(item, i) in section.content"
        :key="i"
      >
        {{ item }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
  /* À retenir */
  .retenir {
    padding: var(--spacing-5) var(--spacing-6) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .retenir-titre {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0 0 var(--spacing-3);
    font-family: var(--font-family-heading);
    color: var(--text-link);
  }
  .retenir ul {
    display: grid;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .retenir li {
    display: flex;
    gap: var(--spacing-3);
    align-items: baseline;
    color: var(--text-secondary);
  }
  .retenir li::before {
    content: '';
    flex: none;
    width: 11px;
    height: 11px;
    background: var(--color-secondary);
    -webkit-mask: var(--noeud-salomon) center / contain no-repeat;
    mask: var(--noeud-salomon) center / contain no-repeat;
  }
</style>
