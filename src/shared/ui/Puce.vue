<script setup lang="ts">
  // Filtre à bascule (styles .chip dans app/styles/wiki.css) ; « mj » : losange cramoisi
  // Bouton à bascule de reka (aria-pressed, data-state) : le parent gère le clic
  import { Toggle } from 'reka-ui'
  defineProps<{ active: boolean; mj?: boolean }>()
</script>

<template>
  <Toggle
    class="chip"
    :class="{ mj }"
    :model-value="active"
  >
    <slot />
  </Toggle>
</template>
