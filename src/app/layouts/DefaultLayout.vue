<script setup lang="ts">
  import Nav from '@/components/NavBar.vue'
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
