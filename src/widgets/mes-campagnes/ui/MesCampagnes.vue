<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { RouterLink } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import { ApiError } from '@/shared/api'
  import {
    accepterInvitation,
    creerCampagne,
    listerCampagnes,
    nbInvitations,
    refuserInvitation,
    type Campagne
  } from '@/entities/campagne'

  // Titre du panneau : la page Mes campagnes en prend un autre pour ne pas se répéter
  withDefaults(defineProps<{ titre?: string }>(), { titre: 'Mes campagnes' })

  const campagnes = ref<Campagne[]>([])
  const nouveauNom = ref('')
  // Les invitations passent devant : c'est la seule chose qui attend une réponse
  const invitations = computed(() => campagnes.value.filter((c) => c.role === 'invitation'))
  const tables = computed(() => campagnes.value.filter((c) => c.role !== 'invitation'))

  const messageErreur = (err: unknown) =>
    err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.'

  async function charger() {
    campagnes.value = await listerCampagnes().catch(() => [])
    // La pastille de la navigation suit la liste qu'on vient de lire
    nbInvitations.value = invitations.value.length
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

  async function refuser(c: Campagne) {
    try {
      await refuserInvitation(c.id)
      toast.info(`Invitation à ${c.nom} refusée.`)
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  async function accepter(c: Campagne) {
    try {
      await accepterInvitation(c.id)
      toast.success(`Vous avez rejoint ${c.nom}.`)
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }
</script>

<template>
  <section
    class="panneau carte framed"
    aria-labelledby="t-campagnes"
  >
    <h2
      id="t-campagnes"
      class="orn-title"
    >
      {{ titre }} <span class="nb">{{ tables.length }}</span>
    </h2>

    <ul
      v-if="invitations.length"
      class="invitations"
      aria-label="Invitations en attente"
    >
      <li
        v-for="c in invitations"
        :key="c.id"
      >
        <span class="texte">
          <span class="nom">{{ c.nom }}</span>
          <span class="meta">Un MJ vous invite à sa table.</span>
        </span>
        <span class="choix">
          <button
            type="button"
            class="btn-sobre"
            @click="accepter(c)"
          >
            Accepter
          </button>
          <button
            type="button"
            class="btn-sobre"
            @click="refuser(c)"
          >
            Refuser
          </button>
        </span>
      </li>
    </ul>

    <p
      v-if="!tables.length && !invitations.length"
      class="discret"
    >
      Aucune campagne pour le moment. Créez la vôtre, ou attendez qu’un MJ vous invite.
    </p>
    <ul
      v-if="tables.length"
      class="lignes"
    >
      <li
        v-for="c in tables"
        :key="c.id"
      >
        <RouterLink
          :to="`/compte/campagnes/${c.id}`"
          class="ligne"
        >
          <span class="texte">
            <span class="nom">{{ c.nom }}</span>
          </span>
          <span
            class="role"
            :class="c.role"
            >{{ c.role === 'mj' ? 'MJ' : 'Joueur' }}</span
          >
          <span
            class="aller"
            aria-hidden="true"
          ></span>
        </RouterLink>
      </li>
    </ul>

    <form
      class="nouvelle"
      @submit.prevent="creer"
    >
      <label>
        Mener une nouvelle campagne
        <input
          v-model="nouveauNom"
          maxlength="100"
          placeholder="Les Rats de Tirwar"
        />
      </label>
      <button
        type="submit"
        class="btn-sobre"
        :disabled="!nouveauNom.trim()"
      >
        Créer
      </button>
    </form>
  </section>
</template>

<style scoped>
  /* Panneau du compte : carte à équerres, lignes réglées entièrement cliquables */
  .panneau {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .panneau h2 {
    margin: 0 0 var(--spacing-1);
    font-size: var(--font-size-xl);
  }
  .nb {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
  }
  .lignes,
  .invitations {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .lignes li + li {
    border-top: 1px solid var(--divider-color);
  }
  .ligne {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 56px;
    padding: var(--spacing-2);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    text-decoration: none;
  }
  .ligne:hover {
    background: var(--state-hover-overlay);
  }
  .texte {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .nom {
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-lg);
    overflow-wrap: anywhere;
  }
  .meta {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  /* Rôle à cette table : le sang marque ce qui revient au MJ */
  .role {
    flex: none;
    padding: 2px var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-xs);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .role.mj {
    border-color: var(--color-primary);
    color: var(--color-danger-text);
  }
  .aller {
    flex: none;
    width: 8px;
    height: 8px;
    margin-right: var(--spacing-2);
    border-top: 2px solid var(--text-link);
    border-right: 2px solid var(--text-link);
    transform: rotate(45deg);
    transition: transform var(--transition-fast);
  }
  .ligne:hover .aller {
    transform: translateX(3px) rotate(45deg);
  }
  /* Invitation : un cadre cuivré, la seule ligne qui attend une réponse */
  .invitations li {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
  }
  .choix {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .invitations li + li {
    margin-top: var(--spacing-2);
  }
  .nouvelle {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-2);
    margin-top: auto;
    padding-top: var(--spacing-3);
    border-top: 1px dashed var(--border-default);
  }
  .nouvelle label {
    flex: 1 1 12rem;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .nouvelle input {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    color: var(--input-text);
    font: inherit;
  }
  .nouvelle input:hover {
    border-color: var(--color-secondary-active);
  }
  .discret {
    margin: 0;
    color: var(--text-secondary);
  }
</style>
