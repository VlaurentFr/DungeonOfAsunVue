<script setup lang="ts">
  // Fiche provisoire : la création en six actes (phase 3) et la fiche vivante (phase 4) la remplaceront.
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { useAventuriers } from '@/composables/useAventuriers'
  import { ACTES, CLES, LIBELLES, attributsFinaux, maitrisesActives, resume } from '@/composables/usePersonnage'

  const route = useRoute()
  const { trouver } = useAventuriers()
  const a = computed(() => trouver(String(route.params.id)))
</script>

<template>
  <article class="aventurier">
    <RouterLink
      to="/builder"
      class="retour"
      >Mes aventuriers</RouterLink
    >

    <template v-if="a">
      <header>
        <p class="sur-titre">
          {{ a.acte === null ? 'Sceau posé' : `En création · acte ${a.acte + 1} : ${ACTES[a.acte]}` }}
        </p>
        <h1 class="orn-title page-title">{{ a.nom || 'Sans nom' }}</h1>
        <p class="meta">
          <template v-if="resume(a).peuple">{{ resume(a).peuple }} · </template>Rang {{ resume(a).rang }} · PV
          {{ resume(a).pv }} · PA {{ resume(a).pa }}
        </p>
      </header>

      <dl class="attributs">
        <div
          v-for="c in CLES"
          :key="c"
        >
          <dt>{{ LIBELLES[c] }}</dt>
          <dd>{{ attributsFinaux(a)[c] }}</dd>
        </div>
      </dl>
      <p
        v-if="maitrisesActives(a).length"
        class="meta"
      >
        Maîtrises :
        {{ maitrisesActives(a).map((m) => `${m.nom} ${m.rang}`).join(', ') }}
      </p>

      <p class="bientot-note">
        La création en six actes et la fiche de suivi arrivent bientôt. Le scribe prépare son encre.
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
    max-width: 1040px;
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
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-4xl);
  }
  .meta {
    margin: var(--spacing-2) 0 0;
    color: var(--text-secondary);
  }
  .attributs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 6rem));
    gap: var(--spacing-2);
    margin: 0;
  }
  .attributs > div {
    padding: var(--spacing-2);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    text-align: center;
  }
  .attributs dt {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .attributs dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
  }
  .bientot-note {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }
</style>
