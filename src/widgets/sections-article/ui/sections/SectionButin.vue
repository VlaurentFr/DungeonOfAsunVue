<script setup lang="ts">
  import { prixRevente } from '@/entities/rencontre'

  defineProps<{
    section: any
  }>()
</script>

<template>
  <div class="loot">
    <div
      v-for="(item, i) in section.content"
      :key="i"
      class="loot-item"
      :style="{ '--rarity': item.color }"
    >
      <strong class="loot-name">{{ item.title }}</strong>
      <div
        v-if="prixRevente(item.rarity)"
        class="price"
        :class="{ none: item.rarity === 'Légendaire' }"
      >
        <small>Revente</small>
        <strong>{{ prixRevente(item.rarity) }}</strong>
      </div>
      <div class="meta">
        <span class="rarity">{{ item.rarity }}</span>
        <span v-if="item.kind">{{ item.kind }}</span>
        <span v-if="item.rate">{{ item.rate }}</span>
      </div>
      <p>{{ item.content }}</p>
    </div>
  </div>
  <p class="loot-note">
    Prix de revente selon la rareté (barème des Récompenses). Un objet vendu rapporte sa valeur
    entière, partagée entre les PJ.
  </p>
</template>

<style scoped>
  /* Butin : nom + méta à gauche, prix aligné à droite */
  .loot {
    display: grid;
    gap: var(--spacing-2);
  }
  .loot-item {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: var(--spacing-1) var(--spacing-4);
    align-items: start;
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .loot-name {
    color: var(--text-primary);
  }
  .loot-item .meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1) var(--spacing-3);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .loot-item .rarity {
    color: var(--rarity, var(--text-secondary));
    font-weight: var(--font-weight-medium);
  }
  .loot-item .rarity::before {
    content: '';
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-right: var(--spacing-1);
    border-radius: var(--radius-full);
    background: currentColor;
  }
  .price {
    grid-row: 1 / span 2;
    grid-column: 2;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .price small {
    display: block;
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .price strong {
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-warning-text);
    white-space: nowrap;
  }
  .price.none strong {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-regular);
    color: var(--text-subtle);
  }
  .loot-item p {
    grid-column: 1 / -1;
    margin: var(--spacing-1) 0 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .loot-note {
    margin: var(--spacing-2) 0 0;
    font-size: var(--font-size-xs);
    color: var(--text-subtle);
  }
</style>
