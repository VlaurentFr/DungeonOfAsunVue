<script lang="ts" setup>
  import { MenuWiki } from '@/widgets/cadre-wiki'
  import { ARTICLES } from '@/entities/article'
  import SPELLS from '@/data/rules/spellsAndAbilities.json'

  const compte = (...types: string[]) => ARTICLES.filter((a) => types.includes(a.type)).length

  // bientot : page pas encore créée (lien grisé)
  const CATEGORIES = [
    {
      titre: 'Univers',
      to: '/wiki-univers',
      icon: 'fas fa-globe-europe',
      nb: compte('univers', 'divinites'),
      texte: "Découvrez l'univers de Dungeon of Asun, sa cosmologie et ses divinités."
    },
    {
      titre: 'Histoire',
      to: '/wiki-histoire',
      icon: 'fas fa-book',
      nb: compte('histoire'),
      texte: "Découvrez l'histoire de Dungeon of Asun, de la création du monde à nos jours."
    },
    {
      titre: 'Géographie',
      to: '/wiki-geographie',
      icon: 'fas fa-map-marked-alt',
      nb: compte('geographie'),
      bientot: !compte('geographie'),
      texte: 'Découvrez la géographie de Dungeon of Asun, ses continents et ses régions.'
    },
    {
      titre: 'Peuples',
      to: '/wiki-peuples',
      icon: 'fas fa-users',
      nb: compte('peuple'),
      texte: 'Découvrez les peuples de Dungeon of Asun, leurs cultures et leurs sociétés.'
    },
    {
      titre: 'Factions',
      to: '/wiki-factions',
      icon: 'fas fa-user-shield',
      nb: compte('faction'),
      texte: 'Découvrez les factions de Dungeon of Asun, leurs objectifs et leurs relations.'
    },
    {
      titre: 'Cultes et religions',
      to: '/wiki-cults',
      icon: 'fas fa-praying-hands',
      nb: compte('cult'),
      texte:
        'Découvrez les cultes et religions de Dungeon of Asun, leurs croyances et leurs pratiques.'
    },
    {
      titre: 'Personnages',
      to: '/wiki-personnages',
      icon: 'fas fa-user',
      nb: compte('personnage'),
      texte:
        'Découvrez les personnages de Dungeon of Asun, leurs histoires et leurs caractéristiques.'
    },
    {
      titre: 'Créatures',
      to: '/wiki-monstre',
      icon: 'fas fa-skull',
      nb: compte('monstre'),
      texte:
        'Découvrez les monstres et créatures de Dungeon of Asun, leurs habitats et leurs comportements.'
    },
    {
      titre: 'Sorts et compétences',
      to: '/regles?tab=tab-abilities',
      icon: 'fas fa-burn',
      nb: SPELLS.length,
      texte:
        'Découvrez les sorts et compétences de Dungeon of Asun, leurs effets et leurs utilisations.'
    },
    {
      titre: 'Objets',
      to: '/wiki-object',
      icon: 'fas fa-boxes',
      texte: 'Découvrez les objets de Dungeon of Asun, leurs propriétés et leurs utilisations.'
    }
  ]
</script>

<template>
  <MenuWiki></MenuWiki>
  <article id="wiki_container">
    <header class="wiki-head">
      <h1 class="orn-title">Le monde d'Asun</h1>
      <p class="subtitle">Un pacte de sang, une ombre inconnue et un dieu banni</p>
      <p class="intro">
        Les dieux d'Asun protègent le monde au prix du sacrifice humain. Mais Neien, le dieu de la
        lumière, a refusé ce pacte et prépare une résistance silencieuse parmi les peuples.
      </p>
    </header>

    <section aria-labelledby="wiki-categories">
      <h2
        id="wiki-categories"
        class="orn-title section-title"
      >
        Catégories
      </h2>
      <ul class="categories">
        <li
          v-for="cat in CATEGORIES"
          :key="cat.titre"
        >
          <div
            v-if="cat.bientot"
            class="cat-card bientot"
            aria-disabled="true"
          >
            <i
              :class="cat.icon"
              aria-hidden="true"
            ></i>
            <div class="cat-body">
              <h3>{{ cat.titre }} <span class="bientot-badge">Bientôt</span></h3>
              <p>{{ cat.texte }}</p>
            </div>
          </div>
          <RouterLink
            v-else
            :to="cat.to"
            class="cat-card"
          >
            <i
              :class="cat.icon"
              aria-hidden="true"
            ></i>
            <div class="cat-body">
              <h3>
                {{ cat.titre }}
                <span
                  v-if="cat.nb != null"
                  class="count"
                  >{{ cat.nb }}</span
                >
              </h3>
              <p>{{ cat.texte }}</p>
            </div>
            <span
              class="go"
              aria-hidden="true"
              >→</span
            >
          </RouterLink>
        </li>
      </ul>
    </section>
  </article>
</template>

<style lang="css" scoped>
  article {
    margin-left: 250px;
    padding: var(--spacing-8) 0;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-8);
  }

  .wiki-head h1 {
    margin: 0;
    font-size: var(--font-size-4xl);
  }
  .subtitle {
    margin: var(--spacing-3) 0 var(--spacing-2);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-accent);
  }
  .intro {
    margin: 0;
    color: var(--text-secondary);
  }

  .section-title {
    margin: 0 0 var(--spacing-4);
    font-size: var(--font-size-xl);
  }

  .categories {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .cat-card {
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    height: 100%;
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    color: var(--text-secondary);
    text-decoration: none;
  }
  a.cat-card:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
    color: var(--text-secondary);
  }

  .cat-card > svg,
  .cat-card > i {
    flex: none;
    width: 44px;
    height: 44px;
    padding: 12px;
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-full);
    color: var(--color-secondary);
  }
  .cat-card.bientot > svg,
  .cat-card.bientot > i {
    border-color: var(--border-default);
    color: var(--text-disabled);
  }

  .cat-body {
    flex: 1;
    min-width: 0;
  }
  .cat-body h3 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .bientot .cat-body h3 {
    color: var(--text-disabled);
  }
  .cat-body p {
    margin: 0;
    font-size: var(--font-size-sm);
  }

  .count {
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    font-variant-numeric: tabular-nums;
    color: var(--text-muted);
    background: var(--bg-surface-container-high);
    border-radius: var(--radius-sm);
    padding: 0 var(--spacing-1);
  }

  .go {
    flex: none;
    color: var(--text-link);
    transition: transform var(--transition-fast);
  }
  a.cat-card:hover .go {
    color: var(--text-link-hover);
    transform: translateX(3px);
  }

  @media (max-width: 768px) {
    .categories {
      grid-template-columns: 1fr;
    }
    .wiki-head h1 {
      font-size: var(--font-size-3xl);
    }
  }
</style>
