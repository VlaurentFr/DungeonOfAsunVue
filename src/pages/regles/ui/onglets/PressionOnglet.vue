<script setup>
  import { ref, computed } from 'vue'
  import PRESSION from '@/data/rules/pressure.json'

  // Suivi interactif
  const sag = ref(6)
  const pression = ref(0)
  const usages = ref(0) // utilisations de Gonflé à bloc depuis le dernier repos long
  const eclatements = ref(0) // Éclatements subis dans ce combat
  const actionPerdue = ref(false)
  const journal = ref([])

  const capacite = computed(() => (Number(sag.value) || 0) + PRESSION.capacite.base)
  const seuilZone = computed(() => Math.ceil(capacite.value * PRESSION.zone_ratio))
  const enZone = computed(() => pression.value >= seuilZone.value)
  const pourcent = computed(() =>
    Math.min(100, Math.round((pression.value / capacite.value) * 100))
  )
  // Coût du prochain Gonflé à bloc (la piste ne redescend qu au repos long)
  const prochainCout = computed(
    () => PRESSION.piste[Math.min(usages.value, PRESSION.piste.length - 1)].texte
  )
  const etat = computed(() => (enZone.value ? PRESSION.zone.nom : 'Au calme'))

  function d(faces) {
    return Math.floor(Math.random() * faces) + 1
  }

  function log(texte) {
    journal.value.unshift(texte)
    if (journal.value.length > 8) journal.value.pop()
  }

  function verifierEclatement() {
    if (pression.value < capacite.value) return
    const jet = d(6)
    const total = Math.min(6, jet + eclatements.value * PRESSION.eclatement.escalade)
    const entree = PRESSION.eclatement.table.find((e) => total >= e.min && total <= e.max)
    eclatements.value++
    pression.value = 0
    actionPerdue.value = true
    log(
      `${PRESSION.eclatement.nom.toUpperCase()} ! d6 = ${jet}` +
        (total !== jet ? ` (${total} avec l'escalade)` : '') +
        ` : ${entree.nom}. ${entree.texte} Vous perdez votre prochaine Action Principale. Pression remise à 0.`
    )
  }

  function gonfler() {
    const etape = PRESSION.piste[Math.min(usages.value, PRESSION.piste.length - 1)]
    let gain = etape.b
    for (let i = 0; i < etape.n; i++) gain += d(etape.f)
    usages.value++
    pression.value += gain
    log(`Gonflé à bloc (${etape.rang}) : +${gain} Pression. Action Principale supplémentaire.`)
    verifierEclatement()
  }

  function decompresser() {
    const retire = Math.ceil(pression.value / 2)
    pression.value -= retire
    log(`${PRESSION.decompresser.nom} : -${retire} Pression (action principale).`)
  }

  function ajuster(delta) {
    pression.value = Math.max(0, pression.value + delta)
    log(`Pression ${delta > 0 ? '+' : ''}${delta} (autre source).`)
    verifierEclatement()
  }

  function finDeCombat() {
    pression.value = 0
    eclatements.value = 0
    actionPerdue.value = false
    log('Fin de combat : Pression remise à 0.')
  }

  function reposLong() {
    pression.value = 0
    usages.value = 0
    eclatements.value = 0
    actionPerdue.value = false
    log('Repos long : Pression et piste remises à 0.')
  }
</script>

