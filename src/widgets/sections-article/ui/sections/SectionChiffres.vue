<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <div
    class="kpis"
  >
    <div
      v-for="(k, i) in section.content"
      :key="i"
      class="kpi"
    >
      <b>{{ k.value }}</b>
      <small>{{ k.label }}</small>
      <em v-if="k.note">{{ k.note }}</em>
    </div>
  </div>
</template>

<style scoped>
  /* Chiffres clés */
  .kpis {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--spacing-3);
  }
  .kpi {
    padding: var(--spacing-3) var(--spacing-4);
    text-align: center;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .kpi b {
    display: block;
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-3xl);
    font-weight: var(--font-weight-regular);
    line-height: 1.1;
    color: var(--text-primary);
  }
  .kpi small {
    display: block;
    margin-top: var(--spacing-1);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .kpi em {
    display: block;
    margin-top: var(--spacing-1);
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
</style>
