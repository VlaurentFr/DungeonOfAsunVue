<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { toast } from 'vue3-toastify'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import SITREPS from '@/data/rules/sitreps.json'
  import RENCONTRES from '@/data/rules/rencontres.json'
  import { MONSTRES, trie, chargerSections, type Monstre } from '@/composables/useBestiaire'
  import { prixRevente } from '@/composables/useButin'
  import {
    budgetRencontre,
    composer,
    cout,
    decoder,
    effectifLignes,
    encoder,
    totalLignes,
    verdict,
    ROLES,
    EFFECTIF_MAX,
    type Ligne
  } from '@/composables/useRencontre'

  const B = BUILDER.budget
  const HABITATS = trie(MONSTRES.flatMap((m) => m.habitats))
  const GROUPES = trie(MONSTRES.map((m) => m.groupe))
  const ACCROCHES = RENCONTRES.accroches as Record<string, string[]>

  /* ---------- Réglages ---------- */
  const nbPj = ref(4)
  const rangId = ref('debutant')
  const difficulteId = ref('standard')
  const habitat = ref('')
  const groupe = ref('')
  const sitrepId = ref('')
  const melange = ref(false)
  const pressionId = ref('aucune')
  const potionsId = ref('aucune')
  const compositionId = ref('specialistes')

  const sitrep = computed(() => SITREPS.sitreps.find((s) => s.id === sitrepId.value))
  const budget = computed(() =>
    budgetRencontre({
      nbPj: nbPj.value,
      rangId: rangId.value,
      difficulteId: difficulteId.value,
      pressionId: pressionId.value,
      potionsId: potionsId.value,
      groupeId: compositionId.value,
      modif: sitrep.value?.modif_budget ?? 1
    })
  )
  const candidats = computed(() =>
    MONSTRES.filter(
      (m) => (!habitat.value || m.habitats.includes(habitat.value)) && (!groupe.value || m.groupe === groupe.value)
    )
  )

  /* ---------- Rencontre ---------- */
  const lignes = ref<Ligne<Monstre>[]>([])
  const accroche = ref('')
  const terrain = ref<(typeof SITREPS.terrain)[number] | null>(null)
  const twist = ref<(typeof SITREPS.twists)[number] | null>(null)
  const tentee = ref(false)

  const total = computed(() => totalLignes(lignes.value))
  const effectif = computed(() => effectifLignes(lignes.value))
  const avis = computed(() => verdict(total.value, budget.value))
  const arrondi = (n: number) => Math.round(n * 100) / 100

  const pioche = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
  const d6 = <T extends { d6: number }>(table: T[]) => table.find((t) => t.d6 === 1 + Math.floor(Math.random() * 6)) ?? null

  function tirerAmbiance() {
    const h = habitat.value || pioche(lignes.value[0]?.monstre.habitats ?? HABITATS)
    accroche.value = pioche(ACCROCHES[h] ?? [])
    terrain.value = sitrep.value ? d6(SITREPS.terrain) : null
    twist.value = sitrep.value ? d6(SITREPS.twists) : null
  }

  function composerRencontre() {
    tentee.value = true
    lignes.value = composer({
      candidats: candidats.value,
      budget: budget.value,
      verrous: lignes.value.filter((l) => l.verrou),
      melange: melange.value
    })
    tirerAmbiance()
  }

  // Une espèce a au plus une ligne verrouillée et une libre : on fusionne si besoin
  const verrouiller = (l: Ligne<Monstre>) => {
    const jumelle = lignes.value.find((x) => x !== l && x.monstre.id === l.monstre.id && x.verrou === !l.verrou)
    if (!jumelle) return (l.verrou = !l.verrou)
    jumelle.qte += l.qte
    lignes.value.splice(lignes.value.indexOf(l), 1)
  }
  const changerQte = (l: Ligne<Monstre>, delta: number) => {
    l.qte = Math.max(1, Math.min(99, l.qte + delta))
  }
  const retirer = (i: number) => lignes.value.splice(i, 1)

  /* ---------- Tactique : une ligne par rôle présent ---------- */
  const tactiques = computed(() =>
    trie(lignes.value.map((l) => l.monstre.role)).map((nom) => ({ nom, texte: ROLES[nom]?.description ?? '' }))
  )

  /* ---------- Butin : chargé à la demande depuis les fiches ---------- */
  type Objet = { title: string; rarity: string; rate?: string; kind?: string }
  const butins = ref<Record<number, Objet[]>>({})
  watch(
    () => lignes.value.map((l) => l.monstre.id).join(),
    async () => {
      for (const { monstre } of lignes.value) {
        if (butins.value[monstre.id]) continue
        const sections = await chargerSections(monstre.id)
        butins.value[monstre.id] = sections.filter((s) => s.type === 'loot').flatMap((s) => s.content)
      }
    },
    { immediate: true }
  )
  const butin = computed(() =>
    lignes.value.flatMap((l) =>
      (butins.value[l.monstre.id] ?? []).map((o) => ({ ...o, de: l.monstre.title, prix: prixRevente(o.rarity) }))
    )
  )

  /* ---------- Lien partageable et arrivée depuis une fiche ---------- */
  const route = useRoute()
  const router = useRouter()
  const q = (k: string) => {
    const v = route.query[k]
    return String((Array.isArray(v) ? v[0] : v) ?? '')
  }
  onMounted(() => {
    if (q('pj')) nbPj.value = Math.min(8, Math.max(1, Number(q('pj')) || 4))
    if (B.rangs.some((r) => r.id === q('rang'))) rangId.value = q('rang')
    if (B.difficultes.some((d) => d.id === q('diff'))) difficulteId.value = q('diff')
    if (HABITATS.includes(q('hab'))) habitat.value = q('hab')
    if (GROUPES.includes(q('grp'))) groupe.value = q('grp')
    if (SITREPS.sitreps.some((s) => s.id === q('sit'))) sitrepId.value = q('sit')
    melange.value = q('mix') === '1'
    if (q('r')) {
      lignes.value = decoder(q('r'), MONSTRES)
      tentee.value = true
      tirerAmbiance()
    }
    // « Composer une rencontre autour de cette créature » depuis sa fiche
    const avec = MONSTRES.find((m) => m.id === Number(q('avec')))
    if (avec) {
      habitat.value = avec.habitats[0] ?? ''
      groupe.value = ''
      lignes.value = [{ monstre: avec, qte: 1, verrou: true }]
      composerRencontre()
    }
  })
  watch([nbPj, rangId, difficulteId, habitat, groupe, sitrepId, melange, lignes], () => {
    const query: Record<string, string> = { tab: 'tab-rencontres', pj: String(nbPj.value), rang: rangId.value, diff: difficulteId.value }
    if (habitat.value) query.hab = habitat.value
    if (groupe.value) query.grp = groupe.value
    if (sitrepId.value) query.sit = sitrepId.value
    if (melange.value) query.mix = '1'
    if (lignes.value.length) query.r = encoder(lignes.value)
    if (route.query.tab === 'tab-rencontres') router.replace({ query })
  }, { deep: true })

  async function copierLien() {
    try {
      await navigator.clipboard.writeText(location.href)
      toast.success('Lien de la rencontre copié')
    } catch {
      toast.error('Copie impossible : copiez l’adresse de la page')
    }
  }
  const imprimer = () => window.print()
