<script setup>
  import { ref, computed, watch } from 'vue'
  import R from '@/data/rules/rewards.json'
  import { rangRecompenses, useSeance } from '@/entities/seance'

  // PJ et rang viennent de la séance ; le rang reste modifiable ici (un PJ peut être en avance)
  const { reglages } = useSeance()
  const nbPj = reglages.nbPj
  const rangId = ref(rangRecompenses(reglages.rangId.value))
  watch(reglages.rangId, (r) => (rangId.value = rangRecompenses(r)))
  const sessionId = ref('standard')
  const defis = ref({ facile: 0, standard: 1, difficile: 0, boss: 0, extreme: 0 })
  // Clic explicite : remplace les défis saisis par 1 défi de la difficulté de la séance
  const reprendreRencontre = () => {
    for (const d of R.xp.defis) defis.value[d.id] = d.id === reglages.difficulteId.value ? 1 : 0
  }
  const eclatsTexte = ref('4')
  const butin = ref(Object.fromEntries(R.butin.map((b) => [b.rarete, 0])))

  const rang = computed(() => R.ec.rangs.find((r) => r.id === rangId.value))
  const session = computed(() => R.xp.sessions.find((s) => s.id === sessionId.value))

  // résultats de D6 saisis, séparés par des espaces ou des virgules (2 au maximum)
  const eclats = computed(() =>
    eclatsTexte.value
      .split(/[\s,;]+/)
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 6)
      .slice(0, R.xp.eclat.max_par_session)
  )

  const xpDefis = computed(() =>
    R.xp.defis.reduce((s, d) => s + d.xp * (Number(defis.value[d.id]) || 0), 0)
  )
  const xpEclats = computed(() =>
    eclats.value.reduce((s, n) => s + n * R.xp.eclat.valeur_par_point, 0)
  )
  const xpBrut = computed(() => session.value.socle + xpDefis.value + xpEclats.value)
  const xp = computed(() => Math.min(xpBrut.value, R.xp.plafond_session))
  const plafonne = computed(() => xpBrut.value > R.xp.plafond_session)

  const ecParPj = computed(() => Math.round((xp.value * rang.value.taux) / 100))
  const ecGroupe = computed(() => ecParPj.value * Math.max(1, Number(nbPj.value) || 1))
  const valeurButin = computed(() =>
    R.butin.reduce((s, b) => s + b.valeur * (Number(butin.value[b.rarete]) || 0), 0)
  )
  const ecAVerser = computed(() => Math.max(0, ecGroupe.value - valeurButin.value))
  const ecAVerserParPj = computed(() =>
    Math.round(ecAVerser.value / Math.max(1, Number(nbPj.value) || 1))
  )

  function fmt(n) {
    return Number(n).toLocaleString('fr-FR')
  }
</script>

<template>
  <section class="tab-pane">
    <!-- Calculateur de fin de session -->
    <div class="grid-2 calc mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-primary">Calculateur de fin de session</span>

          <label class="text-xs">Rang du personnage (repris de la séance, modifiable)</label>
          <select
            v-model="rangId"
            class="sub-box"
          >
            <option
              v-for="r in R.ec.rangs"
              :key="r.id"
              :value="r.id"
            >
              {{ r.label }}
            </option>
          </select>

          <!-- Le nombre de PJ se règle une seule fois, dans la séance -->
          <div class="sub-box flex-between">
            <span>Nombre de PJ (réglage de la séance)</span>
            <strong>{{ nbPj }}</strong>
          </div>

          <label class="text-xs">Type de session</label>
          <select
            v-model="sessionId"
            class="sub-box"
          >
            <option
              v-for="s in R.xp.sessions"
              :key="s.id"
              :value="s.id"
            >
              {{ s.label }}
            </option>
          </select>

          <div class="flex-between">
            <label class="text-xs">Défis relevés (nombre de chaque difficulté)</label>
            <button
              type="button"
              class="btn btn-surface btn-sm"
              @click="reprendreRencontre"
            >
              Reprendre la rencontre
            </button>
          </div>
          <p class="text-xs">
            « Reprendre la rencontre » remplace les défis ci-dessous par un défi de la difficulté de
            la séance.
          </p>
          <div class="grid-2 text-xs">
            <div
              v-for="d in R.xp.defis"
              :key="d.id"
              class="sub-box flex-between"
            >
              <span>{{ d.label }}</span>
              <input
                v-model="defis[d.id]"
                type="number"
                min="0"
                max="6"
                style="width: 3.5rem"
              />
            </div>
          </div>

          <label class="text-xs">Coups d'éclat (résultats des D6, séparés par un espace)</label>
          <input
            v-model="eclatsTexte"
            type="text"
            class="sub-box"
            placeholder="Ex. : 4 2"
          />

          <label class="text-xs">Butin trouvé (nombre d'objets par rareté)</label>
          <div class="grid-2 text-xs">
            <div
              v-for="b in R.butin"
              :key="b.rarete"
              class="sub-box flex-between"
            >
              <span>{{ b.rarete }} ({{ b.valeur ? b.valeur + ' EC' : 'non vendable' }})</span>
              <input
                v-model="butin[b.rarete]"
                type="number"
                min="0"
                max="20"
                style="width: 3.5rem"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Résultat</span>
          <div class="sub-box flex-between">
            <span>XP par PJ</span>
            <strong class="text-primary">{{ fmt(xp) }}</strong>
          </div>
          <p class="text-sm">
            = socle {{ fmt(session.socle) }} + défis {{ fmt(xpDefis) }} + coups d'éclat
            {{ fmt(xpEclats) }}
            <span v-if="plafonne"> (plafonné à {{ fmt(R.xp.plafond_session) }})</span>
          </p>
          <div class="sub-box flex-between">
            <span>Paie par PJ (taux {{ rang.taux }} EC pour 100 XP)</span>
            <strong class="text-primary">{{ fmt(ecParPj) }} EC</strong>
          </div>
          <div class="sub-box flex-between">
            <span>Paie du groupe ({{ nbPj }} PJ)</span>
            <strong class="text-primary">{{ fmt(ecGroupe) }} EC</strong>
          </div>
          <div class="sub-box flex-between">
            <span>Valeur du butin trouvé</span>
            <strong class="text-primary">{{ fmt(valeurButin) }} EC</strong>
          </div>
          <div class="sub-box flex-between">
            <span>EC à verser en plus du butin</span>
            <strong class="text-primary">{{ fmt(ecAVerser) }} EC</strong>
          </div>
          <div class="sub-box flex-between">
            <span>Soit par PJ</span>
            <strong class="text-primary">{{ fmt(ecAVerserParPj) }} EC</strong>
          </div>
          <p
            v-if="valeurButin > ecGroupe"
            class="text-xs text-error"
          >
            Le butin dépasse la paie prévue : le groupe est plus riche que le barème.
          </p>
          <p class="text-sm text-outline">{{ R.ec.note }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
