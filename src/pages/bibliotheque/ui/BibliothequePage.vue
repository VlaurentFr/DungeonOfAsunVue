<script setup lang="ts">
  // Bibliothèque d'Eone : des livres écrits par des gens de l'univers, avec leurs partis pris.
  // Ce ne sont pas des articles : chaque titre affiche qui l'a écrit, où, quand, et ce qu'en pense le bibliothécaire.
  import { LIVRES } from '@/entities/livre'
  import { Fleuron } from '@/shared/ui'
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'
</script>

<template>
  <MenuWiki></MenuWiki>

  <article
    id="wiki_container"
    class="wiki-list bibliotheque"
  >
    <FilAriane></FilAriane>
    <header id="wiki_head">
      <h1 class="orn-title page-title">La Bibliothèque d'Eone</h1>
      <p class="page-subtitle">où rien n'est vrai, mais tout a été écrit</p>
      <p class="page-intro">
        Chroniques, carnets, traités et pamphlets écrits par des gens d'Asun. Chaque auteur a ses
        raisons, ses oublis et ses ennemis : le bibliothécaire vous prévient, il ne corrige pas.
      </p>
    </header>

    <section aria-labelledby="titre-rayonnages">
      <h2
        id="titre-rayonnages"
        class="orn-title section-title"
      >
        Les rayonnages
      </h2>
      <p
        v-if="!LIVRES.length"
        class="wip"
      >
        Les rayonnages attendent leurs premiers ouvrages. Les copistes d'Eone y travaillent.
      </p>
      <ol
        v-else
        class="rayonnage"
      >
        <li
          v-for="livre in LIVRES"
          :key="livre.id"
        >
          <RouterLink
            :to="`/bibliotheque/${livre.id}`"
            class="volume"
          >
            <span class="volume-titre">{{ livre.titre }}</span>
            <span class="volume-auteur">
              par {{ livre.auteur
              }}<template v-if="livre.lieu || livre.date"
                >, {{ [livre.lieu, livre.date].filter(Boolean).join(', ') }}</template
              >
            </span>
            <span
              v-if="livre.fiabilite"
              class="volume-fiabilite"
              >{{ livre.fiabilite }}</span
            >
            <span
              v-if="livre.resume"
              class="volume-resume"
              >{{ livre.resume }}</span
            >
          </RouterLink>
        </li>
      </ol>
    </section>

    <Fleuron />
  </article>
</template>

<style scoped>
  /* Une étagère plutôt qu'une mosaïque : on parcourt des titres, comme un catalogue */
  .rayonnage {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid var(--border-subtle);
  }
  .volume {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--spacing-1) var(--spacing-4);
    padding: var(--spacing-4) var(--spacing-3);
    border-bottom: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    text-decoration: none;
    transition: background-color var(--transition-fast);
  }
  .volume:hover {
    background: var(--state-hover-overlay);
    color: var(--text-secondary);
  }
  .volume-titre {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
  }
  .volume:hover .volume-titre {
    color: var(--text-link-hover);
  }
  .volume-auteur {
    grid-column: 1;
    font-size: var(--font-size-sm);
    font-style: italic;
    color: var(--text-muted);
  }
  .volume-fiabilite {
    grid-column: 2;
    grid-row: 1;
    align-self: start;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    color: var(--text-link);
  }
  .volume-resume {
    grid-column: 1 / -1;
    max-width: 75ch;
    font-size: var(--font-size-sm);
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  @media (max-width: 640px) {
    .volume {
      grid-template-columns: 1fr;
    }
    .volume-fiabilite {
      grid-column: 1;
      grid-row: auto;
      justify-self: start;
    }
  }
</style>
