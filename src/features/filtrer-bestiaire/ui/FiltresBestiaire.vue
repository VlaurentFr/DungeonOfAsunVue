<script lang="ts" setup>
  import { ListeDeroulante } from '@/shared/ui'
  import { NIVEAUX, SELECTS, type Champ, type Filtres } from '../config/champs'

  defineProps<{
    filtres: Filtres
    menaces: number[]
    options: Record<string, string[]>
  }>()
  const emit = defineEmits<{
    maj: [champ: Champ, valeur: string]
    basculer: [niveau: number]
  }>()
  const lire = (e: Event) => (e.target as HTMLInputElement | HTMLSelectElement).value
</script>

<template>
  <label
    class="champ recherche"
    for="recherche-monstre"
  >
    <span class="libelle">Nom, surnom ou famille</span>
    <input
      id="recherche-monstre"
      :value="filtres.q"
      type="search"
      placeholder="Gobelutin, le Chapardeur…"
      autocomplete="off"
      @input="emit('maj', 'q', lire($event))"
    />
  </label>

  <div class="selects">
    <label
      v-for="s in SELECTS"
      :key="s.champ"
      class="champ"
    >
      <span class="libelle">{{ s.libelle }}</span>
      <ListeDeroulante
        :model-value="filtres[s.champ]"
        @update:model-value="(v: unknown) => emit('maj', s.champ, v as string)"
      >
        <option value="">{{ s.tous }}</option>
        <option
          v-for="o in options[s.champ]"
          :key="o"
          :value="o"
        >
          {{ o }}
        </option>
      </ListeDeroulante>
    </label>
  </div>

  <div
    class="filters"
    role="group"
    aria-label="Filtrer par Menace"
  >
    <button
      v-for="n in NIVEAUX"
      :key="n"
      type="button"
      class="chip"
      :aria-pressed="menaces.includes(n)"
      @click="emit('basculer', n)"
    >
      Menace {{ n }}
    </button>
  </div>
</template>

<style scoped>
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    min-width: 0;
  }
  .libelle {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .champ input,
  .champ :deep(.liste-deroulante) {
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font-size: var(--font-size-sm);
  }
  .champ input:hover,
  .champ :deep(.liste-deroulante:hover) {
    border-color: var(--input-border-hover);
  }
  .recherche input {
    font-size: var(--font-size-base);
  }
  .selects {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
  }
  @media (min-width: 640px) {
    .selects {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
