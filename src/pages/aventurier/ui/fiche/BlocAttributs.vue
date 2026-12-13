<script setup lang="ts">
  import { computed, ref } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    CLES,
    LIBELLES,
    attributsEnCombat,
    attributsFinaux,
    bonusSang,
    protection,
    rangPersonnage,
    rangPourXp,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'
  import { peutMonter } from '@/features/faire-evoluer-aventurier'
  import { fr } from '../../lib/format-nombre'
  import { Infobulle } from '@/shared/ui/tooltip'

  // Les champs écrivent directement dans l’aventurier : le conteneur sauvegarde ce même objet (voulu).
  const props = defineProps<{ aventurier: Aventurier }>()

  const f = computed(() => attributsFinaux(props.aventurier))
  const sang = computed(() => bonusSang(props.aventurier))
  const ATTR_MAITRISE = CREATION.maitrises.attribut as Record<string, Cle>
  // Hors correction, seuls les « +1 rang » s’affichent ; le crayon ouvre la correction de la base et des rangs
  const edition = ref(false)
  // Le joueur règle tout lui-même ; les bornes évitent seulement une valeur absurde
  const changerBase = (c: Cle, pas: number) =>
    (props.aventurier.attributs[c] = Math.max(0, Math.min(20, props.aventurier.attributs[c] + pas)))
  const changerRang = (c: Cle, pas: number) =>
    (props.aventurier.pointsLibres[c] = Math.max(0, props.aventurier.pointsLibres[c] + pas))
  const pr = computed(() => protection(props.aventurier))
  // Toutes les maîtrises, les plus travaillées d’abord ; sans XP, elles restent au rang E
  const maitrises = computed(() =>
    CREATION.maitrises.liste
      .map((nom) => {
        const xp = props.aventurier.maitrises[nom] ?? 0
        return { nom, ...rangPourXp(xp), xp }
      })
      .sort((a, b) => b.xp - a.xp)
  )
  // Esquive et jets de touche se font avec la DEX alourdie par l’armure portée
  const combat = computed(() => attributsEnCombat(props.aventurier))
  const esquive = computed(
    () => CREATION.esquive.find((e) => combat.value.agi >= e.dex_min)?.malus ?? 0
  )
</script>

