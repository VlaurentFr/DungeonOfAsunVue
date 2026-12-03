<script setup lang="ts">
  import { BoutonGrand } from '@/shared/ui'
  // Création en six actes : un récit à gauche, la fiche qui se remplit à droite.
  import { computed, nextTick, ref, watch } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    ACTES,
    CLES,
    LIBELLES,
    ParcheminFiche,
    attributsFinaux,
    maitrisesActives,
    peupleDe,
    pointsCapacites,
    useAventuriers,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'
  import { erreursActe, sceller } from '@/features/creer-aventurier'
  import ActeAcier from './ActeAcier.vue'
  import ActeAme from './ActeAme.vue'
  import ActeCorps from './ActeCorps.vue'
  import ActePasse from './ActePasse.vue'
  import ActeSang from './ActeSang.vue'
  import ActeVie from './ActeVie.vue'

  const props = defineProps<{ aventurier: Aventurier }>()
  const { enregistrer } = useAventuriers()

  // Brouillon local, enregistré à chaque modification
  const b = ref<Aventurier>(JSON.parse(JSON.stringify(props.aventurier)))
  watch(b, (v) => enregistrer(v), { deep: true })

  const acte = computed(() => b.value.acte ?? 0)
  const erreurs = computed(() => erreursActe(b.value, acte.value))
  /** Le premier acte incomplet : on ne peut pas sauter au-delà */
  const premierIncomplet = computed(() => {
    const i = ACTES.findIndex((_, n) => erreursActe(b.value, n).length)
    return i === -1 ? ACTES.length - 1 : i
  })
  const racine = ref<HTMLElement | null>(null)
  async function allerA(i: number) {
    if (i > premierIncomplet.value) return
    b.value.acte = i
    await nextTick()
    racine.value?.scrollIntoView({ block: 'start' })
  }

  const INTROS = [
    'La naissance. Tout commence par un peuple, et par ce qu’il vous a laissé dans les veines.',
    `L’éveil. ${CREATION.attributs.points} points à répartir entre ce que vous êtes : la force, l’adresse, l’esprit, l’intuition.`,
    `L’apprentissage. ${CREATION.maitrises.xp_depart.toLocaleString(
      'fr-FR'
    )} XP d’entraînement à placer dans vos maîtrises, et le matériel qui va avec.`,
    'L’épreuve. Ce que vous pouvez encaisser, l’Alwu que vous pouvez canaliser, et vos chances de toucher.',
    'Les cicatrices. Un talent pour commencer, et peut-être un défaut qui en paie un second.',
    'Le métier, le nom, et ce qu’on laisse derrière soi. Le scribe attend pour sceller.'
  ]

  // Ces deux états survivent au changement d'acte, d'où leur place ici et non dans les actes.
  // Tant que le joueur n'a rien choisi, le set suit sa maîtrise principale
  const setChoisiALaMain = ref(Boolean(b.value.set))
  const METIERS = CREATION.metiers.map((m) => m.nom)
  const metierLibre = ref(b.value.metier && !METIERS.includes(b.value.metier) ? b.value.metier : '')
  watch(metierLibre, (v) => {
    if (v.trim()) b.value.metier = v.trim()
  })

  const emit = defineEmits<{ scelle: [] }>()
  function poserLeSceau() {
    if (erreurs.value.length) return
    b.value = sceller(b.value)
    emit('scelle')
  }

  /* ---------- Le scribe, en marge ---------- */
  const f = computed(() => attributsFinaux(b.value))
  const points = computed(() => pointsCapacites(b.value))

  const REMARQUES_BAS: Record<Cle, string> = {
    for: 'Je note « porte des choses légères ».',
    agi: 'Je note « trébuche avec élégance ».',
    int: 'Je note « préfère qu’on lui lise les panneaux ».',
    cha: 'Je note « fait confiance aux inconnus ».'
  }
  const scribe = computed(() => {
    const a = b.value
    switch (acte.value) {
      case 0:
        return peupleDe(a)
          ? `${peupleDe(a)!.espece}, noté. ${peupleDe(a)!.trait.nom}, ça peut servir.`
          : 'Le scribe trempe sa plume. Il attend.'
      case 1: {
        const bas = CLES.find((c) => f.value[c] <= 2)
        if (bas) return `${LIBELLES[bas]} ${f.value[bas]} ? ${REMARQUES_BAS[bas]}`
        if (CLES.some((c) => f.value[c] >= 10))
          return 'Un 10 ? Le scribe lève un sourcil, puis l’écrit quand même.'
        return ''
      }
      case 2:
        if (maitrisesActives(a).length >= 2 && !points.value.pc && !points.value.pm)
          return 'Plusieurs maîtrises au rang D : polyvalent, mais aucune capacité pour commencer.'
        return ''
      case 3:
        return 'Le scribe mesure, pèse, note. Ne bougez pas.'
      case 4:
        return a.handicaps.length ? 'Un défaut contre un talent. Marché conclu.' : ''
      default:
        return a.nom ? `${a.nom}. Ça sonne bien. Enfin, ça sonne.` : ''
    }
  })
</script>

