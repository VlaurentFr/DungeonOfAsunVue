<script setup lang="ts">
  import { computed } from 'vue'
  import { BoutonGrand, Fleuron } from '@/shared/ui'
  import { useOngletUrl } from '@/shared/lib'
  import { GROUPES, ONGLETS } from '../config/onglets'
  import BarreOnglets from './BarreOnglets.vue'

  // ?tab= dans l'adresse : lien partageable, bouton Retour, lien « Sorts » du wiki
  const { actif: activeTab, changer: switchTab } = useOngletUrl(ONGLETS.map((o) => o.id))

  const ongletActif = computed(() => ONGLETS.find((o) => o.id === activeTab.value))
</script>

<template>
  <div class="rules-view-container rules-ui">
    <!-- En-tête : même structure que les pages du wiki -->
    <header class="rules-head">
      <div class="tags">
        <span class="tag">d20 roll-under</span>
        <span class="tag">Version 2.0</span>
        <span class="tag">4 attributs</span>
        <span class="tag">PV, PA et Corruption</span>
      </div>
      <h1 class="orn-title page-title">Les Règles</h1>
      <p class="page-subtitle">Le codex complet, du premier jet de dé au dernier soupir</p>
      <div class="rules-head-row">
        <p class="page-intro">
          Tout ce qu'il faut pour créer un aventurier, le lancer au combat et le ramener vivant. Ou
          presque. Avec, en prime, la corruption de Neien et un aide-mémoire pour la table.
          <RouterLink
            to="/premiere-partie"
            class="nouveau"
            >Nouveau ? Commencez par la Première partie</RouterLink
          >
        </p>
        <BoutonGrand
          @click="switchTab('tab-sheet')"
          variante="secondaire"
          class="memo-btn"
        >
          Fiche mémo PJ
        </BoutonGrand>
      </div>
    </header>

    <BarreOnglets
      :groupes="GROUPES"
      :actif="activeTab"
      @changer="switchTab"
    />

    <h2 class="orn-title tab-title">{{ ongletActif?.long }}</h2>

    <!-- Tous les onglets restent montés (v-show) : l'état d'un calculateur survit au changement d'onglet -->
    <component
      :is="onglet.composant"
      v-for="onglet in ONGLETS"
      v-show="activeTab === onglet.id"
      :key="onglet.id"
    />

    <Fleuron />
  </div>
</template>

<style lang="scss" scoped>
  /* --- Design System / Variables CSS du Thème (Material Dark) --- */
  .rules-view-container {
    width: 100%;
    padding-bottom: var(--spacing-16);
    color: var(--text-primary);
  }

  /* Renvoi vers le guide des nouveaux joueurs */
  .nouveau {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .nouveau::after {
    content: '→';
    margin-left: var(--spacing-1);
  }
  .nouveau:hover {
    color: var(--text-link-hover);
  }
</style>
