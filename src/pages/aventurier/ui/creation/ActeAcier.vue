<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import {
    LIBELLES,
    maitrisePrincipale,
    pointsCapacites,
    rangPourXp,
    xpTotale,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'
  import { capacitesDeDepart, xpMaxDepart } from '@/features/creer-aventurier'

  // L'acte édite l'aventurier en place, exprès : c'est le même objet que le conteneur enregistre
  const props = defineProps<{ aventurier: Aventurier; setChoisiALaMain: boolean }>()
  const emit = defineEmits<{ 'update:setChoisiALaMain': [value: boolean] }>()
  // Dans le script plutôt que dans le template : Prettier y casse « ([…] as const) »
  const TYPES_CAPACITE = ['pc', 'pm'] as const

  const xpDepart = CREATION.maitrises.xp_depart
  const xpPlacee = computed(() => xpTotale(props.aventurier))
  const PALIERS = CREATION.rangs.filter((r) => r.xp > 0 && r.xp <= xpMaxDepart())
  function placerXp(m: string, xp: number) {
    const autres = xpPlacee.value - props.aventurier.maitrises[m]
    props.aventurier.maitrises[m] = Math.max(0, Math.min(xp, xpMaxDepart(), xpDepart - autres))
    garderCapacitesValides()
    proposerSet()
  }
  const points = computed(() => pointsCapacites(props.aventurier))
  const OPTIONS_PC = capacitesDeDepart('pc')
  const OPTIONS_PM = capacitesDeDepart('pm')
  const ATTR_ECOLE = (s: (typeof OPTIONS_PC)[number]) =>
    s.category === 'Compétence Martiale'
      ? LIBELLES[(CREATION_ECOLES[s.subCategory] ?? 'for') as Cle]
      : 'INT'
  const CREATION_ECOLES = ECOLES.martial as Record<string, string>
  const choisies = (type: 'pc' | 'pm') =>
    props.aventurier.capacites.filter((id) =>
      (type === 'pc' ? OPTIONS_PC : OPTIONS_PM).some((s) => s.id === id)
    )
  function basculerCapacite(id: string, type: 'pc' | 'pm') {
    const liste = props.aventurier.capacites
    if (liste.includes(id)) props.aventurier.capacites = liste.filter((x) => x !== id)
    else if (choisies(type).length < points.value[type]) props.aventurier.capacites = [...liste, id]
  }
  // Moins de points après un changement d'XP : on retire les capacités en trop
  function garderCapacitesValides() {
    for (const type of ['pc', 'pm'] as const) {
      const garde = choisies(type).slice(0, points.value[type])
      props.aventurier.capacites = props.aventurier.capacites.filter(
        (id) =>
          garde.includes(id) || !(type === 'pc' ? OPTIONS_PC : OPTIONS_PM).some((s) => s.id === id)
      )
    }
  }
  const setConseille = computed(() =>
    CREATION.sets_depart.find((s) => s.maitrise === maitrisePrincipale(props.aventurier))
  )
  function choisirSet(id: string) {
    const s = CREATION.sets_depart.find((x) => x.id === id)
    if (!s) return
    props.aventurier.set = id
    props.aventurier.equipement = s.objets.map((o) => ({
      nom: o.nom,
      detail: o.detail,
      qte: o.qte
    }))
  }
  // Tant que le joueur n'a rien choisi, le set suit sa maîtrise principale
  // Choix explicite du joueur : le set cesse de suivre la maîtrise principale
  function choisirSetALaMain(id: string) {
    emit('update:setChoisiALaMain', true)
    choisirSet(id)
  }
  function proposerSet() {
    if (!props.setChoisiALaMain && setConseille.value) choisirSet(setConseille.value.id)
  }
  const valeurSet = (s: (typeof CREATION.sets_depart)[number]) =>
    s.objets.reduce((t, o) => t + o.qte * o.prix, 0)
</script>

<template>
  <p class="compteur">
    XP placée : <strong>{{ xpPlacee.toLocaleString('fr-FR') }}</strong> /
    {{ xpDepart.toLocaleString('fr-FR') }}
    · rang C au plus par maîtrise
  </p>
  <ul class="maitrises">
    <li
      v-for="m in CREATION.maitrises.liste"
      :key="m"
    >
      <span class="m-nom"
        ><strong>{{ m }}</strong>
        <span class="rang">Rang {{ rangPourXp(aventurier.maitrises[m]).rang }}</span></span
      >
      <div class="pas">
        <button
          type="button"
          :aria-label="`Retirer 1 000 XP en ${m}`"
          :disabled="!aventurier.maitrises[m]"
          @click="placerXp(m, aventurier.maitrises[m] - 1000)"
        >
          −
        </button>
        <output>{{ aventurier.maitrises[m].toLocaleString('fr-FR') }}</output>
        <button
          type="button"
          :aria-label="`Ajouter 1 000 XP en ${m}`"
          :disabled="aventurier.maitrises[m] >= xpMaxDepart() || xpPlacee >= xpDepart"
          @click="placerXp(m, aventurier.maitrises[m] + 1000)"
        >
          +
        </button>
      </div>
      <div class="raccourcis">
        <button
          v-for="r in PALIERS"
          :key="r.rang"
          type="button"
          class="chip"
          :aria-pressed="aventurier.maitrises[m] === r.xp"
          @click="placerXp(m, r.xp)"
        >
          {{ r.rang }}
        </button>
      </div>
    </li>
  </ul>

  <template
    v-for="type in TYPES_CAPACITE"
    :key="type"
  >
    <div
      v-if="points[type]"
      class="bloc"
    >
      <h3>
        {{ type === 'pc' ? 'Compétence martiale' : 'Sort' }}
        <small>{{ choisies(type).length }} / {{ points[type] }}</small>
      </h3>
      <div class="choix-grille petit">
        <button
          v-for="s in type === 'pc' ? OPTIONS_PC : OPTIONS_PM"
          :key="s.id"
          type="button"
          class="option option-bouton framed"
          :class="{ choisi: aventurier.capacites.includes(s.id) }"
          :aria-pressed="aventurier.capacites.includes(s.id)"
          :disabled="!aventurier.capacites.includes(s.id) && choisies(type).length >= points[type]"
          @click="basculerCapacite(s.id, type)"
        >
          <span class="option-tete">
            <strong>{{ s.name }}</strong>
            <span class="pastille">{{ s.cost }}</span>
          </span>
          <span class="option-sous"
            >{{ s.subCategory }} · jet sur {{ ATTR_ECOLE(s) }} · {{ s.range }}</span
          >
          <span class="option-texte">{{ s.desc }}</span>
        </button>
      </div>
    </div>
  </template>

  <div class="bloc">
    <h3>Set de départ</h3>
    <div class="choix-grille petit">
      <button
        v-for="s in CREATION.sets_depart"
        :key="s.id"
        type="button"
        class="option option-bouton framed"
        :class="{ choisi: aventurier.set === s.id }"
        :aria-pressed="aventurier.set === s.id"
        @click="choisirSetALaMain(s.id)"
      >
        <span class="option-tete">
          <strong>{{ s.nom }}</strong>
          <span
            v-if="setConseille?.id === s.id"
            class="pastille conseil"
            >Conseillé</span
          >
          <span
            v-else
            class="pastille"
            >{{ s.maitrise }}</span
          >
        </span>
        <span class="option-texte">{{
          s.objets.map((o) => (o.qte > 1 ? `${o.qte} × ${o.nom}` : o.nom)).join(', ')
        }}</span>
        <span class="option-sous">Valeur : {{ valeurSet(s) }} EC</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
  .compteur {
    margin: 0;
    color: var(--text-secondary);
  }
  .compteur strong {
    color: var(--text-primary);
  }
  .bloc {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    margin-top: var(--spacing-4);
  }
  .bloc h3 {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-2);
    margin: 0;
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .bloc h3 small,
  .aide {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    margin: 0;
  }

  .choix-grille {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--spacing-3);
  }
  .choix-grille.petit {
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  }
  .option {
    display: flex;
    flex-direction: column;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .option-bouton {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    width: 100%;
    padding: var(--spacing-4);
    background: transparent;
    border: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  button.option {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
  }
  .option:hover:not(:has(:disabled)):not(:disabled) {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .option.choisi {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }
  .option:disabled,
  .option.verrouille {
    cursor: not-allowed;
    opacity: 0.55;
  }
  .option-tete {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
    color: var(--text-primary);
  }
  .option-tete strong {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
  }
  .option.choisi .option-tete strong::before {
    content: '';
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: var(--spacing-2);
    background: var(--color-secondary);
    transform: translateY(-2px) rotate(45deg);
  }
  .pastille {
    flex: none;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .pastille.conseil {
    border-color: var(--color-secondary);
  }
  .option-sous {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    font-style: italic;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    cursor: pointer;
  }
  .chip:hover {
    background: var(--state-hover-overlay);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }

  .attributs,
  .maitrises {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .attributs li,
  .maitrises li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(7rem, auto);
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .attr-nom strong,
  .m-nom strong {
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .m-nom {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .rang {
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .pas {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .pas button {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .pas button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
  }
  .pas button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .pas output {
    min-width: 4ch;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
    text-align: center;
  }
  .raccourcis {
    display: flex;
    gap: var(--spacing-1);
  }
  @media (max-width: 768px) {
    .attributs li,
    .maitrises li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .final,
    .raccourcis {
      grid-column: 1 / -1;
    }
  }
</style>
