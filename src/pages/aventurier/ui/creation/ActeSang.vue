<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import CREATION from '@/data/rules/creation.json'
  import { ARTICLES } from '@/entities/article'
  import { CLES, LIBELLES, peupleDe, type Aventurier, type Cle } from '@/entities/aventurier'

  // L'acte édite l'aventurier en place, exprès : c'est le même objet que le conteneur enregistre
  const props = defineProps<{ aventurier: Aventurier }>()
  const router = useRouter()

  const lienArticle = (p: (typeof CREATION.peuples)[number]) => {
    const art = ARTICLES.find((x) => x.type === p.article.type && x.id === p.article.id)
    return art ? router.resolve(`${art.url}/${art.id}`).href : null
  }
  function choisirPeuple(id: string) {
    props.aventurier.peuple = id
    if (peupleDe(props.aventurier)?.bonus_sang !== 'choix') props.aventurier.sangChoix = null
  }
  const bonusTexte = (p: (typeof CREATION.peuples)[number]) =>
    p.bonus_sang === 'choix' ? '+1 au choix' : `+1 ${LIBELLES[p.bonus_sang as Cle]}`
</script>

<template>
  <div class="choix-grille">
    <div
      v-for="p in CREATION.peuples"
      :key="p.id"
      class="option framed"
      :class="{ choisi: aventurier.peuple === p.id }"
    >
      <button
        type="button"
        class="option-bouton"
        :aria-pressed="aventurier.peuple === p.id"
        @click="choisirPeuple(p.id)"
      >
        <span class="option-tete">
          <strong>{{ p.nom }}</strong>
          <span class="pastille">{{ bonusTexte(p) }}</span>
        </span>
        <span class="option-sous">« {{ p.devise }} » · {{ p.espece }}</span>
        <span class="option-texte"
          ><strong>{{ p.trait.nom }}</strong> : {{ p.trait.texte }}</span
        >
      </button>
      <a
        v-if="lienArticle(p)"
        :href="lienArticle(p)!"
        target="_blank"
        rel="noopener"
        class="en-savoir"
        >En savoir plus<span class="sr-only"> sur les {{ p.nom }} (nouvel onglet)</span></a
      >
    </div>
  </div>
  <div
    v-if="peupleDe(aventurier)?.bonus_sang === 'choix'"
    class="sang-choix"
    role="group"
    aria-label="Attribut qui reçoit le +1 du Sang"
  >
    <span>Le +1 du Sang va en :</span>
    <button
      v-for="c in CLES"
      :key="c"
      type="button"
      class="chip"
      :aria-pressed="aventurier.sangChoix === c"
      @click="aventurier.sangChoix = c"
    >
      {{ LIBELLES[c] }}
    </button>
  </div>
</template>

<style scoped>
  
  .choix-grille {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--spacing-3);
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
  .pastille {
    flex: none;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .option-sous {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    font-style: italic;
  }
  .option-texte strong {
    color: var(--text-primary);
  }
  .en-savoir {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 var(--spacing-4) var(--spacing-1);
    margin-top: auto;
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .en-savoir::after {
    content: '↗';
    margin-left: var(--spacing-1);
  }
  .sang-choix {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    color: var(--text-secondary);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    cursor: pointer;
  }
  .chip:hover {
    background: var(--state-hover-overlay);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
</style>
