<script setup lang="ts">
  // Fiche de suivi : tout se modifie au fil de la campagne, les règles calculent le reste.
  import { computed, ref, watch } from 'vue'
  import { toast } from 'vue3-toastify'
  import CREATION from '@/data/rules/creation.json'
  import SORTS from '@/data/rules/spellsAndAbilities.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import {
    CLES,
    LIBELLES,
    attributsFinaux,
    bonusSang,
    manqueDon,
    maitrisesActives,
    paActuels,
    paMax,
    peupleDe,
    prMax,
    pvActuels,
    pvMax,
    rangPersonnage,
    rangPourXp,
    stadeCorruption,
    useAventuriers,
    xpTotale,
    type Aventurier,
    type Cle
  } from '@/entities/aventurier'
  import {
    capacitesAccessibles,
    donsPermis,
    peutMonter,
    pointsCapacitesRestants,
    pointsLibresRestants,
    reposCourt,
    reposLong
  } from '@/features/faire-evoluer-aventurier'

  const props = defineProps<{ aventurier: Aventurier }>()
  const { enregistrer } = useAventuriers()
  const b = ref<Aventurier>(JSON.parse(JSON.stringify(props.aventurier)))
  watch(b, (v) => enregistrer(v), { deep: true })

  const f = computed(() => attributsFinaux(b.value))
  const sang = computed(() => bonusSang(b.value))
  const fr = (n: number) => n.toLocaleString('fr-FR')

  /* ---------- En jeu ---------- */
  const borne = (v: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(v) || 0))
  const changerPv = (v: number) => (b.value.etat.pv = borne(v, -99, pvMax(b.value)))
  const changerPa = (v: number) => (b.value.etat.pa = borne(v, 0, paMax(b.value)))
  const changerCorruption = (v: number) => (b.value.etat.corruption = borne(v, 0, 99))
  const BLESSURES_MAX = CREATION.repos.blessures_max
  const basculerBlessure = (n: number) => (b.value.etat.blessures = b.value.etat.blessures === n ? n - 1 : n)
  const stade = computed(() => stadeCorruption(b.value.etat.corruption))

  function faireReposCourt() {
    const { gain, aventurier } = reposCourt(b.value)
    b.value = aventurier
    toast.info(
      gain.pv
        ? `Repos court : +${gain.pv} PV et +${gain.pa} PA.`
        : `Repos court : +${gain.pa} PA. La Corruption empêche de soigner les PV.`
    )
  }
  function faireReposLong() {
    b.value = reposLong(b.value)
    toast.info(
      b.value.etat.corruption >= CREATION.corruption.find((s) => s.stade === 'Sombre')!.min
        ? 'Repos long : PA au maximum. La Corruption empêche de soigner les PV.'
        : 'Repos long : PV et PA au maximum.'
    )
  }

  /* ---------- Combat ---------- */
  const ATTR_MAITRISE = CREATION.maitrises.attribut as Record<string, Cle>
  const esquive = computed(() => CREATION.esquive.find((e) => f.value.agi >= e.dex_min)?.malus ?? 0)

  /* ---------- Progression ---------- */
  const changerXp = (m: string, v: number) => (b.value.maitrises[m] = borne(v, 0, 1_000_000))
  const ajoutXp = ref<Record<string, number | null>>({})
  function ajouterXp(m: string) {
    const n = Number(ajoutXp.value[m]) || 0
    if (!n) return
    const avant = rangPourXp(b.value.maitrises[m]).rang
    changerXp(m, b.value.maitrises[m] + n)
    ajoutXp.value[m] = null
    const apres = rangPourXp(b.value.maitrises[m]).rang
    if (apres !== avant) toast.success(`${m} passe au rang ${apres}.`)
  }
  const libres = computed(() => pointsLibresRestants(b.value))
  const restantsCapacites = computed(() => pointsCapacitesRestants(b.value))
  const donsRestants = computed(() => donsPermis(b.value) - b.value.dons.length)
  const aDepenser = computed(
    () => libres.value > 0 || donsRestants.value > 0 || restantsCapacites.value.pc > 0 || restantsCapacites.value.pm > 0
  )
  const ATTR_ECOLE = ECOLES.martial as Record<string, Cle>
  const jet = (s: (typeof SORTS)[number]) =>
    LIBELLES[s.category === 'Compétence Martiale' ? (ATTR_ECOLE[s.subCategory] ?? 'for') : 'int']
  const apprendre = (id: string) => (b.value.capacites = [...b.value.capacites, id])
  const oublier = (id: string) => (b.value.capacites = b.value.capacites.filter((x) => x !== id))
  const capacites = computed(() => b.value.capacites.map((id) => SORTS.find((s) => s.id === id)).filter((s) => !!s))
  const ajouterDon = (nom: string) => (b.value.dons = [...b.value.dons, nom])
  const donsProposables = computed(() =>
    CREATION.dons.liste.filter((d) => !b.value.dons.includes(d.nom) && !manqueDon(b.value, d.nom).length)
  )

  /* ---------- Équipement ---------- */
  const nouvelObjet = ref({ nom: '', detail: '' })
  function ajouterObjet() {
    const nom = nouvelObjet.value.nom.trim()
    if (!nom) return
    b.value.equipement.push({ nom, detail: nouvelObjet.value.detail.trim(), qte: 1 })
    nouvelObjet.value = { nom: '', detail: '' }
  }
  const changerQte = (i: number, delta: number) => {
    const o = b.value.equipement[i]
    o.qte = Math.max(1, o.qte + delta)
  }
  const retirerObjet = (i: number) => b.value.equipement.splice(i, 1)

  /* ---------- Corrections du MJ ---------- */
  const basculerHandicap = (nom: string) =>
    (b.value.handicaps = b.value.handicaps.includes(nom)
      ? b.value.handicaps.filter((h) => h !== nom)
      : [...b.value.handicaps, nom])
