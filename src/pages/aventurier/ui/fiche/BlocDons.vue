<script setup lang="ts">
  import CREATION from '@/data/rules/creation.json'
  import type { Aventurier } from '@/entities/aventurier'

  defineProps<{ aventurier: Aventurier }>()
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-dons"
  >
    <h2
      id="t-dons"
      class="orn-title"
    >
      Dons et handicaps
    </h2>
    <ul class="liste">
      <li
        v-for="d in aventurier.dons"
        :key="d"
      >
        <div>
          <strong>{{ d }}</strong>
          <p>{{ CREATION.dons.liste.find((x) => x.nom === d)?.texte }}</p>
        </div>
      </li>
      <li
        v-for="h in aventurier.handicaps"
        :key="h"
        class="handicap"
      >
        <div>
          <strong>{{ h }}</strong> <small>handicap</small>
          <p>{{ CREATION.handicaps.find((x) => x.nom === h)?.texte }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
  .carte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .carte h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste small {
    color: var(--text-muted);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .handicap strong {
    color: var(--text-accent);
  }
</style>
