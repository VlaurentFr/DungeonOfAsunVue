<script setup lang="ts">
  // Tableau d'objets générique (styles .data-table dans app/styles/components.css)
  import type { TableObjets } from '../api/objets'

  defineProps<{ table: TableObjets }>()
</script>

<template>
  <div class="table-responsive">
    <table class="data-table">
      <thead>
        <tr>
          <th
            v-for="colonne in table.colonnes"
            :key="colonne"
          >
            {{ colonne }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(ligne, i) in table.lignes"
          :key="i"
        >
          <td
            v-for="(cellule, j) in ligne"
            :key="j"
            v-bind="table.classes[j] ? { class: table.classes[j] } : {}"
          >
            {{ cellule }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
  /* « 350 EC » ne se coupe pas en deux lignes */
  td.text-outline {
    white-space: nowrap;
  }
</style>
