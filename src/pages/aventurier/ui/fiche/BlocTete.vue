<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    CLES,
    LIBELLES,
    peupleDe,
    rangPersonnage,
    xpTotale,
    type Aventurier
  } from '@/entities/aventurier'
  import { fr } from '../../lib/format-nombre'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const sangAuChoix = computed(() => peupleDe(props.aventurier)?.bonus_sang === 'choix')
  // Un métier saisi hors liste (ancienne fiche, décision du MJ) reste proposé
  const metiers = computed(() => {
    const noms = CREATION.metiers.map((m) => m.nom)
    const actuel = props.aventurier.metier
    return actuel && !noms.includes(actuel) ? [actuel, ...noms] : noms
  })
</script>

<template>
  <header class="tete">
    <label class="nom">
      <span class="sr-only">Nom de l’aventurier</span>
      <input
        v-model="aventurier.nom"
        type="text"
        maxlength="80"
      />
    </label>
    <div class="identite">
      <label>
        Peuple
        <select v-model="aventurier.peuple">
          <option
            value=""
            disabled
          >
            À choisir
          </option>
          <option
            v-for="p in CREATION.peuples"
            :key="p.id"
            :value="p.id"
          >
            {{ p.nom }} ({{ p.espece }})
          </option>
        </select>
      </label>
      <label v-if="sangAuChoix">
        Bonus de sang
        <select v-model="aventurier.sangChoix">
          <option :value="null">À choisir</option>
          <option
            v-for="c in CLES"
            :key="c"
            :value="c"
          >
            +1 {{ LIBELLES[c] }}
          </option>
        </select>
      </label>
      <label>
        Métier
        <select v-model="aventurier.metier">
          <option
            value=""
            disabled
          >
            À choisir
          </option>
          <option
            v-for="m in metiers"
            :key="m"
            :value="m"
          >
            {{ m }}
          </option>
        </select>
      </label>
      <div class="derive">
        Rang<strong>{{ rangPersonnage(aventurier).rang }}</strong>
      </div>
      <div class="derive">
        XP totale<strong>{{ fr(xpTotale(aventurier)) }}</strong>
      </div>
    </div>
    <p
      class="sauvegarde"
      role="status"
    >
      Enregistré automatiquement.
    </p>
  </header>
</template>

<style scoped>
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
  .identite {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--spacing-3);
    margin-top: var(--spacing-3);
  }
  .identite label,
  .derive {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .identite select {
    min-width: 11rem;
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
  .identite select:hover {
    border-color: var(--color-secondary-active);
  }
  .derive strong {
    display: flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-primary);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
  }
  .sauvegarde {
    margin: var(--spacing-2) 0 0;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
</style>
