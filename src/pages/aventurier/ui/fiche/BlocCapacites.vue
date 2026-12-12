<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useMediaQuery, useStorage } from '@vueuse/core'
  import { toast } from 'vue3-toastify'
  import SORTS from '@/data/rules/spellsAndAbilities.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import { LIBELLES, type Aventurier, type Cle } from '@/entities/aventurier'
  import {
    ArbreVoie,
    FicheSort,
    ROUE_ELEMENTAIRE,
    ROUE_MARTIALE,
    ROUE_OCCULTE,
    RoueVoies,
    dependants,
    parents,
    type Sort
  } from '@/entities/sort'
  import { ListeDeroulante, Puce } from '@/shared/ui'
  import { pointsCapacitesRestants } from '@/features/faire-evoluer-aventurier'

  const props = defineProps<{
    aventurier: Aventurier
    apprendre: (id: string) => void
    oublier: (id: string) => void
  }>()

  const ATTR_ECOLE = ECOLES.martial as Record<string, Cle>
  const jet = (s: (typeof SORTS)[number]) =>
    LIBELLES[s.category === 'Compétence Martiale' ? ATTR_ECOLE[s.subCategory] ?? 'for' : 'int']
  const capacites = computed(() =>
    props.aventurier.capacites.map((id) => SORTS.find((s) => s.id === id)).filter((s) => !!s)
  )

  const restants = computed(() => pointsCapacitesRestants(props.aventurier))
  // Prérequis pas encore appris : le sort ne peut pas être appris avant eux
  const manquants = (s: Sort) =>
    parents(s)
      .filter((p) => !props.aventurier.capacites.includes(p.id))
      .map((p) => p.name)
  const groupes = computed(() => {
    const libres = SORTS.filter((s) => !props.aventurier.capacites.includes(s.id))
    return [...new Set(libres.map((s) => s.category))].map((cat) => ({
      nom: cat === 'elemental' ? 'Magie élémentaire' : cat,
      sorts: libres
        .filter((s) => s.category === cat)
        .map((s) => {
          const manque = manquants(s)
          return {
            id: s.id,
            bloque: manque.length > 0,
            libelle:
              `${s.name} · ${s.tierLabel}` +
              (manque.length ? ` (demande ${manque.join(', ')})` : '')
          }
        })
    }))
  })
  const choix = ref('')
  function ajouter() {
    if (!choix.value) return
    props.apprendre(choix.value)
    choix.value = ''
  }

  /* ---------- Vues Liste, Roue et Arbres (le téléphone reste en liste, comme dans les règles) ---------- */
  type Vue = 'liste' | 'roue' | 'arbre'
  const VUES: { id: Vue; nom: string }[] = [
    { id: 'liste', nom: 'Liste' },
    { id: 'roue', nom: 'Roue' },
    { id: 'arbre', nom: 'Arbres' }
  ]
  // Dernière vue et dernière voie gardées d’une visite à l’autre
  const vueChoisie = useStorage<Vue>('asun-fiche-vue-sorts', 'liste')
  const etroit = useMediaQuery('(max-width: 640px)')
  const vue = computed(() => (etroit.value ? 'liste' : vueChoisie.value))

  const ROUES = [
    { titre: 'Voies élémentaires', roue: ROUE_ELEMENTAIRE },
    { titre: 'Voies occultes et célestes', roue: ROUE_OCCULTE },
    { titre: 'Disciplines martiales', roue: ROUE_MARTIALE }
  ]
  const VOIES = [
    { nom: 'Élémentaires', voies: ROUE_ELEMENTAIRE.voies },
    { nom: 'Occultes et célestes', voies: ROUE_OCCULTE.voies },
    { nom: 'Disciplines martiales', voies: ROUE_MARTIALE.voies }
  ]
  // Au premier passage, la voie du premier sort connu
  const voie = useStorage('asun-fiche-voie-sorts', capacites.value[0]?.subCategory ?? 'Feu')
  const tout = () => true

  // Comme dans les règles : clic = fiche du sort (un instant plus tard, pour laisser passer le
  // double-clic), double-clic = apprendre ou oublier sur cette fiche d'aventurier
  const ouvert = ref<Sort | null>(null)
  let declencheur: HTMLElement | null = null
  let attente: ReturnType<typeof setTimeout> | undefined
  function surClic(s: Sort, e: Event) {
    clearTimeout(attente)
    const detail = (e as MouseEvent).detail
    if (detail > 1) return
    declencheur = e.currentTarget as HTMLElement
    // Entrée ou Espace (detail 0) : tout de suite
    if (detail === 0) ouvert.value = s
    else attente = setTimeout(() => (ouvert.value = s), 250)
  }
  function fermer() {
    ouvert.value = null
    declencheur?.focus()
  }
  function depuisFiche() {
    if (ouvert.value) basculer(ouvert.value)
    fermer()
  }

  // Comme dans les règles : pas de sort sans ses prérequis ; oublier un prérequis oublie aussi
  // les sorts appris qui en dépendent
  function basculer(s: Sort) {
    clearTimeout(attente)
    if (props.aventurier.capacites.includes(s.id)) {
      const aussi = dependants(s.id, props.aventurier.capacites)
      for (const x of [s, ...aussi]) props.oublier(x.id)
      return toast.info(
        `${s.name} oublié${aussi.length ? `, avec ${aussi.map((x) => x.name).join(', ')}` : ''}.`
      )
    }
    const manque = manquants(s)
    if (manque.length)
      return toast.warning(`Pour ${s.name}, apprenez d’abord : ${manque.join(', ')}.`)
    props.apprendre(s.id)
    toast.success(`${s.name} appris.`)
  }
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-cap"
  >
    <h2
      id="t-cap"
      class="orn-title"
    >
      Sorts et compétences
    </h2>
    <div
      v-if="!etroit"
      class="vues"
      role="group"
      aria-label="Affichage"
    >
      <Puce
        v-for="v in VUES"
        :key="v.id"
        :active="vueChoisie === v.id"
        @click="vueChoisie = v.id"
      >
        {{ v.nom }}
      </Puce>
    </div>

    <template v-if="vue !== 'liste'">
      <ul
        class="legende"
        aria-label="Légende"
      >
        <li><i class="appris"></i>Appris</li>
        <li><i class="accessible"></i>Accessible</li>
        <li><i class="verrou"></i>Prérequis manquants</li>
        <li>
          Clic : fiche du sort · Double-clic : apprendre ou oublier · Survol : chemin des prérequis
        </li>
      </ul>
      <template v-if="vue === 'roue'">
        <div class="roues">
          <section
            v-for="r in ROUES"
            :key="r.titre"
            class="roue"
          >
            <h3>{{ r.titre }}</h3>
            <RoueVoies
              :roue="r.roue"
              :appris="aventurier.capacites"
              :correspond="tout"
              @ouvrir="surClic"
              @apprendre="basculer"
            />
          </section>
        </div>
      </template>
      <template v-else>
        <ListeDeroulante
          v-model="voie"
          class="choix-voie"
          aria-label="Voie à afficher"
        >
          <optgroup
            v-for="g in VOIES"
            :key="g.nom"
            :label="g.nom"
          >
            <option
              v-for="v in g.voies"
              :key="v"
              :value="v"
            >
              {{ v }}
            </option>
          </optgroup>
        </ListeDeroulante>
        <ArbreVoie
          :key="voie"
          :voie="voie"
          :etiquette="VOIES.find((g) => g.voies.includes(voie))?.nom ?? ''"
          :appris="aventurier.capacites"
          :correspond="tout"
          @ouvrir="surClic"
          @apprendre="basculer"
          @aller="voie = $event"
        />
      </template>
    </template>

    <ul
      v-else
      class="liste"
    >
      <li
        v-for="c in capacites"
        :key="c!.id"
      >
        <div>
          <strong>{{ c!.name }}</strong
          >{{ ' ' }}<small>{{ c!.cost }} · {{ c!.range }} · jet sur {{ jet(c!) }}</small>
          <p>{{ c!.desc }}</p>
        </div>
        <button
          type="button"
          class="retirer"
          :aria-label="`Oublier ${c!.name}`"
          @click="basculer(c!)"
        >
          ×
        </button>
      </li>
      <li
        v-if="!capacites.length"
        class="vide"
      >
        Aucune pour l’instant.
      </li>
    </ul>
    <p
      v-if="restants.pc > 0 || restants.pm > 0"
      class="indication"
    >
      Selon les règles, à placer :
      <strong v-if="restants.pc > 0"
        >{{ restants.pc }} point{{ restants.pc > 1 ? 's' : '' }} de compétence</strong
      ><template v-if="restants.pc > 0 && restants.pm > 0"> et </template
      ><strong v-if="restants.pm > 0"
        >{{ restants.pm }} point{{ restants.pm > 1 ? 's' : '' }} de magie</strong
      >.
    </p>
    <form
      v-if="vue === 'liste'"
      class="ajout"
      @submit.prevent="ajouter"
    >
      <ListeDeroulante
        v-model="choix"
        aria-label="Sort ou compétence à apprendre"
      >
        <option value="">Choisir un sort ou une compétence…</option>
        <optgroup
          v-for="g in groupes"
          :key="g.nom"
          :label="g.nom"
        >
          <option
            v-for="s in g.sorts"
            :key="s.id"
            :value="s.id"
            :disabled="s.bloque"
          >
            {{ s.libelle }}
          </option>
        </optgroup>
      </ListeDeroulante>
      <button
        type="submit"
        :disabled="!choix"
      >
        Apprendre
      </button>
    </form>

    <FicheSort
      v-if="ouvert"
      :sort="ouvert"
      :appris="aventurier.capacites.includes(ouvert.id)"
      :manquants="manquants(ouvert)"
      bloquant
      @fermer="fermer"
      @basculer="depuisFiche"
    />
  </section>
