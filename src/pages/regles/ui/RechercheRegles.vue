<script setup lang="ts">
  // Recherche dans les titres de section de tous les chapitres ; « / » y place le curseur.
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { useMediaQuery } from '@vueuse/core'
  import { ONGLETS } from '../config/onglets'
  import { rechercher, type Section } from '../lib/sections'

  const props = defineProps<{ sections: Section[]; compact?: boolean }>()

  const router = useRouter()
  // Une seule recherche par vue (accueil ou chapitre) : un identifiant fixe suffit
  const id = 'recherche-regles'
  const champ = ref<HTMLInputElement>()
  const requete = ref('')
  // Sur téléphone, l'exemple long serait tronqué
  const etroit = useMediaQuery('(max-width: 600px)')

  const resultats = computed(() => rechercher(props.sections, requete.value))
  const chapitre = (onglet: string) => ONGLETS.find((o) => o.id === onglet)?.long ?? ''
  const cible = (s: Section) => ({ query: { tab: s.onglet, section: s.id } })

  const vider = () => (requete.value = '')
  const allerPremier = () => {
    const premier = resultats.value[0]
    if (!premier) return
    router.push(cible(premier))
    vider()
  }

  const raccourci = (e: KeyboardEvent) => {
    const cibleTape = e.target as HTMLElement
    if (e.key !== '/' || cibleTape.closest('input, textarea, select, [contenteditable]')) return
    e.preventDefault()
    champ.value?.focus()
  }
  onMounted(() => window.addEventListener('keydown', raccourci))
  onBeforeUnmount(() => window.removeEventListener('keydown', raccourci))
</script>

<template>
  <div
    class="recherche"
    :class="{ compact }"
    role="search"
  >
    <label
      :for="id"
      class="sr-only"
      >Chercher une règle</label
    >
    <div class="champ">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <circle
          cx="11"
          cy="11"
          r="7"
        />
        <path d="m20 20-4-4" />
      </svg>
      <input
        :id="id"
        ref="champ"
        v-model="requete"
        type="search"
        autocomplete="off"
        :placeholder="
          compact && etroit
            ? 'Chercher…'
            : compact || etroit
              ? 'Chercher une règle…'
              : 'Agonie, Absorption, avantage… tapez une règle'
        "
        @keydown.enter.prevent="allerPremier"
        @keydown.esc="vider"
      />
      <kbd aria-hidden="true">/</kbd>
    </div>

    <div
      v-if="requete.trim()"
      class="resultats"
    >
      <ul v-if="resultats.length">
        <li
          v-for="s in resultats"
          :key="s.id"
        >
          <RouterLink
            :to="cible(s)"
            @click="vider"
          >
            <span class="titre">{{ s.titre }}</span>
            <span class="chapitre">{{ chapitre(s.onglet) }}</span>
          </RouterLink>
        </li>
      </ul>
      <p
        v-else
        class="vide"
      >
        Aucune règle à ce nom. Même Neien n’en a jamais entendu parler.
      </p>
    </div>
    <p
      class="sr-only"
      aria-live="polite"
    >
      {{ requete.trim() ? `${resultats.length} résultat${resultats.length > 1 ? 's' : ''}` : '' }}
    </p>
  </div>
</template>

<style scoped>
  .recherche {
    position: relative;
  }
  .champ {
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    min-height: 64px;
    padding: 0 var(--spacing-5);
    background: var(--bg-surface);
    border: 1px solid var(--border-interactive);
    border-radius: var(--radius-sm);
    color: var(--color-secondary);
  }
  .champ:focus-within {
    border-color: var(--color-secondary-hover);
    outline: 2px solid var(--state-focus-ring);
    outline-offset: 2px;
  }
  .compact .champ {
    min-height: 44px;
    gap: var(--spacing-3);
    padding: 0 var(--spacing-3);
  }
  svg {
    flex: none;
    width: 22px;
    height: 22px;
  }
  .compact svg {
    width: 18px;
    height: 18px;
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text-primary);
    font-size: var(--font-size-lg);
  }
  .compact input {
    font-size: var(--font-size-base);
  }
  input::placeholder {
    color: var(--text-muted);
  }
  input::-webkit-search-cancel-button {
    display: none;
  }
  kbd {
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-xs);
  }
  .resultats {
    position: absolute;
    z-index: 20;
    top: calc(100% + var(--spacing-1));
    right: 0;
    left: 0;
    background: var(--bg-surface-container-high);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
  }
  ul {
    margin: 0;
    padding: var(--spacing-1) 0;
    list-style: none;
  }
  li a {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--spacing-1) var(--spacing-4);
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-4);
    color: var(--text-primary);
    text-decoration: none;
  }
  li a:hover,
  li a:focus-visible {
    background: var(--state-hover-overlay);
  }
  .titre {
    font-weight: var(--font-weight-medium);
  }
  .chapitre {
    color: var(--text-muted);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
  }
  .vide {
    margin: 0;
    padding: var(--spacing-4);
    color: var(--text-secondary);
  }
  /* Pas de clavier physique (ou pas la place) : pas de raccourci */
  @media (hover: none), (max-width: 600px) {
    kbd {
      display: none;
    }
  }
</style>
