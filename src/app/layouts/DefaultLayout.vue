<script setup lang="ts">
  import { BarreNavigation as Nav } from '@/widgets/barre-navigation'
</script>

<template>
  <Nav />
  <main
    id="container"
    tabindex="-1"
  >
    <slot />
  </main>
</template>

<style scoped>
  #container:focus {
    outline: none;
  }
</style>
