<script setup lang="ts">
  import { ref } from 'vue'
  import type { Aventurier } from '@/entities/aventurier'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const nouvelObjet = ref({ nom: '', detail: '' })
  function ajouterObjet() {
    const nom = nouvelObjet.value.nom.trim()
    if (!nom) return
    props.aventurier.equipement.push({ nom, detail: nouvelObjet.value.detail.trim(), qte: 1 })
    nouvelObjet.value = { nom: '', detail: '' }
  }
  const changerQte = (i: number, delta: number) => {
    const o = props.aventurier.equipement[i]
    o.qte = Math.max(1, o.qte + delta)
  }
  const retirerObjet = (i: number) => props.aventurier.equipement.splice(i, 1)
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-equip"
  >
    <h2
      id="t-equip"
      class="orn-title"
    >
      Équipement
    </h2>
    <label class="ec">
      <span>Éclats de Cristal</span>
      <input
        v-model.number="aventurier.ec"
        type="number"
        min="0"
      />
    </label>
    <ul class="liste">
      <li
        v-for="(o, i) in aventurier.equipement"
        :key="i"
      >
        <div>
          <strong>{{ o.nom }}</strong> <small v-if="o.detail">{{ o.detail }}</small>
        </div>
        <div class="qte">
          <button
            type="button"
            :aria-label="`Un ${o.nom} de moins`"
            :disabled="o.qte <= 1"
            @click="changerQte(i, -1)"
          >
            −
          </button>
          <span>{{ o.qte }}</span>
          <button
            type="button"
            :aria-label="`Un ${o.nom} de plus`"
            @click="changerQte(i, 1)"
          >
            +
          </button>
          <button
            type="button"
            class="retirer"
            :aria-label="`Retirer ${o.nom}`"
            @click="retirerObjet(i)"
          >
            ×
          </button>
        </div>
      </li>
    </ul>
    <form
      class="ajout-objet"
      @submit.prevent="ajouterObjet"
    >
      <input
        v-model="nouvelObjet.nom"
        type="text"
        maxlength="120"
        placeholder="Objet trouvé, acheté, volé…"
        aria-label="Nom de l’objet"
      />
      <input
        v-model="nouvelObjet.detail"
        type="text"
        maxlength="200"
        placeholder="Détail (dégâts, PR…)"
        aria-label="Détail de l’objet"
      />
      <button type="submit">Ajouter</button>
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
  .qte button {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .qte button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
  }
  .qte button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .qte {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .qte span {
    min-width: 2ch;
    text-align: center;
    color: var(--text-primary);
  }
  .ajout-objet {
    display: flex;
    gap: var(--spacing-1);
  }
  :is(.ajout-objet, .ec) input {
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
  }
  .ajout-objet button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .ec {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .ec input {
    width: 8rem;
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
  }
  .ajout-objet input {
    flex: 1 1 0;
    min-width: 0;
  }

  @media (max-width: 640px) {
    .ajout-objet {
      flex-wrap: wrap;
    }
    .ajout-objet input {
      flex: 1 1 100%;
    }
  }
</style>
