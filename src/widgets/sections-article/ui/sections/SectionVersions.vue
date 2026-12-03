<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <div class="versions">
    <div
      v-for="(v, i) in section.content"
      :key="i"
      class="version"
    >
      <p
        v-if="v.who"
        class="version-qui"
      >
        {{ v.who }}
      </p>
      <h3>{{ v.title }}</h3>
      <p>{{ v.content }}</p>
    </div>
  </div>
  <p
    v-if="section.footer"
    class="versions-foot"
  >
    {{ section.footer }}
  </p>
</template>

<style scoped>
  /* Versions concurrentes */
  .versions {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: var(--spacing-3);
  }
  .version {
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .version-qui {
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
    color: var(--text-subtle);
  }
  .version h3 {
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
  }
  .version p:last-child {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .versions-foot {
    margin: var(--spacing-3) 0 0;
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
</style>
