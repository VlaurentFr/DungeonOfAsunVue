<script setup lang="ts">
  import { computed } from 'vue'
  import CREATION from '@/data/rules/creation.json'
  import {
    LIBELLES,
    attributsEnCombat,
    attributsFinaux,
    maitrisesActives,
    paMax,
    pvMax,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'

  // Lecture seule : cet acte ne modifie pas l'aventurier
  const props = defineProps<{ aventurier: Aventurier }>()

  const f = computed(() => attributsFinaux(props.aventurier))
  const ATTR_MAITRISE = CREATION.maitrises.attribut as Record<string, Cle>
  // L’armure du set choisi alourdit la DEX en combat (esquive, jets de DEX), pas les PV
  const c = computed(() => attributsEnCombat(props.aventurier))
  const esquive = computed(() => CREATION.esquive.find((e) => c.value.agi >= e.dex_min)?.malus ?? 0)
</script>

<template>
  <dl class="mesures">
    <div>
      <dt>Points de Vie</dt>
      <dd>
        <strong>{{ pvMax(aventurier) }}</strong>
        <small
          >FOR {{ f.for }} + DEX {{ f.agi }} + 10<template
            v-if="aventurier.dons.includes('Robustesse Épique')"
          >
            + 10 (Robustesse Épique)</template
          ><template v-if="aventurier.handicaps.includes('Chétif')"> − 10 (Chétif)</template></small
        >
      </dd>
    </div>
    <div>
      <dt>Points d’Alwu</dt>
      <dd>
        <strong>{{ paMax(aventurier) }}</strong>
        <small
          >(INT {{ f.int }} + SAG {{ f.cha }}) × 2<template
            v-if="aventurier.handicaps.includes('Lent d\'esprit')"
          >
            − 4 (Lent d’esprit)</template
          ></small
        >
      </dd>
    </div>
    <div>
      <dt>Esquive</dt>
      <dd>
        <strong>{{ esquive }}</strong>
        <small
          >au seuil de vos attaquants (DEX {{ c.agi
          }}<template v-if="c.agi !== f.agi"> avec l’armure</template>)</small
        >
      </dd>
    </div>
    <div
      v-for="m in maitrisesActives(aventurier)"
      :key="m.nom"
    >
      <dt>{{ m.nom }} · rang {{ m.rang }}</dt>
      <dd>
        <strong>d20 ≤ {{ c[ATTR_MAITRISE[m.nom] ?? 'for'] + m.touche }}</strong>
        <small
          >{{ LIBELLES[ATTR_MAITRISE[m.nom] ?? 'for'] }} {{ c[ATTR_MAITRISE[m.nom] ?? 'for'] }} +
          {{ m.touche }} de maîtrise<template v-if="m.de"> · dégâts +{{ m.de }}</template></small
        >
      </dd>
    </div>
  </dl>
</template>

<style scoped>
  .mesures {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--spacing-3);
    margin: 0;
  }
  .mesures > div {
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .mesures dt {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .mesures dd {
    margin: 0;
  }
  .mesures strong {
    display: block;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-accent);
  }
  .mesures small {
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
  }
</style>
