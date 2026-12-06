<script setup lang="ts">
  import { computed, ref } from 'vue'
  import SORTS from '@/data/rules/spellsAndAbilities.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import { LIBELLES, type Aventurier, type Cle } from '@/entities/aventurier'
  import {
    nomsCapacites,
    pointsCapacitesRestants,
    prerequisRemplis
  } from '@/features/faire-evoluer-aventurier'

  const props = defineProps<{
    aventurier: Aventurier
    apprendre: (id: string) => void
    oublier: (id: string) => void
  }>()

  const ATTR_ECOLE = ECOLES.martial as Record<string, Cle>
  const jet = (s: (typeof SORTS)[number]) =>
    LIBELLES[s.category === 'Compétence Martiale' ? ATTR_ECOLE[s.subCategory] ?? 'for' : 'int']
  const capacites = computed(() =>
    props.aventurier.capacites.map((id) => SORTS.find((s) => s.id === id)).filter((s) => !!s)
  )

  const restants = computed(() => pointsCapacitesRestants(props.aventurier))
  // Tout reste apprenable : un prérequis manquant est seulement signalé (le joueur tient sa fiche)
  const groupes = computed(() => {
    const connues = nomsCapacites(props.aventurier)
    const libres = SORTS.filter((s) => !props.aventurier.capacites.includes(s.id))
    return [...new Set(libres.map((s) => s.category))].map((cat) => ({
      nom: cat === 'elemental' ? 'Magie élémentaire' : cat,
      sorts: libres
        .filter((s) => s.category === cat)
        .map((s) => ({
          id: s.id,
          libelle:
            `${s.name} · ${s.tierLabel}` +
            (prerequisRemplis(s.req, connues) ? '' : ` (demande ${s.req})`)
        }))
    }))
  })
  const choix = ref('')
  function ajouter() {
    if (!choix.value) return
    props.apprendre(choix.value)
    choix.value = ''
  }
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-cap"
  >
    <h2
      id="t-cap"
      class="orn-title"
    >
      Sorts et compétences
    </h2>
    <ul class="liste">
      <li
        v-for="c in capacites"
        :key="c!.id"
      >
        <div>
          <strong>{{ c!.name }}</strong
          >{{ ' ' }}<small>{{ c!.cost }} · {{ c!.range }} · jet sur {{ jet(c!) }}</small>
          <p>{{ c!.desc }}</p>
        </div>
        <button
          type="button"
          class="retirer"
          :aria-label="`Oublier ${c!.name}`"
          @click="oublier(c!.id)"
        >
          ×
        </button>
      </li>
      <li
        v-if="!capacites.length"
        class="vide"
      >
        Aucune pour l’instant.
      </li>
    </ul>
    <p
      v-if="restants.pc > 0 || restants.pm > 0"
      class="indication"
    >
      Selon les règles, à placer :
      <strong v-if="restants.pc > 0"
        >{{ restants.pc }} point{{ restants.pc > 1 ? 's' : '' }} de compétence</strong
      ><template v-if="restants.pc > 0 && restants.pm > 0"> et </template
      ><strong v-if="restants.pm > 0"
        >{{ restants.pm }} point{{ restants.pm > 1 ? 's' : '' }} de magie</strong
      >.
    </p>
    <form
      class="ajout"
      @submit.prevent="ajouter"
    >
      <select
        v-model="choix"
        aria-label="Sort ou compétence à apprendre"
      >
        <option value="">Choisir un sort ou une compétence…</option>
        <optgroup
          v-for="g in groupes"
          :key="g.nom"
          :label="g.nom"
        >
          <option
            v-for="s in g.sorts"
            :key="s.id"
            :value="s.id"
          >
            {{ s.libelle }}
          </option>
        </optgroup>
      </select>
      <button
        type="submit"
        :disabled="!choix"
      >
        Apprendre
      </button>
    </form>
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
  .liste small {
    color: var(--text-muted);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .vide {
    color: var(--text-muted);
    font-style: italic;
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
