<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { toast } from 'vue3-toastify'
  import { useCompte } from '@/entities/compte'
  import { seDeconnecter, supprimerCompteEtDonnees } from '@/features/synchroniser-personnages'
  import { ApiError } from '@/shared/api'
  import MesPersonnages from './MesPersonnages.vue'
  import MesCampagnes from './MesCampagnes.vue'

  const { compte, inscrire, connecter } = useCompte()

  async function sortir() {
    try {
      await seDeconnecter()
    } catch {
      toast.error('Déconnexion impossible pour le moment.')
    }
  }

  const suppression = ref(false)
  const motDePasseSuppression = ref('')
  function annulerSuppression() {
    suppression.value = false
    motDePasseSuppression.value = ''
  }
  async function supprimer() {
    try {
      await supprimerCompteEtDonnees(motDePasseSuppression.value)
      annulerSuppression()
      toast.success('Votre compte a été supprimé.')
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.')
    }
  }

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
      class="identite carte framed"
    >
      <div
        class="medaillon"
        aria-hidden="true"
      >
        {{ initiale }}
      </div>
      <div class="identite-texte">
        <h2 class="pseudo">{{ compte.pseudo }}</h2>
        <p class="discret">Connecté sur cet appareil.</p>
      </div>
      <button
        type="button"
        class="btn-sobre"
        @click="sortir"
      >
        Se déconnecter
      </button>
    </section>

    <template v-if="compte">
      <div class="panneaux">
        <MesPersonnages />
        <MesCampagnes />
      </div>

      <section
        class="zone-danger"
        :class="{ ouverte: suppression }"
      >
        <button
          v-if="!suppression"
          type="button"
          class="btn-sobre danger"
          @click="suppression = true"
        >
          Supprimer mon compte…
        </button>
        <form
          v-else
          class="formulaire"
          @submit.prevent="supprimer"
        >
          <p class="texte-danger">
            Cette action est définitive : vos personnages, vos campagnes et vos invitations seront
            effacés, ici et sur le serveur. Pour confirmer, saisissez votre mot de passe.
          </p>
          <label>
            Mot de passe
            <input
              v-model="motDePasseSuppression"
              type="password"
              required
              autocomplete="current-password"
            />
          </label>
          <div class="actions-ligne">
            <button
              type="submit"
              class="btn-sobre danger"
              :disabled="!motDePasseSuppression"
            >
              Supprimer définitivement
            </button>
            <button
              type="button"
              class="btn-sobre"
              @click="annulerSuppression"
            >
              Annuler
            </button>
          </div>
        </form>
      </section>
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
    min-height: 44px;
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
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .formulaire input {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    color: var(--input-text);
    font: inherit;
    font-size: var(--font-size-base);
  }
  .formulaire input:hover {
    border-color: var(--color-secondary-active);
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

  /* Connecté : suppression du compte */
  /* Connecté : suppression du compte, à l'écart en bas de page ; ouverte, un cadre plein couleur sang */
  .zone-danger {
    margin-top: var(--spacing-4);
  }
  .zone-danger.ouverte {
    padding: var(--spacing-5);
    background: var(--color-danger-container);
    border: 1px solid var(--color-primary);
    border-radius: var(--card-radius);
  }
  .texte-danger {
    margin: 0;
    color: var(--text-primary);
  }
  .actions-ligne {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .discret {
    margin: var(--spacing-1) 0 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }

  /* Personnages et campagnes côte à côte sur grand écran */
  .panneaux {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-5);
    align-items: stretch;
  }
  @media (min-width: 900px) {
    .panneaux {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  /* Connecté : carte d'identité */
  .identite {
    display: flex;
    align-items: center;
    gap: var(--spacing-5);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .medaillon {
    flex: none;
    width: 64px;
    height: 64px;
    display: grid;
    place-items: center;
    border: 1px solid var(--color-secondary-active);
    border-radius: 50%;
    background: var(--bg-surface-container);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--color-secondary);
  }
  .identite-texte {
    flex: 1;
    min-width: 0;
  }
  .pseudo {
    margin: 0;
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-2xl);
    font-weight: normal;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  @media (max-width: 600px) {
    .identite {
      flex-wrap: wrap;
    }
    .identite .btn-sobre {
      flex: 1 1 100%;
    }
  }
</style>
