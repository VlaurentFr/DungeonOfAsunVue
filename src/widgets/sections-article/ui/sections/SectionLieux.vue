<script setup lang="ts">
  import { lienArticle } from '@/entities/article'

  // Lieux notables : icône selon le genre de lieu
  const ICONES_LIEU: Record<string, string> = {
    ville: 'fas fa-city',
    ruine: 'fas fa-archway',
    sanctuaire: 'fas fa-place-of-worship',
    antre: 'fas fa-dungeon',
    nature: 'fas fa-tree'
  }

  defineProps<{
    section: any
  }>()
</script>

<template>
  <div
    class="lieux"
  >
    <div
      v-for="(l, i) in section.content"
      :key="i"
      class="lieu"
    >
      <span
        class="lieu-ico"
        aria-hidden="true"
      >
        <i :class="ICONES_LIEU[l.kind] ?? ICONES_LIEU.nature"></i>
      </span>
      <div>
        <h3>
          <RouterLink
            v-if="lienArticle(l.link)"
            :to="lienArticle(l.link)!.lien"
            >{{ l.title }}</RouterLink
          ><template v-else>{{ l.title }}</template>
        </h3>
        <span
          v-if="l.sub"
          class="lieu-type"
          >{{ l.sub }}</span
        >
        <p v-if="l.content">{{ l.content }}</p>
      </div>
      <span
        v-if="l.danger"
        class="lieu-danger"
        :title="`Danger ${l.danger}/5`"
      >
        <span class="sr-only">Danger {{ l.danger }} sur 5</span>
        <i
          v-for="n in 5"
          :key="n"
          class="losange"
          :class="{ plein: n <= l.danger }"
          aria-hidden="true"
        ></i>
      </span>
    </div>
  </div>
</template>

<style scoped>
  /* Lieux notables */
  .lieux {
    display: grid;
    gap: var(--spacing-2);
  }
  .lieu {
    display: grid;
    grid-template-columns: 36px 1fr auto;
    gap: var(--spacing-3);
    align-items: start;
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .lieu-ico {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-sm);
    background: var(--bg-surface-container-high);
    color: var(--color-secondary);
  }
  .lieu h3 {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-regular);
  }
  .lieu-type {
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
  .lieu p {
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .lieu-danger {
    display: flex;
    gap: 6px;
    margin-top: 6px;
  }
  /* Niveau de danger : nœuds pleins = danger atteint, les autres restent en filigrane */
  .lieu-danger .losange {
    width: 11px;
    height: 11px;
    background: var(--color-danger);
    opacity: 0.3;
  }
  .lieu-danger .losange.plein {
    opacity: 1;
  }
</style>
