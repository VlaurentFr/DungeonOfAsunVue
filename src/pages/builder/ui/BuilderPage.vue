<script setup lang="ts">
  import { BoutonGrand } from '@/shared/ui'
  import { ref, watch } from 'vue'
  import { useStorage } from '@vueuse/core'
  import { RouterLink, useRouter } from 'vue-router'
  import { toast } from 'vue-sonner'
  import PRETIRES from '@/data/guide/pretires.json'
  import { useCompte } from '@/entities/compte'
  import { ApiError } from '@/shared/api'
  import {
    ACTES,
    normaliser,
    resume,
    synchroniser,
    useAventuriers,
    type Aventurier
  } from '@/entities/aventurier'
  import {
    differences,
    listerCampagnes,
    listerFiches,
    reporterFiche,
    retirerFiche,
    type Campagne,
    type FicheCampagne
  } from '@/entities/campagne'
  import { Infobulle } from '@/shared/ui/tooltip'

  const router = useRouter()
  const { liste, creer, dupliquer, supprimer } = useAventuriers()
  // L'accordéon des fiches d'origine reste comme le joueur l'a laissé
  const fichesOuvertes = useStorage('asun-aventuriers-fiches-ouvertes', true)
  const { compte } = useCompte()

  /* ---------- Mes copies dans les campagnes (seulement celles où je suis joueur) ---------- */
  // r : résumé de la copie pour sa carte (null si ses données sont illisibles)
  type Copie = FicheCampagne & { r: ReturnType<typeof resume> | null }
  const copies = ref<{ campagne: Campagne; fiches: Copie[] }[]>([])
  const avecResume = (f: FicheCampagne): Copie => {
    const a = f.data ? normaliser(f.data) : null
    return { ...f, r: a ? resume(a) : null }
  }
  const mienne = (f: FicheCampagne) =>
    !!compte.value && compte.value.pseudo.toLowerCase() === f.pseudo.toLowerCase()
  async function chargerCopies() {
    if (!compte.value) return (copies.value = [])
    try {
      const joueur = (await listerCampagnes()).filter((c) => c.role === 'membre')
      copies.value = await Promise.all(
        joueur.map(async (campagne) => ({
          campagne,
          fiches: (await listerFiches(campagne.id)).filter(mienne).map(avecResume)
        }))
      )
    } catch {
      toast.error('Impossible de charger vos campagnes.')
    }
  }
  watch(compte, chargerCopies, { immediate: true })

  /* ---------- Retirer une copie de sa campagne : confirmé sur la carte ---------- */
  const aRetirer = ref<number | null>(null)
  async function retirer(campagne: Campagne, f: FicheCampagne) {
    try {
      await retirerFiche(campagne.id, f.id)
      aRetirer.value = null
      toast.info(`${f.nom || 'La fiche'} a quitté ${campagne.nom}.`)
      await chargerCopies()
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.')
    }
  }

  /* ---------- Reporter une copie sur la fiche d'origine (comme depuis la campagne) ---------- */
  const conflit = ref<{ id: number; cles: string[] } | null>(null)
  const aReporter = ref<number | null>(null)
  async function reporter(campagne: Campagne, f: FicheCampagne, forcer = false) {
    aReporter.value = null
    try {
      await reporterFiche(campagne.id, f.id, forcer)
      conflit.value = null
      toast.success(`La fiche d’origine de ${f.nom || 'ce personnage'} est à jour.`)
      // La fiche d'origine a changé sur le compte : ce navigateur la récupère
      await synchroniser()
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.donnees.origine && f.data) {
        const origine = err.donnees.origine as Record<string, unknown>
        conflit.value = { id: f.id, cles: differences(origine, f.data).map((l) => l.cle) }
        return
      }
      toast.error(err instanceof ApiError ? err.message : 'Impossible de joindre le serveur.')
    }
  }

  const ouvrir = (id: string) => router.push(`/builder/${id}`)
  const nouveau = (pretireId?: string) => ouvrir(creer(pretireId))

  const date = (iso: string) =>
    new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  const statut = (a: Aventurier) =>
    a.acte === null
      ? 'Sceau posé'
      : `En création · acte ${a.acte + 1} sur ${ACTES.length} : ${ACTES[a.acte]}`

  /* ---------- Suppression : confirmée sur la carte elle-même ---------- */
  const aSupprimer = ref<string | null>(null)
  function confirmerSuppression(a: Aventurier) {
    supprimer(a.id)
    aSupprimer.value = null
    toast.info(`${a.nom || 'L’aventurier sans nom'} a quitté le registre.`)
  }
</script>

