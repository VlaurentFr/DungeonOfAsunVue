<script setup lang="ts">
  import { ListeDeroulante } from '@/shared/ui'
  import { computed, onMounted, ref } from 'vue'
  import { RouterLink, useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'
  import { ApiError } from '@/shared/api'
  import { useCompte } from '@/entities/compte'
  import { seancePourGroupe, useSeance } from '@/entities/seance'
  import { normaliser, resume, synchroniser } from '@/entities/aventurier'
  import { Button } from '@/shared/ui/button'
  import {
    accepterInvitation,
    actualiserFiche,
    ajouterFiche,
    differences,
    inviter,
    listerCampagnes,
    listerFiches,
    listerMembres,
    listerPersonnages,
    memeResume,
    modifierFiche,
    nbInvitations,
    retirerMembre,
    reporterFiche,
    refuserInvitation,
    retirerFiche,
    supprimerCampagne,
    type Campagne,
    type FicheCampagne,
    type Membre,
    type PersonnageCompte
  } from '@/entities/campagne'
  import { Infobulle } from '@/shared/ui/tooltip'

  const route = useRoute()
  const id = Number(route.params.id)
  const { compte } = useCompte()

  const campagne = ref<Campagne | null>(null)
  const fiches = ref<FicheCampagne[]>([])
  const membres = ref<Membre[]>([])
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
  // Retour vers la liste d'où l'on vient : Mes campagnes (menu Outils), sinon Mon compte
  const retour =
    window.history.state?.back === '/campagnes'
      ? { to: '/campagnes', nom: 'Mes campagnes' }
      : { to: '/compte', nom: 'Mon compte' }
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
  const meta = (f: FicheCampagne) => resumes.value.get(f.id)?.peuple ?? ''
  // Sous le pseudo : l'invitation en attente, sinon le nombre de fiches posées sur la table
  const detailMembre = (m: Membre) => {
    if (m.statut === 'invitation') return 'Invitation en attente'
    const n = fiches.value.filter((f) => f.pseudo.toLowerCase() === m.pseudo.toLowerCase()).length
    return n ? `${n} fiche${n > 1 ? 's' : ''}` : 'Aucune fiche pour l’instant'
  }

  // Rang, PV max, PA max : calculés quand on a la fiche, sinon le résumé publié par son joueur
  const chiffres = (f: FicheCampagne) => resumes.value.get(f.id) ?? f.resume

  // Mes copies dont le résumé public est absent ou périmé (copie neuve, reprise de l'origine) : on le republie.
  // shortcut: rafraîchi quand le joueur ouvre la campagne ou modifie sa copie, pas depuis Mes aventuriers
  async function publierResumes() {
    for (const f of fiches.value) {
      const r = resumes.value.get(f.id)
      if (!estMienne(f) || !f.data || !r) continue
      const pub = { rang: r.rang, pv: r.pv, pa: r.pa }
      if (memeResume(f.resume, pub)) continue
      await modifierFiche(id, f.id, f.data, pub).catch(() => {})
    }
  }

  async function charger() {
    try {
      const toutes = await listerCampagnes()
      campagne.value = toutes.find((c) => c.id === id) ?? null
      nbInvitations.value = toutes.filter((c) => c.role === 'invitation').length
      if (!campagne.value || campagne.value.role === 'invitation') return
      ;[fiches.value, membres.value] = await Promise.all([listerFiches(id), listerMembres(id)])
      if (estMembre.value) {
        mesPersonnages.value = await listerPersonnages()
        publierResumes()
      }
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
      router.push(retour.to)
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
      router.push(retour.to)
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  // MJ : nouvelle séance des outils du MJ, préremplie avec les fiches de la table.
  // Une séance déjà entamée (rencontre, combat) n'est remplacée qu'après confirmation.
  const { seance } = useSeance()
  const aRemplacer = ref(false)
  function preparer(confirme = false) {
    const s = seance.value
    const entamee =
      s.rencontre.creatures.length > 0 ||
      s.rencontre.surMesure.length > 0 ||
      s.combat.individus.length > 0
    if (entamee && !confirme) {
      aRemplacer.value = true
      return
    }
    seance.value = seancePourGroupe(
      fiches.value.map((f) => ({ nom: f.nom, rang: chiffres(f)?.rang ?? null }))
    )
    // Première étape de la préparation : la situation
    router.push('/outils-mj?outil=situation')
  }

  // MJ : exclure un joueur ou annuler une invitation (confirmation dans la ligne)
  const aExclure = ref<number | null>(null)
  async function exclure(m: Membre) {
    try {
      await retirerMembre(id, m.id)
      aExclure.value = null
      toast.info(
        m.statut === 'invitation'
          ? `Invitation de ${m.pseudo} annulée.`
          : `${m.pseudo} a quitté la table.`
      )
      await charger()
    } catch (err) {
      toast.error(messageErreur(err))
    }
  }

  // Joueur : quitter la campagne (ses copies partent avec)
  async function quitter() {
    if (!campagne.value || !compte.value) return
    try {
      await retirerMembre(id, compte.value.id)
      toast.info(`Vous avez quitté ${campagne.value.nom}.`)
      router.push(retour.to)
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
      membres.value = await listerMembres(id)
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

  const aReporter = ref<number | null>(null)
  async function reporter(fiche: FicheCampagne, forcer = false) {
    aReporter.value = null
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
      :to="retour.to"
      class="retour"
      >{{ retour.nom }}</RouterLink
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
        <Button
          type="button"
          @click="refuser"
        >
          Refuser
        </Button>
      </div>
    </section>

    <template v-if="campagne && campagne.role !== 'invitation'">
      <!-- MJ : ouvrir les outils du MJ avec les fiches de la table -->
      <section
        v-if="estMj"
        class="preparer framed"
      >
        <template v-if="!aRemplacer">
          <p>
            <strong>Préparer ma séance</strong>
            <span>
              {{
                fiches.length
                  ? `Les outils du MJ s’ouvrent avec les ${Math.min(fiches.length, 8)} fiche${
                      fiches.length > 1 ? 's' : ''
                    } de la table : noms des PJ et rang du groupe.`
                  : 'Aucune fiche sur la table : les outils du MJ s’ouvriront avec une séance vide.'
              }}
            </span>
          </p>
          <button
            type="button"
            class="btn-grand primaire orn-aucun"
            @click="preparer()"
          >
            Préparer ma séance
          </button>
        </template>
        <template v-else>
          <p>
            <strong>Une séance est déjà en cours dans les outils du MJ.</strong>
            <span
              >La remplacer par une séance neuve pour cette table ? Sa rencontre et son combat
              seront effacés.</span
            >
          </p>
          <div class="actions-ligne">
            <Button
              type="button"
              variant="destructive"
              @click="preparer(true)"
            >
              Oui, remplacer
            </Button>
            <Button
              type="button"
              @click="aRemplacer = false"
            >
              Annuler
            </Button>
          </div>
        </template>
      </section>

      <section
        v-if="estMj"
        class="bloc"
        aria-labelledby="t-inviter"
      >
        <h2
          id="t-inviter"
          class="titre-section"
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
          <Button
            type="submit"
            :disabled="!pseudoInvite.trim()"
          >
            Inviter
          </Button>
        </form>
      </section>

      <section
        class="bloc"
        aria-labelledby="t-table"
      >
        <h2
          id="t-table"
          class="titre-section"
        >
          La table <span class="nb">{{ membres.filter((m) => m.statut === 'membre').length }}</span>
        </h2>
        <p
          v-if="!membres.length"
          class="discret"
        >
          {{
            estMj
              ? 'Personne pour le moment : invitez vos joueurs par leur pseudo.'
              : 'Aucun joueur.'
          }}
        </p>
        <ul
          v-else
          class="membres"
        >
          <li
            v-for="m in membres"
            :key="m.id"
            :class="{ invite: m.statut === 'invitation' }"
          >
            <span
              class="medaillon"
              aria-hidden="true"
              >{{ m.pseudo.charAt(0).toUpperCase() }}</span
            >
            <span class="texte">
              <span class="pseudo"
                >{{ m.pseudo
                }}<span
                  v-if="m.id === compte?.id"
                  class="vous"
                >
                  · vous</span
                ></span
              >
              <span class="meta">{{ detailMembre(m) }}</span>
            </span>
            <template v-if="estMj">
              <span
                v-if="aExclure === m.id"
                class="confirmer-ligne"
                role="alert"
              >
                <span>{{
                  m.statut === 'invitation'
                    ? 'Annuler l’invitation ?'
                    : 'Exclure ce joueur ? Ses copies de fiches dans la campagne seront effacées.'
                }}</span>
                <Button
                  type="button"
                  variant="destructive"
                  @click="exclure(m)"
                >
                  Oui
                </Button>
                <Button
                  type="button"
                  @click="aExclure = null"
                >
                  Non
                </Button>
              </span>
              <button
                v-else
                type="button"
                class="lien"
                :aria-label="`${
                  m.statut === 'invitation' ? 'Annuler l’invitation de' : 'Exclure'
                } ${m.pseudo}`"
                @click="aExclure = m.id"
              >
                {{ m.statut === 'invitation' ? 'Annuler' : 'Exclure' }}
              </button>
            </template>
          </li>
        </ul>
      </section>

      <section
        v-if="estMembre"
        class="bloc"
        aria-labelledby="t-ajouter"
      >
        <h2
          id="t-ajouter"
          class="titre-section"
        >
          Ajouter une de mes fiches
        </h2>
        <form
          class="ligne"
          @submit.prevent="ajouter"
        >
          <label>
            Personnage
            <ListeDeroulante v-model="choix">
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
            </ListeDeroulante>
          </label>
          <Button
            type="submit"
            :disabled="choix === null"
          >
            Ajouter à la campagne
          </Button>
        </form>
      </section>

      <section
        class="bloc"
        aria-labelledby="t-fiches"
      >
        <h2
          id="t-fiches"
          class="titre-section"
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
              <span
                v-if="meta(f)"
                class="meta"
                >{{ meta(f) }}</span
              >
              <!-- Valeurs max seulement : les PV et PA courants restent entre le joueur et le MJ -->
              <dl
                v-if="chiffres(f)"
                class="chiffres"
              >
                <div>
                  <dt>Rang</dt>
                  <dd>{{ chiffres(f)!.rang }}</dd>
                </div>
                <div>
                  <dt>PV max</dt>
                  <dd>{{ chiffres(f)!.pv }}</dd>
                </div>
                <div>
                  <dt>PA max</dt>
                  <dd>{{ chiffres(f)!.pa }}</dd>
                </div>
              </dl>
              <span
                v-if="!f.data"
                class="reserve"
                >{{
                  chiffres(f)
                    ? 'Le reste de la fiche est réservé à son joueur et au MJ.'
                    : 'Rang et valeurs max apparaîtront quand son joueur ouvrira la campagne.'
                }}</span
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

            <!-- Report : il écrase la fiche d'origine, on confirme dans la carte -->
            <div
              v-else-if="aReporter === f.id"
              class="confirmer"
              role="alert"
            >
              <p>
                Remplacer votre fiche d’origine par cette copie ? Elle prendra l’état de la copie de
                campagne, et ce remplacement ne peut pas être annulé.
              </p>
              <div>
                <button
                  type="button"
                  class="danger"
                  @click="reporter(f)"
                >
                  Oui, reporter
                </button>
                <button
                  type="button"
                  @click="aReporter = null"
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
              <!-- La carte entière ouvre aussi l'éditeur, mais ce lien le rend visible -->
              <!-- Un mot et une icône ; la phrase complète en infobulle -->
              <Infobulle
                v-if="f.data && estMienne(f)"
                texte="Modifier ma copie dans cette campagne"
                ><RouterLink
                  :to="`/compte/campagnes/${id}/fiches/${f.id}`"
                  class="ouvrir-fiche"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />
                  </svg>
                  Modifier
                </RouterLink></Infobulle
              >
              <Infobulle
                v-if="f.data && estMienne(f)"
                texte="Reporter cette copie sur ma fiche d’origine"
                ><button
                  type="button"
                  @click="aReporter = f.id"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
                  </svg>
                  Reporter
                </button></Infobulle
              >
              <Infobulle :texte="`Retirer ${f.nom || 'cette fiche'} de la campagne`"
                ><button
                  type="button"
                  :aria-label="`Retirer ${f.nom || 'cette fiche'} de la campagne`"
                  @click="aRetirer = f.id"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                  Retirer
                </button></Infobulle
              >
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
        <Button
          v-if="!suppression"
          type="button"
          variant="destructive"
          @click="suppression = true"
        >
          Supprimer la campagne…
        </Button>
        <template v-else>
          <p>
            Supprimer {{ campagne.nom }} ? C’est définitif : les invitations, les membres et toutes
            les copies de fiches de cette campagne seront effacés. Les fiches d’origine des joueurs
            ne changent pas.
          </p>
          <div class="actions-ligne">
            <Button
              type="button"
              variant="destructive"
              @click="supprimer"
            >
              Oui, supprimer la campagne
            </Button>
            <Button
              type="button"
              @click="suppression = false"
            >
              Annuler
            </Button>
          </div>
        </template>
      </section>

      <!-- Joueur : quitter la table, à l'écart en bas, même cadre que la suppression du MJ -->
      <section
        v-if="estMembre"
        class="zone-danger"
        :class="{ ouverte: suppression }"
      >
        <Button
          v-if="!suppression"
          type="button"
          variant="destructive"
          @click="suppression = true"
        >
          Quitter la campagne…
        </Button>
        <template v-else>
          <p>
            Quitter {{ campagne.nom }} ? Vos copies de fiches dans cette campagne seront effacées ;
            vos fiches d’origine ne changent pas. Pour revenir, le MJ devra vous réinviter.
          </p>
          <div class="actions-ligne">
            <Button
              type="button"
              variant="destructive"
              @click="quitter"
            >
              Oui, quitter la campagne
            </Button>
            <Button
              type="button"
              @click="suppression = false"
            >
              Annuler
            </Button>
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
  /* Sections : sans flèche ornementale (réservée au nom de la campagne), un simple filet */
  .titre-section {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-3);
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
  }
  .titre-section::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, var(--divider-color), transparent);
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
  .ligne :deep(.liste-deroulante) {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--input-bg);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    color: var(--input-text);
    font: inherit;
  }
  .ligne input:hover,
  .ligne :deep(.liste-deroulante:hover) {
    border-color: var(--color-secondary-active);
  }
  /* Le select est une boîte flex : sans ça, le texte de l'option reste en haut */
  .ligne :deep(.liste-deroulante) {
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
  /* Trois cases réglées : rang, PV max, PA max */
  .chiffres {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin: var(--spacing-2) 0 var(--spacing-1);
    border: 1px solid var(--divider-color);
    border-radius: var(--radius-sm);
  }
  .chiffres div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: var(--spacing-2) var(--spacing-1);
  }
  .chiffres div + div {
    border-left: 1px solid var(--divider-color);
  }
  .chiffres dt {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .chiffres dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-accent);
    font-variant-numeric: tabular-nums;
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
  .outils .ouvrir-fiche,
  .confirmer button {
    display: inline-flex;
    align-items: center;
    text-decoration: none;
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
  .outils .ouvrir-fiche:hover,
  .confirmer button:hover {
    background: var(--state-hover-overlay);
    color: var(--text-link-hover);
  }
  /* Action principale de ma carte : un filet cuivré la distingue des autres outils */
  .outils .ouvrir-fiche {
    border-color: var(--color-secondary-active);
  }
  .outils svg {
    width: 16px;
    height: 16px;
    margin-right: var(--spacing-1);
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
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
  .nb {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
  }
  /* La table : une place par joueur, médaillon à l'initiale comme sur Mon compte */
  .membres {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .membres li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 64px;
    padding: var(--spacing-2) var(--spacing-2) var(--spacing-2) var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  /* Invitation : place pas encore prise, en pointillés */
  .membres li.invite {
    background: transparent;
    border-style: dashed;
  }
  .medaillon {
    flex: none;
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border: 1px solid var(--color-secondary-active);
    border-radius: 50%;
    background: var(--bg-surface-container-high);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
    color: var(--color-secondary);
  }
  .invite .medaillon {
    border-style: dashed;
    background: transparent;
    color: var(--text-muted);
  }
  .membres .texte {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .pseudo {
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    overflow-wrap: break-word;
  }
  .confirmer-ligne > span {
    flex-basis: 100%;
  }
  .vous {
    color: var(--text-link);
    font-weight: var(--font-weight-regular);
  }
  .membres .meta {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .invite .meta {
    color: var(--text-link);
  }
  .lien {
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
  .lien:hover {
    background: var(--state-hover-overlay);
    color: var(--text-link-hover);
  }
  /* La confirmation passe sous le joueur, sur toute la largeur de sa place */
  .confirmer-ligne {
    flex-basis: 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    padding-top: var(--spacing-2);
    border-top: 1px solid var(--divider-color);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }
  /* Préparer ma séance : bandeau du MJ en tête de page */
  .preparer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .preparer p {
    flex: 1 1 22rem;
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    color: var(--text-secondary);
  }
  .preparer strong {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    font-weight: normal;
    color: var(--text-primary);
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
