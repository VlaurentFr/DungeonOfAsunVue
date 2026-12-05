<script lang="ts" setup>
  import { computed, nextTick, onMounted, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import { MenuWiki, FilAriane } from '@/widgets/cadre-wiki'
  import { OBJETS, TableObjets, filtrer, idSection, plat, raretesPresentes } from '@/entities/objet'

  const route = useRoute()

  const requete = ref('')
  const raretes = ref<string[]>([])
  const RARETES = raretesPresentes(OBJETS)
  const filtreActif = computed(() => plat(requete.value) !== '' || raretes.value.length > 0)

  const sections = computed(() =>
    OBJETS.map((table) => ({
      table,
      id: idSection(table.titre),
      lignes: filtrer(table, requete.value, raretes.value)
    }))
  )
  const total = computed(() => sections.value.reduce((n, s) => n + s.lignes.length, 0))

  // Première section ouverte au départ ; une recherche ouvre celles qui ont des résultats
  const ouvertes = ref(new Set<string>([sections.value[0].id]))
  const toutOuvert = computed(() => ouvertes.value.size === sections.value.length)
  const basculer = (id: string, ouvert: boolean) => {
    const s = new Set(ouvertes.value)
    if (ouvert) s.add(id)
    else s.delete(id)
    ouvertes.value = s
  }
  const toutBasculer = () => {
    const ouvrir = !toutOuvert.value
    sections.value.forEach((s) => {
      if (ouvertes.value.has(s.id) !== ouvrir) deplier(s.id, ouvrir)
    })
  }

  /* ---------- Mouvement : ouverture animée et défilement doux ---------- */
  const reduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const DUREE = 280
  const animations = new Map<string, Animation>()

  // Anime la hauteur et l'opacité du contenu (API d'animation du navigateur : partout, Safari compris)
  async function deplier(id: string, ouvrir: boolean) {
    const contenu = document.querySelector<HTMLElement>(`#${id} > .contenu`)
    if (!contenu || reduit()) return basculer(id, ouvrir)
    animations.get(id)?.cancel()
    if (ouvrir) {
      basculer(id, true)
      await nextTick()
      const h = contenu.scrollHeight
      animations.set(
        id,
        contenu.animate(
          [
            { height: '0px', opacity: 0 },
            { height: `${h}px`, opacity: 1 }
          ],
          { duration: DUREE, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
        )
      )
    } else {
      const animation = contenu.animate(
        [
          { height: `${contenu.offsetHeight}px`, opacity: 1 },
          { height: '0px', opacity: 0 }
        ],
        { duration: DUREE * 0.8, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      )
      animations.set(id, animation)
      try {
        await animation.finished
        basculer(id, false)
        // On attend que la section soit vraiment fermée avant de retirer l'animation (sinon éclair)
        await nextTick()
        animation.cancel()
      } catch {
        // Animation annulée par un nouveau clic : l'état reste ouvert
      }
    }
  }

  // Défilement doux jusqu'au titre ; en remontant, la navigation réapparaît : on garde sa place
  const defilerVers = (el: HTMLElement) => {
    const haut = el.getBoundingClientRect().top
    const nav =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) ||
      68
    window.scrollTo({
      top: haut + window.scrollY - (haut < 0 ? nav : 0) - 16,
      behavior: reduit() ? 'auto' : 'smooth'
    })
  }
  watch([requete, raretes], () => {
    if (filtreActif.value)
      ouvertes.value = new Set(sections.value.filter((s) => s.lignes.length).map((s) => s.id))
  })

  const basculerRarete = (r: string) => {
    raretes.value = raretes.value.includes(r)
      ? raretes.value.filter((x) => x !== r)
      : [...raretes.value, r]
  }
  const reinitialiser = () => {
    requete.value = ''
    raretes.value = []
  }

  const compteur = computed(() =>
    total.value === 0 ? 'Aucun objet' : `${total.value} objet${total.value > 1 ? 's' : ''}`
  )

  // ?section=armes : ouvre la section et y défile en douceur (lien partageable)
  const viser = async () => {
    const id = route.query.section
    if (typeof id !== 'string' || !sections.value.some((s) => s.id === id)) return
    if (!ouvertes.value.has(id)) deplier(id, true)
    await nextTick()
    const titre = document.getElementById(id)
    if (titre) defilerVers(titre)
  }
  onMounted(viser)
  watch(() => route.query.section, viser)
</script>
<template>
  <MenuWiki></MenuWiki>

  <article
    id="wiki_container"
    class="wiki-list objets"
  >
    <FilAriane></FilAriane>
    <header class="entete">
      <h1 class="orn-title page-title">Objets</h1>
      <p class="page-intro">
        Potions, lames, focalisateurs et armures : tout ce qui se vend à l'étal d'un marchand, tout
        ce qui s'achète en Éclats de Cristal, et rien qui se rembourse. Plus un objet est rare, plus
        il est cher et difficile à trouver.
      </p>
      <dl class="legende">
        <div>
          <dt><abbr title="Éclats de Cristal">EC</abbr></dt>
          <dd>Éclats de Cristal, la monnaie</dd>
        </div>
        <div>
          <dt><abbr title="Protection, absorption de l'armure">PR</abbr></dt>
          <dd>Absorption de l'armure</dd>
        </div>
        <div>
          <dt><abbr title="Points de Qualité">PQ</abbr></dt>
          <dd>Points de Qualité (usure d'une arme ou d'une armure)</dd>
        </div>
        <div>
          <dt>Malus <abbr title="Dextérité">DEX</abbr></dt>
          <dd>Malus à la Dextérité imposé par l'armure</dd>
        </div>
      </dl>
    </header>

    <div
      class="outils"
      role="search"
    >
      <label
        class="champ"
        for="recherche-objets"
      >
        <span class="sr-only">Chercher un objet</span>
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
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          id="recherche-objets"
          v-model="requete"
          type="search"
          autocomplete="off"
          placeholder="Chercher un objet ou une propriété (potion, feu…)"
        />
      </label>
      <div
        class="pastilles"
        role="group"
        aria-label="Filtrer par rareté"
      >
        <button
          v-for="r in RARETES"
          :key="r"
          type="button"
          class="pastille-filtre"
          :aria-pressed="raretes.includes(r)"
          @click="basculerRarete(r)"
        >
          {{ r }}
        </button>
        <button
          type="button"
          class="lien-bouton"
          @click="toutBasculer"
        >
          {{ toutOuvert ? 'Tout replier' : 'Tout déplier' }}
        </button>
      </div>
      <p
        class="compteur"
        role="status"
        aria-live="polite"
      >
        {{ compteur }}<template v-if="filtreActif"> sur l'étal</template>
      </p>
    </div>

    <nav
      class="sommaire"
      aria-label="Sections du catalogue"
    >
      <RouterLink
        v-for="s in sections"
        :key="s.id"
        :to="{ query: { section: s.id } }"
        class="ancre"
        @click="route.query.section === s.id && viser()"
      >
        {{ s.table.titre }}
      </RouterLink>
    </nav>

    <div
      v-if="filtreActif && total === 0"
      class="vide"
    >
      <p>Rien de tel sur l'étal. Le marchand hausse les épaules.</p>
      <button
        type="button"
        class="lien-bouton"
        @click="reinitialiser"
      >
        Tout remettre sur l'étal
      </button>
    </div>

    <template
      v-for="s in sections"
      :key="s.id"
    >
      <details
        v-show="!filtreActif || s.lignes.length"
        :id="s.id"
        class="section"
        :open="ouvertes.has(s.id)"
        @toggle="basculer(s.id, ($event.target as HTMLDetailsElement).open)"
      >
        <summary @click.prevent="deplier(s.id, !ouvertes.has(s.id))">
          <h2 class="titre">
            {{ s.table.titre }}
            <span class="nb"
              >·
              {{
                filtreActif
                  ? `${s.lignes.length} sur ${s.table.lignes.length}`
                  : s.table.lignes.length
              }}</span
            >
          </h2>
          <span
            class="filet"
            aria-hidden="true"
          ></span>
          <span class="action">
            <span class="s-show">Déplier</span><span class="s-hide">Replier</span>
          </span>
        </summary>
        <div class="contenu">
          <TableObjets
            :table="s.table"
            :lignes="s.lignes"
          />
        </div>
      </details>
    </template>

    <p class="voir-aussi">
      <span>Voir aussi :</span>
      <RouterLink :to="{ path: '/regles', query: { tab: 'tab-gear' } }">l'équipement</RouterLink>
      <RouterLink :to="{ path: '/regles', query: { tab: 'tab-corruption' } }"
        >la Corruption et l'économie</RouterLink
      >
      <RouterLink :to="{ path: '/regles', query: { tab: 'tab-abilities' } }">les sorts</RouterLink>
    </p>
  </article>
</template>

<style scoped>
  .objets {
    max-width: 960px;
    min-width: 0;
    gap: var(--spacing-6);
    color: var(--text-primary);
  }
  .entete {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .page-intro {
    max-width: 65ch;
  }
  .legende {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2) var(--spacing-6);
    margin: 0;
  }
  .legende div {
    display: flex;
    gap: var(--spacing-2);
  }
  .legende dt {
    color: var(--text-accent);
    white-space: nowrap;
  }
  .legende dd {
    margin: 0;
    color: var(--text-secondary);
  }
  abbr {
    text-decoration: underline dotted;
    text-underline-offset: 3px;
    cursor: help;
  }

  .outils {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .champ {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 48px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    color: var(--color-secondary);
  }
  .champ:focus-within {
    border-color: var(--color-secondary-hover);
    outline: var(--state-focus-ring-width) solid var(--state-focus-ring);
    outline-offset: 2px;
  }
  .champ svg {
    flex: none;
    width: 20px;
    height: 20px;
  }
  .champ input {
    flex: 1;
    min-width: 0;
    height: 100%;
    min-height: 44px;
    background: transparent;
    border: none;
    outline: none;
    color: var(--input-text);
    font-size: var(--font-size-base);
  }
  .champ input::placeholder {
    color: var(--input-placeholder);
  }
  .pastilles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
  }
  .pastille-filtre,
  .lien-bouton {
    min-height: 44px;
    padding: 0 var(--spacing-4);
    border-radius: var(--radius-full);
    font: inherit;
    cursor: pointer;
  }
  .pastille-filtre {
    background: var(--button-secondary-bg);
    border: 1px solid var(--button-secondary-border);
    color: var(--button-secondary-text);
  }
  .pastille-filtre:hover {
    background: var(--button-secondary-bg-hover);
  }
  .pastille-filtre[aria-pressed='true'] {
    background: var(--state-selected-bg);
    border-color: var(--state-selected-border);
  }
  .lien-bouton {
    background: transparent;
    border: none;
    color: var(--text-link);
  }
  .lien-bouton:hover {
    color: var(--text-link-hover);
  }
  .pastilles .lien-bouton {
    margin-left: auto;
  }
  .pastille-filtre:focus-visible,
  .lien-bouton:focus-visible,
  summary:focus-visible,
  .ancre:focus-visible {
    outline: var(--state-focus-ring-width) solid var(--state-focus-ring);
    outline-offset: 2px;
  }
  .compteur {
    margin: 0;
    color: var(--text-secondary);
  }

  .sommaire {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .ancre {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    border-radius: var(--radius-sm);
    background: var(--bg-surface-container);
    color: var(--text-link);
    text-decoration: none;
  }
  .ancre:hover {
    background: var(--bg-surface-container-high);
    color: var(--text-link-hover);
  }

  .vide {
    padding: var(--spacing-6) var(--spacing-4);
    background: var(--bg-surface-container);
    border-radius: var(--radius-md);
    text-align: center;
    color: var(--text-secondary);
  }
  .vide p {
    margin: 0 0 var(--spacing-2);
    font-style: italic;
  }

  /* Section repliable : titre + filet cuivré + verbe et chevron, sans cadre */
  .section {
    scroll-margin-top: var(--spacing-4);
  }
  summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-4);
    min-height: 56px;
    list-style: none;
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  .titre {
    flex: none;
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .nb {
    color: var(--text-secondary);
    font-family: var(--font-family-body);
    font-size: var(--font-size-base);
    font-variant-numeric: tabular-nums;
  }
  .filet {
    flex: 1;
    min-width: var(--spacing-4);
    height: 1px;
    background: linear-gradient(90deg, var(--divider-ornamental), transparent);
  }
  .action {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .action::after {
    content: '';
    width: 8px;
    height: 8px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .s-hide,
  .section[open] .s-show {
    display: none;
  }
  .section[open] .s-hide {
    display: inline;
  }
  .section[open] .action::after {
    transform: translateY(2px) rotate(-135deg);
  }
  summary:hover .action {
    color: var(--text-link-hover);
  }

  .voir-aussi {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: var(--spacing-4);
    margin: 0;
    color: var(--text-secondary);
  }
  .voir-aussi a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
  }

  @media (max-width: 600px) {
    .titre {
      flex: 1;
      font-size: var(--font-size-lg);
    }
    .filet {
      display: none;
    }
    .pastilles .lien-bouton {
      margin-left: 0;
    }
  }
  /* Le contenu se replie dans sa propre boîte pendant l'animation */
  .contenu {
    overflow: clip;
  }
</style>
