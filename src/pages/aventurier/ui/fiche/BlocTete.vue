<script setup lang="ts">
  import { peupleDe, rangPersonnage, xpTotale, type Aventurier } from '@/entities/aventurier'
  import { fr } from '../../lib/format-nombre'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  defineProps<{ aventurier: Aventurier }>()
</script>

<template>
  <header class="tete">
    <p class="sur-titre">Fiche de suivi</p>
    <label class="nom">
      <span class="sr-only">Nom de l’aventurier</span>
      <input
        v-model="aventurier.nom"
        type="text"
        maxlength="80"
      />
    </label>
    <p class="meta">
      <template v-if="peupleDe(aventurier)"
        >{{ peupleDe(aventurier)!.nom }} · {{ peupleDe(aventurier)!.espece }} · </template
      >Rang {{ rangPersonnage(aventurier).rang }} · {{ fr(xpTotale(aventurier)) }} XP ·
      {{ aventurier.metier }}
    </p>
  </header>
</template>

<style scoped>
  .sur-titre {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .nom input {
    width: 100%;
    padding: 0;
    background: transparent;
    border: 0;
    border-bottom: 1px dashed transparent;
    color: var(--text-primary);
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-4xl);
  }
  .nom input:hover,
  .nom input:focus {
    border-bottom-color: var(--divider-ornamental);
  }
  .meta {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
</style>
