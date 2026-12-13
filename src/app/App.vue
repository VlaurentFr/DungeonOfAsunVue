<script setup lang="ts">
  import { RouterView, useRoute } from 'vue-router'
  import DefaultLayout from './layouts/DefaultLayout.vue'
  import { ref, watch } from 'vue'
  import { useNavbar } from '@/shared/lib'
  import { useSynchroPersonnages } from '@/features/synchroniser-personnages'
  import { Toaster } from '@/shared/ui/sonner'
  import { TooltipProvider } from '@/shared/ui/tooltip'

  const route = useRoute()
  // Fondu du logo à l'arrivée sur l'accueil : décoratif, ne bloque pas le site
  const intro = ref(false)
  let premiereNavigation = true

  // Sur le chemin seulement : changer d'onglet (?tab=) ne doit pas remonter la page
  watch(
    () => route.path,
    () => {
      if (premiereNavigation) {
        intro.value = route.name === 'accueil'
        premiereNavigation = false
      }
      window.scrollTo(0, 0)
    }
  )

  const allerAuContenu = () => document.getElementById('container')?.focus()

  useNavbar()
  useSynchroPersonnages()
</script>

<template>
  <!-- Routeur en mode hash : un href="#container" changerait de route, on déplace le focus en JS -->
  <a
    class="skip-link"
    href="#"
    @click.prevent="allerAuContenu"
    >Aller au contenu</a
  >
  <!-- Avant le layout : il doit écouter dès la création des pages (erreurs au chargement) -->
  <Toaster />
  <!-- Délai commun des infobulles : passer d'un bouton à l'autre les montre sans attendre -->
  <TooltipProvider>
    <DefaultLayout>
      <!-- meta.recharger : pages qui lisent leur id une seule fois, recréées quand l'id de l'adresse change -->
      <RouterView v-slot="{ Component, route: r }">
        <component
          :is="Component"
          :key="r.meta.recharger ? r.path : undefined"
        />
      </RouterView>
    </DefaultLayout>
  </TooltipProvider>
  <div
    v-if="intro"
    class="intro"
    aria-hidden="true"
    @animationend="intro = false"
  >
    <img
      src="@/assets/images/logo/01-logo/web/svg/symbole-dungeon-of-asun-blanc.svg"
      alt=""
    />
  </div>
</template>

<style scoped>
  .intro {
    position: fixed;
    inset: 0;
    z-index: 2000;
    display: grid;
    place-items: center;
    background: var(--bg-app);
    pointer-events: none;
    animation: intro-out 400ms ease 200ms forwards;
  }
  .intro img {
    width: min(240px, 50vw);
  }
  @keyframes intro-out {
    to {
      opacity: 0;
      visibility: hidden;
    }
  }

  .skip-link {
    position: fixed;
    top: var(--spacing-2);
    left: var(--spacing-2);
    z-index: 3000;
    padding: var(--spacing-2) var(--spacing-4);
    background: var(--button-primary-bg);
    color: var(--button-primary-text);
    border-radius: var(--radius-sm);
    transform: translateY(-200%);
  }
  .skip-link:focus {
    transform: none;
  }
</style>
