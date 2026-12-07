<script setup lang="ts">
  // Suivi de la Pression (module optionnel) : capacité tirée de la SAG de l'aventurier.
  // Jauge, piste et Éclatements sont enregistrés avec la fiche ; le journal reste le temps de la visite.
  import { computed, ref } from 'vue'
  import { useStorage } from '@vueuse/core'
  import PRESSION from '@/data/rules/pressure.json'
  import { attributsFinaux, type Aventurier } from '@/entities/aventurier'
  import {
    capacitePression,
    etapeGonfle,
    gainGonfle,
    resoudreEclatement,
    retraitDecompresser,
    seuilZone
  } from '@/entities/regle'

  type EtatPression = Pick<Aventurier['etat'], 'pression' | 'gonfles' | 'eclatements'>

  const props = defineProps<{
    aventurier: Aventurier
    changerPression: (p: Partial<EtatPression>) => void
  }>()

  const etat = computed(() => props.aventurier.etat)
  const sag = computed(() => attributsFinaux(props.aventurier).cha)
  const capacite = computed(() => capacitePression(sag.value))
  const seuil = computed(() => seuilZone(capacite.value))
  const enZone = computed(() => etat.value.pression >= seuil.value)
  const prochain = computed(() => etapeGonfle(etat.value.gonfles))

  // Module optionnel : le joueur peut le replier, le choix vaut pour toutes ses fiches
  const replie = useStorage('asun-fiche-pression-repliee', false)

  const actionPerdue = ref(false)
  const journal = ref<string[]>([])
  const d = (faces: number) => Math.floor(Math.random() * faces) + 1

  function noter(texte: string) {
    journal.value.unshift(texte)
    if (journal.value.length > 8) journal.value.pop()
  }

  /** Applique une nouvelle Pression, puis l'Éclatement si la capacité est atteinte */
  function poser(pression: number, autres: Partial<EtatPression> = {}) {
    if (pression < capacite.value) return props.changerPression({ ...autres, pression })
    const jet = d(6)
    const { total, effet } = resoudreEclatement(jet, etat.value.eclatements)
    props.changerPression({ ...autres, pression: 0, eclatements: etat.value.eclatements + 1 })
    actionPerdue.value = true
    noter(
      `${PRESSION.eclatement.nom} ! d6 = ${jet}` +
        (total !== jet ? ` (${total} avec l'escalade)` : '') +
        ` : ${effet.nom}. ${effet.texte} Prochaine Action Principale perdue. Pression remise à 0.`
    )
  }

  function gonfler() {
    const etape = prochain.value
    const gain = gainGonfle(etape, d)
    noter(`Gonflé à bloc (${etape.rang}) : +${gain} Pression. Action Principale supplémentaire.`)
    poser(etat.value.pression + gain, { gonfles: etat.value.gonfles + 1 })
  }

  function decompresser() {
    const retire = retraitDecompresser(etat.value.pression)
    props.changerPression({ pression: etat.value.pression - retire })
    noter(`${PRESSION.decompresser.nom} : −${retire} Pression (Action Principale).`)
  }

  function ajuster(delta: number) {
    noter(`Pression ${delta > 0 ? '+' : '−'}1 (autre source).`)
    poser(Math.max(0, etat.value.pression + delta))
  }

  function finDeCombat() {
    props.changerPression({ pression: 0, eclatements: 0 })
    actionPerdue.value = false
    noter('Fin de combat : Pression remise à 0.')
  }
</script>

