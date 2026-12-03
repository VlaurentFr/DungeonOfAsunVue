<script setup lang="ts">
  import { RouterLink, useRoute } from 'vue-router'
  import { hasNavbar } from '@/shared/lib'
  import { RechercheArticle } from '@/features/rechercher-article'
  import { ListeMarquePages } from '@/features/marquer-article'

  const route = useRoute()

  // court : libellé affiché sous 768 px ; bientot : page pas encore créée
  const LINKS = [
    // Sous 768 px, le logo suffit pour revenir à l'accueil
    { url: '/accueil', name: 'Accueil', cacheMobile: true },
    { url: '/wiki', name: 'Wiki' },
    { url: '/regles', name: 'Règles du jeu', court: 'Règles' },
    // En pause : la page /builder reste accessible par son adresse
    { url: '/builder', name: 'Builder', bientot: true }
  ]
</script>

<template>
  <nav
    :class="{ isDisplayed: hasNavbar }"
    aria-label="Navigation principale"
  >
    <div class="nav-inner">
      <RouterLink
        id="main-title"
        to="/accueil"
        aria-label="Dungeon of Asun, accueil"
        ><img
          src="../assets/images/logo/01-logo/web/svg/symbole-dungeon-of-asun-blanc.svg"
          alt=""
      /></RouterLink>
      <ul>
        <li
          v-for="link of LINKS"
          :key="link.url"
          :class="{ bientotItem: link.bientot, cacheMobile: link.cacheMobile }"
        >
          <span
            v-if="link.bientot"
            class="nav-link bientot"
            aria-disabled="true"
          >
            {{ link.name }} <span class="bientot-badge">Bientôt</span>
          </span>
          <RouterLink
            v-else
            :to="link.url"
            class="nav-link"
            :class="{ active: route.path.startsWith(link.url) }"
            :aria-current="route.path.startsWith(link.url) ? 'page' : undefined"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span>
            <span :class="{ long: link.court }">{{ link.name }}</span>
            <span
              v-if="link.court"
              class="court"
              >{{ link.court }}</span
            >
          </RouterLink>
        </li>
      </ul>
      <div class="nav-actions">
        <RechercheArticle icon-only></RechercheArticle>
        <ListeMarquePages></ListeMarquePages>
      </div>
    </div>
  </nav>
</template>

<style scoped>
  nav {
    position: fixed;
    top: 0;
    width: 100%;
    height: var(--header-height);
    display: flex;
    justify-content: center;
    z-index: 999;
    background: var(--header-bg);
    border-bottom: 1px solid var(--divider-color);
    backdrop-filter: blur(6px);
    transition: transform var(--transition-slow);
  }
  nav:not(.isDisplayed) {
    transform: translateY(-100%);
  }

  .nav-inner {
    width: 100%;
    max-width: var(--nav-max-width);
    padding: 0 var(--spacing-6);
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
  }

  #main-title {
    display: flex;
    align-items: center;
    min-height: 44px;
    margin-right: auto;
  }
  #main-title img {
    width: 44px;
    height: auto;
  }

  ul {
    display: flex;
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-3);
    border-radius: var(--radius-sm);
    color: var(--navigation-text);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    text-decoration: none;
    white-space: nowrap;
  }
  .nav-link .losange {
    border-color: transparent;
  }
  a.nav-link:hover {
    color: var(--navigation-text-hover);
    background: var(--state-hover-overlay);
  }
  a.nav-link:hover .losange {
    border-color: var(--color-secondary-active);
  }
  /* Actif : texte plein + losange cuivré plein, comme les onglets des règles */
  .nav-link.active {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .nav-link.active .losange {
    background: var(--color-secondary);
    border-color: var(--color-secondary);
  }

  .court {
    display: none;
  }

  .nav-actions {
    display: flex;
    align-items: center;
    margin-left: var(--spacing-4);
  }

  @media (max-width: 768px) {
    .nav-inner {
      padding: 0 var(--spacing-2);
      gap: 0;
    }
    .nav-link {
      padding: 0 var(--spacing-2);
    }
    .nav-link:not(.active) .losange {
      display: none;
    }
    .long {
      display: none;
    }
    .court {
      display: inline;
    }
    .bientotItem,
    .cacheMobile {
      display: none;
    }
    .nav-actions {
      margin-left: 0;
    }
  }
</style>
