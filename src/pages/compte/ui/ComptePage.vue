<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useCompte } from '@/entities/compte'
  import { ApiError } from '@/shared/api'
  import { BoutonGrand } from '@/shared/ui'
  import MesPersonnages from './MesPersonnages.vue'
  import MesCampagnes from './MesCampagnes.vue'

  const { compte, inscrire, connecter, deconnecter } = useCompte()

  const mode = ref<'connexion' | 'inscription'>('connexion')
  const pseudo = ref('')
  const motDePasse = ref('')
  // Champ piège : caché aux humains, rempli par les robots (vérifié côté API).
  const sitWeb = ref('')
  const erreur = ref('')
  const envoi = ref(false)

  const initiale = computed(() => compte.value?.pseudo.charAt(0).toUpperCase() ?? '')

  async function soumettre() {
    erreur.value = ''
    envoi.value = true
    try {
      if (mode.value === 'inscription') await inscrire(pseudo.value, motDePasse.value, sitWeb.value)
      else await connecter(pseudo.value, motDePasse.value)
      motDePasse.value = ''
    } catch (err) {
      erreur.value = err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.'
    } finally {
      envoi.value = false
    }
  }
</script>

<template>
  <article class="compte">
    <header>
      <p class="sur-titre">Le compte du joueur</p>
      <h1 class="orn-title page-title">Mon compte</h1>
      <p class="page-intro">
        <template v-if="compte">Vos personnages et vos campagnes, au même endroit.</template>
        <template v-else>
          Connectez-vous pour garder vos aventuriers sur votre compte, et les retrouver sur tous vos
          appareils.
        </template>
      </p>
    </header>

    <!-- Connecté : carte d'identité -->
    <section
      v-if="compte"
      class="identite"
    >
      <div
        class="medaillon"
        aria-hidden="true"
      >
        {{ initiale }}
      </div>
      <div class="identite-texte">
        <p class="sur-titre">Carte d’identité</p>
        <h2 class="pseudo">{{ compte.pseudo }}</h2>
        <div class="actions">
          <BoutonGrand
            variante="secondaire"
            @click="deconnecter"
            >Se déconnecter</BoutonGrand
          >
        </div>
      </div>
    </section>

    <template v-if="compte">
      <MesPersonnages />
      <MesCampagnes />
    </template>

    <!-- Déconnecté : connexion et inscription -->
    <form
      v-else
      class="formulaire"
      @submit.prevent="soumettre"
    >
      <div
        class="onglets"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="mode === 'connexion'"
          @click="mode = 'connexion'"
        >
          Connexion
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="mode === 'inscription'"
          @click="mode = 'inscription'"
        >
          Inscription
        </button>
      </div>

      <label>
        Pseudo
        <input
          v-model="pseudo"
          required
          minlength="3"
          maxlength="24"
          autocomplete="username"
        />
      </label>
      <label>
        Mot de passe
        <input
          v-model="motDePasse"
          type="password"
          required
          minlength="10"
          maxlength="200"
          :autocomplete="mode === 'inscription' ? 'new-password' : 'current-password'"
        />
      </label>

      <input
        v-model="sitWeb"
        class="piege"
        name="site_web"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
      />

      <p
        v-if="erreur"
        class="erreur"
        role="alert"
      >
        {{ erreur }}
      </p>

      <div class="actions">
        <button
          type="submit"
          class="btn-grand primaire"
          :disabled="envoi"
        >
          {{ mode === 'inscription' ? 'Créer le compte' : 'Se connecter' }}
        </button>
      </div>
    </form>
  </article>
</template>

<style scoped>
  .compte {
    width: 100%;
    max-width: 1040px;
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
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-4);
    margin-top: var(--spacing-6);
  }

  /* Connexion et inscription */
  .formulaire {
    width: 100%;
    max-width: 28rem;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-5);
  }
  .onglets {
    display: flex;
    gap: var(--spacing-2);
    border-bottom: 1px solid var(--border-default);
  }
  .onglets button {
    padding: var(--spacing-2) var(--spacing-4);
    background: none;
    border: 0;
    color: var(--text-secondary);
    font: inherit;
    cursor: pointer;
  }
  .onglets button[aria-selected='true'] {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
    box-shadow: inset 0 -2px 0 var(--color-secondary);
  }
  .formulaire label {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    color: var(--text-secondary);
  }
  .formulaire input {
    height: 44px;
    padding: 0 var(--spacing-4);
    background: var(--input-bg);
    border: 1px solid var(--border-default);
    border-radius: 4px;
    color: var(--text-primary);
    font: inherit;
  }
  .erreur {
    margin: 0;
    color: var(--color-danger-text);
  }
  .piege {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    opacity: 0;
  }

  /* Connecté : carte d'identité */
  .identite {
    display: flex;
    align-items: center;
    gap: var(--spacing-8);
    padding: var(--spacing-6);
    background: var(--card-bg);
    border: 1px solid var(--border-default);
    border-radius: 4px;
  }
  .medaillon {
    flex: none;
    width: 120px;
    height: 120px;
    display: grid;
    place-items: center;
    border: 1px solid var(--color-secondary);
    border-radius: 50%;
    background: var(--bg-surface);
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-bold);
    font-size: var(--font-size-4xl);
    color: var(--text-accent);
  }
  .identite-texte {
    min-width: 0;
  }
  .identite-texte .sur-titre {
    margin-bottom: 0;
  }
  .pseudo {
    margin: var(--spacing-1) 0 0;
    font-family: var(--font-family-heading);
    font-weight: var(--font-weight-bold);
    font-size: var(--font-size-3xl);
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  @media (max-width: 600px) {
    .identite {
      flex-direction: column;
      align-items: flex-start;
    }
  }
</style>