<template>
  <section
    class="carte framed pression"
    aria-labelledby="t-pression"
  >
    <div class="entete">
      <h2
        id="t-pression"
        class="orn-title"
      >
        Pression
      </h2>
      <span
        v-if="replie"
        class="mini"
        :class="{ zone: enZone }"
        >{{ etat.pression }} / {{ capacite }}</span
      >
      <button
        type="button"
        class="bascule"
        :aria-expanded="!replie"
        aria-controls="pression-corps"
        @click="replie = !replie"
      >
        {{ replie ? 'Déplier' : 'Replier' }}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </div>
    <div
      v-show="!replie"
      id="pression-corps"
      class="corps"
    >
      <p class="intro">
        Module optionnel. Capacité = SAG {{ sag }} + {{ PRESSION.capacite.base }}. La piste de
        Gonflé à bloc ne se vide qu'au repos long.
      </p>

      <div class="suivi-grid">
        <div>
          <div class="compteur">
            <span
              class="compteur-val"
              :class="{ zone: enZone }"
              >{{ etat.pression }}</span
            >
            <span class="compteur-cap">/ {{ capacite }}</span>
            <span
              class="etat"
              :class="{ zone: enZone }"
              >{{ enZone ? PRESSION.zone.nom : 'Au calme' }}</span
            >
          </div>
          <div
            class="jauge"
            role="meter"
            :aria-valuenow="etat.pression"
            aria-valuemin="0"
            :aria-valuemax="capacite"
            :aria-label="`Pression ${etat.pression} sur ${capacite}`"
          >
            <span
              v-for="n in capacite"
              :key="n"
              class="seg"
              :class="{ on: n <= etat.pression, zone: n >= seuil }"
            ></span>
          </div>
          <div class="jauge-legende">
            <span>0</span>
            <span>{{ PRESSION.zone.nom }} dès {{ seuil }}</span>
            <span>{{ capacite }}</span>
          </div>
          <p
            v-if="enZone || actionPerdue"
            class="alerte"
          >
            <span v-if="enZone"
              >+{{ PRESSION.zone.bonus_seuil }} au seuil de vos attaques et sorts.</span
            >
            <strong v-if="actionPerdue"> Prochaine Action Principale perdue.</strong>
          </p>
        </div>

        <dl class="reperes">
          <div>
            <dt>Prochain Gonflé à bloc</dt>
            <dd class="accent">{{ prochain.texte }}</dd>
          </div>
          <div>
            <dt>Utilisations depuis le repos long</dt>
            <dd>{{ etat.gonfles }}</dd>
          </div>
          <div>
            <dt>Éclatements ce combat</dt>
            <dd :class="{ accent: etat.eclatements }">{{ etat.eclatements }}</dd>
          </div>
        </dl>
      </div>

      <div class="actions">
        <button
          type="button"
          class="act act-main"
          @click="gonfler"
        >
          Gonflé à bloc <small>{{ prochain.texte }}</small>
        </button>
        <button
          type="button"
          class="act"
          @click="decompresser"
        >
          Décompresser <small>÷ 2</small>
        </button>
        <span
          class="ajust"
          role="group"
          aria-label="Ajuster la Pression"
        >
          <button
            type="button"
            class="act act-mini"
            aria-label="Retirer 1 Pression"
            @click="ajuster(-1)"
          >
            −1
          </button>
          <button
            type="button"
            class="act act-mini"
            aria-label="Ajouter 1 Pression"
            @click="ajuster(1)"
          >
            +1
          </button>
        </span>
        <button
          type="button"
          class="act act-ghost"
          @click="finDeCombat"
        >
          Fin de combat
        </button>
      </div>

      <ol
        v-if="journal.length"
        class="journal"
        aria-live="polite"
      >
        <li
          v-for="(ligne, i) in journal"
          :key="ligne + i"
          :class="{ recent: i === 0 }"
        >
          {{ ligne }}
        </li>
      </ol>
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
  .corps {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
  }
  .entete {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
  }
  .entete h2 {
    flex: 1 1 auto;
  }
  .mini {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mini.zone {
    color: var(--text-accent);
  }
  .bascule {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    min-height: 36px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font: inherit;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .bascule:hover {
    border-color: var(--color-secondary-active);
  }
  .bascule svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform: rotate(180deg);
  }
  .bascule[aria-expanded='false'] svg {
    transform: none;
  }
  .intro {
    margin: 0;
    color: var(--text-secondary);
  }
  .suivi-grid {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: var(--spacing-8);
    align-items: start;
  }

  .compteur {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-2);
    margin-bottom: var(--spacing-3);
  }
  .compteur-val {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-4xl);
    line-height: 1;
    color: var(--text-primary);
  }
  .compteur-val.zone {
    color: var(--text-accent);
  }
  .compteur-cap {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-muted);
  }
  .etat {
    margin-left: auto;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font-size: var(--font-size-sm);
  }
  .etat.zone {
    border-color: var(--color-primary);
    color: var(--text-accent);
    background: var(--color-danger-container);
  }

  .jauge {
    display: flex;
    gap: 3px;
  }
  .seg {
    flex: 1;
    height: 18px;
    border-radius: var(--radius-xs);
    background: var(--bg-surface-container-highest);
  }
  .seg.zone {
    box-shadow: inset 0 0 0 1px var(--color-primary-active);
  }
  .seg.on {
    background: var(--color-secondary);
  }
  .seg.on.zone {
    background: var(--color-primary);
    box-shadow: none;
  }
  .jauge-legende {
    display: flex;
    justify-content: space-between;
    margin-top: var(--spacing-2);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .alerte {
    margin: var(--spacing-4) 0 0;
    padding: var(--spacing-2) var(--spacing-3);
    border: 1px solid var(--color-primary-active);
    border-radius: var(--radius-sm);
    background: var(--color-danger-container);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }

  .reperes {
    display: grid;
    margin: 0;
  }
  .reperes > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 44px;
    border-bottom: 1px solid var(--divider-color);
  }
  .reperes dt {
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
  .reperes dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .reperes dd.accent {
    color: var(--text-accent);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    padding-top: var(--spacing-4);
    border-top: 1px solid var(--divider-color);
  }
  .act {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
  }
  .act:hover {
    background: var(--state-hover-overlay);
    border-color: var(--border-strong);
  }
  .act small {
    color: var(--text-muted);
    font-weight: var(--font-weight-regular);
  }
  .act-main {
    background: var(--button-primary-bg);
    border-color: transparent;
    color: var(--button-primary-text);
  }
  .act-main:hover {
    background: var(--button-primary-bg-hover);
    border-color: transparent;
  }
  .act-main small {
    color: var(--color-on-primary-container);
  }
  .act-mini {
    min-width: 44px;
    justify-content: center;
    padding: 0;
  }
  .ajust {
    display: inline-flex;
    gap: var(--spacing-1);
  }
  .act-ghost {
    margin-left: auto;
    border-color: transparent;
    color: var(--text-muted);
  }

  .journal {
    display: grid;
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .journal li {
    padding: var(--spacing-2) var(--spacing-3);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
  .journal li.recent {
    background: var(--bg-surface-container-low);
    color: var(--text-primary);
  }

  @media (max-width: 768px) {
    .suivi-grid {
      grid-template-columns: 1fr;
      gap: var(--spacing-6);
    }
    .act-ghost {
      margin-left: 0;
    }
  }
</style>
