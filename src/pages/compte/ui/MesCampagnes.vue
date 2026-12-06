<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { RouterLink } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import { ApiError } from '@/shared/api'
  import { accepterInvitation, creerCampagne, listerCampagnes, type Campagne } from '@/entities/campagne'

  const campagnes = ref<Campagne[]>([])
  const nouveauNom = ref('')
  const libelles = { mj: 'Vous êtes MJ', membre: 'Joueur', invitation: 'Invitation en attente' }

  const messageErreur = (err: unknown) =>
    err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.'

  async function charger() {
    campagnes.value = await listerCampagnes().catch(() => [])
  }
  onMounted(charger)

  async function creer() {
    const nom = nouveauNom.value.trim()
    if (!nom) return
    try {
      await creerCampagne(nom)
      nouveauNom.value = ''
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  async function accepter(c: Campagne) {
    try {
      await accepterInvitation(c.id)
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }
</script>

<template>
  <section class="bloc">
    <h2 class="titre-bloc">Mes campagnes</h2>

    <p
      v-if="!campagnes.length"
      class="discret"
    >
      Aucune campagne pour le moment. Créez la vôtre, ou attendez qu'un MJ vous invite.
    </p>
    <ul
      v-else
      class="liste"
    >
      <li
        v-for="c in campagnes"
        :key="c.id"
      >
        <div>
          <span class="nom">{{ c.nom }}</span>
          <span class="role">{{ libelles[c.role] }}</span>
        </div>
        <button
          v-if="c.role === 'invitation'"
          type="button"
          class="btn-grand primaire"
          @click="accepter(c)"
        >
          Accepter
        </button>
        <RouterLink
          v-else
          :to="`/compte/campagnes/${c.id}`"
          class="lien"
          >Ouvrir</RouterLink
        >
      </li>
    </ul>

    <form
      class="nouvelle"
      @submit.prevent="creer"
    >
      <label>
        Nouvelle campagne
        <input
          v-model="nouveauNom"
          maxlength="100"
          placeholder="Les Rats de Tirwar"
        />
      </label>
      <button
        type="submit"
        class="btn-grand secondaire"
      >
        Créer la campagne
      </button>
    </form>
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
    display: block;
    font-weight: var(--font-weight-semibold);
  }
  .role {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
  .lien {
    color: var(--text-accent);
    white-space: nowrap;
  }
  .nouvelle {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-4);
  }
  .nouvelle label {
    flex: 1 1 16rem;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    color: var(--text-secondary);
  }
  .nouvelle input {
    height: 44px;
    padding: 0 var(--spacing-4);
    background: var(--input-bg);
    border: 1px solid var(--border-default);
    border-radius: 4px;
    color: var(--text-primary);
    font: inherit;
  }
  .discret {
    margin: 0;
    color: var(--text-secondary);
  }
</style>
