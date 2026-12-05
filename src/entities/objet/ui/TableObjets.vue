<script setup lang="ts">
  // Une section du catalogue : tableau sur grand écran, fiches « libellé → valeur » sur téléphone.
  // Seuls le nom et le prix se trient (boutons dans l'en-tête).
  import { computed, ref } from 'vue'
  import type { TableObjets } from '../api/objets'
  import { colonnePrix, colonneRarete, trier, type Tri } from '../lib/objets'

  const props = defineProps<{ table: TableObjets; lignes: string[][] }>()

  // Colonnes de chiffres : alignées à droite, en chiffres tabulaires
  const NUMERIQUES = ['Prix', 'Dégâts de base', 'Protection (PR)', 'Malus DEX']
  const LARGEURS: Record<string, string> = {
    Prix: '6.5rem',
    Rareté: '8rem',
    'Dégâts de base': '9.5rem',
    Attribut: '6.5rem',
    'Protection (PR)': '8rem',
    'Malus DEX': '7rem'
  }

  const tri = ref<Tri | null>(null)
  const triables = computed(() => [0, colonnePrix(props.table)])
  const affichees = computed(() => trier(props.lignes, tri.value, props.table))
  const numerique = (j: number) => NUMERIQUES.includes(props.table.colonnes[j])
  const rarete = (v: string) => (v === 'Commun' ? 'commun' : v === 'Rare' ? 'rare' : 'tres-rare')
  const classeCellule = (j: number) =>
    j === 0
      ? 'c-nom'
      : j === colonnePrix(props.table)
        ? 'c-prix'
        : j === colonneRarete(props.table)
          ? 'c-rarete'
          : numerique(j)
            ? 'c-nombre'
            : 'c-texte'

  const trierPar = (j: number) => {
    const t = tri.value
    tri.value =
      t?.colonne === j && t.sens === 'asc'
        ? { colonne: j, sens: 'desc' }
        : { colonne: j, sens: 'asc' }
  }
  const ariaSort = (j: number) =>
    tri.value?.colonne === j ? (tri.value.sens === 'asc' ? 'ascending' : 'descending') : undefined
  const verbe = (j: number) =>
    tri.value?.colonne === j && tri.value.sens === 'asc' ? 'décroissant' : 'croissant'
</script>

