<script setup lang="ts">
  // PR efficace maximale selon le rang du personnage (3 + palier), en tableau plutôt qu'en prose.
  // Partagé par Combat, Fiche récap et Équipement.
  const PALIERS = [
    { rang: 'E à C', pr: 3 },
    { rang: 'B', pr: 4 },
    { rang: 'A', pr: 5 },
    { rang: 'S', pr: 6 },
    { rang: 'M', pr: 7 },
    { rang: 'H', pr: 8 }
  ]
</script>

<template>
  <div class="table-responsive">
    <table class="data-table table-pr">
      <caption class="sr-only">
        PR efficace maximale selon le rang du personnage
      </caption>
      <thead>
        <tr>
          <th scope="row">Rang</th>
          <th
            v-for="p in PALIERS"
            :key="p.rang"
            scope="col"
          >
            {{ p.rang }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">PR max</th>
          <td
            v-for="p in PALIERS"
            :key="p.rang"
          >
            {{ p.pr }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
  .table-pr {
    width: auto;
    font-variant-numeric: tabular-nums;
  }
  .table-pr td {
    color: var(--text-link);
    font-weight: var(--font-weight-semibold);
    text-align: center;
  }
</style>