</script>

<template>
  <div class="fiche-vivante">
    <!-- En-tête -->
    <header class="tete">
      <p class="sur-titre">Fiche de suivi</p>
      <label class="nom">
        <span class="sr-only">Nom de l’aventurier</span>
        <input
          v-model="b.nom"
          type="text"
          maxlength="80"
        />
      </label>
      <p class="meta">
        <template v-if="peupleDe(b)">{{ peupleDe(b)!.nom }} · {{ peupleDe(b)!.espece }} · </template>Rang
        {{ rangPersonnage(b).rang }} · {{ fr(xpTotale(b)) }} XP · {{ b.metier }}
      </p>
    </header>

    <!-- En jeu -->
    <section
      class="carte framed en-jeu"
      aria-labelledby="t-jeu"
    >
      <h2
        id="t-jeu"
        class="orn-title"
      >
        En jeu
      </h2>
      <div class="jauges">
        <div class="jauge">
          <span class="j-nom">Points de Vie</span>
          <div class="pas">
            <button
              type="button"
              aria-label="Retirer 1 PV"
              @click="changerPv(pvActuels(b) - 1)"
            >
              −
            </button>
            <input
              :value="pvActuels(b)"
              type="number"
              aria-label="PV actuels"
              @change="changerPv(Number(($event.target as HTMLInputElement).value))"
            />
            <button
              type="button"
              aria-label="Ajouter 1 PV"
              @click="changerPv(pvActuels(b) + 1)"
            >
              +
            </button>
          </div>
          <span class="j-max">sur {{ pvMax(b) }}</span>
          <meter
            :value="Math.max(0, pvActuels(b))"
            :max="pvMax(b)"
            :low="pvMax(b) * 0.34"
            :high="pvMax(b) * 0.67"
            :optimum="pvMax(b)"
          ></meter>
        </div>
        <div class="jauge">
          <span class="j-nom">Points d’Alwu</span>
          <div class="pas">
            <button
              type="button"
              aria-label="Retirer 1 PA"
              @click="changerPa(paActuels(b) - 1)"
            >
              −
            </button>
            <input
              :value="paActuels(b)"
              type="number"
              aria-label="PA actuels"
              @change="changerPa(Number(($event.target as HTMLInputElement).value))"
            />
            <button
              type="button"
              aria-label="Ajouter 1 PA"
              @click="changerPa(paActuels(b) + 1)"
            >
              +
            </button>
          </div>
          <span class="j-max">sur {{ paMax(b) }}</span>
          <meter
            class="pa"
            :value="paActuels(b)"
            :max="paMax(b)"
          ></meter>
        </div>
        <div class="jauge">
          <span class="j-nom">Corruption</span>
          <div class="pas">
            <button
              type="button"
              aria-label="Retirer 1 point de Corruption"
              @click="changerCorruption(b.etat.corruption - 1)"
            >
              −
            </button>
            <input
              :value="b.etat.corruption"
              type="number"
              aria-label="Corruption"
              @change="changerCorruption(Number(($event.target as HTMLInputElement).value))"
            />
            <button
              type="button"
              aria-label="Ajouter 1 point de Corruption"
              @click="changerCorruption(b.etat.corruption + 1)"
            >
              +
            </button>
          </div>
          <span
            class="stade"
            :class="stade.stade.toLowerCase()"
            >{{ stade.stade }}</span
          >
          <small class="j-effet">{{ stade.effet }}</small>
        </div>
        <div class="jauge">
          <span class="j-nom">Blessures</span>
          <div
            class="blessures"
            role="group"
            aria-label="Blessures"
          >
            <button
              v-for="n in BLESSURES_MAX"
              :key="n"
              type="button"
              :aria-pressed="b.etat.blessures >= n"
              :aria-label="`${n} blessure${n > 1 ? 's' : ''}`"
              @click="basculerBlessure(n)"
            ></button>
          </div>
          <span class="j-max">{{ b.etat.blessures }} sur {{ BLESSURES_MAX }}</span>
          <small
            v-if="b.etat.blessures >= BLESSURES_MAX"
            class="j-effet"
            >Mort définitive. Pas de deuxième chance.</small
          >
        </div>
      </div>
      <div class="repos">
        <button
          type="button"
          class="btn-surface"
          @click="faireReposCourt"
        >
          Repos court <small>1d6 PV, 1d4 PA</small>
        </button>
        <button
          type="button"
          class="btn-surface"
          @click="faireReposLong"
        >
          Repos long <small>tout revient</small>
        </button>
      </div>
    </section>

    <div class="colonnes">
      <div class="col">
        <!-- Attributs et combat -->
        <section
          class="carte framed"
          aria-labelledby="t-attr"
        >
          <h2
            id="t-attr"
            class="orn-title"
          >
            Attributs
          </h2>
          <dl class="attributs">
            <div
              v-for="c in CLES"
              :key="c"
            >
              <dt>{{ LIBELLES[c] }}</dt>
              <dd>{{ f[c] }}</dd>
              <small
                >{{ b.attributs[c] }}<template v-if="sang[c]"> +{{ sang[c] }} Sang</template
                ><template v-if="b.pointsLibres[c]"> +{{ b.pointsLibres[c] }} rang</template></small
              >
              <button
                v-if="peutMonter(b, c)"
                type="button"
                class="monter"
                :aria-label="`Placer un point libre en ${LIBELLES[c]}`"
                @click="b.pointsLibres[c]++"
              >
                +1
              </button>
            </div>
          </dl>
          <dl class="combat">
            <div>
              <dt>Esquive</dt>
              <dd>{{ esquive }} au seuil des attaquants</dd>
            </div>
            <div>
              <dt>PR maximale</dt>
              <dd>{{ prMax(b) }} (rang {{ rangPersonnage(b).rang }})</dd>
            </div>
            <div
              v-for="m in maitrisesActives(b)"
              :key="m.nom"
            >
              <dt>{{ m.nom }} {{ m.rang }}</dt>
              <dd>
                d20 ≤ {{ f[ATTR_MAITRISE[m.nom] ?? 'for'] + m.touche }}<template v-if="m.de">
                  · dégâts +{{ m.de }}</template
                >
              </dd>
            </div>
          </dl>
        </section>

        <!-- Capacités -->
        <section
          class="carte framed"
          aria-labelledby="t-cap"
        >
          <h2
            id="t-cap"
            class="orn-title"
          >
            Sorts et compétences
          </h2>
          <ul class="liste">
            <li
              v-for="c in capacites"
              :key="c!.id"
            >
              <div>
                <strong>{{ c!.name }}</strong> <small>{{ c!.cost }} · {{ c!.range }} · jet sur {{ jet(c!) }}</small>
                <p>{{ c!.desc }}</p>
              </div>
              <button
                type="button"
                class="retirer"
                :aria-label="`Oublier ${c!.name}`"
                @click="oublier(c!.id)"
              >
                ×
              </button>
            </li>
            <li
              v-if="!capacites.length"
              class="vide"
            >
              Aucune pour l’instant.
            </li>
          </ul>
        </section>

        <!-- Dons et handicaps -->
        <section
          class="carte framed"
          aria-labelledby="t-dons"
        >
          <h2
            id="t-dons"
            class="orn-title"
          >
            Dons et handicaps
          </h2>
          <ul class="liste">
            <li
              v-for="d in b.dons"
              :key="d"
            >
              <div>
                <strong>{{ d }}</strong>
                <p>{{ CREATION.dons.liste.find((x) => x.nom === d)?.texte }}</p>
              </div>
            </li>
            <li
              v-for="h in b.handicaps"
              :key="h"
              class="handicap"
            >
              <div>
                <strong>{{ h }}</strong> <small>handicap</small>
                <p>{{ CREATION.handicaps.find((x) => x.nom === h)?.texte }}</p>
              </div>
            </li>
          </ul>
        </section>
      </div>

      <div class="col">
        <!-- Progression -->
        <section
          class="carte framed"
          aria-labelledby="t-prog"
        >
          <h2
            id="t-prog"
            class="orn-title"
          >
            Progression
          </h2>
          <p class="aide">
            L’XP gagnée se place aussitôt dans les maîtrises de votre choix. Le rang du personnage suit l’XP totale.
          </p>
          <ul class="maitrises">
            <li
              v-for="m in CREATION.maitrises.liste"
              :key="m"
            >
              <span class="m-nom"
                ><strong>{{ m }}</strong> <span class="rang">{{ rangPourXp(b.maitrises[m]).rang }}</span></span
              >
              <span class="m-xp">{{ fr(b.maitrises[m]) }} XP</span>
              <form
                class="m-ajout"
                @submit.prevent="ajouterXp(m)"
              >
                <input
                  v-model.number="ajoutXp[m]"
                  type="number"
                  step="100"
                  placeholder="+ XP"
                  :aria-label="`XP à ajouter en ${m}`"
                />
                <button
                  type="submit"
                  :aria-label="`Ajouter l’XP en ${m}`"
                >
                  Ajouter
                </button>
              </form>
            </li>
          </ul>

          <div
            v-if="aDepenser"
            class="a-depenser"
            role="status"
          >
            <h3>À dépenser</h3>
            <p v-if="libres > 0">
              {{ libres }} point{{ libres > 1 ? 's' : '' }} d’attribut libre{{ libres > 1 ? 's' : '' }} : utilisez
              le +1 sur la carte Attributs.
            </p>
            <template v-if="donsRestants > 0">
              <p>{{ donsRestants }} don{{ donsRestants > 1 ? 's' : '' }} à choisir :</p>
              <div class="puces">
                <button
                  v-for="d in donsProposables"
                  :key="d.nom"
                  type="button"
                  class="puce"
                  :title="d.texte"
                  @click="ajouterDon(d.nom)"
                >
                  {{ d.nom }}
                </button>
              </div>
            </template>
            <template
              v-for="type in (['pc', 'pm'] as const)"
              :key="type"
            >
              <template v-if="restantsCapacites[type] > 0">
                <p>
                  {{ restantsCapacites[type] }} point{{ restantsCapacites[type] > 1 ? 's' : '' }} de
                  {{ type === 'pc' ? 'compétence' : 'magie' }} :
                </p>
                <div class="puces">
                  <button
                    v-for="s in capacitesAccessibles(b, type)"
                    :key="s.id"
                    type="button"
                    class="puce"
                    :title="s.desc"
                    @click="apprendre(s.id)"
                  >
                    {{ s.name }} <small>{{ s.subCategory }} · {{ s.tierLabel }}</small>
                  </button>
                </div>
              </template>
            </template>
          </div>
        </section>

        <!-- Équipement -->
        <section
          class="carte framed"
          aria-labelledby="t-equip"
        >
          <h2
            id="t-equip"
            class="orn-title"
          >
            Équipement
          </h2>
          <label class="ec">
            <span>Éclats de Cristal</span>
            <input
              v-model.number="b.ec"
              type="number"
              min="0"
            />
          </label>
          <ul class="liste">
            <li
              v-for="(o, i) in b.equipement"
              :key="i"
            >
              <div>
                <strong>{{ o.nom }}</strong> <small v-if="o.detail">{{ o.detail }}</small>
              </div>
              <div class="qte">
                <button
                  type="button"
                  :aria-label="`Un ${o.nom} de moins`"
                  :disabled="o.qte <= 1"
                  @click="changerQte(i, -1)"
                >
                  −
                </button>
                <span>{{ o.qte }}</span>
                <button
                  type="button"
                  :aria-label="`Un ${o.nom} de plus`"
                  @click="changerQte(i, 1)"
                >
                  +
                </button>
                <button
                  type="button"
                  class="retirer"
                  :aria-label="`Retirer ${o.nom}`"
                  @click="retirerObjet(i)"
                >
                  ×
                </button>
              </div>
            </li>
          </ul>
          <form
            class="ajout-objet"
            @submit.prevent="ajouterObjet"
          >
            <input
              v-model="nouvelObjet.nom"
              type="text"
              maxlength="120"
              placeholder="Objet trouvé, acheté, volé…"
              aria-label="Nom de l’objet"
            />
            <input
              v-model="nouvelObjet.detail"
              type="text"
              maxlength="200"
              placeholder="Détail (dégâts, PR…)"
              aria-label="Détail de l’objet"
            />
            <button type="submit">Ajouter</button>
          </form>
        </section>
      </div>
    </div>

    <!-- Notes -->
    <section
      class="carte framed"
      aria-labelledby="t-notes"
    >
      <h2
        id="t-notes"
        class="orn-title"
      >
        Carnet
      </h2>
      <div class="carnet">
        <label
          v-for="(r, q) in b.reponses"
          :key="q"
          class="champ"
        >
          <span>{{ q }}</span>
          <textarea
            v-model="b.reponses[q]"
            rows="2"
            maxlength="2000"
          ></textarea>
        </label>
        <label class="champ">
          <span>Notes de campagne</span>
          <textarea
            v-model="b.notes"
            rows="6"
            maxlength="20000"
            placeholder="PNJ croisés, dettes, rumeurs, rancunes…"
          ></textarea>
        </label>
      </div>
    </section>

    <!-- Corrections -->
    <details class="corrections carte">
      <summary>Corrections du MJ</summary>
      <p class="aide">
        Pour rattraper une erreur ou appliquer une décision du MJ : ces valeurs ne suivent plus les règles de
        création.
      </p>
      <div class="corr-attr">
        <label
          v-for="c in CLES"
          :key="c"
        >
          <span>{{ LIBELLES[c] }} de base</span>
          <input
            v-model.number="b.attributs[c]"
            type="number"
            :min="CREATION.attributs.min"
            :max="CREATION.attributs.plafond_brut"
          />
        </label>
        <label
          v-for="m in CREATION.maitrises.liste"
          :key="m"
        >
          <span>XP {{ m }}</span>
          <input
            :value="b.maitrises[m]"
            type="number"
            min="0"
            step="1000"
            @change="changerXp(m, Number(($event.target as HTMLInputElement).value))"
          />
        </label>
      </div>
      <p class="aide">Handicaps</p>
      <div class="puces">
        <button
          v-for="h in CREATION.handicaps"
          :key="h.nom"
          type="button"
          class="puce"
          :aria-pressed="b.handicaps.includes(h.nom)"
          @click="basculerHandicap(h.nom)"
        >
          {{ h.nom }}
        </button>
      </div>
      <p class="aide">Dons</p>
      <div class="puces">
        <button
          v-for="d in b.dons"
          :key="d"
          type="button"
          class="puce"
          :aria-label="`Retirer le don ${d}`"
          @click="b.dons = b.dons.filter((x) => x !== d)"
        >
          {{ d }} ×
        </button>
      </div>
    </details>
  </div>
