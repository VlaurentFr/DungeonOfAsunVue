<script setup lang="ts">
  // Accès direct aux campagnes depuis le menu Outils : la même liste que dans Mon compte
  import { RouterLink } from 'vue-router'
  import { useCompte } from '@/entities/compte'
  import { MesCampagnes } from '@/widgets/mes-campagnes'

  const { compte } = useCompte()
</script>

<template>
  <article class="campagnes">
    <header>
      <p class="sur-titre">Pour jouer ensemble</p>
      <h1 class="orn-title page-title">Mes campagnes</h1>
      <p class="page-intro">
        Menez votre propre campagne, rejoignez celle d’un MJ et posez vos fiches sur la table.
      </p>
    </header>

    <MesCampagnes
      v-if="compte"
      titre="Vos tables"
    />

    <!-- Les campagnes vivent sur le compte : sans connexion, on y renvoie -->
    <section
      v-else
      class="hors-ligne carte framed"
    >
      <p>
        Les campagnes sont liées à votre compte : il permet au MJ de vous inviter par votre pseudo
        et de retrouver la table sur tous vos appareils.
      </p>
      <RouterLink
        to="/compte"
        class="btn-sobre"
        >Se connecter ou créer un compte</RouterLink
      >
    </section>
  </article>
</template>

<style scoped>
  .campagnes {
    width: 100%;
    max-width: 720px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-8);
    padding-bottom: var(--spacing-16);
  }
  .sur-titre {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .page-title {
    margin: 0;
    font-size: var(--font-size-4xl);
  }
  .page-intro {
    max-width: 62ch;
    margin: var(--spacing-3) 0 0;
    color: var(--text-secondary);
  }
  .hors-ligne {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .hors-ligne p {
    margin: 0;
    max-width: 62ch;
    color: var(--text-secondary);
  }
  .hors-ligne .btn-sobre {
    display: inline-flex;
    align-items: center;
    text-decoration: none;
  }
</style>
