<script setup>
  import { ListeDeroulante } from '@/shared/ui'
  import { ref, computed, watch } from 'vue'
  import R from '@/data/rules/rewards.json'
  import { nomPj, rangRecompenses, useSeance } from '@/entities/seance'
  import { Button } from '@/shared/ui/button'
  import { Input } from '@/shared/ui/input'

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

  // Butin donné dans l'outil Combat : repris à la demande, jamais écrasé en silence
  const donne = reglages.butinDonne
  const nbDonnes = computed(() => donne.value.reduce((n, o) => n + o.qte, 0))
  const reprendreButin = () => {
    for (const b of R.butin)
      butin.value[b.rarete] = Math.min(
        20,
        donne.value.filter((o) => o.rarete === b.rarete).reduce((n, o) => n + o.qte, 0)
      )
  }
  const parPj = computed(() => {
    const rangs = [...new Set([...Array(nbPj.value).keys(), ...donne.value.map((o) => o.pj)])]
    return rangs
      .sort((a, b) => a - b)
      .map((i) => ({
        nom: nomPj(reglages.nomsPj.value, i),
        objets: donne.value.filter((o) => o.pj === i)
      }))
  })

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

          <label class="champ-saisie">
            <span>Rang du personnage (repris de la séance, modifiable)</span>
            <ListeDeroulante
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
            </ListeDeroulante>
          </label>

          <!-- Le nombre de PJ se règle une seule fois, dans la séance -->
          <div class="sub-box flex-between">
            <span>Nombre de PJ (réglage de la séance)</span>
            <strong>{{ nbPj }}</strong>
          </div>

          <label class="champ-saisie">
            <span>Type de session</span>
            <ListeDeroulante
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
            </ListeDeroulante>
          </label>

          <fieldset class="groupe-champs">
            <legend>Défis relevés (nombre de chaque difficulté)</legend>
            <div class="flex-between">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                @click="reprendreRencontre"
              >
                Reprendre la rencontre
              </Button>
            </div>
            <p class="text-xs">
              « Reprendre la rencontre » remplace les défis ci-dessous par un défi de la difficulté
              de la séance.
            </p>
            <div class="grid-2 text-xs">
              <label
                v-for="d in R.xp.defis"
                :key="d.id"
                class="sub-box flex-between ligne-nombre"
              >
                <span>{{ d.label }}</span>
                <Input
                  v-model="defis[d.id]"
                  type="number"
                  min="0"
                  max="6"
                />
              </label>
            </div>
          </fieldset>

          <label class="champ-saisie">
            <span>Coups d'éclat (résultats des D6, séparés par un espace)</span>
            <Input
              v-model="eclatsTexte"
              type="text"
              placeholder="Ex. : 4 2"
            />
          </label>

          <fieldset class="groupe-champs">
            <legend>Butin trouvé (nombre d'objets par rareté)</legend>
            <div class="flex-between">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                :disabled="!donne.length"
                @click="reprendreButin"
              >
                Reprendre le butin donné
              </Button>
            </div>
            <p class="text-xs">
              {{
                donne.length
                  ? `« Reprendre le butin donné » remplace les comptes ci-dessous par les ${nbDonnes} objet(s) donné(s) dans Combat.`
                  : "Rien n'est donné pour l'instant : l'outil Combat attribue le butin aux PJ."
              }}
            </p>
            <div class="grid-2 text-xs">
              <label
                v-for="b in R.butin"
                :key="b.rarete"
                class="sub-box flex-between ligne-nombre"
              >
                <span>{{ b.rarete }} ({{ b.valeur ? b.valeur + ' EC' : 'non vendable' }})</span>
                <Input
                  v-model="butin[b.rarete]"
                  type="number"
                  min="0"
                  max="20"
                />
              </label>
            </div>
          </fieldset>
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
          <h3>Qui a reçu quoi</h3>
          <ul class="stack-y text-sm">
            <li
              v-for="p in parPj"
              :key="p.nom"
              class="sub-box"
            >
              <strong>{{ p.nom }} :</strong>
              {{
                p.objets.length
                  ? p.objets.map((o) => `${o.qte} × ${o.nom} (${o.rarete})`).join(', ')
                  : "rien pour l'instant"
              }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
  /* Ligne « libellé + nombre » : le libellé englobe le champ, alignés au centre */
  .ligne-nombre {
    flex-wrap: nowrap;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0;
    color: var(--text-secondary);
    cursor: pointer;
  }
  /* Un libellé long passe à la ligne, le champ reste à droite */
  .ligne-nombre span {
    min-width: 0;
  }
  .ligne-nombre input {
    flex: none;
    width: 4.5rem;
    min-height: 44px;
    text-align: right;
  }
</style>