<template>
  <p
    v-if="!table.lignes.length"
    class="vide"
  >
    Cette étagère est vide. Le marchand est parti chercher du stock.
  </p>
  <table
    v-else
    class="catalogue"
  >
    <thead>
      <tr>
        <th
          v-for="(colonne, j) in table.colonnes"
          :key="colonne"
          scope="col"
          :class="[classeCellule(j), { triable: triables.includes(j) }]"
          :style="{ width: LARGEURS[colonne] ?? (j === 0 ? '24%' : undefined) }"
          :aria-sort="triables.includes(j) ? ariaSort(j) ?? 'none' : undefined"
        >
          <button
            v-if="triables.includes(j)"
            type="button"
            class="tri"
            :aria-label="`Trier par ${colonne.toLowerCase()}, ordre ${verbe(j)}`"
            @click="trierPar(j)"
          >
            {{ colonne }}
            <!-- Deux pointes : celle du sens actif s'allume -->
            <svg
              class="sens"
              viewBox="0 0 10 14"
              width="10"
              height="14"
              aria-hidden="true"
            >
              <path
                d="M5 1 9 6H1z"
                :class="{ on: tri?.colonne === j && tri.sens === 'asc' }"
              />
              <path
                d="M5 13 1 8h8z"
                :class="{ on: tri?.colonne === j && tri.sens === 'desc' }"
              />
            </svg>
          </button>
          <template v-else>{{ colonne }}</template>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="ligne in affichees"
        :key="ligne[0]"
      >
        <template
          v-for="(cellule, j) in ligne"
          :key="j"
        >
          <th
            v-if="j === 0"
            scope="row"
            class="c-nom"
          >
            {{ cellule }}
          </th>
          <td
            v-else
            :class="classeCellule(j)"
            :data-label="table.colonnes[j]"
          >
            <span
              v-if="j === colonneRarete(table)"
              class="pastille"
              :class="rarete(cellule)"
              >{{ cellule }}</span
            >
            <template v-else>{{ cellule || '—' }}</template>
          </td>
        </template>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
  .catalogue {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  /* Neutralise le cadre et les filets du tableau global (base.css) */
  .catalogue,
  .catalogue tr,
  .catalogue th,
  .catalogue td {
    border: none;
    border-radius: 0;
    margin: 0;
    height: auto;
    overflow: visible;
  }
  .catalogue tr {
    padding: 0;
  }
  thead {
    background: transparent !important;
  }
  th,
  td {
    padding: var(--spacing-3);
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  /* En-têtes : même style que les tableaux des Règles (Cinzel cuivré), une seule ligne,
     centrés verticalement ; les classes de cellule (nom, nombre) ne s'y appliquent pas */
  thead th,
  thead th.c-nom,
  thead th.c-nombre {
    height: 48px;
    padding: 0 var(--spacing-3);
    vertical-align: middle;
    white-space: nowrap;
    overflow-wrap: normal;
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: none;
    background: var(--bg-surface-container-high);
  }
  tbody tr:nth-child(odd) {
    background: var(--bg-surface-container);
  }
  tbody tr:nth-child(even) {
    background: var(--bg-surface-container-low);
  }
  tbody th {
    font-weight: var(--font-weight-normal);
  }
  /* Un nom d'objet est un nom : Cinzel */
  .c-nom {
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .c-prix,
  .c-nombre {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .c-prix {
    white-space: nowrap;
  }
  .c-nombre {
    color: var(--text-accent);
  }
  thead .c-prix,
  thead .c-nombre {
    text-align: right;
  }
  .tri {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-2);
    margin: 0 calc(var(--spacing-2) * -1);
    background: transparent;
    border: none;
    border-radius: var(--radius-sm);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .tri:hover {
    background: var(--state-hover-overlay);
  }
  .tri:focus-visible {
    outline: var(--state-focus-ring-width) solid var(--state-focus-ring);
    outline-offset: 2px;
  }
  .sens {
    flex: none;
    color: var(--text-link);
  }
  .sens path {
    fill: currentColor;
    opacity: 0.35;
  }
  .sens path.on {
    opacity: 1;
  }

  .pastille {
    display: inline-block;
    padding: 0 var(--spacing-3);
    border-radius: var(--radius-full);
    white-space: nowrap;
    font-size: var(--font-size-base);
    background: var(--bg-surface-container-highest);
    color: var(--text-secondary);
  }
  .pastille.rare {
    background: var(--color-secondary-container);
    color: var(--color-on-secondary-container);
  }
  .pastille.tres-rare {
    background: var(--color-primary-container);
    color: var(--color-on-primary-container);
  }
  .vide {
    margin: 0;
    padding: var(--spacing-4);
    color: var(--text-secondary);
    font-style: italic;
  }

  /* Téléphone : chaque ligne devient une fiche, nom et prix en tête, le reste en « libellé → valeur » */
  @media (max-width: 600px) {
    .catalogue,
    tbody {
      display: block;
    }
    thead {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--spacing-2);
      padding-bottom: var(--spacing-2);
    }
    thead tr {
      display: contents;
    }
    thead th,
    thead th.c-nom,
    thead th.c-nombre {
      display: none;
      width: auto !important;
      height: auto;
      background: none;
      padding: 0;
    }
    thead th.triable {
      display: block;
    }
    .catalogue tbody tr {
      display: grid;
      grid-template-columns: 1fr auto;
      column-gap: var(--spacing-3);
      padding: var(--spacing-3);
      margin-bottom: var(--spacing-2);
      border-radius: var(--radius-md);
    }
    tbody th,
    tbody td {
      display: block;
      padding: var(--spacing-1) 0;
      grid-column: 1 / -1;
      text-align: left;
    }
    tbody th.c-nom {
      grid-column: 1;
      grid-row: 1;
      font-size: var(--font-size-lg);
    }
    tbody td.c-prix {
      grid-column: 2;
      grid-row: 1;
      text-align: right;
    }
    tbody td:not(.c-prix)::before {
      content: attr(data-label) ' : ';
      color: var(--text-secondary);
      font-variant-numeric: normal;
    }
    td.c-nombre {
      text-align: left;
    }
  }
</style>
