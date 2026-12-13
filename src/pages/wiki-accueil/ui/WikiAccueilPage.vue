<script lang="ts" setup>
  // Sommaire du wiki : même découpage que le menu latéral (catégories partagées)
  import { BIBLIOTHEQUE, GROUPES, MenuWiki } from '@/widgets/cadre-wiki'
  import { Badge } from '@/shared/ui/badge'

  const INTROS: Record<string, string> = {
    jeu: 'Le matériel de la table : à garder ouvert pendant la partie.'
  }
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

    <!-- À part des catégories : des livres écrits dans l'univers, pas des articles -->
    <RouterLink
      :to="BIBLIOTHEQUE.to"
      class="bibliotheque"
    >
      <i
        :class="BIBLIOTHEQUE.icon"
        aria-hidden="true"
      ></i>
      <div class="cat-body">
        <h2>
          {{ BIBLIOTHEQUE.label }}
          <span
            v-if="BIBLIOTHEQUE.count"
            class="count"
            >{{ BIBLIOTHEQUE.count }}</span
          >
        </h2>
        <p>
          {{ BIBLIOTHEQUE.sousTitre }} : chroniques, carnets et pamphlets écrits par les gens
          d'Asun. Rien n'y est vrai, tout y a été écrit.
        </p>
      </div>
      <span
        class="go"
        aria-hidden="true"
        >→</span
      >
    </RouterLink>

    <section
      v-for="groupe in GROUPES"
      :key="groupe.id"
      :class="`groupe-${groupe.id}`"
      :aria-labelledby="`wiki-${groupe.id}`"
    >
      <h2
        :id="`wiki-${groupe.id}`"
        class="orn-title section-title"
      >
        {{ groupe.titre }}
      </h2>
      <p
        v-if="INTROS[groupe.id]"
        class="groupe-intro"
      >
        {{ INTROS[groupe.id] }}
      </p>
      <ul class="categories">
        <li
          v-for="cat in groupe.categories"
          :key="cat.label"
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
              <h3>{{ cat.label }} <Badge variant="bientot">Bientôt</Badge></h3>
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
                {{ cat.label }}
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
  /* Icône de police : centrée dans le médaillon, à la taille qu'avait le SVG */
  .cat-card > i,
  .bibliotheque > i {
    display: grid;
    place-items: center;
    padding: 0;
    font-size: 18px;
  }
  .bibliotheque > i {
    font-size: 22px;
  }
  /* « Pour jouer » : cercle et icône cramoisis (le cramoisi agit, le cuivre orne) */
  .groupe-jeu .cat-card > svg,
  .groupe-jeu .cat-card > i {
    border-color: var(--color-primary-active);
    color: var(--color-primary);
  }
  .groupe-intro {
    margin: calc(-1 * var(--spacing-2)) 0 var(--spacing-4);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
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

  /* Bibliothèque d'Eone : même encart cuivré que dans le menu */
  .bibliotheque {
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    padding: var(--spacing-4) var(--spacing-5);
    background: var(--bg-surface-container);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--card-radius);
    color: var(--text-secondary);
    text-decoration: none;
  }
  .bibliotheque:hover {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-secondary);
  }
  .bibliotheque > svg,
  .bibliotheque > i {
    flex: none;
    width: 48px;
    height: 48px;
    padding: 12px;
    border: 1px solid var(--color-secondary);
    border-radius: var(--radius-full);
    color: var(--color-secondary);
  }
  .bibliotheque h2 {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
  }
  .bibliotheque p {
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .bibliotheque:hover .go {
    color: var(--text-link-hover);
    transform: translateX(3px);
  }

  /* Renvoi hors du wiki (Sorts → Règles), à la place du compteur */
  .vers {
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
    font-style: italic;
    font-weight: var(--font-weight-regular);
    color: var(--text-link);
  }
  .vers::after {
    content: ' →';
    font-style: normal;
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
