<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { RouterLink } from 'vue-router'
  import { listerPersonnages, type PersonnageCompte } from '@/entities/campagne'

  const personnages = ref<PersonnageCompte[]>([])
  const pret = ref(false)

  onMounted(async () => {
    personnages.value = await listerPersonnages().catch(() => [])
    pret.value = true
  })
</script>

<template>
  <section class="bloc">
    <h2 class="titre-bloc">Mes personnages</h2>
    <p
      v-if="pret && !personnages.length"
      class="discret"
    >
      Aucun personnage sur votre compte pour le moment. Créez-en un dans le
      <RouterLink to="/builder">registre des aventuriers</RouterLink>.
    </p>
    <ul
      v-else
      class="liste"
    >
      <li
        v-for="p in personnages"
        :key="p.id"
      >
        <span class="nom">{{ p.nom }}</span>
        <RouterLink
          to="/builder"
          class="lien"
          >Ouvrir dans le builder</RouterLink
        >
      </li>
    </ul>
  </section>
</template>

<style scoped>
  .bloc {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
  }
  .titre-bloc {
    margin: 0;
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-semibold);
    font-size: var(--font-size-2xl);
  }
  .liste {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-4);
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--border-default);
    border-radius: 4px;
  }
  .nom {
    font-weight: var(--font-weight-semibold);
  }
  .lien {
    color: var(--text-accent);
    white-space: nowrap;
  }
  .discret {
    margin: 0;
    color: var(--text-secondary);
  }
</style>
