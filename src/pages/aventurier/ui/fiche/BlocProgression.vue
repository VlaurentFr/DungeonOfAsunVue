<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { toast } from 'vue3-toastify'
  import CREATION from '@/data/rules/creation.json'
  import { manqueDon, rangPourXp, type Aventurier } from '@/entities/aventurier'
  import {
    capacitesAccessibles,
    donsPermis,
    pointsCapacitesRestants,
    pointsLibresRestants
  } from '@/features/faire-evoluer-aventurier'
  import { fr } from '../../lib/format-nombre'

  const props = defineProps<{
    aventurier: Aventurier
    changerXp: (m: string, v: number) => void
    apprendre: (id: string) => void
    ajouterDon: (nom: string) => void
  }>()

  // Dans le script plutôt que dans le template : Prettier y casse « ([…] as const) »
  const TYPES_CAPACITE = ['pc', 'pm'] as const
  const ajoutXp = ref<Record<string, number | null>>({})
  function ajouterXp(m: string) {
    const n = Number(ajoutXp.value[m]) || 0
    if (!n) return
    const avant = rangPourXp(props.aventurier.maitrises[m]).rang
    props.changerXp(m, props.aventurier.maitrises[m] + n)
    ajoutXp.value[m] = null
    const apres = rangPourXp(props.aventurier.maitrises[m]).rang
    if (apres !== avant) toast.success(`${m} passe au rang ${apres}.`)
  }
  const libres = computed(() => pointsLibresRestants(props.aventurier))
  const restantsCapacites = computed(() => pointsCapacitesRestants(props.aventurier))
  const donsRestants = computed(() => donsPermis(props.aventurier) - props.aventurier.dons.length)
  const aDepenser = computed(
    () =>
      libres.value > 0 ||
      donsRestants.value > 0 ||
      restantsCapacites.value.pc > 0 ||
      restantsCapacites.value.pm > 0
  )
  const donsProposables = computed(() =>
    CREATION.dons.liste.filter(
      (d) => !props.aventurier.dons.includes(d.nom) && !manqueDon(props.aventurier, d.nom).length
    )
  )
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-prog"
  >
    <h2
      id="t-prog"
      class="orn-title"
    >
      Progression
    </h2>
    <p class="aide">
      L’XP gagnée se place aussitôt dans les maîtrises de votre choix. Le rang du personnage suit
      l’XP totale.
    </p>
    <ul class="maitrises">
      <li
        v-for="m in CREATION.maitrises.liste"
        :key="m"
      >
        <span class="m-nom"
          ><strong>{{ m }}</strong
          >{{ ' ' }}<span class="rang">{{ rangPourXp(aventurier.maitrises[m]).rang }}</span></span
        >
        <span class="m-xp">{{ fr(aventurier.maitrises[m]) }} XP</span>
        <form
          class="m-ajout"
          @submit.prevent="ajouterXp(m)"
        >
          <input
            v-model.number="ajoutXp[m]"
            type="number"
            step="100"
            placeholder="+ XP"
            :aria-label="`XP à ajouter en ${m}`"
          />
          <button
            type="submit"
            :aria-label="`Ajouter l’XP en ${m}`"
          >
            Ajouter
          </button>
        </form>
      </li>
    </ul>

    <div
      v-if="aDepenser"
      class="a-depenser"
      role="status"
    >
      <h3>À dépenser</h3>
      <p v-if="libres > 0">
        {{ libres }} point{{ libres > 1 ? 's' : '' }} d’attribut libre{{ libres > 1 ? 's' : '' }} :
        utilisez le +1 sur la carte Attributs.
      </p>
      <template v-if="donsRestants > 0">
        <p>{{ donsRestants }} don{{ donsRestants > 1 ? 's' : '' }} à choisir :</p>
        <div class="puces">
          <button
            v-for="d in donsProposables"
            :key="d.nom"
            type="button"
            class="puce"
            :title="d.texte"
            @click="ajouterDon(d.nom)"
          >
            {{ d.nom }}
          </button>
        </div>
      </template>
      <template
        v-for="type in TYPES_CAPACITE"
        :key="type"
      >
        <template v-if="restantsCapacites[type] > 0">
          <p>
            {{ restantsCapacites[type] }} point{{ restantsCapacites[type] > 1 ? 's' : '' }} de
            {{ type === 'pc' ? 'compétence' : 'magie' }} :
          </p>
          <div class="puces">
            <button
              v-for="s in capacitesAccessibles(aventurier, type)"
              :key="s.id"
              type="button"
              class="puce"
              :title="s.desc"
              @click="apprendre(s.id)"
            >
              {{ s.name }} <small>{{ s.subCategory }} · {{ s.tierLabel }}</small>
            </button>
          </div>
        </template>
      </template>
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
  .carte h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  .aide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .maitrises {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .maitrises li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-1) 0;
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .m-nom strong {
    color: var(--text-primary);
  }
  .rang {
    margin-left: var(--spacing-1);
    color: var(--text-link);
    font-family: var(--font-family-heading);
  }
  .m-xp {
    color: var(--text-secondary);
    white-space: nowrap;
  }
  .m-ajout {
    display: flex;
    gap: var(--spacing-1);
  }
  .m-ajout input {
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
  }
  .m-ajout input {
    width: 7rem;
  }
  .m-ajout button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .a-depenser {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    padding: var(--spacing-4);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
  }
  .a-depenser p {
    margin: 0;
    color: var(--text-secondary);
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

  @media (max-width: 640px) {
    .maitrises li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .m-ajout {
      grid-column: 1 / -1;
    }
    .m-ajout input {
      flex: 1;
    }
  }
</style>
