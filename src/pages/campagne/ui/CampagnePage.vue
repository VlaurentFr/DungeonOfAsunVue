<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { RouterLink, useRoute } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import { ApiError } from '@/shared/api'
  import {
    accepterInvitation,
    ajouterFiche,
    differences,
    inviter,
    listerCampagnes,
    listerFiches,
    listerPersonnages,
    reporterFiche,
    type Campagne,
    type FicheCampagne,
    type PersonnageCompte
  } from '@/entities/campagne'

  const route = useRoute()
  const id = Number(route.params.id)

  const campagne = ref<Campagne | null>(null)
  const fiches = ref<FicheCampagne[]>([])
  const mesPersonnages = ref<PersonnageCompte[]>([])
  const choix = ref<number | null>(null)
  const pseudoInvite = ref('')
  // Aperçu affiché quand le report est refusé : ce qui changerait sur la fiche d'origine
  const apercu = ref<{ ficheId: number; lignes: ReturnType<typeof differences> } | null>(null)

  const estMj = computed(() => campagne.value?.role === 'mj')
  const estMembre = computed(() => campagne.value?.role === 'membre')

  const messageErreur = (err: unknown) =>
    err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.'
  const valeur = (v: unknown) => (v === undefined ? '—' : JSON.stringify(v))

  async function charger() {
    try {
      campagne.value = (await listerCampagnes()).find((c) => c.id === id) ?? null
      if (!campagne.value || campagne.value.role === 'invitation') return
      fiches.value = await listerFiches(id)
      if (estMembre.value) mesPersonnages.value = await listerPersonnages()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }
  onMounted(charger)

  async function accepter() {
    try {
      await accepterInvitation(id)
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  async function inviterJoueur() {
    const pseudo = pseudoInvite.value.trim()
    if (!pseudo) return
    try {
      await inviter(id, pseudo)
      pseudoInvite.value = ''
      toast.success(`${pseudo} est invité.`)
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  async function ajouter() {
    if (choix.value === null) return
    try {
      await ajouterFiche(id, choix.value)
      choix.value = null
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  async function reporter(fiche: FicheCampagne) {
    apercu.value = null
    try {
      await reporterFiche(id, fiche.id)
      toast.success('Votre fiche d’origine est à jour.')
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.donnees.origine && fiche.data) {
        // Conflit : on montre ce qui différerait, sans rien écraser
        const origine = err.donnees.origine as Record<string, unknown>
        apercu.value = { ficheId: fiche.id, lignes: differences(origine, fiche.data) }
      }
      toast.error(messageErreur(err))
    }
  }
</script>

<template>
  <article class="campagne">
    <header>
      <RouterLink
        to="/compte"
        class="retour"
        >← Retour au compte</RouterLink
      >
      <p class="sur-titre">{{ campagne ? (estMj ? 'Vous êtes le MJ' : 'Campagne') : 'Campagne' }}</p>
      <h1 class="orn-title page-title">{{ campagne?.nom ?? 'Campagne introuvable' }}</h1>
    </header>

    <section
      v-if="campagne?.role === 'invitation'"
      class="bloc"
    >
      <p>Vous êtes invité à rejoindre cette campagne.</p>
      <button
        type="button"
        class="btn-grand primaire"
        @click="accepter"
      >
        Accepter l’invitation
      </button>
    </section>

    <template v-if="campagne && campagne.role !== 'invitation'">
      <section
        v-if="estMj"
        class="bloc"
      >
        <h2 class="titre-bloc">Inviter un joueur</h2>
        <form
          class="ligne"
          @submit.prevent="inviterJoueur"
        >
          <label>
            Pseudo
            <input
              v-model="pseudoInvite"
              maxlength="24"
            />
          </label>
          <button
            type="submit"
            class="btn-grand secondaire"
          >
            Inviter
          </button>
        </form>
      </section>

      <section
        v-if="estMembre"
        class="bloc"
      >
        <h2 class="titre-bloc">Ajouter une de mes fiches</h2>
        <form
          class="ligne"
          @submit.prevent="ajouter"
        >
          <label>
            Personnage
            <select v-model="choix">
              <option
                :value="null"
                disabled
              >
                Choisir un personnage
              </option>
              <option
                v-for="p in mesPersonnages"
                :key="p.id"
                :value="p.id"
              >
                {{ p.nom }}
              </option>
            </select>
          </label>
          <button
            type="submit"
            class="btn-grand secondaire"
            :disabled="choix === null"
          >
            Ajouter à la campagne
          </button>
        </form>
      </section>

      <section class="bloc">
        <h2 class="titre-bloc">Les fiches</h2>
        <p
          v-if="!fiches.length"
          class="discret"
        >
          Aucune fiche dans cette campagne pour le moment.
        </p>
        <ul
          v-else
          class="liste"
        >
          <li
            v-for="f in fiches"
            :key="f.id"
            class="fiche"
          >
            <div class="fiche-tete">
              <div>
                <span class="nom">{{ f.nom || 'Sans nom' }}</span>
                <span class="discret">{{ f.pseudo }}</span>
              </div>
              <button
                v-if="estMembre && f.data"
                type="button"
                class="btn-grand secondaire"
                @click="reporter(f)"
              >
                Reporter sur ma fiche
              </button>
            </div>

            <details v-if="f.data">
              <summary class="discret">Voir la fiche complète</summary>
              <pre class="donnees">{{ JSON.stringify(f.data, null, 2) }}</pre>
            </details>

            <div
              v-if="apercu && apercu.ficheId === f.id"
              class="apercu"
              role="alert"
            >
              <p>
                La fiche d’origine a changé depuis votre copie. Le report est refusé pour ne rien
                écraser. Voici les différences :
              </p>
              <ul>
                <li v-if="!apercu.lignes.length">Aucune différence de premier niveau.</li>
                <li
                  v-for="l in apercu.lignes"
                  :key="l.cle"
                >
                  <strong>{{ l.cle }}</strong> : sur votre fiche {{ valeur(l.actuel) }}, dans la
                  campagne {{ valeur(l.nouveau) }}
                </li>
              </ul>
            </div>
          </li>
        </ul>
      </section>
    </template>
  </article>
</template>

<style scoped>
  .campagne {
    width: 100%;
    max-width: 1040px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-8);
    padding-bottom: var(--spacing-16);
  }
  .retour {
    color: var(--text-accent);
    font-size: var(--font-size-sm);
  }
  .sur-titre {
    margin: var(--spacing-4) 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .page-title {
    margin: 0;
    font-size: var(--font-size-4xl);
  }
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
  .ligne {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-4);
  }
  .ligne label {
    flex: 1 1 16rem;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    color: var(--text-secondary);
  }
  .ligne input,
  .ligne select {
    height: 44px;
    padding: 0 var(--spacing-4);
    background: var(--input-bg);
    border: 1px solid var(--border-default);
    border-radius: 4px;
    color: var(--text-primary);
    font: inherit;
  }
  .liste {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .fiche {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--border-default);
    border-radius: 4px;
  }
  .fiche-tete {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-4);
    flex-wrap: wrap;
  }
  .fiche-tete .discret {
    margin-left: var(--spacing-3);
  }
  .nom {
    font-weight: var(--font-weight-semibold);
  }
  .discret {
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
  .donnees {
    overflow-x: auto;
    font-size: var(--font-size-xs);
    color: var(--text-secondary);
  }
  .apercu {
    padding: var(--spacing-4);
    border: 1px solid var(--color-danger-text);
    border-radius: 4px;
    color: var(--text-primary);
  }
  .apercu ul {
    margin: var(--spacing-2) 0 0;
    padding-left: var(--spacing-5);
  }
</style>
