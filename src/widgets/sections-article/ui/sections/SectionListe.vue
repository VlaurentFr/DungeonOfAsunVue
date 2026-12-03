<script setup lang="ts">
  defineProps<{
    section: any
  }>()
</script>

<template>
  <ul
    class="section-list"
  >
    <li
      v-for="(item, i) in section.content"
      :key="i"
    >
      {{ item }}
    </li>
  </ul>
</template>

<style scoped>
  .section-list {
    margin: 0 0 var(--spacing-3);
    padding-left: var(--spacing-6);
    color: var(--text-secondary);
  }
  .section-list li {
    margin-bottom: var(--spacing-2);
  }
  .section-list li::marker {
    color: var(--color-secondary);
  }
</style>
