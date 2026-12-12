<script setup lang="ts">
  import { computed, ref } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    CLES,
    LIBELLES,
    peupleDe,
    rangPersonnage,
    xpTotale,
    type Aventurier
  } from '@/entities/aventurier'
  import { fr } from '../../lib/format-nombre'
  import { ListeDeroulante } from '@/shared/ui'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const peuple = computed(() => peupleDe(props.aventurier))
  const sangAuChoix = computed(() => peuple.value?.bonus_sang === 'choix')

  // Un métier hors liste est un métier inventé : le joueur écrit son nom et son avantage
  const INVENTE = '__invente__'
  const officiel = computed(() => CREATION.metiers.find((m) => m.nom === props.aventurier.metier))
  const enInvention = ref(false)
  const choixMetier = computed({
    get: () =>
      officiel.value
        ? officiel.value.nom
        : enInvention.value || props.aventurier.metier
          ? INVENTE
          : '',
    set: (v: string) => {
      enInvention.value = v === INVENTE
      if (v === INVENTE) {
        if (officiel.value) props.aventurier.metier = ''
      } else {
        props.aventurier.metier = v
        props.aventurier.metierTexte = ''
      }
    }
  })

  const xp = computed(() => xpTotale(props.aventurier))
  const rang = computed(() => rangPersonnage(props.aventurier))
  const suivant = computed(() => CREATION.rangs.find((r) => r.xp > xp.value))
  const progression = computed(() =>
    suivant.value ? ((xp.value - rang.value.xp) / (suivant.value.xp - rang.value.xp)) * 100 : 100
  )
</script>

<template>
  <header class="tete">
    <label class="nom">
      <span class="sr-only">Nom de l’aventurier</span>
      <input
        v-model="aventurier.nom"
        type="text"
        maxlength="80"
      />
    </label>
    <div class="identite">
      <section class="case">
        <label
          class="etiquette"
          for="tete-peuple"
          >Peuple</label
        >
        <ListeDeroulante
          id="tete-peuple"
          v-model="aventurier.peuple"
          class="valeur"
        >
          <option
            value=""
            disabled
          >
            À choisir
          </option>
          <option
            v-for="p in CREATION.peuples"
            :key="p.id"
            :value="p.id"
          >
            {{ p.nom }} ({{ p.espece }})
          </option>
        </ListeDeroulante>
        <p
          v-if="peuple"
          class="atout"
        >
          <strong>{{ peuple.trait.nom }}</strong> {{ peuple.trait.texte }}
        </p>
        <label
          v-if="sangAuChoix"
          class="sous-champ"
        >
          Bonus de sang
          <ListeDeroulante v-model="aventurier.sangChoix">
            <option :value="null">À choisir</option>
            <option
              v-for="c in CLES"
              :key="c"
              :value="c"
            >
              +1 {{ LIBELLES[c] }}
            </option>
          </ListeDeroulante>
        </label>
      </section>

      <section class="case">
        <label
          class="etiquette"
          for="tete-metier"
          >Métier</label
        >
        <ListeDeroulante
          id="tete-metier"
          v-model="choixMetier"
          class="valeur"
        >
          <option
            value=""
            disabled
          >
            À choisir
          </option>
          <option
            v-for="m in CREATION.metiers"
            :key="m.nom"
            :value="m.nom"
          >
            {{ m.nom }}
          </option>
          <option :value="INVENTE">Inventer un métier…</option>
        </ListeDeroulante>
        <template v-if="choixMetier === INVENTE">
          <label class="sous-champ">
            Nom du métier
            <input
              v-model="aventurier.metier"
              type="text"
              maxlength="80"
              placeholder="Fossoyeur, ménestrel…"
            />
          </label>
          <label class="sous-champ">
            Son avantage
            <input
              v-model="aventurier.metierTexte"
              type="text"
              maxlength="200"
              placeholder="Le type de jet où il donne l’Avantage"
            />
          </label>
        </template>
        <p
          v-else-if="officiel"
          class="atout"
        >
          <strong>Avantage</strong> {{ officiel.texte }}
        </p>
      </section>

      <section
        class="case rang"
        aria-label="Rang"
      >
        <span
          class="etiquette"
          aria-hidden="true"
          >Rang</span
        >
        <strong class="lettre">{{ rang.rang }}</strong>
      </section>

      <section
        class="case"
        aria-label="Expérience"
      >
        <span
          class="etiquette"
          aria-hidden="true"
          >XP totale</span
        >
        <strong class="nombre">{{ fr(xp) }}</strong>
        <div
          class="jauge"
          role="progressbar"
          :aria-valuenow="Math.round(progression)"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="suivant ? `Vers le rang ${suivant.rang}` : 'Rang maximal'"
        >
          <span :style="{ width: `${progression}%` }"></span>
        </div>
        <p class="atout">
          <template v-if="suivant">Rang {{ suivant.rang }} à {{ fr(suivant.xp) }}</template>
          <template v-else>Rang maximal atteint</template>
        </p>
      </section>
    </div>
    <p
      class="sauvegarde"
      role="status"
    >
      Enregistré automatiquement.
    </p>
  </header>
