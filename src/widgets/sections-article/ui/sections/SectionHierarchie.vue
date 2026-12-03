<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <div
    class="orga"
  >
    <div
      v-for="(niveau, i) in section.content"
      :key="i"
      class="orga-niv"
    >
      <div
        v-for="(n, j) in niveau"
        :key="j"
        class="orga-n"
        :class="{ top: i === 0 }"
      >
        <b>{{ n.title }}</b>
        <span v-if="n.sub">{{ n.sub }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
  /* Hiérarchie */
  .orga {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .orga-niv {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-3);
    padding-top: var(--spacing-5);
  }
  .orga-niv::before {
    content: '';
    position: absolute;
    top: 0;
    left: 50%;
    width: 1px;
    height: var(--spacing-5);
    background: var(--color-secondary-active);
  }
  .orga-niv:first-child {
    padding-top: 0;
  }
  .orga-niv:first-child::before {
    display: none;
  }
  .orga-n {
    min-width: 150px;
    padding: var(--spacing-2) var(--spacing-4);
    text-align: center;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .orga-n.top {
    border-color: var(--color-secondary-active);
  }
  .orga-n b {
    display: block;
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  .orga-n span {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
</style>
