<script setup lang="ts">
  // Filtre à bascule (styles .chip dans app/styles/wiki.css) ; « mj » : losange cramoisi
  defineProps<{ active: boolean; mj?: boolean }>()
</script>

<template>
  <button
    type="button"
    class="chip"
    :class="{ mj }"
    :aria-pressed="active"
  >
    <slot />
  </button>
</template>