<template>
  <article class="registre">
    <header>
      <p class="sur-titre">Le registre de la guilde</p>
      <h1 class="orn-title page-title">Mes aventuriers</h1>
      <p class="page-intro">
        <template v-if="compte">
          Chaque aventurier inscrit ici est gardé dans ce navigateur et recopié sur votre compte.
        </template>
        <template v-else>
          Chaque aventurier inscrit ici est gardé dans ce navigateur. Le scribe ne fait pas de
          double : <RouterLink to="/compte">créez un compte</RouterLink> pour le retrouver ailleurs.
        </template>
      </p>

      <div class="actions">
        <BoutonGrand
          ornement="aucun"
          @click="nouveau()"
        >
          Nouvel aventurier
        </BoutonGrand>
        <details class="pretires">
          <summary class="btn-grand secondaire orn-aucun">
            Partir d’un prétiré
            <span
              class="chevron"
              aria-hidden="true"
            ></span>
          </summary>
          <div class="pretires-liste">
            <button
              v-for="p in PRETIRES.personnages"
              :key="p.id"
              type="button"
              @click="nouveau(p.id)"
            >
              <strong>{{ p.archetype }}</strong>
              <small>{{ p.peuple }} · {{ p.maitrises[0]?.nom }}</small>
            </button>
          </div>
        </details>
      </div>
    </header>

    <details
      class="accordeon"
      :open="fichesOuvertes"
      @toggle="fichesOuvertes = ($event.target as HTMLDetailsElement).open"
    >
      <summary>
        <h2 class="orn-title">
          Mes fiches d’origine <span class="compte-nb">{{ liste.length }}</span>
          <span
            class="chevron"
            aria-hidden="true"
          ></span>
        </h2>
      </summary>

      <p
        v-if="!liste.length"
        class="vide"
      >
        Le registre est vide. Le scribe taille sa plume en attendant.
      </p>

      <ul
        v-else
        class="cartes"
      >
        <li
          v-for="a in liste"
          :key="a.id"
          class="carte framed"
        >
          <button
            type="button"
            class="ouvrir"
            @click="ouvrir(a.id)"
          >
            <span class="statut">{{ statut(a) }}</span>
            <span
              class="nom"
              :class="{ anonyme: !a.nom }"
              >{{ a.nom || 'Sans nom' }}</span
            >
            <span class="meta">
              <template v-if="resume(a).peuple">{{ resume(a).peuple }} · </template>Rang
              {{ resume(a).rang
              }}<template v-if="resume(a).principale"> · {{ resume(a).principale }}</template>
            </span>
            <span class="jauges">
              <span><small>PV</small> {{ resume(a).pv }}</span>
              <span><small>PA</small> {{ resume(a).pa }}</span>
            </span>
            <span class="date">Modifié le {{ date(a.modifieLe) }}</span>
          </button>

          <div
            v-if="aSupprimer === a.id"
            class="confirmer"
            role="alert"
          >
            <p>Supprimer {{ a.nom || 'cet aventurier' }} du registre ? C’est définitif.</p>
            <div>
              <button
                type="button"
                class="danger"
                @click="confirmerSuppression(a)"
              >
                Oui, supprimer
              </button>
              <button
                type="button"
                @click="aSupprimer = null"
              >
                Annuler
              </button>
            </div>
          </div>
          <div
            v-else
            class="outils"
          >
            <!-- Un mot et une icône ; la phrase complète en infobulle -->
            <Infobulle :texte="`Modifier ${a.nom || 'cet aventurier'}`"
              ><RouterLink
                :to="`/builder/${a.id}`"
                class="principal"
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
            <Infobulle :texte="`Dupliquer ${a.nom || 'cet aventurier'} dans le registre`"
              ><button
                type="button"
                @click="dupliquer(a.id)"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M9 9h11v11H9zM5 15H4V4h11v1" />
                </svg>
                Dupliquer
              </button></Infobulle
            >
            <Infobulle :texte="`Supprimer ${a.nom || 'cet aventurier'} du registre`"
              ><button
                type="button"
                @click="aSupprimer = a.id"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                </svg>
                Supprimer
              </button></Infobulle
            >
          </div>
        </li>
      </ul>
    </details>

    <!-- Mes copies, rangées par table de campagne : mêmes cartes que les fiches d'origine -->
    <section
      v-if="copies.length"
      class="campagnes"
      aria-labelledby="t-campagnes"
    >
      <h2
        id="t-campagnes"
        class="orn-title"
      >
        Dans mes campagnes
      </h2>
      <p class="aide">
        Chaque campagne garde sa propre copie de vos fiches. La modifier ne touche pas à l’origine.
      </p>

      <section
        v-for="{ campagne, fiches } in copies"
        :key="campagne.id"
        class="table"
        :aria-label="campagne.nom"
      >
        <header class="table-tete">
          <h3>{{ campagne.nom }}</h3>
          <RouterLink
            :to="`/compte/campagnes/${campagne.id}`"
            class="vers-table"
            >Voir la campagne</RouterLink
          >
        </header>

        <ul class="cartes">
          <li
            v-for="f in fiches"
            :key="f.id"
            class="carte framed"
          >
            <button
              type="button"
              class="ouvrir"
              @click="router.push(`/compte/campagnes/${campagne.id}/fiches/${f.id}`)"
            >
              <span class="statut">Copie de campagne</span>
              <span
                class="nom"
                :class="{ anonyme: !f.nom }"
                >{{ f.nom || 'Sans nom' }}</span
              >
              <template v-if="f.r">
                <span class="meta">
                  <template v-if="f.r.peuple">{{ f.r.peuple }} · </template>Rang {{ f.r.rang
                  }}<template v-if="f.r.principale"> · {{ f.r.principale }}</template>
                </span>
                <span class="jauges">
                  <span><small>PV</small> {{ f.r.pv }}</span>
                  <span><small>PA</small> {{ f.r.pa }}</span>
                </span>
              </template>
            </button>

            <div
              v-if="aRetirer === f.id"
              class="confirmer"
              role="alert"
            >
              <p>
                Retirer {{ f.nom || 'cette fiche' }} de {{ campagne.nom }} ? La copie et ses
                modifications seront perdues ; la fiche d’origine ne change pas.
              </p>
              <div>
                <button
                  type="button"
                  class="danger"
                  @click="retirer(campagne, f)"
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
            <!-- Report : il écrase la fiche d'origine, on confirme sur la carte -->
            <div
              v-else-if="aReporter === f.id"
              class="confirmer"
              role="alert"
            >
              <p>
                Remplacer la fiche d’origine par cette copie ?
                {{ f.nom || 'Ce personnage' }} prendra l’état de sa copie dans {{ campagne.nom }},
                et ce remplacement ne peut pas être annulé.
              </p>
              <div>
                <button
                  type="button"
                  class="danger"
                  @click="reporter(campagne, f)"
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
            <!-- Report refusé : l'origine a changé depuis la copie, le joueur choisit -->
            <div
              v-else-if="conflit?.id === f.id"
              class="confirmer"
              role="alert"
            >
              <p>
                La fiche d’origine a changé depuis cette copie<template v-if="conflit.cles.length">
                  ({{ conflit.cles.join(', ') }})</template
                >. Reporter quand même écrasera ces changements.
              </p>
              <div>
                <button
                  type="button"
                  class="danger"
                  @click="reporter(campagne, f, true)"
                >
                  Reporter quand même
                </button>
                <button
                  type="button"
                  @click="conflit = null"
                >
                  Annuler
                </button>
              </div>
            </div>
            <div
              v-else
              class="outils"
            >
              <Infobulle
                v-if="f.data"
                :texte="`Modifier la copie de ${campagne.nom}`"
                ><RouterLink
                  :to="`/compte/campagnes/${campagne.id}/fiches/${f.id}`"
                  class="principal"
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
                v-if="f.data"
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
              <Infobulle :texte="`Retirer ${f.nom || 'cette fiche'} de ${campagne.nom}`"
                ><button
                  type="button"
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

          <!-- Place libre : pointillé, comme tout ce qui reste à remplir -->
          <li
            v-if="!fiches.length"
            class="place-libre"
          >
            <RouterLink :to="`/compte/campagnes/${campagne.id}`">
              <span>Aucune fiche à cette table.</span>
              <strong>Y ajouter un aventurier</strong>
            </RouterLink>
          </li>
        </ul>
      </section>
    </section>
  </article>
