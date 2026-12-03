<template>
  <aside
    :class="{ hasNavbar: hasNavbar }"
    aria-label="Catégories du wiki"
  >
    <RechercheArticle></RechercheArticle>
    <ul>
      <li>
        <RouterLink
          to="/wiki"
          class="menu-link"
          :class="{ active: route.name === 'wiki' }"
          :aria-current="route.name === 'wiki' ? 'page' : undefined"
        >
          <span class="menu-label">
            <i
              class="fas fa-align-justify"
              aria-hidden="true"
            ></i
            >Sommaire
          </span>
          <span class="count">{{ ARTICLES.length }}</span>
        </RouterLink>
      </li>
    </ul>
    <p class="menu-title orn-title">Catégories</p>
    <ul>
      <li
        v-for="cat in CATEGORIES"
        :key="cat.label"
      >
        <span
          v-if="cat.bientot"
          class="menu-link bientot"
          aria-disabled="true"
        >
          <span class="menu-label">
            <i
              :class="cat.icon"
              aria-hidden="true"
            ></i
            >{{ cat.label }}
          </span>
          <span class="bientot-badge">Bientôt</span>
        </span>
        <RouterLink
          v-else
          :to="cat.to"
          class="menu-link"
          :class="{ active: isActive(cat) }"
          :aria-current="isActive(cat) ? 'page' : undefined"
        >
          <span class="menu-label">
            <i
              :class="cat.icon"
              aria-hidden="true"
            ></i
            >{{ cat.label }}
          </span>
          <span
            v-if="cat.count != null"
            class="count"
            >{{ cat.count }}</span
          >
        </RouterLink>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
  import { useRoute } from 'vue-router'
  import { ARTICLES } from '@/entities/article'
  import { hasNavbar } from '@/shared/lib'
  import { RechercheArticle } from '@/features/rechercher-article'
  import SPELLS from '@/data/rules/spellsAndAbilities.json'

  type Category = {
    label: string
    to: string
    icon: string
    match?: string
    count?: number
    bientot?: boolean
  }

  const route = useRoute()
  const compte = (...types: string[]) => ARTICLES.filter((a) => types.includes(a.type)).length

  // match : segment d'URL qui rend la catégorie active ; bientot : page pas encore créée
  const CATEGORIES: Category[] = [
    {
      label: 'Univers',
      to: '/wiki-univers',
      match: 'wiki-univers',
      icon: 'fas fa-globe-europe',
      count: compte('univers', 'divinites')
    },
    {
      label: 'Histoire',
      to: '/wiki-histoire',
      match: 'wiki-histoire',
      icon: 'fas fa-book',
      count: compte('histoire')
    },
    // Pas encore d'article de lieu : « Bientôt » jusqu'au premier publié
    {
      label: 'Géographie',
      to: '/wiki-geographie',
      match: 'wiki-geographie',
      icon: 'fas fa-map-marked-alt',
      count: compte('geographie'),
      bientot: !compte('geographie')
    },
    {
      label: 'Peuples',
      to: '/wiki-peuples',
      match: 'wiki-peuples',
      icon: 'fas fa-users',
      count: compte('peuple')
    },
    {
      label: 'Factions',
      to: '/wiki-factions',
      match: 'wiki-factions',
      icon: 'fas fa-user-shield',
      count: compte('faction')
    },
    {
      label: 'Cultes et religions',
      to: '/wiki-cults',
      match: 'wiki-cults',
      icon: 'fas fa-praying-hands',
      count: compte('cult')
    },
    {
      label: 'Personnages',
      to: '/wiki-personnages',
      match: 'wiki-personnages',
      icon: 'fas fa-user',
      count: compte('personnage')
    },
    {
      label: 'Créatures',
      to: '/wiki-monstre',
      match: 'wiki-monstre',
      icon: 'fas fa-skull',
      count: compte('monstre')
    },
    {
      label: 'Sorts et compétences',
      to: '/regles?tab=tab-abilities',
      icon: 'fas fa-burn',
      count: SPELLS.length
    },
    { label: 'Objets', to: '/wiki-object', match: 'wiki-object', icon: 'fas fa-boxes' }
  ]

  const isActive = (cat: Category) => !!cat.match && route.path.includes(cat.match)
</script>

<style lang="css" scoped>
  aside {
    position: fixed;
    left: 0;
    top: 0;
    width: 250px;
    height: 100%;
    padding: var(--spacing-4) var(--spacing-3);
    overflow-y: auto;
    z-index: 998;
    background: var(--bg-app);
    border-right: 1px solid var(--divider-color);
    transition: top var(--transition-slow);
  }
  aside.hasNavbar {
    top: var(--header-height);
  }

  .menu-title {
    margin: var(--spacing-6) 0 var(--spacing-2);
    padding: 0 var(--spacing-3);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-muted);
  }

  .menu-title.orn-title::before {
    width: 16px;
    height: 16px;
  }

  ul {
    list-style: none;
    margin: var(--spacing-3) 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .menu-link {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 40px;
    padding: 0 var(--spacing-3);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .menu-label {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-width: 0;
  }
  .menu-label i {
    width: 16px;
    text-align: center;
    color: var(--text-subtle);
  }
  a.menu-link:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  /* Actif : surface claire + icône cuivrée (même logique que les onglets) */
  .menu-link.active {
    background: var(--bg-surface-container-high);
    border-color: var(--border-default);
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .menu-link.active .menu-label i {
    color: var(--color-secondary);
  }

  .count {
    flex: none;
    min-width: 28px;
    padding: 0 var(--spacing-1);
    border-radius: var(--radius-sm);
    background: var(--bg-surface-container);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }

  /* Sous 1024 px : bande horizontale au-dessus du contenu */
  @media (max-width: 1024px) {
    aside,
    aside.hasNavbar {
      position: static;
      width: 100%;
      height: auto;
      padding: 0 0 var(--spacing-4);
      margin-bottom: var(--spacing-4);
      border-right: none;
      border-bottom: 1px solid var(--divider-color);
      background: transparent;
    }
    .menu-title,
    aside > ul:first-of-type {
      display: none;
    }
    /* Une seule ligne de catégories qui défile à l'horizontale (dans le menu, pas la page) */
    ul {
      flex-direction: row;
      gap: var(--spacing-2);
      overflow-x: auto;
      scrollbar-width: none;
      padding-bottom: 2px;
    }
    li {
      flex: none;
    }
    .menu-link {
      min-height: 44px;
      border-color: var(--border-subtle);
      white-space: nowrap;
    }
    .menu-link .count {
      display: none;
    }
  }
</style>
