<script setup lang="ts">
  // Fiche détaillée d'un sort, en fenêtre : règles et fiche d'aventurier.
  import { onMounted, onUnmounted, ref } from 'vue'
  import ECOLES from '@/data/rules/ecoles.json'
  import type { Sort } from '../lib/arbre-sorts'

  // bloquant : prérequis manquants = bouton désactivé (règles) ; sinon simple signalement (fiche)
  const props = defineProps<{
    sort: Sort
    appris: boolean
    manquants: string[]
    bloquant?: boolean
  }>()
  const emit = defineEmits<{ fermer: []; basculer: [] }>()

  // Attribut du jet : INT pour les sorts, FOR ou DEX selon l'école martiale
  const LIBELLES: Record<string, string> = { for: 'FOR', agi: 'DEX', int: 'INT', cha: 'SAG' }
  const MARTIAL = ECOLES.martial as Record<string, string>
  const jet =
    LIBELLES[
      props.sort.category === 'Compétence Martiale' ? MARTIAL[props.sort.subCategory] : ECOLES.sorts
    ] ?? '—'

  // Focus sur Fermer à l'ouverture ; Échap ferme
  const fermerBtn = ref<HTMLButtonElement | null>(null)
  const clavier = (e: KeyboardEvent) => e.key === 'Escape' && emit('fermer')
  onMounted(() => {
    fermerBtn.value?.focus()
    window.addEventListener('keydown', clavier)
  })
  onUnmounted(() => window.removeEventListener('keydown', clavier))
</script>

<template>
  <div
    class="fond"
    @click.self="emit('fermer')"
  >
    <div
      class="fenetre framed"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fiche-sort-titre"
    >
      <div class="tete">
        <div>
          <span class="eyebrow">{{ sort.subCategory }}</span>
          <h3
            id="fiche-sort-titre"
            class="titre"
          >
            {{ sort.name }}
          </h3>
        </div>
        <button
          ref="fermerBtn"
          type="button"
          class="fermer"
          aria-label="Fermer la fiche"
          @click="emit('fermer')"
        >
          ×
        </button>
      </div>

      <dl class="specs">
        <div>
          <dt>Palier</dt>
          <dd :class="{ apex: sort.tier === 4 }">{{ sort.tierLabel }}</dd>
        </div>
        <div>
          <dt>Jet de toucher</dt>
          <dd>d20 ≤ {{ jet }} + maîtrise</dd>
        </div>
        <div>
          <dt>Coût</dt>
          <dd>{{ sort.cost }}</dd>
        </div>
        <div>
          <dt>Portée / zone</dt>
          <dd>{{ sort.range }}</dd>
        </div>
        <div class="large">
          <dt>Prérequis</dt>
          <dd>{{ sort.req }}</dd>
        </div>
      </dl>

      <h4 class="orn-title effets">Effets</h4>
      <p class="desc">{{ sort.desc }}</p>

      <div class="pied">
        <span
          v-if="manquants.length && !appris"
          id="fiche-sort-manquants"
          class="etat"
          >{{ bloquant ? 'À mémoriser d’abord' : 'Demande d’abord' }} :
          {{ manquants.join(', ') }}</span
        >
        <span
          v-else
          class="etat"
          :class="{ on: appris }"
          >{{ appris ? 'Mémorisé' : 'Non mémorisé' }}</span
        >
        <button
          type="button"
          class="apprendre"
          :class="{ appris }"
          :disabled="bloquant && !appris && manquants.length > 0"
          :aria-describedby="manquants.length && !appris ? 'fiche-sort-manquants' : undefined"
          @click="emit('basculer')"
        >
          {{ appris ? 'Oublier' : 'Mémoriser' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .fond {
    position: fixed;
    inset: 0;
    z-index: 1500;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 12vh var(--spacing-4) 0;
    background: var(--bg-overlay);
  }
  .fenetre {
    width: 100%;
    max-width: 560px;
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    box-shadow: var(--shadow-xl);
  }
  .tete {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-4);
  }
  .eyebrow {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-muted);
  }
  .eyebrow::before {
    content: '';
    width: 11px;
    height: 11px;
    background: var(--color-secondary);
    -webkit-mask: var(--doa-arrow) center / contain no-repeat;
    mask: var(--doa-arrow) center / contain no-repeat;
  }
  .titre {
    margin: var(--spacing-1) 0 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .fermer {
    flex: none;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-2xl);
    line-height: 1;
    cursor: pointer;
  }
  .fermer:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .specs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
    margin: var(--spacing-6) 0;
  }
  .large {
    grid-column: 1 / -1;
  }
  .specs div {
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--bg-surface-container-low);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }
  .specs dt {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .specs dd {
    margin: 0;
    color: var(--text-primary);
  }
  .specs dd.apex {
    color: var(--text-accent);
  }
  .effets {
    margin: 0 0 var(--spacing-2);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .desc {
    margin: 0;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }
  .pied {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-3);
    margin-top: var(--spacing-6);
    padding-top: var(--spacing-4);
    border-top: 1px solid var(--divider-color);
  }
  .etat {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .etat::before {
    content: '';
    flex: none;
    width: 11px;
    height: 11px;
    background: var(--border-strong);
    -webkit-mask: var(--doa-arrow) center / contain no-repeat;
    mask: var(--doa-arrow) center / contain no-repeat;
  }
  .etat.on {
    color: var(--text-link);
  }
  .etat.on::before {
    background: var(--color-secondary);
  }
  .apprendre {
    flex: none;
    min-height: 44px;
    padding: 0 var(--spacing-5);
    background: var(--button-primary-bg);
    color: var(--button-primary-text);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
  }
  .apprendre:hover:not(:disabled) {
    background: var(--button-primary-bg-hover);
  }
  .apprendre:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .apprendre.appris {
    background: transparent;
    border-color: var(--border-default);
    color: var(--text-secondary);
  }
  @media (max-width: 640px) {
    .specs {
      grid-template-columns: 1fr;
    }
    .fenetre {
      padding: var(--spacing-4);
    }
  }
</style>