</template>

<style scoped>
  .fiche-vivante {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
  }
  .sur-titre {
    margin: 0 0 var(--spacing-1);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .nom input {
    width: 100%;
    padding: 0;
    background: transparent;
    border: 0;
    border-bottom: 1px dashed transparent;
    color: var(--text-primary);
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-4xl);
  }
  .nom input:hover,
  .nom input:focus {
    border-bottom-color: var(--divider-ornamental);
  }
  .meta {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }

  .carte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    padding: var(--spacing-5);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .carte h2 {
    margin: 0;
    font-size: var(--font-size-xl);
  }
  .carte h3 {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
  }
  .aide {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .colonnes {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-6);
    align-items: start;
  }
  @media (min-width: 1024px) {
    .colonnes {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
    min-width: 0;
  }

  /* ---------- En jeu ---------- */
  .jauges {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-3);
  }
  .jauge {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-2);
    padding: var(--spacing-4);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    text-align: center;
  }
  .j-nom {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }
  .j-max {
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }
  .j-effet {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  /* Barres aux couleurs du site (sinon vert et jaune du navigateur) */
  meter {
    width: 100%;
    height: 8px;
    background: var(--bg-surface-container-highest);
    border: 0;
    border-radius: var(--radius-xs);
  }
  meter::-webkit-meter-bar {
    background: var(--bg-surface-container-highest);
    border: 0;
    border-radius: var(--radius-xs);
  }
  meter::-webkit-meter-optimum-value {
    background: var(--color-success);
  }
  meter::-webkit-meter-suboptimum-value {
    background: var(--color-warning);
  }
  meter::-webkit-meter-even-less-good-value {
    background: var(--color-danger);
  }
  meter:-moz-meter-optimum::-moz-meter-bar {
    background: var(--color-success);
  }
  meter:-moz-meter-sub-optimum::-moz-meter-bar {
    background: var(--color-warning);
  }
  meter:-moz-meter-sub-sub-optimum::-moz-meter-bar {
    background: var(--color-danger);
  }
  meter.pa::-webkit-meter-optimum-value {
    background: var(--color-info);
  }
  meter.pa::-moz-meter-bar {
    background: var(--color-info);
  }
  .pas {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .pas button,
  .qte button {
    display: inline-grid;
    place-items: center;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .pas button:hover,
  .qte button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
  }
  .qte button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .pas input {
    width: 4ch;
    min-height: 44px;
    background: transparent;
    border: 0;
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    text-align: center;
    -moz-appearance: textfield;
  }
  .pas input::-webkit-inner-spin-button {
    -webkit-appearance: none;
  }
  .stade {
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .stade.entaché {
    color: var(--color-warning-text);
  }
  .stade.sombre,
  .stade.perdu {
    color: var(--text-accent);
  }
  .blessures {
    display: flex;
    gap: var(--spacing-1);
  }
  .blessures button {
    width: 28px;
    height: 44px;
    padding: 0;
    background: transparent;
    border: 0;
    cursor: pointer;
  }
  .blessures button::before {
    content: '';
    display: block;
    width: 14px;
    height: 14px;
    margin: auto;
    border: 1px solid var(--color-primary);
    transform: rotate(45deg);
  }
  .blessures button[aria-pressed='true']::before {
    background: var(--color-primary);
  }
  .repos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-2);
  }
  .btn-surface {
    display: inline-flex;
    align-items: baseline;
    gap: var(--spacing-2);
    min-height: 44px;
    padding: 0 var(--spacing-4);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .btn-surface:hover {
    background: var(--bg-surface-container-high);
    color: var(--text-link-hover);
  }
  .btn-surface small {
    color: var(--text-muted);
  }

  /* ---------- Attributs et combat ---------- */
  .attributs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: var(--spacing-2);
    margin: 0;
  }
  .attributs > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--spacing-1);
    padding: var(--spacing-2);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
  }
  .attributs dt {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .attributs dd {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
  }
  .attributs small {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    text-align: center;
  }
  .monter {
    min-height: 32px;
    padding: 0 var(--spacing-2);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .combat {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    font-size: var(--font-size-sm);
  }
  .combat > div {
    display: flex;
    justify-content: space-between;
    gap: var(--spacing-3);
    padding: var(--spacing-1) 0;
    border-bottom: 1px solid var(--divider-color);
  }
  .combat dt {
    color: var(--text-muted);
  }
  .combat dd {
    margin: 0;
    color: var(--text-primary);
    text-align: right;
  }

  /* ---------- Listes ---------- */
  .liste {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .liste li {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--spacing-3);
    padding-bottom: var(--spacing-2);
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .liste strong {
    color: var(--text-primary);
  }
  .liste small {
    color: var(--text-muted);
  }
  .liste p {
    margin: var(--spacing-1) 0 0;
    color: var(--text-secondary);
  }
  .liste .handicap strong {
    color: var(--text-accent);
  }
  .liste .vide {
    color: var(--text-muted);
    font-style: italic;
  }
  .retirer {
    flex: none;
    width: 44px;
    height: 44px;
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    font-size: var(--font-size-lg);
    cursor: pointer;
  }
  .retirer:hover {
    border-color: var(--border-default);
    color: var(--text-accent);
  }
  .qte {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-1);
  }
  .qte span {
    min-width: 2ch;
    text-align: center;
    color: var(--text-primary);
  }

  /* ---------- Progression ---------- */
  .maitrises {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .maitrises li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-1) 0;
    border-bottom: 1px solid var(--divider-color);
    font-size: var(--font-size-sm);
  }
  .m-nom strong {
    color: var(--text-primary);
  }
  .rang {
    margin-left: var(--spacing-1);
    color: var(--text-link);
    font-family: var(--font-family-heading);
  }
  .m-xp {
    color: var(--text-secondary);
    white-space: nowrap;
  }
  .m-ajout,
  .ajout-objet {
    display: flex;
    gap: var(--spacing-1);
  }
  :is(.m-ajout, .ajout-objet, .ec, .corr-attr) input,
  .champ textarea {
    min-height: 44px;
    padding: 0 var(--spacing-2);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-sm);
  }
  .m-ajout input {
    width: 7rem;
  }
  :is(.m-ajout, .ajout-objet) button {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: var(--bg-surface-container);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    cursor: pointer;
  }
  .a-depenser {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    padding: var(--spacing-4);
    background: var(--bg-surface-container-high);
    border: 1px solid var(--color-secondary-active);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
  }
  .a-depenser p {
    margin: 0;
    color: var(--text-secondary);
  }
  .puces {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-1);
  }
  .puce {
    min-height: 44px;
    padding: var(--spacing-1) var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  .puce small {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .puce:hover {
    background: var(--state-hover-overlay);
    border-color: var(--color-secondary-active);
  }
  .puce[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }

  /* ---------- Équipement ---------- */
  .ec {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .ec input {
    width: 8rem;
    color: var(--text-accent);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-lg);
  }
  .ajout-objet input {
    flex: 1 1 0;
    min-width: 0;
  }

  /* ---------- Carnet ---------- */
  .carnet {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
  }
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .champ textarea {
    width: 100%;
    padding: var(--spacing-2) var(--spacing-3);
    font-size: var(--font-size-base);
    resize: vertical;
  }

  /* ---------- Corrections ---------- */
  .corrections summary {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    min-height: 44px;
    color: var(--text-link);
    cursor: pointer;
    list-style: none;
  }
  .corrections summary::-webkit-details-marker {
    display: none;
  }
  .corrections summary::after {
    content: '';
    width: 7px;
    height: 7px;
    border-right: 2px solid currentColor;
    border-bottom: 2px solid currentColor;
    transform: translateY(-2px) rotate(45deg);
    transition: transform var(--transition-normal);
  }
  .corrections[open] summary::after {
    transform: translateY(2px) rotate(-135deg);
  }
  .corr-attr {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: var(--spacing-2);
  }
  .corr-attr label {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }

  @media (max-width: 640px) {
    .maitrises li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .m-ajout {
      grid-column: 1 / -1;
    }
    .m-ajout input {
      flex: 1;
    }
    .ajout-objet {
      flex-wrap: wrap;
    }
    .ajout-objet input {
      flex: 1 1 100%;
    }
  }
</style>
