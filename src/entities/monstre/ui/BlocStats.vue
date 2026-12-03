<script lang="ts" setup>
  import { computed } from 'vue'
  import { malusJoueur } from '../lib/stats.js'

  const props = defineProps<{
    article: {
      pv?: number | null
      attaque?: { bonus?: number | null; degats?: string }
      attributs?: Record<string, number>
      role?: string
      template?: string
    }
  }>()

  // Libellés des attributs (clés JSON inchangées : agi = DEX, cha = SAG)
  const ATTRIBUTS = [
    { key: 'for', label: 'FOR' },
    { key: 'agi', label: 'DEX' },
    { key: 'int', label: 'INT' },
    { key: 'cha', label: 'SAG' }
  ]

  const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`)

  // Malus du joueur pour toucher, selon la DEX du monstre (même barème que le créateur)
  const malus = computed(() => {
    const dex = props.article.attributs?.agi
    if (dex == null) return null
    const m = malusJoueur(dex)
    return m === 0 ? 'aucun malus pour le toucher' : `${m} pour le toucher`
  })
</script>

<template>
  <dl class="statblock framed">
    <div
      v-if="article.pv != null"
      class="stat"
    >
      <dt>PV</dt>
      <dd>{{ article.pv }}</dd>
    </div>
    <div
      v-if="article.attaque?.bonus != null"
      class="stat"
    >
      <dt>Touche du MJ</dt>
      <dd>
        1D20 ≤ {{ article.attaque.bonus + 10 }}
        <small>({{ signed(article.attaque.bonus) }})</small>
      </dd>
    </div>
    <div
      v-if="article.attaque?.degats"
      class="stat"
    >
      <dt>Dégâts</dt>
      <dd>{{ article.attaque.degats }}</dd>
    </div>
    <div
      v-if="article.attributs?.agi != null"
      class="stat"
    >
      <dt>DEX</dt>
      <dd>
        {{ article.attributs.agi }} <small>({{ malus }})</small>
      </dd>
    </div>
    <div
      v-if="article.role"
      class="stat role"
    >
      <dt>Rôle</dt>
      <dd>{{ article.role }}</dd>
    </div>
    <div
      v-if="article.template"
      class="stat role"
    >
      <dt>Template</dt>
      <dd>{{ article.template }}</dd>
    </div>
    <div
      v-if="article.attributs"
      class="attrs"
    >
      <span
        v-for="attr in ATTRIBUTS"
        :key="attr.key"
        >{{ attr.label }} <b>{{ article.attributs[attr.key] }}</b></span
      >
    </div>
  </dl>
</template>

<style scoped>
  .statblock {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin: 0;
    overflow: hidden;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .stat {
    padding: var(--spacing-3) var(--spacing-4);
    border-right: 1px solid var(--divider-color);
    border-bottom: 1px solid var(--divider-color);
  }
  .stat:nth-child(3n) {
    border-right: 0;
  }
  .stat dt {
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
    text-transform: uppercase;
    color: var(--text-muted);
  }
  .stat dd {
    margin: 0;
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }
  .stat dd small {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    color: var(--text-muted);
  }
  .stat.role dd {
    font-family: var(--font-family-heading);
    color: var(--text-link);
  }
  .attrs {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2) var(--spacing-4);
    padding: var(--spacing-3) var(--spacing-4);
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .attrs b {
    color: var(--text-primary);
  }

  @media (max-width: 768px) {
    .statblock {
      grid-template-columns: repeat(2, 1fr);
    }
    .stat:nth-child(3n) {
      border-right: 1px solid var(--divider-color);
    }
    .stat:nth-child(2n) {
      border-right: 0;
    }
    .stat dd small {
      display: block;
    }
  }
</style>
