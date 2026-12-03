<script setup lang="ts">
  import CREATION from '@/data/rules/creation.json'
  import { CLES, LIBELLES, type Aventurier } from '@/entities/aventurier'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  defineProps<{
    aventurier: Aventurier
    changerXp: (m: string, v: number) => void
    basculerHandicap: (nom: string) => void
  }>()
</script>

<template>
  <details class="corrections carte">
    <summary>Corrections du MJ</summary>
    <p class="aide">
      Pour rattraper une erreur ou appliquer une décision du MJ : ces valeurs ne suivent plus les
      règles de création.
    </p>
    <div class="corr-attr">
      <label
        v-for="c in CLES"
        :key="c"
      >
        <span>{{ LIBELLES[c] }} de base</span>
        <input
          v-model.number="aventurier.attributs[c]"
          type="number"
          :min="CREATION.attributs.min"
          :max="CREATION.attributs.plafond_brut"
        />
      </label>
      <label
        v-for="m in CREATION.maitrises.liste"
        :key="m"
      >
        <span>XP {{ m }}</span>
        <input
          :value="aventurier.maitrises[m]"
          type="number"
          min="0"
          step="1000"
          @change="changerXp(m, Number(($event.target as HTMLInputElement).value))"
        />
      </label>
    </div>
    <p class="aide">Handicaps</p>
    <div class="puces">
      <button
        v-for="h in CREATION.handicaps"
        :key="h.nom"
        type="button"
        class="puce"
        :aria-pressed="aventurier.handicaps.includes(h.nom)"
        @click="basculerHandicap(h.nom)"
      >
        {{ h.nom }}
      </button>
    </div>
    <p class="aide">Dons</p>
    <div class="puces">
      <button
        v-for="d in aventurier.dons"
        :key="d"
        type="button"
        class="puce"
        :aria-label="`Retirer le don ${d}`"
        @click="aventurier.dons = aventurier.dons.filter((x) => x !== d)"
      >
        {{ d }} ×
      </button>
    </div>
  </details>
</template>

<style scoped>
  .carte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .carte h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .aide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .puces {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1);
  }
  .puce {
    min-height: 44px;
    padding: var(--spacing-1) var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  .puce small {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .puce:hover {
    background: var(--state-hover-overlay);
    border-color: var(--color-secondary-active);
  }
  .puce[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }
  .corr-attr input {
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
  }
  .corrections summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-link);
    cursor: pointer;
    list-style: none;
  }
  .corrections summary::-webkit-details-marker {
    display: none;
  }
  .corrections summary::after {
    content: '';
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .corrections[open] summary::after {
    transform: translateY(2px) rotate(-135deg);
  }
  .corr-attr {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: var(--spacing-2);
  }
  .corr-attr label {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
</style>
