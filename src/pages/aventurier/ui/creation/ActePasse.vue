<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import type { Aventurier } from '@/entities/aventurier'

  // L'acte édite l'aventurier en place, exprès : c'est le même objet que le conteneur enregistre
  const props = defineProps<{ aventurier: Aventurier; metierLibre: string }>()
  const emit = defineEmits<{ 'update:metierLibre': [value: string] }>()

  // Le texte libre vit dans le conteneur (il garde son watch sur le métier)
  const libre = computed({
    get: () => props.metierLibre,
    set: (v: string) => emit('update:metierLibre', v)
  })
  // Un métier de la liste remplace le métier libre (code ici : Prettier casse les clics sur plusieurs lignes)
  function choisirMetier(nom: string) {
    libre.value = ''
    // le métier est modifié en place, comme dans le reste de l'acte
    props.aventurier.metier = nom
    props.aventurier.metierTexte = ''
  }
  const QUESTIONS = [
    'Qu’avez-vous laissé derrière vous ?',
    'Qui vous doit de l’argent, ou à qui en devez-vous ?',
    'Qu’est-ce qui vous ferait renoncer à l’aventure ?'
  ]
</script>

<template>
  <div class="choix-grille petit">
    <button
      v-for="m in CREATION.metiers"
      :key="m.nom"
      type="button"
      class="option option-bouton framed"
      :class="{ choisi: aventurier.metier === m.nom }"
      :aria-pressed="aventurier.metier === m.nom"
      @click="choisirMetier(m.nom)"
    >
      <span class="option-tete"
        ><strong>{{ m.nom }}</strong></span
      >
      <span class="option-texte">{{ m.texte }}</span>
    </button>
  </div>
  <label class="champ">
    <span>Un autre métier, à négocier avec votre MJ</span>
    <input
      v-model="libre"
      type="text"
      maxlength="80"
      placeholder="Fossoyeur, ménestrel, contrebandier…"
    />
  </label>
  <label
    v-if="libre.trim()"
    class="champ"
  >
    <span>Son avantage : le type de jet où il donne l’Avantage</span>
    <input
      v-model="aventurier.metierTexte"
      type="text"
      maxlength="200"
      placeholder="Creuser, négocier un passage, repérer une marchandise volée…"
    />
  </label>

  <label class="champ nom">
    <span>Son nom</span>
    <input
      v-model="aventurier.nom"
      type="text"
      maxlength="80"
      autocomplete="off"
    />
  </label>

  <div class="bloc">
    <h3>Quelques questions <small>facultatives</small></h3>
    <label
      v-for="q in QUESTIONS"
      :key="q"
      class="champ"
    >
      <span>{{ q }}</span>
      <textarea
        v-model="aventurier.reponses[q]"
        rows="2"
        maxlength="2000"
      ></textarea>
    </label>
  </div>
</template>

<style scoped>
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

  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .champ :is(input, textarea) {
    width: 100%;
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-base);
  }
  .champ.nom input {
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-xl);
  }
</style>
