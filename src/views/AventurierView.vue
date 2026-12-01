<script setup lang="ts">
  // En création : les six actes. Sceau posé : la fiche (la fiche vivante arrive à la phase 4).
  import { computed, ref } from 'vue'
  import { useRoute } from 'vue-router'
  import CreationAventurier from '@/components/Builder/CreationAventurier.vue'
  import ParcheminFiche from '@/components/Builder/ParcheminFiche.vue'
  import { useAventuriers } from '@/composables/useAventuriers'

  const route = useRoute()
  const { trouver } = useAventuriers()
  const a = computed(() => trouver(String(route.params.id)))
  const justeScelle = ref(false)
</script>

<template>
  <article class="aventurier">
    <RouterLink
      to="/builder"
      class="retour"
      >Mes aventuriers</RouterLink
    >

    <template v-if="a && a.acte !== null">
      <header>
        <p class="sur-titre">Le registre de la guilde</p>
        <h1 class="orn-title page-title">Inscrire un aventurier</h1>
      </header>
      <CreationAventurier
        :key="a.id"
        :aventurier="a"
        @scelle="justeScelle = true"
      />
    </template>

    <template v-else-if="a">
      <header>
        <p class="sur-titre">Sceau posé</p>
        <h1 class="orn-title page-title nom">{{ a.nom || 'Sans nom' }}</h1>
        <p
          v-if="justeScelle"
          class="bienvenue"
          role="status"
        >
          Le scribe souffle sur l’encre. {{ a.nom }} fait désormais partie du registre de la guilde.
        </p>
      </header>
      <ParcheminFiche
        class="fiche"
        :aventurier="a"
      />
      <p class="bientot-note">
        Bientôt, cette fiche deviendra une fiche de suivi : PV, PA, Corruption, XP et équipement à faire vivre au
        fil de la campagne.
      </p>
    </template>

    <p
      v-else
      class="bientot-note"
    >
      Cet aventurier n’est pas dans le registre de ce navigateur. Il a peut-être été supprimé, ou créé ailleurs :
      importez son fichier depuis Mes aventuriers.
    </p>
  </article>
</template>

<style scoped>
  .aventurier {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
    padding-bottom: var(--spacing-16);
  }
  .retour {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .retour::before {
    content: '←';
    margin-right: var(--spacing-1);
  }
  .retour:hover {
    color: var(--text-link-hover);
  }
  .sur-titre {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .page-title {
    margin: 0;
    font-size: var(--font-size-4xl);
  }
  .page-title.nom {
    font-family: var(--font-family-decorative);
  }
  .bienvenue {
    margin: var(--spacing-3) 0 0;
    color: var(--text-secondary);
    font-style: italic;
  }
  .fiche {
    max-width: 480px;
  }
  .bientot-note {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }
</style>
