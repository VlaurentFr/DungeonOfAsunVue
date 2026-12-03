<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    paActuels,
    paMax,
    pvActuels,
    pvMax,
    stadeCorruption,
    type Aventurier
  } from '@/entities/aventurier'

  const props = defineProps<{
    aventurier: Aventurier
    changerPv: (v: number) => void
    changerPa: (v: number) => void
    changerCorruption: (v: number) => void
    basculerBlessure: (n: number) => void
    faireReposCourt: () => void
    faireReposLong: () => void
  }>()

  const BLESSURES_MAX = CREATION.repos.blessures_max
  const stade = computed(() => stadeCorruption(props.aventurier.etat.corruption))
</script>

<template>
  <section
    class="carte framed en-jeu"
    aria-labelledby="t-jeu"
  >
    <h2
      id="t-jeu"
      class="orn-title"
    >
      En jeu
    </h2>
    <div class="jauges">
      <div class="jauge">
        <span class="j-nom">Points de Vie</span>
        <div class="pas">
          <button
            type="button"
            aria-label="Retirer 1 PV"
            @click="changerPv(pvActuels(aventurier) - 1)"
          >
            −
          </button>
          <input
            :value="pvActuels(aventurier)"
            type="number"
            aria-label="PV actuels"
            @change="changerPv(Number(($event.target as HTMLInputElement).value))"
          />
          <button
            type="button"
            aria-label="Ajouter 1 PV"
            @click="changerPv(pvActuels(aventurier) + 1)"
          >
            +
          </button>
        </div>
        <span class="j-max">sur {{ pvMax(aventurier) }}</span>
        <meter
          :value="Math.max(0, pvActuels(aventurier))"
          :max="pvMax(aventurier)"
          :low="pvMax(aventurier) * 0.34"
          :high="pvMax(aventurier) * 0.67"
          :optimum="pvMax(aventurier)"
        ></meter>
      </div>
      <div class="jauge">
        <span class="j-nom">Points d’Alwu</span>
        <div class="pas">
          <button
            type="button"
            aria-label="Retirer 1 PA"
            @click="changerPa(paActuels(aventurier) - 1)"
          >
            −
          </button>
          <input
            :value="paActuels(aventurier)"
            type="number"
            aria-label="PA actuels"
            @change="changerPa(Number(($event.target as HTMLInputElement).value))"
          />
          <button
            type="button"
            aria-label="Ajouter 1 PA"
            @click="changerPa(paActuels(aventurier) + 1)"
          >
            +
          </button>
        </div>
        <span class="j-max">sur {{ paMax(aventurier) }}</span>
        <meter
          class="pa"
          :value="paActuels(aventurier)"
          :max="paMax(aventurier)"
        ></meter>
      </div>
      <div class="jauge">
        <span class="j-nom">Corruption</span>
        <div class="pas">
          <button
            type="button"
            aria-label="Retirer 1 point de Corruption"
            @click="changerCorruption(aventurier.etat.corruption - 1)"
          >
            −
          </button>
          <input
            :value="aventurier.etat.corruption"
            type="number"
            aria-label="Corruption"
            @change="changerCorruption(Number(($event.target as HTMLInputElement).value))"
          />
          <button
            type="button"
            aria-label="Ajouter 1 point de Corruption"
            @click="changerCorruption(aventurier.etat.corruption + 1)"
          >
            +
          </button>
        </div>
        <span
          class="stade"
          :class="stade.stade.toLowerCase()"
          >{{ stade.stade }}</span
        >
        <small class="j-effet">{{ stade.effet }}</small>
      </div>
      <div class="jauge">
        <span class="j-nom">Blessures</span>
        <div
          class="blessures"
          role="group"
          aria-label="Blessures"
        >
          <button
            v-for="n in BLESSURES_MAX"
            :key="n"
            type="button"
            :aria-pressed="aventurier.etat.blessures >= n"
            :aria-label="`${n} blessure${n > 1 ? 's' : ''}`"
            @click="basculerBlessure(n)"
          ></button>
        </div>
        <span class="j-max">{{ aventurier.etat.blessures }} sur {{ BLESSURES_MAX }}</span>
        <small
          v-if="aventurier.etat.blessures >= BLESSURES_MAX"
          class="j-effet"
          >Mort définitive. Pas de deuxième chance.</small
        >
      </div>
    </div>
    <div class="repos">
      <button
        type="button"
        class="btn-surface"
        @click="faireReposCourt"
      >
        Repos court <small>1d6 PV, 1d4 PA</small>
      </button>
      <button
        type="button"
        class="btn-surface"
        @click="faireReposLong"
      >
        Repos long <small>tout revient</small>
      </button>
    </div>
  </section>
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
  .jauges {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-3);
  }
  .jauge {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-2);
    padding: var(--spacing-4);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    text-align: center;
  }
  .j-nom {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
  .j-max {
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
  .j-effet {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  /* Barres aux couleurs du site (sinon vert et jaune du navigateur) */
  meter {
    width: 100%;
    height: 8px;
    background: var(--bg-surface-container-highest);
    border: 0;
    border-radius: var(--radius-xs);
  }
  meter::-webkit-meter-bar {
    background: var(--bg-surface-container-highest);
    border: 0;
    border-radius: var(--radius-xs);
  }
  meter::-webkit-meter-optimum-value {
    background: var(--color-success);
  }
  meter::-webkit-meter-suboptimum-value {
    background: var(--color-warning);
  }
  meter::-webkit-meter-even-less-good-value {
    background: var(--color-danger);
  }
  meter:-moz-meter-optimum::-moz-meter-bar {
    background: var(--color-success);
  }
  meter:-moz-meter-sub-optimum::-moz-meter-bar {
    background: var(--color-warning);
  }
  meter:-moz-meter-sub-sub-optimum::-moz-meter-bar {
    background: var(--color-danger);
  }
  meter.pa::-webkit-meter-optimum-value {
    background: var(--color-info);
  }
  meter.pa::-moz-meter-bar {
    background: var(--color-info);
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
  .pas button:hover {
    background: var(--state-hover-overlay);
  }
  .pas input {
    width: 4ch;
    min-height: 44px;
    background: transparent;
    border: 0;
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    text-align: center;
    -moz-appearance: textfield;
  }
  .pas input::-webkit-inner-spin-button {
    -webkit-appearance: none;
  }
  .stade {
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .stade.entaché {
    color: var(--color-warning-text);
  }
  .stade.sombre,
  .stade.perdu {
    color: var(--text-accent);
  }
  .blessures {
    display: flex;
    gap: var(--spacing-1);
  }
  .blessures button {
    width: 28px;
    height: 44px;
    padding: 0;
    background: transparent;
    border: 0;
    cursor: pointer;
  }
  .blessures button::before {
    content: '';
    display: block;
    width: 14px;
    height: 14px;
    margin: auto;
    border: 1px solid var(--color-primary);
    transform: rotate(45deg);
  }
  .blessures button[aria-pressed='true']::before {
    background: var(--color-primary);
  }
  .repos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .btn-surface {
    display: inline-flex;
    align-items: baseline;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .btn-surface:hover {
    background: var(--bg-surface-container-high);
    color: var(--text-link-hover);
  }
  .btn-surface small {
    color: var(--text-muted);
  }
</style>
