<script setup lang="ts">
  // Roue de voies : un anneau par palier, une part par voie (élémentaires, occultes…).
  import { computed, ref } from 'vue'
  import SORTS from '@/data/rules/spellsAndAbilities.json'
  import {
    ANNEAUX,
    TAILLE_ROUE,
    ancetres,
    angleVoie,
    couleurVoie,
    etatSort,
    largeurPart,
    placerRoue,
    polaire,
    type Roue,
    type Sort
  } from '../lib/arbre-sorts'
  import IconeVoie from './IconeVoie.vue'

  const props = defineProps<{
    roue: Roue
    appris: string[]
    correspond: (s: Sort) => boolean
  }>()
  const emit = defineEmits<{ ouvrir: [sort: Sort, event: Event]; apprendre: [sort: Sort] }>()

  // La roue ne change pas pendant la vie du composant : calculée une fois
  const SORTS_ROUE = SORTS.filter((s) => props.roue.voies.includes(s.subCategory))
  const { pos, aretes } = placerRoue(SORTS_ROUE, props.roue)
  const pct = (v: number) => `${(v / TAILLE_ROUE) * 100}%`

  const DEMI = largeurPart(props.roue) / 2
  const pt = (r: number, a: number) => {
    const p = polaire(r, a)
    return `${p.x} ${p.y}`
  }
  const parts = props.roue.voies.map((v) => {
    const a = angleVoie(props.roue, v)
    return {
      voie: v,
      nom: props.roue.courts?.[v] ?? v,
      primaire: props.roue.primaires.includes(v),
      teinte: (props.roue.fonds ?? props.roue.primaires).includes(v),
      fond: `M${pt(50, a - DEMI)} L${pt(372, a - DEMI)} A372 372 0 0 1 ${pt(372, a + DEMI)} L${pt(
        50,
        a + DEMI
      )} A50 50 0 0 0 ${pt(50, a - DEMI)}Z`,
      bord: { a: polaire(50, a + DEMI), b: polaire(372, a + DEMI) },
      etiquette: polaire(392, a)
    }
  })
  // Numéros des paliers, sur la séparation entre la première et la deuxième part
  const angleReperes = angleVoie(props.roue, props.roue.voies[0]) + DEMI
  const reperes = ANNEAUX.slice(1).map((r, i) => ({ r, n: i + 1, ...polaire(r, angleReperes) }))

  // Sort survolé ou focalisé : nom en bulle et chemin de prérequis surligné
  const survole = ref<Sort | null>(null)
  const chemin = computed(() => ancetres(survole.value))
  const bulle = computed(() => survole.value && pos.get(survole.value.id)!)
</script>

<template>
  <div class="roue">
    <svg
      :viewBox="`0 0 ${TAILLE_ROUE} ${TAILLE_ROUE}`"
      aria-hidden="true"
    >
      <g
        v-for="p in parts"
        :key="p.voie"
      >
        <path
          v-if="p.teinte"
          :d="p.fond"
          :fill="couleurVoie(p.voie)"
          class="part"
        />
        <line
          :x1="p.bord.a.x"
          :y1="p.bord.a.y"
          :x2="p.bord.b.x"
          :y2="p.bord.b.y"
          class="separation"
        />
        <text
          :x="p.etiquette.x"
          :y="p.etiquette.y"
          class="nom-voie"
          :class="{ primaire: p.primaire }"
          :fill="couleurVoie(p.voie)"
        >
          {{ p.nom }}
        </text>
      </g>
      <g
        v-for="a in reperes"
        :key="a.r"
      >
        <circle
          :cx="TAILLE_ROUE / 2"
          :cy="TAILLE_ROUE / 2"
          :r="a.r"
          class="anneau"
          :class="{ apex: a.n === 4 }"
        />
        <text
          :x="a.x"
          :y="a.y"
          class="palier"
        >
          {{ a.n }}
        </text>
      </g>
      <circle
        :cx="TAILLE_ROUE / 2"
        :cy="TAILLE_ROUE / 2"
        r="34"
        class="coeur"
      />
      <path
        v-for="ar in aretes"
        :key="ar.de + ar.vers"
        :d="ar.d"
        class="lien"
        :class="{
          vif: appris.includes(ar.de),
          chemin: chemin.has(ar.de) && chemin.has(ar.vers)
        }"
      />
    </svg>

    <button
      v-for="s in SORTS_ROUE"
      :key="s.id"
      type="button"
      class="noeud"
      :class="[
        etatSort(s, appris),
        {
          apex: s.tier === 4,
          'hors-filtre': !props.correspond(s),
          'sur-chemin': chemin.has(s.id)
        }
      ]"
      :style="{
        left: pct(pos.get(s.id)!.x),
        top: pct(pos.get(s.id)!.y),
        color: couleurVoie(s.subCategory)
      }"
      :aria-label="`${s.name}, ${s.subCategory}, ${s.tierLabel}`"
      @mouseenter="survole = s"
      @mouseleave="survole = null"
      @focus="survole = s"
      @blur="survole = null"
      @click="emit('ouvrir', s, $event)"
      @dblclick="emit('apprendre', s)"
    >
      <IconeVoie :voie="s.subCategory" />
    </button>

    <div
      v-if="survole && bulle"
      class="bulle"
      :class="{ dessus: bulle.y < TAILLE_ROUE / 2 }"
      :style="{ left: pct(bulle.x), top: pct(bulle.y) }"
      aria-hidden="true"
    >
      <strong>{{ survole.name }}</strong>
      <span>{{ survole.subCategory }} · {{ survole.tierLabel }} · {{ survole.cost }}</span>
      <em v-if="survole.req !== 'Aucun'">Requiert {{ survole.req }}</em>
    </div>
  </div>
