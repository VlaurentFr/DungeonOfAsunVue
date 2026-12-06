<script setup lang="ts">
  import { computed, ref } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import { LIBELLES, manqueDon, type Aventurier, type Cle } from '@/entities/aventurier'
  import { donsPermis } from '@/features/faire-evoluer-aventurier'

  // Le joueur ajoute et retire lui-même dons et handicaps ; les règles ne sont que des indications.
  // Les listes écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const texteDon = (nom: string) => CREATION.dons.liste.find((d) => d.nom === nom)?.texte
  const texteHandicap = (nom: string) => CREATION.handicaps.find((h) => h.nom === nom)?.texte
  const permis = computed(() => donsPermis(props.aventurier))
  const requis = (r: Partial<Record<Cle, number>> | null) =>
    Object.entries(r ?? {})
      .map(([c, v]) => `${LIBELLES[c as Cle]} ${v}`)
      .join(', ')
  const donsLibres = computed(() =>
    CREATION.dons.liste.filter((d) => !props.aventurier.dons.includes(d.nom))
  )
  const handicapsLibres = computed(() =>
    CREATION.handicaps.filter((h) => !props.aventurier.handicaps.includes(h.nom))
  )

  const don = ref('')
  const handicap = ref('')
  function ajouterDon() {
    if (!don.value) return
    props.aventurier.dons = [...props.aventurier.dons, don.value]
    don.value = ''
  }
  function ajouterHandicap() {
    if (!handicap.value) return
    props.aventurier.handicaps = [...props.aventurier.handicaps, handicap.value]
    handicap.value = ''
  }
  const retirerDon = (nom: string) =>
    (props.aventurier.dons = props.aventurier.dons.filter((d) => d !== nom))
  const retirerHandicap = (nom: string) =>
    (props.aventurier.handicaps = props.aventurier.handicaps.filter((h) => h !== nom))
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-dons"
  >
    <h2
      id="t-dons"
      class="orn-title"
    >
      Dons et handicaps
    </h2>
    <p class="indication">
      Selon les règles : <strong>{{ permis }} don{{ permis > 1 ? 's' : '' }}</strong> ({{
        CREATION.dons.initiaux
      }}
      de départ, +{{ CREATION.dons.par_handicap }} par handicap, +1 aux rangs
      {{ CREATION.dons.sans_handicap_aux_rangs.join(' et ') }}). Vous en avez
      {{ aventurier.dons.length }}.
    </p>

    <div class="groupe">
      <h3>Dons</h3>
      <ul class="liste">
        <li
          v-for="d in aventurier.dons"
          :key="d"
        >
          <div>
            <strong>{{ d }}</strong>
            <p>{{ texteDon(d) }}</p>
            <span
              v-if="manqueDon(aventurier, d).length"
              class="ecart"
              >Demande {{ manqueDon(aventurier, d).join(', ') }}.</span
            >
          </div>
          <button
            type="button"
            class="retirer"
            :aria-label="`Retirer le don ${d}`"
            @click="retirerDon(d)"
          >
            ×
          </button>
        </li>
        <li
          v-if="!aventurier.dons.length"
          class="vide"
        >
          Aucun don pour l’instant.
        </li>
      </ul>
      <form
        class="ajout"
        @submit.prevent="ajouterDon"
      >
        <select
          v-model="don"
          aria-label="Don à ajouter"
        >
          <option value="">Ajouter un don…</option>
          <option
            v-for="d in donsLibres"
            :key="d.nom"
            :value="d.nom"
          >
            {{ d.nom }}{{ d.requis ? ` (${requis(d.requis)})` : '' }}
          </option>
        </select>
        <button
          type="submit"
          :disabled="!don"
        >
          Ajouter
        </button>
      </form>
    </div>

    <div class="groupe">
      <h3>Handicaps</h3>
      <ul class="liste">
        <li
          v-for="h in aventurier.handicaps"
          :key="h"
          class="handicap"
        >
          <div>
            <strong>{{ h }}</strong>
            <p>{{ texteHandicap(h) }}</p>
          </div>
          <button
            type="button"
            class="retirer"
            :aria-label="`Retirer le handicap ${h}`"
            @click="retirerHandicap(h)"
          >
            ×
          </button>
        </li>
        <li
          v-if="!aventurier.handicaps.length"
          class="vide"
        >
          Aucun handicap.
        </li>
      </ul>
      <form
        class="ajout"
        @submit.prevent="ajouterHandicap"
      >
        <select
          v-model="handicap"
          aria-label="Handicap à ajouter"
        >
          <option value="">Ajouter un handicap…</option>
          <option
            v-for="h in handicapsLibres"
            :key="h.nom"
            :value="h.nom"
          >
            {{ h.nom }}
          </option>
        </select>
        <button
          type="submit"
          :disabled="!handicap"
        >
          Ajouter
        </button>
      </form>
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
  .groupe {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .groupe + .groupe {
    margin-top: var(--spacing-3);
  }
  .groupe h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .handicap strong {
    color: var(--text-accent);
  }
  .liste .vide {
    color: var(--text-muted);
    font-style: italic;
  }
  .ecart {
    display: block;
    margin-top: var(--spacing-1);
    color: var(--color-warning);
    font-size: var(--font-size-xs);
  }
  .retirer {
    flex: none;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .retirer:hover {
    border-color: var(--border-default);
    color: var(--text-accent);
  }
  .indication {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .indication strong {
    color: var(--text-accent);
    font-weight: var(--font-weight-semibold);
  }
  .ajout {
    display: flex;
    gap: var(--spacing-1);
  }
  .ajout select {
    flex: 1 1 0;
    min-width: 0;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
    /* les select du site sont en flex : sans ça, le texte colle en haut */
    align-items: center;
  }
  .ajout button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    white-space: nowrap;
    cursor: pointer;
  }
  .ajout :is(select, button):hover:not(:disabled) {
    border-color: var(--color-secondary-active);
  }
  .ajout button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  @media (max-width: 640px) {
    .ajout {
      flex-wrap: wrap;
    }
    .ajout select {
      flex-basis: 100%;
    }
  }
</style>
