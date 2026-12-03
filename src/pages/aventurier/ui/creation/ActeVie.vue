<script setup lang="ts">
  import CREATION from '@/data/rules/creation.json'
  import { manqueDon, nbDons, type Aventurier } from '@/entities/aventurier'

  // L'acte édite l'aventurier en place, exprès : c'est le même objet que le conteneur enregistre
  const props = defineProps<{ aventurier: Aventurier }>()

  function basculerDon(nom: string) {
    const d = props.aventurier.dons
    if (d.includes(nom)) props.aventurier.dons = d.filter((x) => x !== nom)
    else if (!manqueDon(props.aventurier, nom).length && d.length < nbDons(props.aventurier))
      props.aventurier.dons = [...d, nom]
  }
  function basculerHandicap(nom: string) {
    const h = props.aventurier.handicaps
    props.aventurier.handicaps = h.includes(nom) ? h.filter((x) => x !== nom) : [...h, nom]
  }
</script>

<template>
  <p class="compteur">
    Dons : <strong>{{ aventurier.dons.length }}</strong> / {{ nbDons(aventurier) }}
  </p>
  <div class="choix-grille petit">
    <button
      v-for="d in CREATION.dons.liste"
      :key="d.nom"
      type="button"
      class="option option-bouton framed"
      :class="{
        choisi: aventurier.dons.includes(d.nom),
        verrouille: manqueDon(aventurier, d.nom).length
      }"
      :aria-pressed="aventurier.dons.includes(d.nom)"
      :disabled="
        !aventurier.dons.includes(d.nom) &&
        (manqueDon(aventurier, d.nom).length > 0 || aventurier.dons.length >= nbDons(aventurier))
      "
      @click="basculerDon(d.nom)"
    >
      <span class="option-tete"
        ><strong>{{ d.nom }}</strong></span
      >
      <span class="option-texte">{{ d.texte }}</span>
      <span
        v-if="manqueDon(aventurier, d.nom).length"
        class="option-sous"
        >Demande {{ manqueDon(aventurier, d.nom).join(', ') }}</span
      >
    </button>
  </div>

  <div class="bloc pacte">
    <h3>Le pacte <small>un défaut contre un talent</small></h3>
    <p class="aide">Chaque handicap accepté donne droit à un don de plus. Rien ne vous y oblige.</p>
    <div class="choix-grille petit">
      <button
        v-for="h in CREATION.handicaps"
        :key="h.nom"
        type="button"
        class="option option-bouton framed"
        :class="{ choisi: aventurier.handicaps.includes(h.nom) }"
        :aria-pressed="aventurier.handicaps.includes(h.nom)"
        @click="basculerHandicap(h.nom)"
      >
        <span class="option-tete"
          ><strong>{{ h.nom }}</strong></span
        >
        <span class="option-texte">{{ h.texte }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
  .compteur {
    margin: 0;
    color: var(--text-secondary);
  }
  .compteur strong {
    color: var(--text-primary);
  }
  .bloc {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    margin-top: var(--spacing-4);
  }
  .bloc h3 {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-2);
    margin: 0;
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .bloc h3 small,
  .aide {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    margin: 0;
  }

  .choix-grille {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--spacing-3);
  }
  .choix-grille.petit {
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  }
  .option {
    display: flex;
    flex-direction: column;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .option-bouton {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    width: 100%;
    padding: var(--spacing-4);
    background: transparent;
    border: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  button.option {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
  }
  .option:hover:not(:has(:disabled)):not(:disabled) {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .option.choisi {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }
  .option.choisi.verrouille {
    opacity: 1;
  }
  .option-tete {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
    color: var(--text-primary);
  }
  .option-tete strong {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
  }
  .option.choisi .option-tete strong::before {
    content: '';
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: var(--spacing-2);
    background: var(--color-secondary);
    transform: translateY(-2px) rotate(45deg);
  }
  .option-sous {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    font-style: italic;
  }
</style>
