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
  const pourcent = computed(() => Math.min(100, Math.round((pression.value / capacite.value) * 100)))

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
              <strong>+{{ PRESSION.zone.bonus_seuil }} au seuil</strong> de tous vos jets d'attaque et
              de sort.
            </div>
          </div>
        </div>
        <!-- Éclatement -->
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-error">{{ PRESSION.eclatement.nom }}</span>
            <p class="text-xs">
              Quand la Pression atteint la capacité, c'est l'{{ PRESSION.eclatement.nom }} : la
              Pression retombe à 0, vous perdez votre <strong>prochaine Action Principale</strong>, et
              vous lancez 1d6. Un Éclatement déjà subi dans le même combat ajoute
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
              Une fois par tour, vous gagnez une <strong>Action Principale supplémentaire</strong>
              (sans déplacement). En échange, vous gagnez de la Pression selon la piste ci-dessous. La
              piste ne se remet à zéro qu'au <strong>repos long</strong> : plus on gonfle de fois dans
              la journée, plus ça coûte.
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
              <strong>Action Principale :</strong> vous retirez la moitié de votre Pression (arrondie
              au supérieur). Le meilleur moyen d'éviter l'Éclatement.
            </p>
            <span class="label text-secondary">Pour le MJ</span>
            <div class="sub-box text-xs">{{ PRESSION.mj.usage_budget }}</div>
            <div class="sub-box text-xs">{{ PRESSION.mj.autres_sources }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Suivi interactif -->
    <div class="card card-container card-low">
      <div class="stack-y">
        <span class="label text-primary">Suivi de la Pression</span>

        <div class="grid-2 text-xs">
          <div class="sub-box flex-between">
            <span>Votre SAG</span>
            <input
              v-model="sag"
              type="number"
              min="1"
              max="16"
              style="width: 4rem"
            />
          </div>
          <div class="sub-box flex-between">
            <span>Capacité</span><strong class="text-primary">{{ capacite }}</strong>
          </div>
          <div class="sub-box flex-between">
            <span>Pression</span>
            <strong :class="enZone ? 'text-error' : 'text-primary'"
              >{{ pression }} / {{ capacite }}</strong
            >
          </div>
          <div class="sub-box flex-between">
            <span>Piste (utilisations)</span><strong class="text-primary">{{ usages }}</strong>
          </div>
        </div>

        <div
          class="sub-box text-xs"
          style="padding: 0"
        >
          <div
            :style="{
              width: pourcent + '%',
              height: '0.75rem',
              background: enZone ? 'var(--color-error, #e8553d)' : 'var(--color-primary, #6f9fd8)'
            }"
          ></div>
        </div>
        <p class="text-xs">
          <strong v-if="enZone">{{ PRESSION.zone.nom }} : +{{ PRESSION.zone.bonus_seuil }} au seuil.</strong>
          <span v-else>Seuil de la zone : {{ seuilZone }}.</span>
          <strong v-if="actionPerdue"> Prochaine Action Principale perdue.</strong>
        </p>

        <div class="flex-between text-xs">
          <button
            class="btn btn-surface btn-sm"
            @click="gonfler"
          >
            Gonflé à bloc
          </button>
          <button
            class="btn btn-surface btn-sm"
            @click="decompresser"
          >
            Décompresser
          </button>
          <button
            class="btn btn-surface btn-sm"
            @click="ajuster(1)"
          >
            +1 Pression
          </button>
          <button
            class="btn btn-surface btn-sm"
            @click="ajuster(-1)"
          >
            -1 Pression
          </button>
        </div>
        <div class="flex-between text-xs">
          <button
            class="btn btn-surface btn-sm"
            @click="finDeCombat"
          >
            Fin de combat
          </button>
          <button
            class="btn btn-surface btn-sm"
            @click="reposLong"
          >
            Repos long
          </button>
        </div>

        <ul
          v-if="journal.length"
          class="stack-y text-xs"
        >
          <li
            v-for="(ligne, i) in journal"
            :key="i"
            class="sub-box"
          >
            {{ ligne }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
