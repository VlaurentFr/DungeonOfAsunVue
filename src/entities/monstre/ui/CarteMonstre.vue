<script lang="ts" setup>
  import { getImageUrl } from '@/shared/lib'
  import type { Monstre } from '../api/monstres'

  defineProps<{
    monstre: Monstre
    dejaVu: boolean
  }>()
</script>

<template>
  <li class="grid-item">
    <RouterLink :to="{ path: (monstre.url ?? '/wiki-monstre') + '/' + monstre.id }">
      <img
        v-if="getImageUrl(monstre.image)"
        :src="getImageUrl(monstre.image)"
        alt=""
      />
      <p
        class="consulted"
        v-if="dejaVu"
      >
        <i
          class="far fa-eye"
          aria-hidden="true"
        ></i>
        Déjà vu
      </p>
      <span
        v-if="monstre.menace"
        class="menace"
        >Menace {{ monstre.menace }}</span
      >
      <h5>{{ monstre.title }}</h5>
      <span
        v-if="monstre.role"
        class="role"
        >{{ monstre.role }} · {{ monstre.template }}</span
      >
      <p>{{ monstre.description }}</p>
    </RouterLink>
  </li>
</template>

<style scoped>
  /* Petit tampon de Menace, rappel de la fiche */
  .menace {
    align-self: flex-start;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--color-primary);
    border-radius: var(--radius-sm);
    background: var(--color-danger-container);
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .bestiaire-list h5 {
    font-family: var(--font-family-decorative);
  }
  .role {
    font-size: var(--font-size-xs);
    color: var(--text-link);
  }
</style>
