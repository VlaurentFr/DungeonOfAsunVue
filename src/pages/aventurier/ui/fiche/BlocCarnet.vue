<script setup lang="ts">
  import type { Aventurier } from '@/entities/aventurier'
  import { Textarea } from '@/shared/ui/textarea'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  defineProps<{ aventurier: Aventurier }>()
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-notes"
  >
    <h2
      id="t-notes"
      class="orn-title"
    >
      Carnet
    </h2>
    <div class="carnet">
      <label
        v-for="(r, q) in aventurier.reponses"
        :key="q"
        class="champ"
      >
        <span>{{ q }}</span>
        <Textarea
          v-model="aventurier.reponses[q]"
          rows="2"
          maxlength="2000"
        />
      </label>
      <label class="champ">
        <span>Notes de campagne</span>
        <Textarea
          v-model="aventurier.notes"
          rows="6"
          maxlength="20000"
          placeholder="PNJ croisés, dettes, rumeurs, rancunes…"
        />
      </label>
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
  .carnet {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
</style>
