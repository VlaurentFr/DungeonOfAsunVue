<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    CLES,
    LIBELLES,
    attributsFinaux,
    bonusSang,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'

  // L'acte édite l'aventurier en place, exprès : c'est le même objet que le conteneur enregistre
  const props = defineProps<{ aventurier: Aventurier }>()

  const A = CREATION.attributs
  const DESCRIPTIONS = A.descriptions as Record<Cle, { nom: string; regit: string }>
  const f = computed(() => attributsFinaux(props.aventurier))
  const pointsPlaces = computed(() => CLES.reduce((t, c) => t + props.aventurier.attributs[c], 0))
  const changerAttribut = (c: Cle, delta: number) => {
    const v = props.aventurier.attributs[c] + delta
    if (v < A.min || v > A.max_creation || pointsPlaces.value + delta > A.points) return
    props.aventurier.attributs[c] = v
  }
</script>

<template>
  <p class="compteur">
    Points placés : <strong>{{ pointsPlaces }}</strong> / {{ A.points }}
  </p>
  <ul class="attributs">
    <li
      v-for="c in CLES"
      :key="c"
    >
      <div class="attr-nom">
        <strong>{{ LIBELLES[c] }}</strong> · {{ DESCRIPTIONS[c].nom }}
        <small>Régit : {{ DESCRIPTIONS[c].regit }}</small>
      </div>
      <div class="pas">
        <button
          type="button"
          :aria-label="`Retirer un point en ${LIBELLES[c]}`"
          :disabled="aventurier.attributs[c] <= A.min"
          @click="changerAttribut(c, -1)"
        >
          −
        </button>
        <output>{{ aventurier.attributs[c] }}</output>
        <button
          type="button"
          :aria-label="`Ajouter un point en ${LIBELLES[c]}`"
          :disabled="aventurier.attributs[c] >= A.max_creation || pointsPlaces >= A.points"
          @click="changerAttribut(c, 1)"
        >
          +
        </button>
      </div>
      <span
        class="final"
        :class="{ sang: bonusSang(aventurier)[c] }"
        >{{ bonusSang(aventurier)[c] ? `${f[c]} avec le Sang` : '' }}</span
      >
    </li>
  </ul>
</template>

<style scoped>
  .compteur {
    margin: 0;
    color: var(--text-secondary);
  }
  .compteur strong {
    color: var(--text-primary);
  }

  .attributs,
  .maitrises {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .attributs li,
  .maitrises li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(7rem, auto);
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .attr-nom {
    color: var(--text-secondary);
  }
  .attr-nom strong,
  .m-nom strong {
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .attr-nom small {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .pas {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .pas button {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .pas button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
  }
  .pas button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .pas output {
    min-width: 4ch;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
    text-align: center;
  }
  .final {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .final.sang {
    color: var(--text-accent);
  }
  @media (max-width: 768px) {
    .attributs li,
    .maitrises li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .final,
    .raccourcis {
      grid-column: 1 / -1;
    }
  }
</style>
