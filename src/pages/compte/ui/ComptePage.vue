<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useCompte } from '@/entities/compte'
  import { ApiError } from '@/shared/api'

  const { compte, chargerSession, inscrire, connecter, deconnecter } = useCompte()

  const mode = ref<'connexion' | 'inscription'>('connexion')
  const pseudo = ref('')
  const motDePasse = ref('')
  // Champ piège : caché aux humains, rempli par les robots (vérifié côté API).
  const sitWeb = ref('')
  const erreur = ref('')
  const envoi = ref(false)

  onMounted(chargerSession)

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
  <main class="compte">
    <h1>Mon compte</h1>

    <template v-if="compte">
      <p>Connecté en tant que <strong>{{ compte.pseudo }}</strong>.</p>
      <button type="button" class="btn-grand secondaire" @click="deconnecter">Se déconnecter</button>
    </template>

    <form v-else class="formulaire" @submit.prevent="soumettre">
      <div class="onglets" role="tablist">
        <button type="button" role="tab" :aria-selected="mode === 'connexion'" @click="mode = 'connexion'">
          Connexion
        </button>
        <button type="button" role="tab" :aria-selected="mode === 'inscription'" @click="mode = 'inscription'">
          Inscription
        </button>
      </div>

      <label>
        Pseudo
        <input v-model="pseudo" required minlength="3" maxlength="24" autocomplete="username" />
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

      <input v-model="sitWeb" class="piege" name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true" />

      <p v-if="erreur" class="erreur" role="alert">{{ erreur }}</p>

      <button type="submit" class="btn-grand primaire" :disabled="envoi">
        {{ mode === 'inscription' ? 'Créer le compte' : 'Se connecter' }}
      </button>
    </form>
  </main>
</template>

<style scoped>
  .compte {
    max-width: 26rem;
    margin: 2rem auto;
    padding: 0 1rem;
  }
  .formulaire {
    display: grid;
    gap: 0.9rem;
  }
  .formulaire label {
    display: grid;
    gap: 0.3rem;
  }
  .formulaire input {
    padding: 0.5rem 0.6rem;
    font: inherit;
  }
  .onglets {
    display: flex;
    gap: 0.5rem;
  }
  .onglets button[aria-selected='true'] {
    font-weight: bold;
    text-decoration: underline;
  }
  .piege {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .erreur {
    color: #a33;
  }
</style>
