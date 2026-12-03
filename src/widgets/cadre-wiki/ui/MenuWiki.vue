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
    <!-- Hors des catégories : des livres écrits dans l'univers, pas des articles -->
    <RouterLink
      to="/bibliotheque"
      class="bibliotheque"
      :class="{ active: dansBibliotheque }"
      :aria-current="route.name === 'bibliotheque' ? 'page' : undefined"
    >
      <i
        class="fas fa-book-open"
        aria-hidden="true"
      ></i>
      <span class="bibliotheque-texte">
        <span class="bibliotheque-nom">Bibliothèque d'Eone</span>
        <span class="bibliotheque-sous">Écrits de l'univers</span>
      </span>
    </RouterLink>
    <!-- Deux groupes : le lore d'un côté, le matériel de jeu de l'autre -->
    <div class="groupes">
      <div
        v-for="groupe in GROUPES"
        :key="groupe.id"
        class="groupe"
        :class="`groupe-${groupe.id}`"
      >
        <p class="menu-title orn-title">{{ groupe.titre }}</p>
        <ul>
          <li
            v-for="cat in groupe.categories"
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
                v-if="cat.vers"
                class="vers"
                >{{ cat.vers }}</span
              >
              <span
                v-else-if="cat.count != null"
                class="count"
                >{{ cat.count }}</span
              >
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { ARTICLES } from '@/entities/article'
  import { hasNavbar } from '@/shared/lib'
  import { RechercheArticle } from '@/features/rechercher-article'

  type Category = {
    label: string
    to: string
    icon: string
    match?: string
    count?: number
    bientot?: boolean
    /** « jeu » : bestiaire, sorts, objets (règles) ; sinon le lore */
    jeu?: boolean
    /** Page hors du wiki : on l'annonce à la place du compteur */
    vers?: string
  }

  const route = useRoute()
  const dansBibliotheque = computed(() => route.name === 'bibliotheque' || route.name === 'livre')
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
      count: compte('monstre'),
      jeu: true
    },
    {
      label: 'Sorts et compétences',
      to: '/regles?tab=tab-abilities',
      icon: 'fas fa-burn',
      vers: 'Règles',
      jeu: true
    },
    { label: 'Objets', to: '/wiki-object', match: 'wiki-object', icon: 'fas fa-boxes', jeu: true }
  ]

  const GROUPES = [
    { id: 'monde', titre: 'Le monde', categories: CATEGORIES.filter((c) => !c.jeu) },
    { id: 'jeu', titre: 'Pour jouer', categories: CATEGORIES.filter((c) => c.jeu) }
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
  .menu-label :is(i, svg) {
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
  /* Page pas encore ouverte : l'icône reste éteinte comme le texte */
  .menu-link.bientot .menu-label :is(i, svg) {
    color: inherit;
  }
  .menu-link.active .menu-label :is(i, svg) {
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

  /* Bibliothèque d'Eone : à part des catégories, encadrée de cuivre pour signaler un autre genre de lecture */
  .bibliotheque {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin-top: var(--spacing-4);
    padding: var(--spacing-2) var(--spacing-3);
    min-height: 56px;
    background: var(--bg-surface-container);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    text-decoration: none;
    transition:
      background-color var(--transition-fast),
      border-color var(--transition-fast);
  }
  .bibliotheque :is(i, svg) {
    flex: none;
    width: 18px;
    font-size: var(--font-size-lg);
    text-align: center;
    color: var(--color-secondary);
  }
  .bibliotheque-texte {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .bibliotheque-nom {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    white-space: nowrap;
  }
  .bibliotheque-sous {
    font-size: var(--font-size-xs);
    font-style: italic;
    color: var(--text-muted);
  }
  .bibliotheque:hover,
  .bibliotheque.active {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-secondary);
  }
  .bibliotheque:hover .bibliotheque-nom {
    color: var(--text-link-hover);
  }

  /* Renvoi hors du wiki (Sorts → page Règles) : à la place du compteur, une destination et une flèche */
  .vers {
    flex: none;
    font-size: var(--font-size-xs);
    font-style: italic;
    color: var(--text-link);
    white-space: nowrap;
  }
  .vers::after {
    content: ' →';
    font-style: normal;
  }
  a.menu-link:hover .vers {
    color: var(--text-link-hover);
  }

  /* « Pour jouer » : icônes cramoisies (le cramoisi agit, le cuivre orne) */
  /* Font Awesome remplace chaque <i> par un <svg> : on vise les deux */
  .groupe-jeu .menu-label :is(i, svg) {
    color: var(--color-primary);
  }
  .groupe-jeu .menu-link.active .menu-label :is(i, svg) {
    color: var(--text-accent);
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
    .groupes {
      display: flex;
      gap: var(--spacing-2);
      overflow-x: auto;
      scrollbar-width: none;
    }
    .groupe {
      display: flex;
      flex: none;
    }
    /* Un filet sépare le lore du matériel de jeu, à la place du titre de groupe */
    .groupe-jeu {
      padding-left: var(--spacing-2);
      border-left: 1px solid var(--border-default);
    }
    .groupes ul {
      overflow-x: visible;
    }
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
    /* La bibliothèque reste visible : une bande pleine largeur au-dessus des catégories */
    .bibliotheque {
      margin: var(--spacing-3) 0 var(--spacing-3);
      min-height: 48px;
    }
    /* En bande, la flèche dit « c'est un lien vers ailleurs » */
    .bibliotheque::after {
      content: '→';
      margin-left: auto;
      color: var(--text-link);
      transition: transform var(--transition-fast);
    }
    .bibliotheque:hover::after {
      transform: translateX(3px);
    }
  }
</style>
