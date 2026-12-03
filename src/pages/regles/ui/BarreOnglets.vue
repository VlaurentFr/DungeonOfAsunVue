<script setup lang="ts">
  // Onglets groupés (bureau) et menu déroulant (sous 768 px) ; styles .tabbar dans app/styles/components.css
  import type { Groupe } from '../config/onglets'

  defineProps<{ groupes: Groupe[]; actif: string }>()
  const emit = defineEmits<{ changer: [id: string] }>()
</script>

<template>
  <!-- Onglets groupés ; menu déroulant sous 768 px -->
  <nav
    class="tabbar"
    aria-label="Chapitres des règles"
  >
    <div
      v-for="groupe in groupes"
      :key="groupe.nom"
      class="tabgroup"
    >
      <span class="tabgroup-name">{{ groupe.nom }}</span>
      <div class="tabgroup-tabs">
        <button
          v-for="onglet in groupe.onglets"
          :key="onglet.id"
          type="button"
          class="tab"
          :aria-current="actif === onglet.id ? 'page' : undefined"
          :title="onglet.long"
          @click="emit('changer', onglet.id)"
        >
          {{ onglet.court }}
        </button>
      </div>
    </div>
  </nav>
  <label
    class="sr-only"
    for="tab-select"
    >Chapitre des règles</label
  >
  <select
    id="tab-select"
    class="tabselect"
    :value="actif"
    @change="emit('changer', ($event.target as HTMLSelectElement).value)"
  >
    <optgroup
      v-for="groupe in groupes"
      :key="groupe.nom"
      :label="groupe.nom"
    >
      <option
        v-for="onglet in groupe.onglets"
        :key="onglet.id"
        :value="onglet.id"
      >
        {{ onglet.long }}
      </option>
    </optgroup>
  </select>
</template>
