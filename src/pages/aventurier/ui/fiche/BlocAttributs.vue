<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    CLES,
    LIBELLES,
    attributsFinaux,
    bonusSang,
    maitrisesActives,
    prMax,
    rangPersonnage,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'
  import { peutMonter } from '@/features/faire-evoluer-aventurier'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const f = computed(() => attributsFinaux(props.aventurier))
  const sang = computed(() => bonusSang(props.aventurier))
  const ATTR_MAITRISE = CREATION.maitrises.attribut as Record<string, Cle>
  // Le joueur règle la base lui-même ; les bornes évitent seulement une valeur absurde
  const changerBase = (c: Cle, pas: number) =>
    (props.aventurier.attributs[c] = Math.max(0, Math.min(20, props.aventurier.attributs[c] + pas)))
  const esquive = computed(() => CREATION.esquive.find((e) => f.value.agi >= e.dex_min)?.malus ?? 0)
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-attr"
  >
    <h2
      id="t-attr"
      class="orn-title"
    >
      Attributs
    </h2>
    <p class="aide">
      Réglez la valeur de base avec − et +. Le total ajoute le bonus de sang et les points de rang.
    </p>
    <dl class="attributs">
      <div
        v-for="c in CLES"
        :key="c"
      >
        <dt>{{ LIBELLES[c] }}</dt>
        <dd>{{ f[c] }}</dd>
        <span
          class="base"
          role="group"
          :aria-label="`${LIBELLES[c]} de base`"
        >
          <button
            type="button"
            :aria-label="`${LIBELLES[c]} de base −1`"
            @click="changerBase(c, -1)"
          >
            −
          </button>
          <span>{{ aventurier.attributs[c] }}</span>
          <button
            type="button"
            :aria-label="`${LIBELLES[c]} de base +1`"
            @click="changerBase(c, 1)"
          >
            +
          </button>
        </span>
        <small v-if="sang[c] || aventurier.pointsLibres[c]"
          ><template v-if="sang[c]">+{{ sang[c] }} Sang</template
          ><template v-if="aventurier.pointsLibres[c]">
            +{{ aventurier.pointsLibres[c] }} rang</template
          ></small
        >
        <button
          v-if="peutMonter(aventurier, c)"
          type="button"
          class="monter"
          :aria-label="`Placer un point de rang en ${LIBELLES[c]}`"
          @click="aventurier.pointsLibres[c]++"
        >
          +1 rang
        </button>
      </div>
    </dl>
    <dl class="combat">
      <div>
        <dt>Esquive</dt>
        <dd>{{ esquive }} au seuil des attaquants</dd>
      </div>
      <div>
        <dt>PR maximale</dt>
        <dd>{{ prMax(aventurier) }} (rang {{ rangPersonnage(aventurier).rang }})</dd>
      </div>
      <div
        v-for="m in maitrisesActives(aventurier)"
        :key="m.nom"
      >
        <dt>{{ m.nom }} {{ m.rang }}</dt>
        <dd>
          d20 ≤ {{ f[ATTR_MAITRISE[m.nom] ?? 'for'] + m.touche
          }}<template v-if="m.de"> · dégâts +{{ m.de }}</template>
        </dd>
      </div>
    </dl>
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
  .attributs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--spacing-2);
    margin: 0;
  }
  .attributs > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-2);
    padding: var(--spacing-2);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  .attributs dt {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .attributs dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .attributs small {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    text-align: center;
  }
  .aide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .base {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .base button {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    cursor: pointer;
  }
  .base button:hover {
    background: var(--state-hover-overlay);
  }
  .base span {
    min-width: 2ch;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  .monter {
    min-height: 32px;
    padding: 0 var(--spacing-2);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .combat {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .combat > div {
    display: flex;
    justify-content: space-between;
    gap: var(--spacing-3);
    padding: var(--spacing-1) 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .combat dt {
    color: var(--text-muted);
  }
  .combat dd {
    margin: 0;
    color: var(--text-primary);
    text-align: right;
  }
</style>