<template>
  <section class="tab-pane">
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <span class="label text-primary">Module optionnel</span>
        <h3>{{ PRESSION.nom_module }}</h3>
        <p class="text-sm">
          Tout le monde a de la Pression en soi. La plupart des gens ne la sentent jamais, jusqu'au
          jour où ils poussent un peu fort. Personne ne sait vraiment où va ce qui s'échappe.
        </p>
        <p class="text-xs">
          Ce module est facultatif. Il ajoute un choix risqué : pousser ses pouvoirs pour agir plus,
          au prix d'une jauge qui monte. Sans lui, tout le reste des règles fonctionne.
        </p>
      </div>
    </div>

    <!-- Deux colonnes indépendantes : hauteurs équilibrées, pas de vide -->
    <div class="cols-2 mb-6">
      <div class="col">
        <!-- Jauge -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">La jauge</span>
            <div class="sub-box text-xs">
              <strong>Capacité de Pression = SAG + {{ PRESSION.capacite.base }}</strong
              ><br />
              La Pression commence à 0 à chaque combat et retombe à 0 à la fin du combat.
            </div>
            <div class="sub-box text-xs">
              <strong class="text-primary">{{ PRESSION.zone.nom }}</strong> : dès que la Pression
              atteint la moitié de la capacité (arrondie au supérieur), vous gagnez
              <strong>+{{ PRESSION.zone.bonus_seuil }} au seuil</strong> de tous vos jets d'attaque
              et de sort.
            </div>
          </div>
        </div>
        <!-- Éclatement -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-error">{{ PRESSION.eclatement.nom }}</span>
            <p class="text-xs">
              Quand la Pression atteint la capacité, c'est l'{{ PRESSION.eclatement.nom }} : la
              Pression retombe à 0, vous perdez votre <strong>prochaine Action Principale</strong>,
              et vous lancez 1d6. Un Éclatement déjà subi dans le même combat ajoute
              {{ PRESSION.eclatement.escalade }} au jet par Éclatement précédent (maximum 6).
            </p>
            <div class="table-responsive">
              <table class="data-table text-xs">
                <thead>
                  <tr>
                    <th>d6</th>
                    <th>Nom</th>
                    <th>Effet</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="e in PRESSION.eclatement.table"
                    :key="e.d6"
                  >
                    <td class="font-bold text-primary">{{ e.d6 }}</td>
                    <td class="font-bold">{{ e.nom }}</td>
                    <td>{{ e.texte }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div class="col">
        <!-- Gonflé à bloc -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">Gonflé à bloc</span>
            <p class="text-xs">
              Une fois par tour, vous gagnez une
              <strong>Action Principale supplémentaire</strong> (sans déplacement). En échange, vous
              gagnez de la Pression selon la piste ci-dessous. La piste ne se remet à zéro qu'au
              <strong>repos long</strong> : plus on gonfle de fois dans la journée, plus ça coûte.
            </p>
            <div class="table-responsive">
              <table class="data-table text-xs">
                <thead>
                  <tr>
                    <th>Utilisation</th>
                    <th>Pression gagnée</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="p in PRESSION.piste"
                    :key="p.rang"
                  >
                    <td>{{ p.rang }}</td>
                    <td class="font-bold text-primary">{{ p.texte }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <!-- Décompresser et MJ -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">{{ PRESSION.decompresser.nom }}</span>
            <p class="text-xs">
              <strong>Action Principale :</strong> vous retirez la moitié de votre Pression
              (arrondie au supérieur). Le meilleur moyen d'éviter l'Éclatement.
            </p>
            <span class="label text-secondary">Pour le MJ</span>
            <div class="sub-box text-xs">{{ PRESSION.mj.usage_budget }}</div>
            <div class="sub-box text-xs">{{ PRESSION.mj.autres_sources }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Suivi interactif : tableau de bord de combat -->
    <div class="card card-container card-low suivi framed">
      <span class="label text-primary">Suivi de la Pression</span>
      <h3>Votre jauge en combat</h3>

      <div class="suivi-grid">
        <div class="suivi-jauge">
          <div class="compteur">
            <span
              class="compteur-val"
              :class="{ zone: enZone }"
              >{{ pression }}</span
            >
            <span class="compteur-cap">/ {{ capacite }}</span>
            <span
              class="etat"
              :class="{ zone: enZone }"
              >{{ etat }}</span
            >
          </div>

          <div
            class="jauge"
            role="meter"
            :aria-valuenow="pression"
            aria-valuemin="0"
            :aria-valuemax="capacite"
            :aria-label="`Pression ${pression} sur ${capacite}`"
          >
            <span
              v-for="n in capacite"
              :key="n"
              class="seg"
              :class="{ on: n <= pression, zone: n >= seuilZone }"
            ></span>
          </div>
          <div class="jauge-legende">
            <span>0</span>
            <span>Prêt à craquer dès {{ seuilZone }}</span>
            <span>{{ capacite }}</span>
          </div>

          <p
            v-if="enZone || actionPerdue"
            class="alerte"
          >
            <span v-if="enZone"
              >+{{ PRESSION.zone.bonus_seuil }} au seuil de vos attaques et sorts.</span
            >
            <strong v-if="actionPerdue"> Prochaine Action Principale perdue.</strong>
          </p>
        </div>

        <dl class="reperes">
          <div>
            <dt><label for="suivi-sag">Votre SAG</label></dt>
            <dd>
              <input
                id="suivi-sag"
                v-model="sag"
                type="number"
                min="1"
                max="16"
              />
            </dd>
          </div>
          <div>
            <dt>Capacité</dt>
            <dd>{{ capacite }}</dd>
          </div>
          <div>
            <dt>Prochain Gonflé à bloc</dt>
            <dd class="accent">{{ prochainCout }}</dd>
          </div>
          <div>
            <dt>Utilisations (piste)</dt>
            <dd>{{ usages }}</dd>
          </div>
          <div>
            <dt>Éclatements ce combat</dt>
            <dd :class="{ accent: eclatements }">{{ eclatements }}</dd>
          </div>
        </dl>
      </div>

      <div class="actions">
        <button
          type="button"
          class="act act-main"
          @click="gonfler"
        >
          Gonflé à bloc <small>{{ prochainCout }}</small>
        </button>
        <button
          type="button"
          class="act"
          @click="decompresser"
        >
          Décompresser <small>÷ 2</small>
        </button>
        <span
          class="ajust"
          role="group"
          aria-label="Ajuster la Pression"
        >
          <button
            type="button"
            class="act act-mini"
            aria-label="Retirer 1 Pression"
            @click="ajuster(-1)"
          >
            −1
          </button>
          <button
            type="button"
            class="act act-mini"
            aria-label="Ajouter 1 Pression"
            @click="ajuster(1)"
          >
            +1
          </button>
        </span>
        <span class="reset">
          <button
            type="button"
            class="act act-ghost"
            @click="finDeCombat"
          >
            Fin de combat
          </button>
          <button
            type="button"
            class="act act-ghost"
            @click="reposLong"
          >
            Repos long
          </button>
        </span>
      </div>

      <h4 class="orn-title journal-title">Journal du combat</h4>
      <ol
        v-if="journal.length"
        class="journal"
        aria-live="polite"
      >
        <li
          v-for="(ligne, i) in journal"
          :key="ligne + i"
          :class="{ recent: i === 0 }"
        >
          {{ ligne }}
        </li>
      </ol>
      <p
        v-else
        class="journal-vide"
      >
        Rien à signaler pour l'instant. Gonflez-vous, on verra bien.
      </p>
    </div>
  </section>
</template>

<style scoped>
  /* Suivi de la Pression : tableau de bord (jauge segmentée validée en maquette) */
  .suivi h3 {
    margin-bottom: var(--spacing-6);
  }
  .suivi-grid {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: var(--spacing-8);
    align-items: start;
  }

  .compteur {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-2);
    margin-bottom: var(--spacing-3);
  }
  .compteur-val {
    font-family: var(--font-family-heading);
    font-size: 3rem;
    line-height: 1;
    color: var(--text-primary);
  }
  .compteur-val.zone {
    color: var(--text-accent);
  }
  .compteur-cap {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-muted);
  }
  .etat {
    margin-left: auto;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font-size: var(--font-size-sm);
  }
  .etat.zone {
    border-color: var(--color-primary);
    color: var(--text-accent);
    background: var(--color-danger-container);
  }

  .jauge {
    display: flex;
    gap: 3px;
  }
  .seg {
    flex: 1;
    height: 18px;
    border-radius: var(--radius-xs);
    background: var(--bg-surface-container-highest);
  }
  .seg.zone {
    box-shadow: inset 0 0 0 1px var(--color-primary-active);
  }
  .seg.on {
    background: var(--color-secondary);
  }
  .seg.on.zone {
    background: var(--color-primary);
    box-shadow: none;
  }
  .jauge-legende {
    display: flex;
    justify-content: space-between;
    margin-top: var(--spacing-2);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .alerte {
    margin: var(--spacing-4) 0 0;
    padding: var(--spacing-2) var(--spacing-3);
    border: 1px solid var(--color-primary-active);
    border-radius: var(--radius-sm);
    background: var(--color-danger-container);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }

  .reperes {
    display: grid;
    gap: 0;
    margin: 0;
  }
  .reperes > div {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--spacing-3);
    min-height: 44px;
    border-bottom: 1px solid var(--divider-color);
  }
  .reperes dt,
  .reperes label {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
  .reperes dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .reperes dd.accent {
    color: var(--text-accent);
  }
  .reperes input {
    width: 72px !important;
    min-height: 44px !important;
    text-align: center;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    margin-top: var(--spacing-6);
    padding-top: var(--spacing-4);
    border-top: 1px solid var(--divider-color);
  }
  .act {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-weight: var(--font-weight-medium);
    cursor: pointer;
  }
  .act:hover {
    background: var(--state-hover-overlay);
    border-color: var(--border-strong);
  }
  .act small {
    color: var(--text-muted);
    font-weight: var(--font-weight-regular);
  }
  .act-main {
    background: var(--button-primary-bg);
    border-color: transparent;
    color: var(--button-primary-text);
  }
  .act-main:hover {
    background: var(--button-primary-bg-hover);
    border-color: transparent;
  }
  .act-main small {
    color: var(--color-on-primary-container);
  }
  .act-mini {
    min-width: 44px;
    justify-content: center;
    padding: 0;
  }
  .ajust {
    display: inline-flex;
    gap: var(--spacing-1);
  }
  .reset {
    display: inline-flex;
    gap: var(--spacing-1);
    margin-left: auto;
  }
  .act-ghost {
    border-color: transparent;
    color: var(--text-muted);
  }

  .journal-title {
    margin: var(--spacing-6) 0 var(--spacing-3);
    font-size: var(--font-size-lg);
  }
  .journal {
    display: grid;
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .journal li {
    display: flex;
    gap: var(--spacing-2);
    padding: var(--spacing-2) var(--spacing-3);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
  .journal li::before {
    content: '';
    flex: none;
    width: 11px;
    height: 11px;
    margin-top: 0.5em;
    background: var(--color-secondary-active);
    -webkit-mask: var(--noeud-salomon) center / contain no-repeat;
    mask: var(--noeud-salomon) center / contain no-repeat;
  }
  .journal li.recent {
    background: var(--bg-surface-container-low);
    color: var(--text-primary);
  }
  .journal li.recent::before {
    background: var(--color-secondary);
    border-color: var(--color-secondary);
  }
  .journal-vide {
    margin: 0;
    color: var(--text-subtle);
    font-style: italic;
    font-size: var(--font-size-sm);
  }

  @media (max-width: 768px) {
    .suivi-grid {
      grid-template-columns: 1fr;
      gap: var(--spacing-6);
    }
    .reset {
      margin-left: 0;
    }
    .compteur-val {
      font-size: 2.5rem;
    }
  }
</style>