</template>

<style scoped>
  .registre {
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

  /* ---------- Actions ---------- */
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--spacing-4);
    margin-top: var(--spacing-6);
  }
  .pretires {
    position: relative;
  }
  .pretires summary {
    list-style: none;
  }
  .pretires summary::-webkit-details-marker {
    display: none;
  }
  /* Chevron dans un élément à part : ::before et ::after dessinent la forme du bouton d'apparat */
  .pretires .chevron {
    order: 0;
    border-color: currentColor;
  }
  .pretires[open] .chevron {
    transform: translateY(2px) rotate(-135deg);
  }
  .pretires-liste {
    position: absolute;
    z-index: 5;
    top: calc(100% + var(--spacing-2));
    /* même largeur que le bouton (sans ornement, il ne réserve pas de place pour le fil) */
    inset-inline: 0;
    display: flex;
    flex-direction: column;
    padding: var(--spacing-2);
    /* une marche de charbon plus claire que la page, sans ombre */
    background: var(--bg-surface-container-highest);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  .pretires-liste button {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-3);
    background: transparent;
    border: 0;
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    text-align: left;
    cursor: pointer;
  }
  .pretires-liste button:hover {
    background: var(--state-hover-overlay);
  }
  .pretires-liste small {
    color: var(--text-muted);
  }
  .page-intro a {
    color: var(--text-link);
    text-underline-offset: 3px;
  }
  .page-intro a:hover {
    color: var(--text-link-hover);
  }

  .vide {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* ---------- Accordéons ---------- */
  .accordeon {
    /* permet d'animer la hauteur jusqu'à « auto » */
    interpolate-size: allow-keywords;
  }
  /* padding et non marge : l'espace se replie avec le contenu, sans saut à la fermeture */
  .accordeon > :not(summary) {
    padding-top: var(--spacing-4);
  }
  /* Ouverture en douceur : le contenu se déplie et apparaît (sans effet là où ce n'est pas pris en charge) */
  .accordeon::details-content {
    block-size: 0;
    opacity: 0;
    overflow: clip;
    overflow-clip-margin: 6px;
    transition:
      block-size 320ms cubic-bezier(0.16, 1, 0.3, 1),
      opacity 240ms ease-out,
      content-visibility 320ms allow-discrete;
  }
  .accordeon[open]::details-content {
    block-size: auto;
    opacity: 1;
  }
  /* Le titre de section est le titre orné du site ; le chevron ferme la ligne, après le filet */
  .accordeon > summary {
    min-height: 44px;
    cursor: pointer;
    list-style: none;
  }
  .accordeon > summary::-webkit-details-marker {
    display: none;
  }
  .accordeon h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .accordeon > summary:hover h2 {
    color: var(--text-link-hover);
  }
  .chevron {
    order: 1;
    width: 8px;
    height: 8px;
    margin: 0 var(--spacing-2);
    border-right: 2px solid var(--text-link);
    border-bottom: 2px solid var(--text-link);
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .accordeon[open] .chevron {
    transform: translateY(2px) rotate(-135deg);
  }
  .compte-nb {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
  }
  /* ---------- Dans mes campagnes : une table par campagne, sous un intertitre fileté ---------- */
  .campagnes {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
  }
  .campagnes > h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .aide {
    margin: 0;
    max-width: 62ch;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .table {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    margin-top: var(--spacing-4);
  }
  .table-tete {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: var(--spacing-2) var(--spacing-4);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
  }
  .table-tete h3 {
    flex: 1;
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }
  .vers-table {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .vers-table::after {
    content: '→';
    margin-left: var(--spacing-1);
  }
  .vers-table:hover {
    color: var(--text-link-hover);
  }
  .place-libre a {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--spacing-1);
    height: 100%;
    min-height: 120px;
    padding: var(--spacing-5);
    border: 1px dashed var(--border-default);
    border-radius: var(--card-radius);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    text-decoration: none;
  }
  .place-libre strong {
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .place-libre a:hover {
    border-color: var(--color-secondary-active);
    background: var(--state-hover-overlay);
  }
  .place-libre a:hover strong {
    color: var(--text-link-hover);
  }

  /* ---------- Cartes ---------- */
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
  .ouvrir {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    padding: var(--spacing-5) var(--spacing-5) var(--spacing-3);
    background: transparent;
    border: 0;
    color: var(--text-secondary);
    text-align: left;
    cursor: pointer;
  }
  .carte:hover {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .statut {
    color: var(--text-link);
    font-size: var(--font-size-xs);
    letter-spacing: var(--letter-spacing-wide);
  }
  .nom {
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .nom.anonyme {
    color: var(--text-muted);
    font-style: italic;
  }
  .meta,
  .date {
    font-size: var(--font-size-sm);
  }
  .date {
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
  .outils .principal,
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
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .outils button:hover,
  .outils .principal:hover,
  .confirmer button:hover {
    background: var(--state-hover-overlay);
    color: var(--text-link-hover);
  }
  /* Modifier : l'action principale de la carte, filet cuivré comme sur la page de campagne */
  .outils .principal {
    border-color: var(--color-secondary-active);
  }
  /* Trois actions sur une ligne, même dans une carte étroite */
  .outils button,
  .outils .principal {
    padding: 0 var(--spacing-2);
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

  @media (max-width: 768px) {
    .pretires {
      flex: 1 1 100%;
    }
    .actions > .btn-grand {
      flex: 1 1 100%;
    }
    .pretires summary {
      width: 100%;
    }
  }
</style>
