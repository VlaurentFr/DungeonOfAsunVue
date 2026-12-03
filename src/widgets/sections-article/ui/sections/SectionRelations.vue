<script setup lang="ts">
  import { lienArticle } from '@/entities/article'

  // Échelle fixe Hostile → Allié
  const NIVEAUX = ['Hostile', 'Tendu', 'Neutre', 'Cordial', 'Allié']
  const COULEURS = [
    'var(--color-danger)',
    'var(--color-warning)',
    'var(--text-subtle)',
    'var(--color-info)',
    'var(--color-success)'
  ]
  const parNiveau = (content: any[], n: number) => content.filter((r) => r.level === n)

  defineProps<{
    section: any
  }>()
</script>

<template>
  <div
    v-if="section.display !== 'liste'"
    class="echiquier"
  >
    <div
      v-for="(nom, n) in NIVEAUX"
      :key="nom"
      class="echiquier-col"
      :style="{ '--c': COULEURS[n] }"
    >
      <p class="echiquier-h">{{ nom }}</p>
      <span
        v-for="r in parNiveau(section.content, n + 1)"
        :key="r.title"
        class="echiquier-chip"
        >{{ r.title }}</span
      >
    </div>
  </div>
  <div
    v-if="section.display !== 'echiquier'"
    class="rel-list"
  >
    <div
      v-for="(r, i) in section.content"
      :key="i"
      class="rel"
      :style="{ '--c': COULEURS[r.level - 1] }"
    >
      <RouterLink
        v-if="lienArticle(r.link)"
        :to="lienArticle(r.link)!.lien"
        class="rel-nom"
        >{{ r.title }}</RouterLink
      >
      <strong
        v-else
        class="rel-nom"
        >{{ r.title }}</strong
      >
      <span
        class="rel-niveau"
        :title="`${NIVEAUX[r.level - 1]} (${r.level}/5)`"
      >
        <span
          class="rel-bar"
          aria-hidden="true"
          ><i
            v-for="n in 5"
            :key="n"
            :class="{ on: n <= r.level }"
          ></i
        ></span>
        <small>{{ r.headline || NIVEAUX[r.level - 1] }}</small>
      </span>
      <p>{{ r.content }}</p>
    </div>
  </div>
</template>

<style scoped>
  /* Relations : échiquier (résumé) puis liste (détail) */
  .echiquier {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: var(--spacing-2);
    margin-bottom: var(--spacing-5);
  }
  .echiquier-col {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
  }
  .echiquier-h {
    margin: 0;
    padding: var(--spacing-1) 0;
    border-bottom: 2px solid var(--c);
    text-align: center;
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    color: var(--text-secondary);
  }
  .echiquier-chip {
    padding: var(--spacing-1) var(--spacing-2);
    text-align: center;
    font-size: var(--font-size-sm);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
  }
  .rel {
    display: grid;
    grid-template-columns: minmax(120px, 160px) 110px 1fr;
    gap: var(--spacing-3);
    align-items: baseline;
    padding: var(--spacing-3) 0;
    border-top: 1px solid var(--divider-color);
  }
  .rel-nom {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-regular);
    color: var(--text-primary);
  }
  a.rel-nom {
    color: var(--text-link);
  }
  .rel-niveau small {
    display: block;
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .rel-bar {
    display: flex;
    gap: 2px;
  }
  .rel-bar i {
    width: 14px;
    height: 6px;
    background: var(--bg-surface-container-highest);
  }
  .rel-bar i.on {
    background: var(--c);
  }
  .rel p {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  @media (max-width: 640px) {
    .echiquier {
      grid-template-columns: 1fr;
    }
    .echiquier-col {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }
    .echiquier-h {
      flex-basis: 100%;
      text-align: left;
    }
    .rel {
      grid-template-columns: 1fr auto;
    }
    .rel p {
      grid-column: 1 / -1;
    }
  }
</style>