</script>

<template>
  <section class="tab-pane rencontres">
    <div class="grid-2 calc mb-6">
      <!-- Réglages -->
      <div class="card card-container card-low no-print">
        <div class="stack-y">
          <span class="label text-primary">Outil MJ</span>
          <h3>Préparer la rencontre</h3>
          <p class="text-sm">
            Le budget est celui de l’onglet Situations. Le générateur pioche dans le bestiaire de quoi le
            dépenser, en formant une bande crédible plutôt qu’un zoo.
          </p>

          <div class="champs">
            <label>
              <span>Nombre de PJ</span>
              <input
                v-model.number="nbPj"
                type="number"
                min="1"
                max="8"
              />
            </label>
            <label>
              <span>Rang du groupe</span>
              <select v-model="rangId">
                <option
                  v-for="r in B.rangs"
                  :key="r.id"
                  :value="r.id"
                >
                  {{ r.label }}
                </option>
              </select>
            </label>
            <label>
              <span>Difficulté</span>
              <select v-model="difficulteId">
                <option
                  v-for="d in B.difficultes"
                  :key="d.id"
                  :value="d.id"
                >
                  {{ d.label }}
                </option>
              </select>
            </label>
            <label>
              <span>Habitat</span>
              <select v-model="habitat">
                <option value="">Tous</option>
                <option
                  v-for="h in HABITATS"
                  :key="h"
                  :value="h"
                >
                  {{ h }}
                </option>
              </select>
            </label>
            <label>
              <span>Groupe de créatures</span>
              <select v-model="groupe">
                <option value="">Tous</option>
                <option
                  v-for="g in GROUPES"
                  :key="g"
                  :value="g"
                >
                  {{ g }}
                </option>
              </select>
            </label>
            <label>
              <span>Situation</span>
              <select v-model="sitrepId">
                <option value="">Aucune</option>
                <option
                  v-for="s in SITREPS.sitreps"
                  :key="s.id"
                  :value="s.id"
                >
                  {{ s.nom }}
                </option>
              </select>
            </label>
          </div>

          <label class="case">
            <input
              v-model="melange"
              type="checkbox"
            />
            <span>Mélange libre (ignorer les familles)</span>
          </label>

          <details class="avances">
            <summary>Réglages avancés</summary>
            <div class="champs">
              <label>
                <span>Usage de la Pression</span>
                <select v-model="pressionId">
                  <option
                    v-for="u in B.pression_usage"
                    :key="u.id"
                    :value="u.id"
                  >
                    {{ u.label }} (×{{ u.mult }})
                  </option>
                </select>
              </label>
              <label>
                <span>Potions de soin</span>
                <select v-model="potionsId">
                  <option
                    v-for="u in B.potions_usage"
                    :key="u.id"
                    :value="u.id"
                  >
                    {{ u.label }} (×{{ u.mult }})
                  </option>
                </select>
              </label>
              <label>
                <span>Composition du groupe</span>
                <select v-model="compositionId">
                  <option
                    v-for="g in B.composition_groupe"
                    :key="g.id"
                    :value="g.id"
                  >
                    {{ g.label }} (×{{ g.mult }})
                  </option>
                </select>
              </label>
            </div>
          </details>

          <button
            type="button"
            class="btn-grand primaire"
            @click="composerRencontre"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >{{ lignes.length ? 'Relancer' : 'Composer la rencontre'
            }}<span
              class="losange"
              aria-hidden="true"
            ></span>
          </button>
          <p
            v-if="lignes.some((l) => l.verrou)"
            class="text-xs"
          >
            Les créatures verrouillées restent en place à chaque relance.
          </p>
        </div>
      </div>

      <!-- Bilan -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Budget de cette rencontre</span>
          <div class="sub-box flex-between">
            <span>Coût total / budget</span>
            <strong class="text-primary">{{ arrondi(total) }} / {{ budget }}</strong>
          </div>
          <p
            class="verdict"
            :class="avis.niveau"
            aria-live="polite"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >{{ avis.texte }}
          </p>
          <div class="sub-box flex-between">
            <span>Créatures (Menu Fretin : ½)</span>
            <strong>{{ effectif }} / {{ EFFECTIF_MAX }}</strong>
          </div>
          <p class="text-xs">
            Budget = {{ nbPj }} PJ × budget par PJ selon le rang et la difficulté
            <template v-if="sitrep"> × {{ sitrep.modif_budget }} (situation)</template>.
            Coût d’une créature = Menace × rôle × template.
          </p>

          <blockquote
            v-if="accroche"
            class="accroche"
          >
            {{ accroche }}
          </blockquote>

          <div
            v-if="lignes.length"
            class="actions no-print"
          >
            <button
              type="button"
              class="btn btn-surface"
              @click="copierLien"
            >
              Copier le lien
            </button>
            <button
              type="button"
              class="btn btn-surface"
              @click="imprimer"
            >
              Imprimer
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Rien ne tient dans le budget -->
    <div
      v-if="tentee && !lignes.length"
      class="card card-container card-low mb-6"
    >
      <p class="vide">
        Rien dans {{ habitat ? `« ${habitat} »` : 'le bestiaire' }}{{ groupe ? ` (${groupe})` : '' }} ne tient
        dans ce budget. Élargissez l’habitat ou le groupe, ou montez la difficulté : ces créatures-là sont
        trop grosses pour ce groupe. Pour l’instant.
      </p>
    </div>

    <!-- Les créatures -->
    <div
      v-if="lignes.length"
      class="card card-container card-low mb-6"
    >
      <div class="stack-y">
        <span class="label text-primary">Les créatures</span>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Créature</th>
                <th>Nombre</th>
                <th>Profil</th>
                <th>PV</th>
                <th>Attaque</th>
                <th>Coût</th>
                <th class="no-print"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(l, i) in lignes"
                :key="`${l.monstre.id}-${l.verrou}`"
              >
                <td class="nom">
                  <RouterLink :to="`/wiki-monstre/${l.monstre.id}`">{{ l.monstre.title }}</RouterLink>
                  <small>{{ l.monstre.famille }}</small>
                </td>
                <td>
                  <div class="qte">
                    <button
                      type="button"
                      class="no-print"
                      :aria-label="`Retirer un ${l.monstre.title}`"
                      :disabled="l.qte <= 1"
                      @click="changerQte(l, -1)"
                    >
                      −
                    </button>
                    <strong>{{ l.qte }}</strong>
                    <button
                      type="button"
                      class="no-print"
                      :aria-label="`Ajouter un ${l.monstre.title}`"
                      @click="changerQte(l, 1)"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td class="profil">
                  Menace {{ l.monstre.menace }}
                  <small>{{ l.monstre.role }} · {{ l.monstre.template }}</small>
                </td>
                <td>{{ l.monstre.pv }}</td>
                <td>+{{ l.monstre.attaque?.bonus }} · {{ l.monstre.attaque?.degats }}</td>
                <td>{{ arrondi(cout(l.monstre) * l.qte) }}</td>
                <td class="no-print">
                  <div class="outils">
                    <button
                      type="button"
                      :aria-pressed="l.verrou"
                      :title="l.verrou ? 'Déverrouiller' : 'Garder à la relance'"
                      :aria-label="`${l.verrou ? 'Déverrouiller' : 'Verrouiller'} ${l.monstre.title}`"
                      @click="verrouiller(l)"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                      >
                        <rect
                          x="5"
                          y="11"
                          width="14"
                          height="10"
                          rx="1"
                        />
                        <path :d="l.verrou ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      title="Retirer de la rencontre"
                      :aria-label="`Retirer ${l.monstre.title} de la rencontre`"
                      @click="retirer(i)"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.8"
                      >
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <span class="label text-secondary">Tactique</span>
        <ul class="stack-y text-sm">
          <li
            v-for="t in tactiques"
            :key="t.nom"
            class="sub-box"
          >
            <strong>{{ t.nom }} :</strong> {{ t.texte }}
          </li>
        </ul>
      </div>
    </div>

    <!-- Situation -->
    <div
      v-if="lignes.length && sitrep"
      class="card card-container card-low mb-6"
    >
      <div class="stack-y">
        <span class="label text-primary">Situation : {{ sitrep.nom }}</span>
        <p class="text-sm">{{ sitrep.resume }}</p>
        <div class="grid-2 text-xs">
          <div class="sub-box"><strong>Objectif des PJ :</strong> {{ sitrep.objectif_pj }}</div>
          <div class="sub-box"><strong>Défaite :</strong> {{ sitrep.defaite }}</div>
        </div>
        <ul class="stack-y text-xs">
          <li
            v-for="r in sitrep.regles_speciales"
            :key="r.titre"
            class="sub-box"
          >
            <strong>{{ r.titre }} :</strong> {{ r.texte }}
          </li>
        </ul>
        <div class="grid-2 text-xs">
          <div
            v-if="terrain"
            class="sub-box"
          >
            <strong>Terrain (d6 = {{ terrain.d6 }}) · {{ terrain.titre }} :</strong> {{ terrain.texte }}
          </div>
          <div
            v-if="twist"
            class="sub-box"
          >
            <strong>Retournement (d6 = {{ twist.d6 }}) · {{ twist.titre }} :</strong> {{ twist.texte }}
          </div>
        </div>
      </div>
    </div>

    <!-- Butin -->
    <div
      v-if="butin.length"
      class="card card-container card-low mb-6"
    >
      <div class="stack-y">
        <span class="label text-primary">Butin possible</span>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Sur</th>
                <th>Objet</th>
                <th>Rareté</th>
                <th>Fréquence</th>
                <th>Revente</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(o, i) in butin"
                :key="i"
              >
                <td>{{ o.de }}</td>
                <td class="nom">{{ o.title }}</td>
                <td>{{ o.rarity }}</td>
                <td>{{ o.rate }}</td>
                <td class="prix">{{ o.prix ?? '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="text-xs">
          Prix de revente selon la rareté (barème des Récompenses), par objet trouvé.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .champs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-3);
  }
  .champs label,
  .case {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    min-width: 0;
    margin: 0;
  }
  .champs label > span {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .case {
    flex-direction: row;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    cursor: pointer;
  }
  .case input {
    width: 18px;
    height: 18px;
    accent-color: var(--color-primary);
  }

  /* Réglages avancés : repliable qui montre qu'il s'ouvre */
  .avances summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-link);
    font-size: var(--font-size-sm);
    cursor: pointer;
    list-style: none;
  }
  .avances summary::-webkit-details-marker {
    display: none;
  }
  .avances summary::after {
    content: '';
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .avances[open] summary::after {
    transform: translateY(2px) rotate(-135deg);
  }
  .avances[open] .champs {
    margin-top: var(--spacing-2);
  }

  .btn-grand {
    width: 100%;
    margin-top: var(--spacing-2);
  }

  /* Verdict : losange coloré selon l'écart au budget */
  .verdict {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    margin: 0;
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .verdict .losange {
    flex: none;
  }
  .verdict.ok .losange {
    background: var(--color-success);
    border-color: var(--color-success);
  }
  .verdict.facile .losange {
    background: var(--color-info);
    border-color: var(--color-info);
  }
  .verdict.dur .losange {
    background: var(--color-warning);
    border-color: var(--color-warning);
  }
  .verdict.danger .losange {
    background: var(--color-danger);
    border-color: var(--color-danger);
  }

  .accroche {
    margin: var(--spacing-2) 0 0;
    padding: var(--spacing-3) var(--spacing-4);
    border-left: 0;
    background: var(--bg-surface-container);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-style: italic;
  }
  .accroche::before {
    content: '« ';
    color: var(--text-accent);
  }
  .accroche::after {
    content: ' »';
    color: var(--text-accent);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .actions .btn {
    min-height: 44px;
  }

  .vide {
    margin: 0;
    color: var(--text-muted);
    font-style: italic;
  }

  /* Tableaux denses : tout tient sans défilement sur un écran moyen */
  .data-table :is(th, td) {
    padding: var(--spacing-2) var(--spacing-3);
  }
  td.nom {
    text-align: left;
  }
  td.nom a {
    font-weight: var(--font-weight-semibold);
  }
  td.profil small,
  td.nom small {
    display: block;
    color: var(--text-muted);
  }
  td.prix {
    white-space: nowrap;
  }
  .qte,
  .outils {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .qte strong {
    min-width: 2ch;
    text-align: center;
  }
  .qte button,
  .outils button {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    cursor: pointer;
  }
  .qte button:hover:not(:disabled),
  .outils button:hover {
    background: var(--state-hover-overlay);
    color: var(--text-primary);
  }
  .qte button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .outils button[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-link);
  }
  .outils svg {
    width: 18px;
    height: 18px;
  }

  @media (max-width: 640px) {
    .champs {
      grid-template-columns: 1fr;
    }
  }

  @media print {
    :global(nav),
    :global(.rules-head),
    :global(.tabbar),
    :global(.tabselect),
    :global(.tab-title),
    .no-print {
      display: none !important;
    }
  }
</style>
