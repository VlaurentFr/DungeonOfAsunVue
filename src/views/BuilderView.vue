<script setup lang="ts">
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import PRETIRES from '@/data/guide/pretires.json'
  import { useAventuriers } from '@/composables/useAventuriers'
  import { ACTES, resume, type Aventurier } from '@/composables/usePersonnage'

  const router = useRouter()
  const { liste, creer, dupliquer, supprimer, importer, exporter } = useAventuriers()

  const ouvrir = (id: string) => router.push(`/builder/${id}`)
  const nouveau = (pretireId?: string) => ouvrir(creer(pretireId))

  const date = (iso: string) =>
    new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  const statut = (a: Aventurier) =>
    a.acte === null ? 'Sceau posé' : `En création · acte ${a.acte + 1} sur ${ACTES.length} : ${ACTES[a.acte]}`

  /* ---------- Suppression : confirmée sur la carte elle-même ---------- */
  const aSupprimer = ref<string | null>(null)
  function confirmerSuppression(a: Aventurier) {
    supprimer(a.id)
    aSupprimer.value = null
    toast.info(`${a.nom || 'L’aventurier sans nom'} a quitté le registre.`)
  }

  /* ---------- Export et import (fichiers JSON) ---------- */
  const slug = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'sans-nom'
  function telecharger(nomFichier: string, contenu: string) {
    const url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }))
    const lien = document.createElement('a')
    lien.href = url
    lien.download = nomFichier
    lien.click()
    URL.revokeObjectURL(url)
  }
  const exporterUn = (a: Aventurier) => telecharger(`aventurier-${slug(a.nom)}.json`, exporter([a.id]))
  const exporterTout = () =>
    telecharger(`aventuriers-asun-${new Date().toISOString().slice(0, 10)}.json`, exporter())

  const fichier = ref<HTMLInputElement | null>(null)
  async function lireFichier(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0]
    if (!f) return
    // Garde-fou : un export de registre pèse quelques centaines de Ko au plus
    if (f.size > 5_000_000) {
      toast.error('Ce fichier est trop lourd pour être un registre d’aventuriers.')
    } else {
      const { ajoutes, ignores } = importer(await f.text())
      if (ajoutes) toast.success(`${ajoutes} aventurier${ajoutes > 1 ? 's' : ''} ajouté${ajoutes > 1 ? 's' : ''} au registre.`)
      if (ignores) toast.warning(`${ignores} élément${ignores > 1 ? 's' : ''} illisible${ignores > 1 ? 's' : ''} ignoré${ignores > 1 ? 's' : ''}.`)
      if (!ajoutes && !ignores) toast.info('Ce fichier ne contient aucun aventurier.')
    }
    if (fichier.value) fichier.value.value = ''
  }
</script>

<template>
  <article class="registre">
    <header>
      <p class="sur-titre">Le registre de la guilde</p>
      <h1 class="orn-title page-title">Mes aventuriers</h1>
      <p class="page-intro">
        Chaque aventurier inscrit ici est gardé dans ce navigateur. Le scribe ne fait pas de double : exportez vos
        personnages pour les emporter ou les mettre à l’abri.
      </p>

      <div class="actions">
        <button
          type="button"
          class="btn-grand primaire"
          @click="nouveau()"
        >
          <span
            class="losange"
            aria-hidden="true"
          ></span
          >Nouvel aventurier<span
            class="losange"
            aria-hidden="true"
          ></span>
        </button>
        <details class="pretires">
          <summary class="btn-grand secondaire">Partir d’un prétiré</summary>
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
        <div class="fichiers">
          <label class="lien">
            Importer
            <input
              ref="fichier"
              type="file"
              accept="application/json,.json"
              class="sr-only"
              @change="lireFichier"
            />
          </label>
          <button
            v-if="liste.length"
            type="button"
            class="lien"
            @click="exporterTout"
          >
            Tout exporter
          </button>
        </div>
      </div>
    </header>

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
            <template v-if="resume(a).peuple">{{ resume(a).peuple }} · </template>Rang {{ resume(a).rang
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
          <button
            type="button"
            @click="dupliquer(a.id)"
          >
            Dupliquer
          </button>
          <button
            type="button"
            @click="exporterUn(a)"
          >
            Exporter
          </button>
          <button
            type="button"
            @click="aSupprimer = a.id"
          >
            Supprimer
          </button>
        </div>
      </li>
    </ul>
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
  .pretires summary::before {
    content: '';
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .pretires[open] summary::before {
    transform: translateY(2px) rotate(-135deg);
  }
  .pretires-liste {
    position: absolute;
    z-index: 5;
    top: calc(100% + var(--spacing-2));
    left: 0;
    display: flex;
    flex-direction: column;
    min-width: 100%;
    padding: var(--spacing-2);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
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
  .fichiers {
    display: flex;
    gap: var(--spacing-4);
    align-self: center;
  }
  .lien {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0;
    background: none;
    border: 0;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .lien:hover {
    color: var(--text-link-hover);
  }
  /* Le champ fichier est masqué : son libellé montre le focus clavier */
  .lien:has(:focus-visible) {
    outline: var(--state-focus-ring-width) solid var(--state-focus-ring);
    outline-offset: var(--state-focus-ring-offset);
  }

  .vide {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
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
  .confirmer button {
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

  @media (max-width: 768px) {
    .actions > .btn-grand,
    .pretires,
    .pretires summary {
      flex: 1 1 100%;
      width: 100%;
    }
  }
</style>
