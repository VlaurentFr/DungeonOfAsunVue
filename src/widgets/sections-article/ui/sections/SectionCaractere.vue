<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <ul
    v-if="section.traits?.length"
    class="traits"
  >
    <li
      v-for="t in section.traits"
      :key="t.label"
      class="trait"
      :class="{ neg: t.neg }"
    >
      {{ t.label }}
    </li>
  </ul>
  <div class="psy">
    <div
      v-for="(col, i) in section.content"
      :key="i"
      class="psy-col"
    >
      <h3>
        <span
          class="losange plein"
          aria-hidden="true"
        ></span
        >{{ col.title }}
      </h3>
      <ul>
        <li
          v-for="(item, j) in col.items"
          :key="j"
        >
          {{ item }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
  /* Caractère et motivations */
  .traits {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-3);
    padding: 0;
    list-style: none;
  }
  .trait {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    padding: 2px var(--spacing-3);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .trait::before {
    content: '';
    width: 10px;
    height: 10px;
    background: var(--color-secondary);
    -webkit-mask: var(--noeud-salomon) center / contain no-repeat;
    mask: var(--noeud-salomon) center / contain no-repeat;
  }
  .trait.neg::before {
    background: var(--color-primary);
  }
  .psy {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-3);
  }
  .psy-col {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .psy-col h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-2);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
    color: var(--text-link);
  }
  .psy-col ul {
    margin: 0;
    padding-left: var(--spacing-5);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .psy-col li::marker {
    color: var(--color-secondary);
  }
</style>
