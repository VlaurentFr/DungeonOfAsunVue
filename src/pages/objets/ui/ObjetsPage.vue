<script lang="ts" setup>
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'
  import { OBJETS, TableObjets } from '@/entities/objet'
</script>
<template>
  <MenuWiki></MenuWiki>

  <article
    id="wiki_container"
    class="rules-ui objets"
  >
    <FilAriane></FilAriane>
    <h1 class="orn-title page-title">Objets</h1>
    <details
      v-for="table in OBJETS"
      :key="table.titre"
      class="accordion-item"
    >
      <summary class="accordion-item__summary">
        <span class="accordion-item__summary-title">
          <p>{{ table.titre }}</p>
        </span>
        <span
          class="row-line"
          aria-hidden="true"
        ></span>
        <span
          class="chevron"
          aria-hidden="true"
        ></span>
      </summary>
      <div class="accordion-item__content">
        <TableObjets :table="table" />
      </div>
    </details>
  </article>
</template>

<style scoped>
  article {
    margin-left: 250px;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-16);
    color: var(--text-primary);
  }
  .page-title {
    margin: 0 0 var(--spacing-4);
    font-size: var(--font-size-4xl);
  }

  .accordion-item {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .accordion-item__summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    min-height: 56px;
    padding: 0 var(--spacing-4);
    list-style: none;
    cursor: pointer;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .accordion-item__summary::-webkit-details-marker {
    display: none;
  }
  .accordion-item__summary-title {
    flex: none;
  }
  /* Filet cuivré + chevron qui pivote à l ouverture */
  .row-line {
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, var(--divider-ornamental), transparent);
  }
  .chevron {
    flex: none;
    width: 9px;
    height: 9px;
    border-right: 2px solid var(--text-link);
    border-bottom: 2px solid var(--text-link);
    transform: translateY(-3px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .accordion-item[open] .chevron {
    transform: translateY(2px) rotate(-135deg);
  }
  .accordion-item__summary:hover {
    background: var(--state-hover-overlay);
  }
  .accordion-item__content {
    padding: 0 var(--spacing-4) var(--spacing-4);
  }
</style>