</template>

<style scoped>
  .roue {
    position: relative;
    width: 100%;
    max-width: 860px;
    aspect-ratio: 1;
    margin-inline: auto;
  }
  .roue > svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  .part {
    opacity: 0.05;
  }
  .separation {
    stroke: var(--palette-charcoal-800);
  }
  .nom-voie {
    font: 600 12px var(--font-family-heading);
    font-variant: small-caps;
    letter-spacing: 0.1em;
    text-anchor: middle;
    dominant-baseline: middle;
  }
  .nom-voie.primaire {
    font-size: 16px;
  }
  .anneau {
    fill: none;
    stroke: var(--palette-charcoal-750);
    stroke-dasharray: 2 5;
  }
  .anneau.apex {
    stroke: var(--palette-copper-950);
    stroke-dasharray: none;
  }
  .palier {
    font: 600 11px var(--font-family-heading);
    fill: var(--color-secondary-active);
    text-anchor: middle;
    dominant-baseline: middle;
    paint-order: stroke;
    stroke: var(--bg-surface);
    stroke-width: 6;
  }
  .coeur {
    fill: var(--bg-surface);
    stroke: var(--color-secondary-active);
  }
  .lien {
    fill: none;
    stroke: var(--palette-charcoal-750);
    stroke-width: 1.5;
  }
  .lien.vif {
    stroke: var(--color-secondary-active);
    stroke-width: 2;
  }
  .lien.chemin {
    stroke: var(--color-primary-hover);
    stroke-width: 2.6;
  }

  .noeud {
    position: absolute;
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    padding: 0;
    background: var(--bg-surface-container);
    border: 1.5px solid currentColor;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    cursor: pointer;
    transition: opacity 0.15s;
  }
  .noeud.verrou {
    border-color: var(--palette-charcoal-750);
    opacity: 0.45;
  }
  .noeud.accessible {
    box-shadow:
      0 0 0 3px var(--bg-surface),
      0 0 0 4px var(--palette-copper-400),
      0 0 14px rgb(221 184 142 / 30%);
  }
  .noeud.appris {
    background: radial-gradient(
      circle at 35% 30%,
      var(--palette-crimson-900),
      var(--palette-crimson-950)
    );
    border-color: var(--color-primary-hover);
    color: var(--text-primary) !important;
  }
  .noeud.apex:not(.accessible) {
    box-shadow:
      0 0 0 2px var(--bg-surface),
      0 0 0 3.5px var(--palette-warning);
  }
  .noeud.hors-filtre {
    opacity: 0.15;
  }
  .noeud.sur-chemin {
    opacity: 1;
  }
  .noeud:focus-visible {
    outline: 2px solid var(--palette-copper-400);
    outline-offset: 4px;
  }

  .bulle {
    position: absolute;
    z-index: 2;
    display: flex;
    flex-direction: column;
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--bg-surface);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    box-shadow: 0 10px 30px rgb(0 0 0 / 60%);
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
    white-space: nowrap;
    transform: translate(-50%, 26px);
    pointer-events: none;
  }
  .bulle.dessus {
    transform: translate(-50%, calc(-100% - 26px));
  }
  .bulle strong {
    color: var(--text-primary);
    font: 600 var(--font-size-sm) var(--font-family-heading);
    font-variant: small-caps;
  }
  .bulle em {
    color: var(--text-link);
    font-style: normal;
  }
</style>
