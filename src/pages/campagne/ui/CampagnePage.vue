<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { RouterLink, useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import { ApiError } from '@/shared/api'
  import { useCompte } from '@/entities/compte'
  import { normaliser, resume, synchroniser } from '@/entities/aventurier'
  import {
    accepterInvitation,
    actualiserFiche,
    ajouterFiche,
    differences,
    inviter,
    listerCampagnes,
    listerFiches,
    listerPersonnages,
    reporterFiche,
    refuserInvitation,
    retirerFiche,
    supprimerCampagne,
    type Campagne,
    type FicheCampagne,
    type PersonnageCompte
  } from '@/entities/campagne'

  const route = useRoute()
  const id = Number(route.params.id)
  const { compte } = useCompte()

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
  // Ma copie : c'est moi qui peux la modifier et la reporter
  const estMienne = (f: FicheCampagne) =>
    !!compte.value && compte.value.pseudo.toLowerCase() === f.pseudo.toLowerCase()

  const router = useRouter()
  // Ma copie d'abord, puis celles des autres joueurs
  const triees = computed(() =>
    [...fiches.value].sort((a, b) => Number(estMienne(b)) - Number(estMienne(a)))
  )
  // Résumé de chaque carte ; null quand le détail n'est pas envoyé (fiche d'un autre joueur)
  const resumes = computed(
    () =>
      new Map(
        fiches.value.map((f) => {
          const a = f.data ? normaliser(f.data) : null
          return [f.id, a ? resume(a) : null]
        })
      )
  )
  const meta = (f: FicheCampagne) => {
    const r = resumes.value.get(f.id)
    return r ? [r.peuple, `Rang ${r.rang}`, r.principale].filter(Boolean).join(' · ') : ''
  }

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

  async function refuser() {
    try {
      await refuserInvitation(id)
      toast.info('Invitation refusée.')
      router.push('/compte')
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  const suppression = ref(false)
  async function supprimer() {
    if (!campagne.value) return
    try {
      await supprimerCampagne(id)
      toast.info(`${campagne.value.nom} a été supprimée.`)
      router.push('/compte')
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

  async function reporter(fiche: FicheCampagne, forcer = false) {
    if (
      forcer &&
      !window.confirm(
        'Remplacer la fiche d’origine par votre copie ? Les différences listées seront écrasées.'
      )
    )
      return
    apercu.value = null
    try {
      await reporterFiche(id, fiche.id, forcer)
      toast.success('Votre fiche d’origine est à jour.')
      // La fiche d'origine a changé sur le compte : ce navigateur la récupère
      await synchroniser()
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.donnees.origine && fiche.data) {
        // Conflit : on montre ce qui différerait, sans rien écraser
        const origine = err.donnees.origine as Record<string, unknown>
        apercu.value = { ficheId: fiche.id, lignes: differences(origine, fiche.data) }
      }
      toast.error(messageErreur(err))
    }
  }

  const aRetirer = ref<number | null>(null)
  async function retirer(fiche: FicheCampagne) {
    try {
      await retirerFiche(id, fiche.id)
      aRetirer.value = null
      if (apercu.value?.ficheId === fiche.id) apercu.value = null
      toast.info(`${fiche.nom || 'La fiche'} a quitté la campagne.`)
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  async function reprendre(fiche: FicheCampagne) {
    if (
      !window.confirm(
        'Vos modifications de cette copie seront remplacées par la fiche d’origine. Continuer ?'
      )
    )
      return
    apercu.value = null
    try {
      await actualiserFiche(id, fiche.id)
      toast.success('Votre copie reprend la version d’origine.')
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }
</script>

<template>
  <article class="campagne">
    <RouterLink
      to="/compte"
      class="retour"
      >Mon compte</RouterLink
    >
    <header>
      <p class="sur-titre">{{ estMj ? 'Vous êtes le MJ' : 'Campagne' }}</p>
      <h1 class="orn-title page-title">{{ campagne?.nom ?? 'Campagne introuvable' }}</h1>
    </header>

    <section
      v-if="campagne?.role === 'invitation'"
      class="bloc invitation carte framed"
    >
      <p>Vous êtes invité à rejoindre cette campagne.</p>
      <div class="actions-ligne">
        <button
          type="button"
          class="btn-grand primaire orn-aucun"
          @click="accepter"
        >
          Accepter l’invitation
        </button>
        <button
          type="button"
          class="btn-sobre"
          @click="refuser"
        >
          Refuser
        </button>
      </div>
    </section>

    <template v-if="campagne && campagne.role !== 'invitation'">
      <section
        v-if="estMj"
        class="bloc"
        aria-labelledby="t-inviter"
      >
        <h2
          id="t-inviter"
          class="orn-title"
        >
          Inviter un joueur
        </h2>
        <form
          class="ligne"
          @submit.prevent="inviterJoueur"
        >
          <label>
            Pseudo du joueur
            <input
              v-model="pseudoInvite"
              maxlength="24"
            />
          </label>
          <button
            type="submit"
            class="btn-sobre"
            :disabled="!pseudoInvite.trim()"
          >
            Inviter
          </button>
        </form>
      </section>

      <section
        v-if="estMembre"
        class="bloc"
        aria-labelledby="t-ajouter"
      >
        <h2
          id="t-ajouter"
          class="orn-title"
        >
          Ajouter une de mes fiches
        </h2>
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
            class="btn-sobre"
            :disabled="choix === null"
          >
            Ajouter à la campagne
          </button>
        </form>
      </section>

      <section
        class="bloc"
        aria-labelledby="t-fiches"
      >
        <h2
          id="t-fiches"
          class="orn-title"
        >
          Les fiches
        </h2>
        <p
          v-if="!fiches.length"
          class="discret"
        >
          Aucune fiche dans cette campagne pour le moment.
        </p>
        <ul
          v-else
          class="cartes"
        >
          <li
            v-for="f in triees"
            :key="f.id"
            class="carte framed"
            :class="{ large: apercu?.ficheId === f.id, mienne: estMienne(f) }"
          >
            <component
              :is="estMienne(f) && f.data ? 'button' : 'div'"
              :type="estMienne(f) && f.data ? 'button' : undefined"
              class="ouvrir"
              @click="
                estMienne(f) && f.data && router.push(`/compte/campagnes/${id}/fiches/${f.id}`)
              "
            >
              <span class="statut">{{ estMienne(f) ? 'Votre copie' : f.pseudo }}</span>
              <span
                class="nom"
                :class="{ anonyme: !f.nom }"
                >{{ f.nom || 'Sans nom' }}</span
              >
              <template v-if="resumes.get(f.id)">
                <span class="meta">{{ meta(f) }}</span>
                <span class="jauges">
                  <span><small>PV</small> {{ resumes.get(f.id)!.pv }}</span>
                  <span><small>PA</small> {{ resumes.get(f.id)!.pa }}</span>
                </span>
              </template>
              <span
                v-else
                class="reserve"
                >Seuls son joueur et le MJ en voient le détail.</span
              >
            </component>

            <!-- Confirmation dans la carte, comme la suppression dans Mes aventuriers -->
            <div
              v-if="aRetirer === f.id"
              class="confirmer"
              role="alert"
            >
              <p v-if="estMienne(f)">
                Retirer {{ f.nom || 'cette fiche' }} de la campagne ? Votre copie et ses
                modifications seront perdues ; votre fiche d’origine ne change pas.
              </p>
              <p v-else>
                Retirer {{ f.nom || 'cette fiche' }} ({{ f.pseudo }}) de la campagne ? Sa copie sera
                effacée ; la fiche d’origine du joueur ne change pas.
              </p>
              <div>
                <button
                  type="button"
                  class="danger"
                  @click="retirer(f)"
                >
                  Oui, retirer
                </button>
                <button
                  type="button"
                  @click="aRetirer = null"
                >
                  Annuler
                </button>
              </div>
            </div>

            <!-- Report refusé : l'origine a changé, la carte s'élargit pour montrer les différences -->
            <div
              v-else-if="apercu?.ficheId === f.id"
              class="confirmer apercu"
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
              <div>
                <button
                  type="button"
                  class="danger"
                  @click="reporter(f, true)"
                >
                  Reporter quand même
                </button>
                <button
                  type="button"
                  @click="reprendre(f)"
                >
                  Reprendre la version d’origine
                </button>
                <button
                  type="button"
                  @click="apercu = null"
                >
                  Garder ma copie telle quelle
                </button>
              </div>
            </div>

            <div
              v-else-if="estMienne(f) || estMj"
              class="outils"
            >
              <button
                v-if="f.data && estMienne(f)"
                type="button"
                @click="reporter(f)"
              >
                Reporter sur ma fiche
              </button>
              <button
                type="button"
                :aria-label="`Retirer ${f.nom || 'cette fiche'} de la campagne`"
                @click="aRetirer = f.id"
              >
                Retirer de la campagne
              </button>
            </div>
          </li>
        </ul>
      </section>

      <!-- MJ : suppression de la campagne, à l'écart en bas ; ouverte, un cadre plein couleur sang -->
      <section
        v-if="estMj"
        class="zone-danger"
        :class="{ ouverte: suppression }"
      >
        <button
          v-if="!suppression"
          type="button"
          class="btn-sobre danger"
          @click="suppression = true"
        >
          Supprimer la campagne…
        </button>
        <template v-else>
          <p>
            Supprimer {{ campagne.nom }} ? C’est définitif : les invitations, les membres et toutes
            les copies de fiches de cette campagne seront effacés. Les fiches d’origine des joueurs
            ne changent pas.
          </p>
          <div class="actions-ligne">
            <button
              type="button"
              class="btn-sobre danger"
              @click="supprimer"
            >
              Oui, supprimer la campagne
            </button>
            <button
              type="button"
              class="btn-sobre"
              @click="suppression = false"
            >
              Annuler
            </button>
          </div>
        </template>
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
  /* Même lien de retour que la fiche d'un aventurier */
  .retour {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: 44px;
    margin-bottom: calc(-1 * var(--spacing-6));
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .retour::before {
    content: '←';
    margin-right: var(--spacing-1);
  }
  .retour:hover {
    color: var(--text-link-hover);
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
  .bloc {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
  }
  .bloc h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .invitation {
    align-items: flex-start;
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .invitation p {
    margin: 0;
  }
  .ligne {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--spacing-2);
  }
  .ligne label {
    flex: 1 1 16rem;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .ligne input,
  .ligne select {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    color: var(--input-text);
    font: inherit;
  }
  .ligne :is(input, select):hover {
    border-color: var(--color-secondary-active);
  }
  /* Le select est une boîte flex : sans ça, le texte de l'option reste en haut */
  .ligne select {
    align-items: center;
  }
  /* Fiches de la table : mêmes cartes que Mes aventuriers */
  .cartes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--spacing-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .carte {
    display: flex;
    flex-direction: column;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  /* Un report refusé déplie la carte sur toute la largeur pour lire les différences */
  .carte.large {
    grid-column: 1 / -1;
  }
  .ouvrir {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-5) var(--spacing-5) var(--spacing-3);
    background: transparent;
    border: 0;
    color: var(--text-secondary);
    font: inherit;
    text-align: left;
  }
  button.ouvrir {
    cursor: pointer;
  }
  .carte:has(button.ouvrir):hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .statut {
    color: var(--text-link);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .carte:not(.mienne) .statut {
    color: var(--text-muted);
  }
  .nom {
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }
  .nom.anonyme {
    color: var(--text-muted);
    font-style: italic;
  }
  .meta,
  .reserve {
    font-size: var(--font-size-sm);
  }
  .reserve {
    color: var(--text-muted);
  }
  .jauges {
    display: flex;
    gap: var(--spacing-4);
    margin: var(--spacing-1) 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-accent);
  }
  .jauges small {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .outils,
  .confirmer > div {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1);
    padding: 0 var(--spacing-3) var(--spacing-3);
    margin-top: auto;
  }
  .outils button,
  .confirmer button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font: inherit;
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .outils button:hover,
  .confirmer button:hover {
    background: var(--state-hover-overlay);
    color: var(--text-link-hover);
  }
  .confirmer {
    margin-top: auto;
    border-top: 1px solid var(--divider-color);
  }
  .confirmer p {
    margin: 0;
    padding: var(--spacing-3) var(--spacing-4) var(--spacing-1);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }
  .confirmer .danger {
    border-color: var(--color-primary);
    color: var(--text-accent);
  }
  .apercu ul {
    margin: 0;
    padding: var(--spacing-1) var(--spacing-4) var(--spacing-2) var(--spacing-8);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    overflow-wrap: anywhere;
  }
  .discret {
    margin: 0;
    color: var(--text-secondary);
  }
  .zone-danger {
    margin-top: var(--spacing-4);
  }
  .zone-danger.ouverte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    padding: var(--spacing-5);
    background: var(--color-danger-container);
    border: 1px solid var(--color-primary);
    border-radius: var(--card-radius);
  }
  .zone-danger p {
    margin: 0;
    max-width: 70ch;
    color: var(--text-primary);
  }
  .actions-ligne {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
</style>
