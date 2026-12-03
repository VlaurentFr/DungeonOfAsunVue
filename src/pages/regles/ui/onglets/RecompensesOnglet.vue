<script setup>
  import { ref, computed } from 'vue'
  import R from '@/data/rules/rewards.json'

  const rangId = ref('B')
  const nbPj = ref(4)
  const sessionId = ref('standard')
  const defis = ref({ facile: 0, standard: 1, difficile: 0, boss: 0, extreme: 0 })
  const eclatsTexte = ref('4')
  const butin = ref(Object.fromEntries(R.butin.map((b) => [b.rarete, 0])))
  const xpTotale = ref(40000)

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

  // Rang d'après l'XP totale
  const rangDeXp = computed(() => {
    let courant = R.xp.seuils[0]
    for (const s of R.xp.seuils) if (Number(xpTotale.value) >= s.xp) courant = s
    const idx = R.xp.seuils.indexOf(courant)
    return { courant, suivant: R.xp.seuils[idx + 1] || null }
  })

  function fmt(n) {
    return Number(n).toLocaleString('fr-FR')
  }
  function sessionsPourRang(i) {
    if (i === 0) return null
    return ((R.xp.seuils[i].xp - R.xp.seuils[i - 1].xp) / R.xp.xp_moyenne_session).toFixed(1)
  }
</script>

<template>
  <section class="tab-pane">
    <!-- Règles -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <span class="label text-primary">Outil MJ</span>
        <h3>Récompenses et XP</h3>
        <ul class="stack-y text-xs">
          <li
            v-for="(r, i) in R.regles"
            :key="i"
            class="sub-box"
          >
            {{ r }}
          </li>
        </ul>
      </div>
    </div>

    <!-- XP par session -->
    <div class="grid-2 mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">XP gagnée par session</span>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Type de session</th>
                  <th>Socle</th>
                  <th>Total typique</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="s in R.xp.sessions"
                  :key="s.id"
                >
                  <td>{{ s.label }}</td>
                  <td class="font-bold text-primary">{{ fmt(s.socle) }}</td>
                  <td>{{ fmt(s.total_typique) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Défi</th>
                  <th>XP</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="d in R.xp.defis"
                  :key="d.id"
                >
                  <td>{{ d.label }}</td>
                  <td class="font-bold text-primary">{{ fmt(d.xp) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-xs">
            Coup d'éclat : D6 × {{ R.xp.eclat.valeur_par_point }} XP,
            {{ R.xp.eclat.max_par_session }} au maximum par session. XP de session plafonnée à
            {{ fmt(R.xp.plafond_session) }}.
          </p>
        </div>
      </div>

      <!-- Rang et rythme -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Rang du personnage et rythme</span>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>XP cumulée</th>
                  <th>Sessions depuis le rang précédent</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(s, i) in R.xp.seuils"
                  :key="s.rang"
                >
                  <td class="font-bold text-primary">{{ s.rang }}</td>
                  <td>{{ fmt(s.xp) }}</td>
                  <td>{{ sessionsPourRang(i) ?? '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-xs">
            Sessions calculées avec {{ fmt(R.xp.xp_moyenne_session) }} XP par session en moyenne. La
            campagne démarre au rang C ({{ fmt(R.xp.depart) }} XP).
          </p>
          <label class="text-xs">XP totale du personnage (toutes ses maîtrises)</label>
          <input
            v-model="xpTotale"
            type="number"
            min="0"
            step="500"
            class="sub-box"
          />
          <div class="sub-box text-xs">
            Rang du personnage : <strong class="text-primary">{{ rangDeXp.courant.rang }}</strong>
            <span v-if="rangDeXp.suivant">
              — prochain rang ({{ rangDeXp.suivant.rang }}) dans
              {{ fmt(rangDeXp.suivant.xp - Number(xpTotale)) }} XP
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Calculateur de fin de session -->
    <div class="grid-2 calc mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-primary">Calculateur de fin de session</span>

          <label class="text-xs">Rang du personnage</label>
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

          <label class="text-xs">Nombre de PJ</label>
          <input
            v-model="nbPj"
            type="number"
            min="1"
            max="8"
            class="sub-box"
          />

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

          <label class="text-xs">Défis relevés (nombre de chaque difficulté)</label>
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
          <p class="text-xs">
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
          <p class="text-xs text-outline">{{ R.ec.note }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
