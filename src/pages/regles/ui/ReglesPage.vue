<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { Fleuron } from '@/shared/ui'
  import { useOngletUrl } from '@/shared/lib'
  import { ANCIENS_ONGLETS_MJ, GROUPES, ONGLETS } from '../config/onglets'
  import { REFLEXES } from '../config/reflexes'
  import { enrichir, indexerSections, type Section } from '../lib/sections'
  import AccueilRegles from './AccueilRegles.vue'
  import BarreOnglets from './BarreOnglets.vue'
  import RechercheRegles from './RechercheRegles.vue'

  // ?tab= ouvre un chapitre (lien partageable, bouton Retour, lien « Sorts » du wiki) ;
  // sans ?tab=, la page s'ouvre sur l'accueil. ?section= vise un titre du chapitre.
  const route = useRoute()
  const router = useRouter()
  // Les anciens onglets du MJ sont devenus des Outils du MJ : leurs liens ouvrent les Règles du MJ
  if (ANCIENS_ONGLETS_MJ.includes(String(route.query.tab)))
    router.replace({ query: { tab: 'tab-mj' } })
  const { actif: activeTab } = useOngletUrl(ONGLETS.map((o) => o.id))
  // Changer de chapitre oublie la section visée dans l'ancien
  const switchTab = (id: string) => router.push({ query: { tab: id } })
  const accueil = computed(() => typeof route.query.tab !== 'string')

  const rang = computed(() => ONGLETS.findIndex((o) => o.id === activeTab.value))
  const ongletActif = computed(() => ONGLETS[rang.value])
  const precedent = computed(() => ONGLETS[rang.value - 1])
  const suivant = computed(() => ONGLETS[rang.value + 1])

  const racine = ref<HTMLElement>()
  const sections = ref<Section[]>([])
  const sommaire = computed(() => sections.value.filter((s) => s.onglet === activeTab.value))

  // Défile jusqu'à la section visée, sinon en haut. Pas de scrollIntoView : les cartes en
  // overflow: hidden l'arrêtent en chemin. Le décalage vient du scroll-margin-top des titres.
  const defiler = async () => {
    await nextTick()
    const section = route.query.section
    const titre = typeof section === 'string' ? document.getElementById(section) : null
    const marge = titre ? parseFloat(getComputedStyle(titre).scrollMarginTop) || 0 : 0
    window.scrollTo({ top: titre ? titre.getBoundingClientRect().top + window.scrollY - marge : 0 })
  }
  // Une section visée, ou un autre chapitre ; un autre paramètre (?vue=…) ne fait pas défiler
  watch(
    () => [route.query.tab, route.query.section],
    ([tab, section], [ancienTab, ancienneSection]) => {
      if (section ? section !== ancienneSection : tab !== ancienTab) defiler()
    }
  )

  onMounted(() => {
    // Tous les onglets sont montés : leurs titres forment l'index de recherche
    // Les réflexes ajoutent leur nom et leurs mots-clés : « Absorption » trouve « Esquive et armure »
    sections.value = enrichir(
      indexerSections(racine.value!),
      REFLEXES.map((r) => ({ section: r.section, mots: `${r.titre} ${r.mots}` }))
    )
    if (route.query.section) defiler()
  })
</script>

<template>
  <div
    ref="racine"
    class="rules-view-container rules-ui"
  >
    <AccueilRegles
      v-if="accueil"
      :sections="sections"
    />

    <template v-else>
      <div class="chapitre-tete">
        <RouterLink
          :to="{ query: {} }"
          class="retour"
          >← Toutes les règles</RouterLink
        >
        <RechercheRegles
          :sections="sections"
          compact
          class="recherche-chapitre"
        />
      </div>

      <BarreOnglets
        :groupes="GROUPES"
        :actif="activeTab"
        @changer="switchTab"
      />

      <h1 class="orn-title tab-title">{{ ongletActif?.long }}</h1>

      <nav
        v-if="sommaire.length > 1"
        class="sommaire"
        aria-label="Dans ce chapitre"
      >
        <RouterLink
          v-for="s in sommaire"
          :key="s.id"
          :to="{ query: { ...route.query, section: s.id } }"
          :aria-current="route.query.section === s.id ? 'location' : undefined"
          >{{ s.titre }}</RouterLink
        >
      </nav>
    </template>

    <!-- Tous les onglets restent montés (v-show) : l'état d'un calculateur survit au changement d'onglet,
         et leurs titres nourrissent la recherche de l'accueil -->
    <div
      v-for="onglet in ONGLETS"
      v-show="!accueil && activeTab === onglet.id"
      :key="onglet.id"
      :data-onglet="onglet.id"
    >
      <component :is="onglet.composant" />
    </div>

    <nav
      v-if="!accueil"
      class="suite"
      aria-label="Chapitres voisins"
    >
      <RouterLink
        v-if="precedent"
        :to="{ query: { tab: precedent.id } }"
        class="precedent"
        >← {{ precedent.long }}</RouterLink
      >
      <RouterLink
        v-if="suivant"
        :to="{ query: { tab: suivant.id } }"
        class="suivant"
        >{{ suivant.long }} →</RouterLink
      >
    </nav>

    <Fleuron />
  </div>
</template>

<style lang="scss" scoped>
  .rules-view-container {
    width: 100%;
    padding-bottom: var(--spacing-16);
    color: var(--text-primary);
  }

  .chapitre-tete {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3) var(--spacing-6);
    margin-bottom: var(--spacing-4);
  }
  .retour {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .retour:hover {
    color: var(--text-link-hover);
  }
  .recherche-chapitre {
    flex: 0 1 22rem;
  }

  /* Sommaire du chapitre : une puce par titre de section */
  .sommaire {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
    margin: calc(-1 * var(--spacing-2)) 0 var(--spacing-8);
  }
  .sommaire a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .sommaire a:hover {
    border-color: var(--border-strong);
    color: var(--text-primary);
  }
  .sommaire a[aria-current] {
    border-color: var(--color-secondary);
    color: var(--text-link);
  }

  /* Le titre visé s'arrête sous la navigation et la barre des chapitres */
  [data-onglet] :deep(h3) {
    scroll-margin-top: calc(var(--header-height) + 72px);
  }

  .suite {
    display: flex;
    justify-content: space-between;
    gap: var(--spacing-6);
    margin-top: var(--spacing-12);
    padding-top: var(--spacing-6);
    border-top: 1px solid var(--divider-color);
  }
  .suite a {
    display: flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    text-decoration: none;
  }
  .suite a:hover {
    color: var(--text-link-hover);
  }
  .suite .suivant {
    margin-left: auto;
    text-align: right;
  }

  /* Mobile : retour et recherche sur une rangée, puces de sommaire sur une rangée qui défile */
  @media (max-width: 768px) {
    .chapitre-tete {
      flex-wrap: nowrap;
      gap: var(--spacing-3);
    }
    .retour {
      flex: none;
    }
    .recherche-chapitre {
      flex: 1 1 auto;
      min-width: 0;
    }
    .sommaire {
      flex-wrap: nowrap;
      overflow-x: auto;
      margin-right: calc(-1 * var(--spacing-4));
      padding-right: var(--spacing-4);
      scrollbar-width: none;
    }
    .sommaire a {
      flex: none;
    }
    .suite {
      flex-direction: column;
    }
  }
  /* Très petit écran : la recherche passe sous le retour, sur toute la largeur */
  @media (max-width: 400px) {
    .chapitre-tete {
      flex-wrap: wrap;
    }
    .recherche-chapitre {
      flex-basis: 100%;
    }
  }
</style>