<template>
  <div
    ref="racine"
    class="creation"
  >
    <!-- Frise des actes -->
    <nav
      class="frise"
      aria-label="Actes de la création"
    >
      <ol>
        <li
          v-for="(nom, i) in ACTES"
          :key="nom"
        >
          <button
            type="button"
            :class="{
              courant: i === acte,
              fait: i !== acte && !erreursActe(b, i).length && i < premierIncomplet + 1
            }"
            :disabled="i > premierIncomplet"
            :aria-current="i === acte ? 'step' : undefined"
            @click="allerA(i)"
          >
            <span class="num">{{ i + 1 }}</span>
            <span class="nom">{{ nom }}</span>
          </button>
        </li>
      </ol>
    </nav>

    <div class="corps">
      <section
        class="acte"
        :aria-labelledby="'acte-titre'"
      >
        <p class="sur-titre">Acte {{ acte + 1 }} sur {{ ACTES.length }}</p>
        <h2
          id="acte-titre"
          class="orn-title"
        >
          {{ ACTES[acte] }}
        </h2>
        <p class="intro">{{ INTROS[acte] }}</p>

        <ActeSang
          v-if="acte === 0"
          :aventurier="b"
        />
        <ActeAme
          v-if="acte === 1"
          :aventurier="b"
        />
        <ActeAcier
          v-if="acte === 2"
          v-model:set-choisi-a-la-main="setChoisiALaMain"
          :aventurier="b"
        />
        <ActeCorps
          v-if="acte === 3"
          :aventurier="b"
        />
        <ActeVie
          v-if="acte === 4"
          :aventurier="b"
        />
        <ActePasse
          v-if="acte === 5"
          v-model:metier-libre="metierLibre"
          :aventurier="b"
        />

        <p
          v-if="scribe"
          class="scribe"
        >
          <span aria-hidden="true">✒</span> {{ scribe }}
        </p>

        <ul
          v-if="erreurs.length"
          class="manque"
          aria-live="polite"
        >
          <li
            v-for="e in erreurs"
            :key="e"
          >
            {{ e }}
          </li>
        </ul>

        <div class="navigation">
          <button
            v-if="acte > 0"
            type="button"
            class="precedent"
            @click="allerA(acte - 1)"
          >
            Acte précédent
          </button>
          <BoutonGrand
            v-if="acte < ACTES.length - 1"
            :disabled="erreurs.length > 0"
            @click="allerA(acte + 1)"
          >
            {{ ACTES[acte + 1] }}
          </BoutonGrand>
          <BoutonGrand
            v-else
            :disabled="erreurs.length > 0"
            @click="poserLeSceau"
          >
            Poser le sceau
          </BoutonGrand>
        </div>
      </section>

      <ParcheminFiche
        class="parchemin-col"
        :aventurier="b"
      />
    </div>
  </div>
</template>

<style scoped>
  .creation {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
    scroll-margin-top: calc(var(--header-height) + var(--spacing-4));
  }

  .frise ol {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: none;
  }
  .frise button {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    width: 100%;
    min-height: 44px;
    padding: var(--spacing-2);
    background: transparent;
    border: 0;
    border-bottom: 2px solid var(--border-default);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  .frise button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .frise button:not(:disabled):hover {
    color: var(--text-primary);
  }
  .frise .num {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 24px;
    height: 24px;
    border: 1px solid currentColor;
    border-radius: var(--radius-sm);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
  }
  .frise .fait {
    color: var(--text-link);
    border-bottom-color: var(--color-secondary-active);
  }
  .frise .courant {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
    border-bottom-color: var(--color-secondary);
  }
  .frise .courant .num {
    background: var(--color-secondary);
    border-color: var(--color-secondary);
    color: var(--color-on-secondary);
  }

  .corps {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-6);
    align-items: start;
  }
  @media (min-width: 1024px) {
    .corps {
      grid-template-columns: minmax(0, 1fr) 320px;
    }
    .parchemin-col {
      position: sticky;
      top: calc(var(--header-height) + var(--spacing-4));
    }
  }
  .acte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    min-width: 0;
  }
  .sur-titre {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .acte h2 {
    margin: 0;
    font-size: var(--font-size-3xl);
  }
  .intro {
    max-width: 60ch;
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-lg);
  }

  .scribe {
    margin: 0;
    padding-left: var(--spacing-4);
    border-left: 1px solid var(--divider-ornamental);
    color: var(--text-secondary);
    font-style: italic;
  }
  .scribe span {
    color: var(--text-accent);
    font-style: normal;
  }
  .manque {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    padding-left: var(--spacing-5);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .navigation {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3);
    margin-top: var(--spacing-2);
  }
  .navigation .btn-grand {
    margin-left: auto;
  }
  .navigation .btn-grand:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
  .precedent {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: none;
    border: 0;
    color: var(--text-link);
    cursor: pointer;
  }
  .precedent::before {
    content: '←';
    margin-right: var(--spacing-1);
  }
  @media (max-width: 768px) {
    .frise ol {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
    .frise .nom {
      display: none;
    }
    .frise button {
      justify-content: center;
    }
    .navigation .btn-grand {
      flex: 1 1 calc(100% - 2 * var(--btn-fil));
    }
  }
</style>