<template>
  <section
    class="carte framed"
    aria-labelledby="t-attr"
  >
    <div class="entete">
      <h2
        id="t-attr"
        class="orn-title"
      >
        Attributs
      </h2>
      <Infobulle
        :texte="edition ? 'Terminer la correction' : 'Corriger la base ou les points de rang'"
        ><button
          type="button"
          class="crayon"
          :aria-pressed="edition"
          @click="edition = !edition"
        >
          <svg
            v-if="!edition"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
          </svg>
          {{ edition ? 'Terminer' : 'Corriger' }}
        </button></Infobulle
      >
    </div>
    <p
      v-if="edition"
      class="aide"
    >
      Corrigez la valeur de base et les points de rang avec − et +. Le total ajoute aussi le bonus
      de sang.
    </p>
    <dl
      class="attributs"
      :class="{ edition }"
    >
      <div
        v-for="c in CLES"
        :key="c"
      >
        <dt>{{ LIBELLES[c] }}</dt>
        <dd :class="{ alourdi: combat[c] !== f[c] }">{{ combat[c] }}</dd>
        <template v-if="edition">
          <span
            v-for="r in [
              { nom: 'Base', val: aventurier.attributs[c], changer: changerBase },
              { nom: 'Rang', val: aventurier.pointsLibres[c], changer: changerRang }
            ]"
            :key="r.nom"
            class="base"
            role="group"
            :aria-label="`${LIBELLES[c]}, ${r.nom.toLowerCase()}`"
          >
            <small>{{ r.nom }}</small>
            <button
              type="button"
              :aria-label="`${LIBELLES[c]}, ${r.nom.toLowerCase()} −1`"
              @click="r.changer(c, -1)"
            >
              −
            </button>
            <span>{{ r.val }}</span>
            <button
              type="button"
              :aria-label="`${LIBELLES[c]}, ${r.nom.toLowerCase()} +1`"
              @click="r.changer(c, 1)"
            >
              +
            </button>
          </span>
          <small v-if="sang[c]">+{{ sang[c] }} Sang</small>
        </template>
        <small v-else-if="sang[c] || aventurier.pointsLibres[c]"
          >{{ aventurier.attributs[c] }} de base<template v-if="sang[c]">
            +{{ sang[c] }} Sang</template
          ><template v-if="aventurier.pointsLibres[c]">
            +{{ aventurier.pointsLibres[c] }} rang</template
          ></small
        >
        <small
          v-if="combat[c] !== f[c]"
          class="armure"
          >{{ combat[c] - f[c] }} armure ({{ f[c] }} sans)</small
        >
        <button
          v-if="!edition && peutMonter(aventurier, c)"
          type="button"
          class="monter"
          :aria-label="`Placer un point de rang en ${LIBELLES[c]}`"
          @click="aventurier.pointsLibres[c]++"
        >
          +1 rang
        </button>
      </div>
    </dl>
    <dl class="combat">
      <div>
        <dt>Esquive</dt>
        <dd>{{ esquive }} au seuil des attaquants</dd>
      </div>
      <div>
        <dt>Protection</dt>
        <dd :class="{ depasse: pr.portee > pr.max }">
          PR {{ pr.efficace }} / {{ pr.max }} max (rang
          {{ rangPersonnage(aventurier).rang }})<template v-if="pr.portee > pr.max">
            · {{ pr.portee }} portée, surplus sans effet</template
          >
        </dd>
      </div>
      <div v-if="pr.malusDex">
        <dt>Malus de DEX de l’armure</dt>
        <dd class="depasse">{{ pr.malusDex }}</dd>
      </div>
    </dl>
    <h3
      id="t-maitrises"
      class="sous-titre"
    >
      Maîtrises
    </h3>
    <dl
      class="combat"
      aria-labelledby="t-maitrises"
    >
      <div
        v-for="m in maitrises"
        :key="m.nom"
        :class="{ sans: !m.xp }"
      >
        <dt>
          {{ m.nom }} {{ m.rang }}
          <small>{{ LIBELLES[ATTR_MAITRISE[m.nom] ?? 'for'] }} · {{ fr(m.xp) }} XP</small>
        </dt>
        <dd>
          d20 ≤ {{ combat[ATTR_MAITRISE[m.nom] ?? 'for'] + m.touche
          }}<template v-if="m.de"> · dégâts +{{ m.de }}</template>
        </dd>
      </div>
    </dl>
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
  .attributs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--spacing-2);
    margin: 0;
  }
  .attributs > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-2);
    padding: var(--spacing-2);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  .attributs dt {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .attributs dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .attributs small {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    text-align: center;
  }
  .attributs dd.alourdi,
  .attributs small.armure {
    color: var(--text-accent);
  }
  .entete {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-3);
  }
  .crayon {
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
  .crayon:hover {
    border-color: var(--color-secondary-active);
  }
  .crayon[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }
  .crayon svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .aide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .base {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .base button {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    cursor: pointer;
  }
  .base button:hover {
    background: var(--state-hover-overlay);
  }
  /* En correction : libellé au-dessus de chaque réglage, sinon la carte déborde à quatre colonnes */
  .attributs .base {
    flex-wrap: wrap;
    justify-content: center;
  }
  .base small {
    flex-basis: 100%;
  }
  @media (max-width: 640px) {
    .attributs.edition {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .base span {
    min-width: 2ch;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  .monter {
    min-height: 32px;
    padding: 0 var(--spacing-2);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .combat {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .combat > div {
    display: flex;
    justify-content: space-between;
    gap: var(--spacing-3);
    padding: var(--spacing-1) 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .combat dt {
    color: var(--text-muted);
  }
  .combat dd {
    margin: 0;
    color: var(--text-primary);
    text-align: right;
  }
  .combat dd.depasse {
    color: var(--text-accent);
  }
  /* Collé à sa liste : la carte espace ses blocs, on reprend une partie de cet écart */
  .sous-titre {
    margin: 0 0 calc(-1 * var(--spacing-2));
    color: var(--text-primary);
    font-size: var(--font-size-base);
  }
  .combat dt small {
    margin-left: var(--spacing-1);
    color: var(--text-subtle);
    font-size: var(--font-size-xs);
  }
  .combat > div.sans :is(dt, dd) {
    color: var(--text-subtle);
  }
</style>
