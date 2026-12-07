<script setup lang="ts">
  // Arbre de prérequis d'une voie : colonnes par palier, renvois vers les autres voies.
  import { computed, ref } from 'vue'
  import { NOEUD, ancetres, couleurVoie, etatSort, placerVoie, type Sort } from '../lib/arbre-sorts'
  import IconeVoie from './IconeVoie.vue'

  const props = defineProps<{
    voie: string
    etiquette: string
    appris: string[]
    correspond: (s: Sort) => boolean
  }>()
  const emit = defineEmits<{
    ouvrir: [sort: Sort, event: Event]
    apprendre: [sort: Sort]
    aller: [voie: string]
  }>()

  const arbre = computed(() => placerVoie(props.voie))
  const survole = ref<Sort | null>(null)
  const chemin = computed(() => ancetres(survole.value))

  // Les renvois « Mène aussi à » font défiler jusqu'à l'arbre de la voie visée, s'il est affiché ;
  // sinon le parent peut l'afficher (événement aller)
  function allerA(voie: string) {
    emit('aller', voie)
    document
      .getElementById(`arbre-${encodeURIComponent(voie)}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
</script>

<template>
  <div
    :id="`arbre-${encodeURIComponent(voie)}`"
    class="arbre"
  >
    <div class="arbre-tete">
      <span
        class="arbre-icone"
        :style="{ color: couleurVoie(voie) }"
        ><IconeVoie
          :voie="voie"
          :taille="20"
      /></span>
      <div>
        <span class="arbre-eyebrow">{{ etiquette }}</span>
        <h4 class="arbre-titre">{{ voie }}</h4>
      </div>
    </div>

    <div class="defile">
      <div
        class="paliers"
        aria-hidden="true"
      >
        <span
          v-for="n in 4"
          :key="n"
          :class="{ apex: n === 4 }"
          >Niveau {{ n }}</span
        >
      </div>
      <div
        class="graphe"
        :style="{ width: `${arbre.largeur}px`, height: `${arbre.hauteur}px` }"
      >
        <svg
          :width="arbre.largeur"
          :height="arbre.hauteur"
          aria-hidden="true"
        >
          <path
            v-for="ar in arbre.aretes"
            :key="ar.de + ar.vers"
            :d="ar.d"
            :class="{
              renvoi: ar.renvoi,
              vif: appris.includes(ar.de),
              chemin: chemin.has(ar.de) && chemin.has(ar.vers)
            }"
          />
        </svg>
        <button
          v-for="n in arbre.noeuds"
          :key="n.sort.id"
          type="button"
          class="noeud"
          :class="[
            n.renvoi ? 'renvoi' : etatSort(n.sort, appris),
            {
              apex: n.sort.tier === 4,
              'hors-filtre': !n.renvoi && !props.correspond(n.sort)
            }
          ]"
          :style="{
            left: `${n.x}px`,
            top: `${n.y}px`,
            width: `${NOEUD.l}px`,
            height: `${NOEUD.h}px`
          }"
          @mouseenter="survole = n.sort"
          @mouseleave="survole = null"
          @focus="survole = n.sort"
          @blur="survole = null"
          @click="emit('ouvrir', n.sort, $event)"
          @dblclick="emit('apprendre', n.sort)"
        >
          <span
            class="noeud-icone"
            :style="{ color: couleurVoie(n.sort.subCategory) }"
            ><IconeVoie
              :voie="n.sort.subCategory"
              :taille="16"
          /></span>
          <span class="noeud-texte">
            <span class="noeud-nom">{{ n.sort.name }}</span>
            <span class="noeud-meta">{{
              n.renvoi ? `↗ ${n.sort.subCategory}` : n.sort.cost
            }}</span>
          </span>
        </button>
      </div>
    </div>

    <div
      v-if="arbre.sortants.length"
      class="sortants"
    >
      <span class="sortants-titre">Mène aussi à</span>
      <button
        v-for="s in arbre.sortants"
        :key="s.id"
        type="button"
        class="sortant"
        :style="{ color: couleurVoie(s.subCategory) }"
        @click="allerA(s.subCategory)"
      >
        <IconeVoie
          :voie="s.subCategory"
          :taille="14"
        />
        <span>{{ s.name }}</span>
        <small>{{ s.subCategory }}</small>
      </button>
    </div>
  </div>
</template>

<style scoped>
  .arbre {
    padding: var(--spacing-5) 0;
    border-top: 1px solid var(--divider-color);
    scroll-margin-top: var(--spacing-16, 4rem);
  }
  .arbre-tete {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin-bottom: var(--spacing-3);
  }
  .arbre-icone {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border: 1.5px solid currentColor;
    border-radius: 50%;
  }
  .arbre-eyebrow {
    color: var(--text-muted);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .arbre-titre {
    margin: 0;
    color: var(--text-primary);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    font-variant: small-caps;
    letter-spacing: 0.04em;
  }
  .defile {
    overflow-x: auto;
    padding-bottom: var(--spacing-2);
  }
  .paliers {
    display: grid;
    grid-template-columns: repeat(4, 210px);
    margin-bottom: var(--spacing-2);
    color: var(--text-link);
    font: 600 var(--font-size-xs) var(--font-family-heading);
    font-variant: small-caps;
    letter-spacing: 0.12em;
  }
  .paliers span {
    width: 180px;
    padding-top: var(--spacing-1);
    border-top: 1px solid var(--color-secondary-active);
    text-align: center;
  }
  .paliers .apex {
    border-color: var(--palette-warning);
    color: var(--palette-warning-light);
  }
  .graphe {
    position: relative;
  }
  .graphe > svg {
    position: absolute;
    inset: 0;
    overflow: visible;
  }
  path {
    fill: none;
    stroke: var(--palette-charcoal-750);
    stroke-width: 1.5;
  }
  path.vif {
    stroke: var(--color-secondary-active);
    stroke-width: 2;
  }
  path.renvoi {
    stroke-dasharray: 4 4;
  }
  path.chemin {
    stroke: var(--color-primary-hover);
    stroke-width: 2.5;
  }

  .noeud {
    position: absolute;
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    text-align: left;
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .noeud:hover {
    border-color: var(--color-secondary-hover);
  }
  .noeud:focus-visible {
    outline: 2px solid var(--palette-copper-400);
    outline-offset: 3px;
  }
  .noeud-icone {
    display: grid;
    flex: none;
  }
  .noeud-texte {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .noeud-nom {
    overflow: hidden;
    font: 600 var(--font-size-sm) / 1.2 var(--font-family-heading);
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .noeud-meta {
    color: var(--text-subtle);
    font-size: var(--font-size-xs);
  }
  .noeud.verrou {
    opacity: 0.55;
  }
  .noeud.accessible {
    border-color: var(--color-secondary);
    box-shadow: 0 0 12px rgb(185 133 90 / 15%);
  }
  .noeud.appris {
    background: linear-gradient(90deg, var(--palette-crimson-950), var(--color-danger-container));
    border-color: var(--color-primary);
  }
  .noeud.apex {
    border-style: double;
    border-width: 3px;
  }
  .noeud.renvoi {
    background: transparent;
    border: 1px dashed var(--border-default);
  }
  .noeud.renvoi .noeud-nom {
    color: var(--text-secondary);
  }
  .noeud.renvoi .noeud-meta {
    color: var(--text-link);
  }
  .noeud.hors-filtre {
    opacity: 0.2;
  }

  .sortants {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    margin-top: var(--spacing-3);
  }
  .sortants-titre {
    margin-right: var(--spacing-1);
    color: var(--text-subtle);
    font-size: var(--font-size-xs);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .sortant {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    min-height: 32px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-subtle);
    border-radius: 999px;
    cursor: pointer;
  }
  .sortant:hover {
    border-color: var(--color-secondary-hover);
  }
  .sortant span {
    color: var(--text-primary);
    font-size: var(--font-size-xs);
  }
  .sortant small {
    color: var(--text-subtle);
    font-size: var(--font-size-xs);
  }
</style>
