<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { toast } from 'vue3-toastify'
  import CREATION from '@/data/rules/creation.json'
  import { rangPourXp, type Aventurier } from '@/entities/aventurier'
  import {
    donsPermis,
    pointsCapacitesRestants,
    pointsLibresRestants
  } from '@/features/faire-evoluer-aventurier'
  import { fr } from '../../lib/format-nombre'

  const props = defineProps<{
    aventurier: Aventurier
    changerXp: (m: string, v: number) => void
    ouvrir: (onglet: 'perso' | 'sorts') => void
  }>()

  const ajoutXp = ref<Record<string, number | null>>({})
  // Gain ou correction : un changement de rang de maîtrise est annoncé
  function poserXp(m: string, total: number) {
    const avant = rangPourXp(props.aventurier.maitrises[m]).rang
    props.changerXp(m, total)
    const apres = rangPourXp(props.aventurier.maitrises[m]).rang
    if (apres !== avant) toast.success(`${m} passe au rang ${apres}.`)
  }
  function ajouterXp(m: string) {
    const n = Number(ajoutXp.value[m]) || 0
    if (!n) return
    poserXp(m, props.aventurier.maitrises[m] + n)
    ajoutXp.value[m] = null
  }
  // Le total s’affiche avec des espaces (« 20 000 ») : on ne garde que les chiffres
  function corrigerXp(m: string, e: Event) {
    const champ = e.target as HTMLInputElement
    const v = Number(champ.value.replace(/\D/g, ''))
    poserXp(m, v)
    champ.value = fr(props.aventurier.maitrises[m])
  }

  const libres = computed(() => pointsLibresRestants(props.aventurier))
  const capacites = computed(() => pointsCapacitesRestants(props.aventurier))
  const dons = computed(() => donsPermis(props.aventurier) - props.aventurier.dons.length)
  const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
  const aDepenser = computed(() =>
    [
      libres.value > 0 &&
        `${pluriel(libres.value, 'point')} d’attribut (« +1 rang » sur Attributs)`,
      capacites.value.pc > 0 && `${pluriel(capacites.value.pc, 'point')} de compétence`,
      capacites.value.pm > 0 && `${pluriel(capacites.value.pm, 'point')} de magie`,
      dons.value > 0 && pluriel(dons.value, 'don')
    ].filter((x): x is string => !!x)
  )
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-prog"
  >
    <h2
      id="t-prog"
      class="orn-title"
    >
      Progression
    </h2>
    <p class="aide">
      L’XP gagnée se place aussitôt dans les maîtrises de votre choix. Pour corriger un total,
      cliquez dessus. Le rang du personnage suit l’XP totale.
    </p>
    <ul class="maitrises">
      <li
        v-for="m in CREATION.maitrises.liste"
        :key="m"
      >
        <span class="m-nom">
          <span
            class="rang-losange"
            :class="{ vierge: !aventurier.maitrises[m] }"
            ><span class="sr-only">Rang </span>{{ rangPourXp(aventurier.maitrises[m]).rang }}</span
          >
          <strong>{{ m }}</strong>
        </span>
        <label class="m-xp">
          <input
            :value="fr(aventurier.maitrises[m])"
            type="text"
            inputmode="numeric"
            :aria-label="`XP totale en ${m}`"
            @change="corrigerXp(m, $event)"
            @keydown.enter="($event.target as HTMLInputElement).blur()"
          />
          XP
        </label>
        <form
          class="m-ajout"
          @submit.prevent="ajouterXp(m)"
        >
          <input
            v-model.number="ajoutXp[m]"
            type="number"
            step="100"
            placeholder="+ XP"
            :aria-label="`XP à ajouter en ${m}`"
          />
          <button
            type="submit"
            :aria-label="`Ajouter l’XP en ${m}`"
          >
            Ajouter
          </button>
        </form>
      </li>
    </ul>

    <div
      v-if="aDepenser.length"
      class="a-depenser"
      role="status"
    >
      <h3>À dépenser</h3>
      <ul>
        <li
          v-for="ligne in aDepenser"
          :key="ligne"
        >
          {{ ligne }}
        </li>
      </ul>
      <div class="vers">
        <button
          v-if="libres > 0 || dons > 0"
          type="button"
          class="vers-perso"
          @click="ouvrir('perso')"
        >
          Placer dans l’onglet Personnage
        </button>
        <button
          v-if="capacites.pc > 0 || capacites.pm > 0"
          type="button"
          class="vers-perso"
          @click="ouvrir('sorts')"
        >
          Placer dans l’onglet Sorts
        </button>
      </div>
    </div>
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
  .carte h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  .aide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .maitrises {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .maitrises li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-1) 0;
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .m-nom strong {
    color: var(--text-primary);
  }
  .m-nom {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
  }
  /* Rang dans un losange de cuivre, comme celui du personnage dans l’en-tête */
  .rang-losange {
    position: relative;
    isolation: isolate;
    display: grid;
    flex: none;
    place-items: center;
    width: 2rem;
    height: 2rem;
    color: var(--text-primary);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }
  .rang-losange::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: var(--color-secondary-container);
    border: 1px solid var(--color-secondary);
    transform: rotate(45deg) scale(0.74);
  }
  /* Maîtrise sans XP : losange éteint */
  .rang-losange.vierge {
    color: var(--text-muted);
  }
  .rang-losange.vierge::before {
    background: var(--bg-surface-container-high);
    border-color: var(--border-strong);
  }
  .m-xp {
    display: inline-flex;
    align-items: baseline;
    gap: var(--spacing-1);
    color: var(--text-secondary);
    white-space: nowrap;
    cursor: text;
  }
  .m-xp input {
    width: 7ch;
    padding: 0;
    background: transparent;
    border: 0;
    border-bottom: 1px dashed transparent;
    color: inherit;
    font: inherit;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .m-xp input:hover,
  .m-xp input:focus {
    border-bottom-color: var(--divider-ornamental);
    color: var(--text-primary);
  }
  .m-ajout {
    display: flex;
    gap: var(--spacing-1);
  }
  .m-ajout input {
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
  }
  .m-ajout input {
    width: 7rem;
  }
  .m-ajout button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .a-depenser {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    padding: var(--spacing-4);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
  }
  .a-depenser ul {
    margin: 0;
    padding-left: var(--spacing-5);
    color: var(--text-secondary);
  }
  .vers {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .vers-perso {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .vers-perso:hover {
    border-color: var(--color-secondary-active);
  }

  @media (max-width: 640px) {
    .maitrises li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .m-ajout {
      grid-column: 1 / -1;
    }
    .m-ajout input {
      flex: 1;
    }
  }
</style>