</template>

<style scoped>
  .nom input {
    width: 100%;
    padding: 0;
    background: transparent;
    border: 0;
    border-bottom: 1px dashed transparent;
    color: var(--text-primary);
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-4xl);
  }
  .nom input:hover,
  .nom input:focus {
    border-bottom-color: var(--divider-ornamental);
  }

  .identite {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
    margin-top: var(--spacing-4);
  }
  @media (min-width: 900px) {
    .identite {
      grid-template-columns: minmax(0, 1.5fr) minmax(0, 1.5fr) auto minmax(0, 1fr);
    }
  }
  /* Peuple et métier prennent toute la largeur sur petit écran */
  @media (max-width: 899px) {
    .case:nth-child(-n + 2) {
      grid-column: 1 / -1;
    }
  }

  .case {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    min-width: 0;
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-top: 2px solid var(--color-secondary);
    border-radius: var(--card-radius);
  }
  .etiquette {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wider);
    text-transform: uppercase;
  }

  /* Le choix principal se lit comme un titre ; il redevient un champ au survol
     (:deep : le bouton vient de ListeDeroulante) */
  :deep(.valeur) {
    width: 100%;
    min-height: 44px;
    padding: 0 var(--spacing-2);
    margin-left: calc(-1 * var(--spacing-2));
    background: transparent;
    color: var(--text-primary);
    border: 1px solid transparent;
    border-radius: var(--input-radius);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    cursor: pointer;
  }
  :deep(.valeur:hover),
  :deep(.valeur:focus-visible) {
    background: var(--input-bg);
    border-color: var(--input-border);
  }
  .atout {
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    line-height: 1.45;
  }
  .atout strong {
    margin-right: var(--spacing-1);
    color: var(--text-link);
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-medium);
  }

  .sous-champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .sous-champ input,
  .sous-champ :deep(.liste-deroulante) {
    width: 100%;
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
  .sous-champ input:hover,
  .sous-champ :deep(.liste-deroulante:hover) {
    border-color: var(--color-secondary-active);
  }

  .rang {
    align-items: center;
    justify-content: center;
    min-width: 6.5rem;
    text-align: center;
  }
  .lettre {
    display: grid;
    place-items: center;
    width: 3.25rem;
    height: 3.25rem;
    margin: var(--spacing-2) 0;
    color: var(--text-primary);
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-medium);
    position: relative;
    isolation: isolate;
  }
  /* Losange de cuivre derrière la lettre */
  .lettre::before {
    content: '';
    position: absolute;
    inset: 0;
    border: 2px solid var(--color-secondary);
    background: var(--color-secondary-container);
    transform: rotate(45deg) scale(0.78);
    z-index: -1;
  }

  .nombre {
    color: var(--text-primary);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-medium);
    font-variant-numeric: tabular-nums;
    line-height: 44px;
  }
  .jauge {
    height: 4px;
    background: var(--bg-surface-container-highest);
    border-radius: 2px;
    overflow: hidden;
  }
  .jauge span {
    display: block;
    height: 100%;
    background: var(--color-secondary);
  }

  .sauvegarde {
    margin: var(--spacing-2) 0 0;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
</style>
