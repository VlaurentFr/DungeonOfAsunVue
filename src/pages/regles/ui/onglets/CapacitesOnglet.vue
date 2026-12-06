<template>
  <section class="tab-pane abilities-layout">
    <header class="ab-head">
      <p class="ab-intro">
        Toutes les voies d'Asun : élémentaires, occultes, célestes et martiales. Marquez les
        capacités que votre personnage a mémorisées pour les retrouver d'un coup d'œil.
      </p>
      <p class="ab-intro ab-regle">
        <strong>Toucher</strong> : d20 ≤ attribut + bonus de la maîtrise. Les sorts magiques se
        lancent sur l'INT, voie sacrée comprise. Les compétences martiales se jettent sur la FOR
        (Berserker, Impact, Tactique) ou sur la DEX (Archerie, Assassinat, Finesse, Danse de combat,
        Arts Martiaux). <strong>« Arme »</strong> dans les dégâts : pour une compétence martiale, le
        dé de l'arme plus le dé bonus de la maîtrise ; pour un sort, le dé bonus de la maîtrise
        Magie seul, les focalisateurs n'ayant pas de dé. On y ajoute le dé du sort ou de la
        compétence.
      </p>

      <div
        class="ab-filters"
        role="group"
        aria-label="Filtrer les sorts"
      >
        <div
          class="chips"
          role="group"
          aria-label="Catégorie"
        >
          <button
            v-for="cat in CATEGORIES"
            :key="cat.id"
            type="button"
            class="chip"
            :aria-pressed="activeCategory === cat.id"
            @click="setCategory(cat.id)"
          >
            {{ cat.label }}
          </button>
        </div>

        <div class="ab-search-row">
          <label
            class="sr-only"
            for="ab-search"
            >Rechercher un sort</label
          >
          <input
            id="ab-search"
            v-model="searchQuery"
            type="search"
            class="ab-search"
            placeholder="Nom, mot-clé, dégâts…"
          />
          <div
            class="chips"
            role="group"
            aria-label="Palier"
          >
            <span class="chips-label">Palier</span>
            <button
              v-for="t in TIERS"
              :key="t.id"
              type="button"
              class="chip"
              :aria-pressed="activeTier === t.id"
              @click="setTier(t.id)"
            >
              {{ t.label }}
            </button>
          </div>
        </div>

        <div
          v-if="!etroit"
          class="chips"
          role="group"
          aria-label="Affichage"
        >
          <span class="chips-label">Affichage</span>
          <Puce
            v-for="v in VUES"
            :key="v.id"
            :active="vue === v.id"
            @click="changerVue(v.id)"
          >
            {{ v.label }}
          </Puce>
        </div>

        <p
          class="ab-count"
          aria-live="polite"
        >
          {{ totalResults }} capacité{{ totalResults > 1 ? 's' : '' }}
          <span v-if="learnedSpells.length">
            · {{ learnedSpells.length }} mémorisée{{ learnedSpells.length > 1 ? 's' : '' }}</span
          >
        </p>
        <p
          v-if="vue === 'liste'"
          class="ab-count"
        >
          Clic : fiche du sort · Double-clic : mémoriser ou oublier
        </p>
      </div>
    </header>

    <ul
      v-if="vue !== 'liste' && totalResults"
      class="ab-legende"
      aria-label="Légende"
    >
      <li><i class="appris"></i>Mémorisé</li>
      <li><i class="accessible"></i>Accessible</li>
      <li><i class="verrou"></i>Prérequis manquants</li>
      <li><i class="apex"></i>Palier 4</li>
      <li>
        Survol : chemin des prérequis · Clic : fiche du sort · Double-clic : mémoriser ou oublier
      </li>
    </ul>

    <p
      v-if="!totalResults"
      class="ab-empty"
    >
      Aucune capacité ne correspond. Essayez un autre mot-clé ou un autre palier.
    </p>

    <section
      v-for="section in visibleSections"
      :key="section.id"
      class="ab-section"
      :aria-labelledby="ancre(section.title)"
    >
      <div class="ab-section-head">
        <h3
          :id="ancre(section.title)"
          class="orn-title ab-section-title"
        >
          {{ section.title }}
        </h3>
        <p class="ab-section-meta">{{ section.meta }}</p>
      </div>

      <template v-if="vue !== 'liste'">
        <RoueVoies
          v-if="vue === 'roue' && ROUES[section.id]"
          :roue="ROUES[section.id]"
          :appris="learnedSpells"
          :correspond="correspond"
          @ouvrir="surClic"
          @apprendre="memoriser"
        />
        <template v-else>
          <ArbreVoie
            v-for="subCat in section.visibleSubCats"
            :key="subCat.name"
            :voie="subCat.name"
            :etiquette="subCat.label"
            :appris="learnedSpells"
            :correspond="correspond"
            @ouvrir="surClic"
            @apprendre="memoriser"
          />
        </template>
      </template>

      <div
        v-for="subCat in vue === 'liste' ? section.visibleSubCats : []"
        :key="subCat.name"
        class="ab-voie"
      >
        <div class="ab-voie-head">
          <span class="ab-eyebrow">{{ subCat.label }}</span>
          <h4 class="ab-voie-title">{{ subCat.name }}</h4>
          <span
            v-if="subCat.badge"
            class="ab-badge"
            >{{ subCat.badge }}</span
          >
          <span class="ab-voie-count"
            >{{ subCat.spells.length }} formule{{ subCat.spells.length > 1 ? 's' : '' }}</span
          >
        </div>

        <div class="ab-grid">
          <button
            v-for="spell in subCat.spells"
            :key="spell.id"
            type="button"
            class="ab-card"
            :class="{ learned: isLearned(spell.id) }"
            @click="surClic(spell, $event)"
            @dblclick="memoriser(spell)"
          >
            <span class="ab-card-head">
              <strong class="ab-card-name">{{ spell.name }}</strong>
              <span
                class="ab-tier"
                :class="{ apex: spell.tier === 4 }"
                >{{ spell.tierLabel }}</span
              >
            </span>
            <span class="ab-card-meta">
              <span class="ab-cost">{{ spell.cost }}</span>
              <span aria-hidden="true">·</span>
              <span>{{ spell.range }}</span>
            </span>
            <span class="ab-card-desc">{{ spell.desc }}</span>
            <span class="ab-card-foot">
              <span
                class="ab-state"
                :class="{ on: isLearned(spell.id) }"
                >{{ isLearned(spell.id) ? 'Mémorisé' : 'Non mémorisé' }}</span
              >
              <span class="ab-go">Détails</span>
            </span>
          </button>
        </div>
      </div>
    </section>

    <!-- Fiche détaillée -->
    <transition name="fade">
      <div
        v-if="inspectorOpen"
        class="ab-backdrop"
        @click.self="closeInspector"
      >
        <div
          class="ab-modal framed"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ab-modal-title"
        >
          <div class="ab-modal-head">
            <div>
              <span class="ab-eyebrow">{{ currentSpell.subCategory }}</span>
              <h3
                id="ab-modal-title"
                class="ab-modal-title"
              >
                {{ currentSpell.name }}
              </h3>
            </div>
            <button
              ref="closeBtn"
              type="button"
              class="ab-close"
              aria-label="Fermer la fiche"
              @click="closeInspector"
            >
              ×
            </button>
          </div>

          <dl class="ab-specs">
            <div>
              <dt>Palier</dt>
              <dd :class="{ apex: currentSpell.tier === 4 }">{{ currentSpell.tierLabel }}</dd>
            </div>
            <div>
              <dt>Jet de toucher</dt>
              <dd>d20 ≤ {{ jetDe(currentSpell) }} + maîtrise</dd>
            </div>
            <div>
              <dt>Coût</dt>
              <dd>{{ currentSpell.cost }}</dd>
            </div>
            <div>
              <dt>Portée / zone</dt>
              <dd>{{ currentSpell.range }}</dd>
            </div>
            <div class="ab-spec-large">
              <dt>Prérequis</dt>
              <dd>{{ currentSpell.req }}</dd>
            </div>
          </dl>

          <h4 class="orn-title ab-desc-title">Effets</h4>
          <p class="ab-desc">{{ currentSpell.desc }}</p>

          <div class="ab-modal-foot">
            <span
              v-if="manquants.length"
              id="ab-manquants"
              class="ab-state"
              >À mémoriser d’abord : {{ manquants.join(', ') }}</span
            >
            <span
              v-else
              class="ab-state"
              :class="{ on: isLearned(currentSpell.id) }"
              >{{ isLearned(currentSpell.id) ? 'Mémorisé' : 'Non mémorisé' }}</span
            >
            <button
              type="button"
              class="ab-learn"
              :class="{ learned: isLearned(currentSpell.id) }"
              :disabled="manquants.length > 0"
              :aria-describedby="manquants.length ? 'ab-manquants' : undefined"
              @click="toggleLearnSpell"
            >
              {{ isLearned(currentSpell.id) ? 'Oublier' : 'Mémoriser' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
  import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
  import ASUN_ABILITIES from '@/data/rules/spellsAndAbilities.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import { useMediaQuery, useStorage } from '@vueuse/core'
  import { useRoute, useRouter } from 'vue-router'
  import { useOngletUrl } from '@/shared/lib'
  import { Puce } from '@/shared/ui'
  // Même ancre que l'index des sections : sinon chaque rendu écrase l'id et casse le sommaire
  import { ancre } from '../../lib/sections'
  import { toast } from 'vue3-toastify'
  import { ROUES, dependants, parents } from '../../lib/arbre-sorts'
  import ArbreVoie from '../sorts/ArbreVoie.vue'
  import RoueVoies from '../sorts/RoueVoies.vue'

  // Vue Liste, Roue ou Par voie, dans ?vue= ; le téléphone reste en liste
  const VUES = [
    { id: 'liste', label: 'Liste' },
    { id: 'roue', label: 'Roue' },
    { id: 'voies', label: 'Par voie' }
  ]
  // Le premier identifiant est la vue par défaut : Par voie
  const { actif: vueChoisie } = useOngletUrl(['voies', 'liste', 'roue'], 'vue')
  // Changer de vue oublie ?section= : sinon la page redescend aussitôt vers la section visée
  const route = useRoute()
  const router = useRouter()
  function changerVue(id) {
    if (id === vueChoisie.value) return
    const query = { ...route.query, vue: id }
    delete query.section
    router.push({ query })
  }
  const etroit = useMediaQuery('(max-width: 640px)')
  const vue = computed(() => (etroit.value ? 'liste' : vueChoisie.value))

  // Attribut du jet : INT pour les sorts, FOR ou DEX selon l'école martiale
  const LIBELLES = { for: 'FOR', agi: 'DEX', int: 'INT', cha: 'SAG' }
  const jetDe = (s) =>
    LIBELLES[s.category === 'Compétence Martiale' ? ECOLES.martial[s.subCategory] : ECOLES.sorts] ??
    '—'

  // Structure des sections (libellés et méta inchangés)
  const SECTIONS_DEF = [
    {
      id: 'elemental',
      title: 'Voies Élémentaires Primordiales',
      meta: '4 Voies Fondatrices • 4 Variations • 32 Incantations Référencées',
      subCategories: [
        { name: 'Feu', label: 'Voie I-A' },
        { name: 'Eau', label: 'Voie I-B' },
        { name: 'Air', label: 'Voie I-C' },
        { name: 'Terre', label: 'Voie I-D' },
        { name: 'Foudre', label: 'Voie I-E' },
        { name: 'Druidyque', label: 'Voie I-F' },
        { name: 'Glace', label: 'Voie I-G' },
        { name: 'Poison', label: 'Voie I-H' }
      ]
    },
    {
      id: 'occult_celestial',
      title: 'Voies Occultes, Nécromancie & Lumière Céleste',
      meta: 'Disciplines Rares • Démoniaques & Divines',
      subCategories: [
        { name: 'Voie Noire & Nécromancie', label: 'Voie Interdite • II-A' },
        { name: 'Voie Céleste', label: 'Voie Sacrée • II-B' },
        { name: 'Voie Stellaire', label: 'Voie Sacrée • II-C' }
      ]
    },
    {
      id: 'martial',
      title: "Disciplines Martiales & Techniques d'Armes",
      meta: "8 Écoles Physiques • Dépense d'Alwu directe (PA)",
      subCategories: [
        { name: 'Danse de combat', label: 'Discipline III-A', badge: 'Régie DEX' },
        { name: 'Archerie', label: 'Discipline III-B', badge: 'Régie DEX' },
        { name: 'Berserker', label: 'Discipline III-C', badge: 'Régie FOR' },
        { name: 'Assassinat', label: 'Discipline III-D', badge: 'Régie DEX' },
        { name: 'Arts Martiaux', label: 'Discipline III-E', badge: 'Régie DEX' },
        { name: 'Tactique', label: 'Discipline III-F', badge: 'Régie DEX' },
        { name: 'Finesse', label: 'Discipline III-G', badge: 'Régie FOR' },
        { name: 'Impact', label: 'Discipline III-H', badge: 'Régie FOR' }
      ]
    }
  ]

  const CATEGORIES = [
    { id: 'all', label: 'Toutes les voies' },
    { id: 'elemental', label: 'Élémentaires' },
    { id: 'occult_celestial', label: 'Occultes et célestes' },
    { id: 'martial', label: 'Disciplines martiales' }
  ]
  const TIERS = [
    { id: 'all', label: 'Tous' },
    { id: '1', label: 'Niveau 1' },
    { id: '2', label: 'Niveau 2' },
    { id: '3', label: 'Niveau 3' },
    { id: '4', label: 'Niveau 4' }
  ]

  // --- État ---
  const activeCategory = ref('all')
  const activeTier = ref('all')
  const searchQuery = ref('')

  const learnedSpells = useStorage('abilities-learned', [], localStorage, {
    mergeDefaults: true
  })

  const inspectorOpen = ref(false)
  const currentSpell = ref(null)
  const closeBtn = ref(null)
  let declencheur = null

  // --- Filtrage ---
  // Palier et recherche ; dans les arbres, un sort écarté est atténué au lieu de disparaître
  function correspond(spell) {
    const q = searchQuery.value.toLowerCase()
    if (activeTier.value !== 'all' && spell.tier.toString() !== activeTier.value) return false
    return !q || spell.name.toLowerCase().includes(q) || spell.desc.toLowerCase().includes(q)
  }

  function getAbilitiesForSubCat(subCatName) {
    return ASUN_ABILITIES.filter(
      (spell) => spell.subCategory === subCatName && correspond(spell)
    ).sort((a, b) => a.tier - b.tier)
  }

  // Sections et voies non vides après filtrage
  const visibleSections = computed(() =>
    SECTIONS_DEF.filter((s) => activeCategory.value === 'all' || s.id === activeCategory.value)
      .map((s) => ({
        ...s,
        visibleSubCats: s.subCategories
          .map((sc) => ({ ...sc, spells: getAbilitiesForSubCat(sc.name) }))
          .filter((sc) => sc.spells.length)
      }))
      .filter((s) => s.visibleSubCats.length)
  )

  const totalResults = computed(() =>
    visibleSections.value.reduce(
      (n, s) => n + s.visibleSubCats.reduce((m, sc) => m + sc.spells.length, 0),
      0
    )
  )

  function setCategory(cat) {
    activeCategory.value = cat
  }

  function setTier(tier) {
    activeTier.value = tier
  }

  function isLearned(id) {
    return learnedSpells.value.includes(id)
  }

  // --- Fiche détaillée : focus sur Fermer, retour du focus à la carte ---
  async function openInspector(spell, event) {
    declencheur = event?.currentTarget ?? null
    currentSpell.value = spell
    inspectorOpen.value = true
    await nextTick()
    closeBtn.value?.focus()
  }

  function closeInspector() {
    inspectorOpen.value = false
    currentSpell.value = null
    declencheur?.focus()
  }

  // Prérequis pas encore mémorisés : on ne peut pas mémoriser le sort avant eux
  const manquantsDe = (spell) =>
    isLearned(spell.id)
      ? []
      : parents(spell)
          .filter((p) => !isLearned(p.id))
          .map((p) => p.name)
  const manquants = computed(() => (currentSpell.value ? manquantsDe(currentSpell.value) : []))

  // Clic : la fiche, un instant plus tard pour laisser la place au double-clic, qui mémorise
  let attente = null
  function surClic(spell, event) {
    clearTimeout(attente)
    if (event.detail === 0) return openInspector(spell, event) // Entrée ou Espace : tout de suite
    if (event.detail > 1) return
    const cible = event.currentTarget
    attente = setTimeout(() => openInspector(spell, { currentTarget: cible }), 250)
  }

  // Oublier un prérequis oublie aussi les sorts mémorisés qui en dépendent
  function oublier(spell) {
    const aussi = dependants(spell.id, learnedSpells.value)
    const retires = new Set([spell.id, ...aussi.map((s) => s.id)])
    learnedSpells.value = learnedSpells.value.filter((x) => !retires.has(x))
    return aussi
  }

  // Double-clic : mémorise le sort, ou l'oublie s'il l'est déjà
  function memoriser(spell) {
    clearTimeout(attente)
    const manque = manquantsDe(spell)
    if (isLearned(spell.id)) {
      const aussi = oublier(spell)
      toast.info(
        `${spell.name} oublié${
          aussi.length ? `, avec ${aussi.map((s) => s.name).join(', ')}` : ''
        }.`
      )
    } else if (manque.length)
      toast.warning(`Pour ${spell.name}, mémorisez d’abord : ${manque.join(', ')}.`)
    else {
      learnedSpells.value = [...learnedSpells.value, spell.id]
      toast.success(`${spell.name} mémorisé.`)
    }
  }

  function toggleLearnSpell() {
    if (!currentSpell.value || manquants.value.length) return
    const spell = currentSpell.value
    if (!isLearned(spell.id)) learnedSpells.value = [...learnedSpells.value, spell.id]
    else {
      const aussi = oublier(spell)
      if (aussi.length)
        toast.info(`Oublié aussi, faute de prérequis : ${aussi.map((s) => s.name).join(', ')}.`)
    }
    closeInspector()
  }

  const handleKeydown = (e) => {
    if (e.key === 'Escape' && inspectorOpen.value) closeInspector()
  }

  onMounted(() => window.addEventListener('keydown', handleKeydown))
  onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<style scoped>
  /* Onglet Sorts : même vocabulaire que le wiki (losanges, Cinzel, cartes bordées) */
  .ab-head {
    margin-bottom: var(--spacing-8);
  }
  .ab-intro {
    max-width: 70ch;
    margin: 0 0 var(--spacing-6);
    color: var(--text-secondary);
  }
  /* Rappel de règle : encart discret sous l'intro */
  .ab-intro + .ab-regle {
    margin-top: calc(-1 * var(--spacing-3));
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
  }
  .ab-regle strong {
    color: var(--text-primary);
  }

  .ab-filters {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .ab-search-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-3) var(--spacing-6);
  }
  .ab-search {
    flex: 1 1 260px;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
  }
  .ab-search::placeholder {
    color: var(--input-placeholder);
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
  }
  .chips-label {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    cursor: pointer;
  }

  .chip:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }
  .chip[aria-pressed='true']::before {
    background: var(--color-secondary);
  }
  .ab-count {
    margin: 0;
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .ab-empty {
    padding: var(--spacing-8);
    text-align: center;
    color: var(--text-muted);
    font-style: italic;
  }

  /* Sections et voies */
  .ab-section + .ab-section {
    margin-top: var(--spacing-12);
  }
  .ab-section-head {
    margin-bottom: var(--spacing-4);
  }
  .ab-section-title {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .ab-section-meta {
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }

  .ab-voie {
    margin-top: var(--spacing-6);
  }
  .ab-voie-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--spacing-1) var(--spacing-3);
    margin-bottom: var(--spacing-3);
  }
  .ab-eyebrow {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    width: 100%;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-muted);
  }
  .ab-eyebrow::before {
    content: '';
    width: 11px;
    height: 11px;
    background: var(--color-secondary);
    -webkit-mask: var(--doa-arrow) center / contain no-repeat;
    mask: var(--doa-arrow) center / contain no-repeat;
  }
  .ab-voie-title {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .ab-badge,
  .ab-tier {
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
    white-space: nowrap;
  }
  .ab-badge {
    border-color: var(--color-secondary-active);
    color: var(--text-link);
  }
  .ab-voie-count {
    margin-left: auto;
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }

  /* Cartes de sort */
  .ab-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--spacing-3);
  }
  .ab-card {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    color: var(--text-secondary);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .ab-card:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .ab-card.learned {
    border-color: var(--color-secondary-active);
  }
  .ab-card-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-2);
  }
  .ab-card-name {
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }
  .ab-tier.apex,
  dd.apex {
    border-color: var(--color-primary);
    color: var(--text-accent);
  }
  .ab-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-2);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .ab-cost {
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .ab-card-desc {
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    font-size: var(--font-size-sm);
  }
  .ab-card-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
    padding-top: var(--spacing-2);
    border-top: 1px solid var(--divider-color);
    font-size: var(--font-size-xs);
  }
  .ab-state {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    color: var(--text-muted);
  }
  .ab-state::before {
    content: '';
    width: 11px;
    height: 11px;
    background: var(--border-strong);
    -webkit-mask: var(--doa-arrow) center / contain no-repeat;
    mask: var(--doa-arrow) center / contain no-repeat;
  }
  .ab-state.on {
    color: var(--text-link);
  }
  .ab-state.on::before {
    background: var(--color-secondary);
  }
  .ab-go {
    color: var(--text-link);
  }
  .ab-go::after {
    content: '→';
    display: inline-block;
    margin-left: var(--spacing-1);
    transition: transform var(--transition-fast);
  }
  .ab-card:hover .ab-go::after {
    transform: translateX(3px);
  }

  /* Fiche détaillée (même fenêtre que la recherche) */
  .ab-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1500;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 12vh var(--spacing-4) 0;
    background: var(--bg-overlay);
  }
  .ab-modal {
    width: 100%;
    max-width: 560px;
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
    box-shadow: var(--shadow-xl);
  }
  .ab-modal-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-4);
  }
  .ab-modal-title {
    margin: var(--spacing-1) 0 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .ab-close {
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
  .ab-close:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .ab-specs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
    margin: var(--spacing-6) 0;
  }
  .ab-spec-large {
    grid-column: 1 / -1;
  }
  .ab-specs div {
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--bg-surface-container-low);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
  }
  .ab-specs dt {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .ab-specs dd {
    margin: 0;
    color: var(--text-primary);
  }
  .ab-desc-title {
    margin: 0 0 var(--spacing-2);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .ab-desc {
    margin: 0;
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
  }
  .ab-modal-foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-3);
    margin-top: var(--spacing-6);
    padding-top: var(--spacing-4);
    border-top: 1px solid var(--divider-color);
  }
  .ab-learn {
    min-height: 44px;
    padding: 0 var(--spacing-5);
    background: var(--button-primary-bg);
    color: var(--button-primary-text);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
  }
  .ab-learn:hover:not(:disabled) {
    background: var(--button-primary-bg-hover);
  }
  .ab-learn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .ab-learn.learned {
    background: transparent;
    border-color: var(--border-default);
    color: var(--text-secondary);
  }

  .fade-enter-active,
  .fade-leave-active {
    transition: opacity var(--transition-normal);
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }

  /* Légende des vues Roue et Par voie */
  .ab-legende {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2) var(--spacing-5);
    margin: 0 0 var(--spacing-4);
    padding: 0;
    list-style: none;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .ab-legende li {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .ab-legende i {
    width: 14px;
    height: 14px;
    background: var(--bg-surface-container);
    border: 1.5px solid var(--border-default);
    border-radius: 50%;
  }
  .ab-legende .appris {
    background: var(--palette-crimson-950);
    border-color: var(--color-primary-hover);
  }
  .ab-legende .accessible {
    border-color: var(--palette-copper-400);
  }
  .ab-legende .verrou {
    opacity: 0.45;
  }
  .ab-legende .apex {
    box-shadow:
      0 0 0 2px var(--bg-surface),
      0 0 0 3.5px var(--palette-warning);
  }

  @media (max-width: 640px) {
    .ab-specs {
      grid-template-columns: 1fr;
    }
    .ab-modal {
      padding: var(--spacing-4);
    }
  }
</style>
