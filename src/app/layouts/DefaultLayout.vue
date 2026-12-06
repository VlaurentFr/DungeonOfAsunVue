<script setup lang="ts">
  import { RouterLink } from 'vue-router'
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
  <footer class="pied">
    <RouterLink to="/mentions-legales">Mentions légales</RouterLink>
    <RouterLink to="/confidentialite">Confidentialité</RouterLink>
    <RouterLink to="/cgu">Conditions d’utilisation</RouterLink>
  </footer>
</template>

<style scoped>
  #container:focus {
    outline: none;
  }
  .pied {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--spacing-2) var(--spacing-6);
    padding: var(--spacing-6) var(--spacing-4);
    border-top: 1px solid var(--border-default);
    font-size: var(--font-size-sm);
  }
  .pied a {
    color: var(--text-secondary);
  }
</style>