</template>

<style scoped>
  .carte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .carte h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .vues {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  /* Puces des vues : mêmes que les filtres du wiki (hors .wiki-list, à redonner ici) */
  .chip {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font: inherit;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .chip:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--color-secondary);
    font-weight: var(--font-weight-semibold);
  }
  /* Les deux roues côte à côte dès que la place le permet, l'une sous l'autre sinon */
  .roues {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-6);
  }
  @media (min-width: 1024px) {
    .roues {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    /* La roue martiale, seule sur sa rangée et très dense : toute la largeur */
    .roue:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
  }
  .roue {
    min-width: 0;
  }
  .roue h3 {
    margin: 0 0 var(--spacing-2);
    font-size: var(--font-size-base);
    color: var(--text-primary);
    text-align: center;
  }
  :deep(.choix-voie) {
    align-self: flex-start;
    min-width: 16rem;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
    align-items: center;
  }
  /* Légende des vues Roue et Arbres : mêmes pastilles que dans les règles */
  .legende {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2) var(--spacing-5);
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .legende li {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .legende i {
    width: 14px;
    height: 14px;
    background: var(--bg-surface-container);
    border: 1.5px solid var(--border-default);
    border-radius: 50%;
  }
  .legende .appris {
    background: var(--palette-crimson-950);
    border-color: var(--color-primary-hover);
  }
  .legende .accessible {
    border-color: var(--palette-copper-400);
  }
  .legende .verrou {
    opacity: 0.45;
  }
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste small {
    color: var(--text-muted);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .vide {
    color: var(--text-muted);
    font-style: italic;
  }
  .retirer {
    flex: none;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .retirer:hover {
    border-color: var(--border-default);
    color: var(--text-accent);
  }
  .indication {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .indication strong {
    color: var(--text-accent);
    font-weight: var(--font-weight-semibold);
  }
  .ajout {
    display: flex;
    gap: var(--spacing-1);
  }
  .ajout :deep(.liste-deroulante) {
    flex: 1 1 0;
    min-width: 0;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
    /* les select du site sont en flex : sans ça, le texte colle en haut */
    align-items: center;
  }
  .ajout button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    white-space: nowrap;
    cursor: pointer;
  }
  .ajout button:hover:not(:disabled),
  .ajout :deep(.liste-deroulante:hover:not(:disabled)) {
    border-color: var(--color-secondary-active);
  }
  .ajout button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  @media (max-width: 640px) {
    .ajout {
      flex-wrap: wrap;
    }
    .ajout :deep(.liste-deroulante) {
      flex-basis: 100%;
    }
  }
</style>
