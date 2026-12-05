<script setup lang="ts">
  // Dépliable de la charte : pointillé = contenu caché, verbe + chevron
  withDefaults(defineProps<{ libelle: string; ouvrir?: string; fermer?: string }>(), {
    ouvrir: 'Ouvrir',
    fermer: 'Masquer'
  })
</script>

<template>
  <details class="depliable">
    <summary>
      <span class="libelle"
        ><slot name="libelle">{{ libelle }}</slot></span
      >
      <span class="verbe">
        <span class="ouvrir">{{ ouvrir }}</span>
        <span class="fermer">{{ fermer }}</span>
      </span>
    </summary>
    <div class="corps"><slot /></div>
  </details>
</template>

<style scoped>
  .depliable {
    border: 1px dashed var(--border-default);
    border-radius: var(--radius-sm);
  }
  summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 44px;
    padding: 0 var(--spacing-3);
    list-style: none;
    color: var(--text-secondary);
    font-size: var(--font-size-base);
    cursor: pointer;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .libelle {
    flex: 1;
    min-width: 0;
  }
  .verbe {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .verbe::after {
    content: '';
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .fermer,
  [open] .ouvrir {
    display: none;
  }
  [open] .fermer {
    display: inline;
  }
  [open] .verbe::after {
    transform: translateY(2px) rotate(-135deg);
  }
  .corps {
    padding: var(--spacing-2) var(--spacing-3) var(--spacing-3);
  }
</style>
