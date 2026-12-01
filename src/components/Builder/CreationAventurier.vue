<script setup lang="ts">
  // Création en six actes : un récit à gauche, la fiche qui se remplit à droite.
  import { computed, nextTick, ref, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import CREATION from '@/data/rules/creation.json'
  import ARTICLES from '@/data/articles_index.json'
  import ECOLES from '@/data/rules/ecoles.json'
  import ParcheminFiche from './ParcheminFiche.vue'
  import { useAventuriers } from '@/composables/useAventuriers'
  import {
    ACTES,
    CLES,
    LIBELLES,
    attributsFinaux,
    bonusSang,
    capacitesDeDepart,
    erreursActe,
    maitrisePrincipale,
    maitrisesActives,
    manqueDon,
    nbDons,
    paMax,
    peupleDe,
    pointsCapacites,
    pvMax,
    rangPourXp,
    sceller,
    xpMaxDepart,
    xpTotale,
    type Aventurier,
    type Cle
  } from '@/composables/usePersonnage'

  const props = defineProps<{ aventurier: Aventurier }>()
  const { enregistrer } = useAventuriers()
  const router = useRouter()

  // Brouillon local, enregistré à chaque modification
  const b = ref<Aventurier>(JSON.parse(JSON.stringify(props.aventurier)))
  watch(b, (v) => enregistrer(v), { deep: true })

  const acte = computed(() => b.value.acte ?? 0)
  const erreurs = computed(() => erreursActe(b.value, acte.value))
  /** Le premier acte incomplet : on ne peut pas sauter au-delà */
  const premierIncomplet = computed(() => {
    const i = ACTES.findIndex((_, n) => erreursActe(b.value, n).length)
    return i === -1 ? ACTES.length - 1 : i
  })
  const racine = ref<HTMLElement | null>(null)
  async function allerA(i: number) {
    if (i > premierIncomplet.value) return
    b.value.acte = i
    await nextTick()
    racine.value?.scrollIntoView({ block: 'start' })
  }

  const INTROS = [
    'La naissance. Tout commence par un peuple, et par ce qu’il vous a laissé dans les veines.',
    `L’éveil. ${CREATION.attributs.points} points à répartir entre ce que vous êtes : la force, l’adresse, l’esprit, l’intuition.`,
    `L’apprentissage. ${CREATION.maitrises.xp_depart.toLocaleString('fr-FR')} XP d’entraînement à placer dans vos maîtrises, et le matériel qui va avec.`,
    'L’épreuve. Ce que vous pouvez encaisser, l’Alwu que vous pouvez canaliser, et vos chances de toucher.',
    'Les cicatrices. Un talent pour commencer, et peut-être un défaut qui en paie un second.',
    'Le métier, le nom, et ce qu’on laisse derrière soi. Le scribe attend pour sceller.'
  ]

  /* ---------- Acte I : le Sang ---------- */
  const lienArticle = (p: (typeof CREATION.peuples)[number]) => {
    const art = ARTICLES.find((x) => x.type === p.article.type && x.id === p.article.id)
    return art ? router.resolve(`${art.url}/${art.id}`).href : null
  }
  function choisirPeuple(id: string) {
    b.value.peuple = id
    if (peupleDe(b.value)?.bonus_sang !== 'choix') b.value.sangChoix = null
  }
  const bonusTexte = (p: (typeof CREATION.peuples)[number]) =>
    p.bonus_sang === 'choix' ? '+1 au choix' : `+1 ${LIBELLES[p.bonus_sang as Cle]}`

  /* ---------- Acte II : l'Âme ---------- */
  const A = CREATION.attributs
  const DESCRIPTIONS = A.descriptions as Record<Cle, { nom: string; regit: string }>
  const pointsPlaces = computed(() => CLES.reduce((t, c) => t + b.value.attributs[c], 0))
  const changerAttribut = (c: Cle, delta: number) => {
    const v = b.value.attributs[c] + delta
    if (v < A.min || v > A.max_creation || pointsPlaces.value + delta > A.points) return
    b.value.attributs[c] = v
  }

  /* ---------- Acte III : l'Acier ---------- */
  const xpDepart = CREATION.maitrises.xp_depart
  const xpPlacee = computed(() => xpTotale(b.value))
  const PALIERS = CREATION.rangs.filter((r) => r.xp > 0 && r.xp <= xpMaxDepart())
  function placerXp(m: string, xp: number) {
    const autres = xpPlacee.value - b.value.maitrises[m]
    b.value.maitrises[m] = Math.max(0, Math.min(xp, xpMaxDepart(), xpDepart - autres))
    garderCapacitesValides()
    proposerSet()
  }
  const points = computed(() => pointsCapacites(b.value))
  const OPTIONS_PC = capacitesDeDepart('pc')
  const OPTIONS_PM = capacitesDeDepart('pm')
  const ATTR_ECOLE = (s: (typeof OPTIONS_PC)[number]) =>
    s.category === 'Compétence Martiale'
      ? LIBELLES[(CREATION_ECOLES[s.subCategory] ?? 'for') as Cle]
      : 'INT'
  const CREATION_ECOLES = ECOLES.martial as Record<string, string>
  const choisies = (type: 'pc' | 'pm') =>
    b.value.capacites.filter((id) => (type === 'pc' ? OPTIONS_PC : OPTIONS_PM).some((s) => s.id === id))
  function basculerCapacite(id: string, type: 'pc' | 'pm') {
    const liste = b.value.capacites
    if (liste.includes(id)) b.value.capacites = liste.filter((x) => x !== id)
    else if (choisies(type).length < points.value[type]) b.value.capacites = [...liste, id]
  }
  // Moins de points après un changement d'XP : on retire les capacités en trop
  function garderCapacitesValides() {
    for (const type of ['pc', 'pm'] as const) {
      const garde = choisies(type).slice(0, points.value[type])
      b.value.capacites = b.value.capacites.filter(
        (id) => garde.includes(id) || !(type === 'pc' ? OPTIONS_PC : OPTIONS_PM).some((s) => s.id === id)
      )
    }
  }
  const setConseille = computed(() => CREATION.sets_depart.find((s) => s.maitrise === maitrisePrincipale(b.value)))
  function choisirSet(id: string) {
    const s = CREATION.sets_depart.find((x) => x.id === id)
    if (!s) return
    b.value.set = id
    b.value.equipement = s.objets.map((o) => ({ nom: o.nom, detail: o.detail, qte: o.qte }))
  }
  // Tant que le joueur n'a rien choisi, le set suit sa maîtrise principale
  const setChoisiALaMain = ref(Boolean(b.value.set))
  function proposerSet() {
    if (!setChoisiALaMain.value && setConseille.value) choisirSet(setConseille.value.id)
  }
  const valeurSet = (s: (typeof CREATION.sets_depart)[number]) => s.objets.reduce((t, o) => t + o.qte * o.prix, 0)

  /* ---------- Acte IV : le Corps ---------- */
  const f = computed(() => attributsFinaux(b.value))
  const ATTR_MAITRISE = CREATION.maitrises.attribut as Record<string, Cle>
  const esquive = computed(() => CREATION.esquive.find((e) => f.value.agi >= e.dex_min)?.malus ?? 0)

  /* ---------- Acte V : la Vie ---------- */
  function basculerDon(nom: string) {
    const d = b.value.dons
    if (d.includes(nom)) b.value.dons = d.filter((x) => x !== nom)
    else if (!manqueDon(b.value, nom).length && d.length < nbDons(b.value)) b.value.dons = [...d, nom]
  }
  function basculerHandicap(nom: string) {
    const h = b.value.handicaps
    b.value.handicaps = h.includes(nom) ? h.filter((x) => x !== nom) : [...h, nom]
  }

  /* ---------- Acte VI : le Passé ---------- */
  const METIERS = CREATION.metiers.map((m) => m.nom)
  const metierLibre = ref(b.value.metier && !METIERS.includes(b.value.metier) ? b.value.metier : '')
  watch(metierLibre, (v) => {
    if (v.trim()) b.value.metier = v.trim()
  })
  const QUESTIONS = [
    'Qu’avez-vous laissé derrière vous ?',
    'Qui vous doit de l’argent, ou à qui en devez-vous ?',
    'Qu’est-ce qui vous ferait renoncer à l’aventure ?'
  ]
  const emit = defineEmits<{ scelle: [] }>()
  function poserLeSceau() {
    if (erreurs.value.length) return
    b.value = sceller(b.value)
    emit('scelle')
  }

  /* ---------- Le scribe, en marge ---------- */
  const REMARQUES_BAS: Record<Cle, string> = {
    for: 'Je note « porte des choses légères ».',
    agi: 'Je note « trébuche avec élégance ».',
    int: 'Je note « préfère qu’on lui lise les panneaux ».',
    cha: 'Je note « fait confiance aux inconnus ».'
  }
  const scribe = computed(() => {
    const a = b.value
    switch (acte.value) {
      case 0:
        return peupleDe(a) ? `${peupleDe(a)!.espece}, noté. ${peupleDe(a)!.trait.nom}, ça peut servir.` : 'Le scribe trempe sa plume. Il attend.'
      case 1: {
        const bas = CLES.find((c) => f.value[c] <= 2)
        if (bas) return `${LIBELLES[bas]} ${f.value[bas]} ? ${REMARQUES_BAS[bas]}`
        if (CLES.some((c) => f.value[c] >= 10)) return 'Un 10 ? Le scribe lève un sourcil, puis l’écrit quand même.'
        return ''
      }
      case 2:
        if (maitrisesActives(a).length >= 2 && !points.value.pc && !points.value.pm)
          return 'Plusieurs maîtrises au rang D : polyvalent, mais aucune capacité pour commencer.'
        return ''
      case 3:
        return 'Le scribe mesure, pèse, note. Ne bougez pas.'
      case 4:
        return a.handicaps.length ? 'Un défaut contre un talent. Marché conclu.' : ''
      default:
        return a.nom ? `${a.nom}. Ça sonne bien. Enfin, ça sonne.` : ''
    }
  })
</script>

<template>
  <div
    ref="racine"
    class="creation"
  >
    <!-- Frise des actes -->
    <nav
      class="frise"
      aria-label="Actes de la création"
    >
      <ol>
        <li
          v-for="(nom, i) in ACTES"
          :key="nom"
        >
          <button
            type="button"
            :class="{ courant: i === acte, fait: i !== acte && !erreursActe(b, i).length && i < premierIncomplet + 1 }"
            :disabled="i > premierIncomplet"
            :aria-current="i === acte ? 'step' : undefined"
            @click="allerA(i)"
          >
            <span class="num">{{ i + 1 }}</span>
            <span class="nom">{{ nom }}</span>
          </button>
        </li>
      </ol>
    </nav>

    <div class="corps">
      <section
        class="acte"
        :aria-labelledby="'acte-titre'"
      >
        <p class="sur-titre">Acte {{ acte + 1 }} sur {{ ACTES.length }}</p>
        <h2
          id="acte-titre"
          class="orn-title"
        >
          {{ ACTES[acte] }}
        </h2>
        <p class="intro">{{ INTROS[acte] }}</p>

        <!-- I. Le Sang -->
        <div
          v-if="acte === 0"
          class="choix-grille"
        >
          <div
            v-for="p in CREATION.peuples"
            :key="p.id"
            class="option framed"
            :class="{ choisi: b.peuple === p.id }"
          >
            <button
              type="button"
              class="option-bouton"
              :aria-pressed="b.peuple === p.id"
              @click="choisirPeuple(p.id)"
            >
              <span class="option-tete">
                <strong>{{ p.nom }}</strong>
                <span class="pastille">{{ bonusTexte(p) }}</span>
              </span>
              <span class="option-sous">« {{ p.devise }} » · {{ p.espece }}</span>
              <span class="option-texte"
                ><strong>{{ p.trait.nom }}</strong> : {{ p.trait.texte }}</span
              >
            </button>
            <a
              v-if="lienArticle(p)"
              :href="lienArticle(p)!"
              target="_blank"
              rel="noopener"
              class="en-savoir"
              >En savoir plus<span class="sr-only"> sur les {{ p.nom }} (nouvel onglet)</span></a
            >
          </div>
        </div>
        <div
          v-if="acte === 0 && peupleDe(b)?.bonus_sang === 'choix'"
          class="sang-choix"
          role="group"
          aria-label="Attribut qui reçoit le +1 du Sang"
        >
          <span>Le +1 du Sang va en :</span>
          <button
            v-for="c in CLES"
            :key="c"
            type="button"
            class="chip"
            :aria-pressed="b.sangChoix === c"
            @click="b.sangChoix = c"
          >
            {{ LIBELLES[c] }}
          </button>
        </div>

        <!-- II. L'Âme -->
        <template v-if="acte === 1">
          <p class="compteur">
            Points placés : <strong>{{ pointsPlaces }}</strong> / {{ A.points }}
          </p>
          <ul class="attributs">
            <li
              v-for="c in CLES"
              :key="c"
            >
              <div class="attr-nom">
                <strong>{{ LIBELLES[c] }}</strong> · {{ DESCRIPTIONS[c].nom }}
                <small>Régit : {{ DESCRIPTIONS[c].regit }}</small>
              </div>
              <div class="pas">
                <button
                  type="button"
                  :aria-label="`Retirer un point en ${LIBELLES[c]}`"
                  :disabled="b.attributs[c] <= A.min"
                  @click="changerAttribut(c, -1)"
                >
                  −
                </button>
                <output>{{ b.attributs[c] }}</output>
                <button
                  type="button"
                  :aria-label="`Ajouter un point en ${LIBELLES[c]}`"
                  :disabled="b.attributs[c] >= A.max_creation || pointsPlaces >= A.points"
                  @click="changerAttribut(c, 1)"
                >
                  +
                </button>
              </div>
              <span
                class="final"
                :class="{ sang: bonusSang(b)[c] }"
                >{{ bonusSang(b)[c] ? `${f[c]} avec le Sang` : '' }}</span
              >
            </li>
          </ul>
        </template>

        <!-- III. L'Acier -->
        <template v-if="acte === 2">
          <p class="compteur">
            XP placée : <strong>{{ xpPlacee.toLocaleString('fr-FR') }}</strong> / {{ xpDepart.toLocaleString('fr-FR') }}
            · rang C au plus par maîtrise
          </p>
          <ul class="maitrises">
            <li
              v-for="m in CREATION.maitrises.liste"
              :key="m"
            >
              <span class="m-nom"
                ><strong>{{ m }}</strong>
                <span class="rang">Rang {{ rangPourXp(b.maitrises[m]).rang }}</span></span
              >
              <div class="pas">
                <button
                  type="button"
                  :aria-label="`Retirer 1 000 XP en ${m}`"
                  :disabled="!b.maitrises[m]"
                  @click="placerXp(m, b.maitrises[m] - 1000)"
                >
                  −
                </button>
                <output>{{ b.maitrises[m].toLocaleString('fr-FR') }}</output>
                <button
                  type="button"
                  :aria-label="`Ajouter 1 000 XP en ${m}`"
                  :disabled="b.maitrises[m] >= xpMaxDepart() || xpPlacee >= xpDepart"
                  @click="placerXp(m, b.maitrises[m] + 1000)"
                >
                  +
                </button>
              </div>
              <div class="raccourcis">
                <button
                  v-for="r in PALIERS"
                  :key="r.rang"
                  type="button"
                  class="chip"
                  :aria-pressed="b.maitrises[m] === r.xp"
                  @click="placerXp(m, r.xp)"
                >
                  {{ r.rang }}
                </button>
              </div>
            </li>
          </ul>

          <template
            v-for="type in (['pc', 'pm'] as const)"
            :key="type"
          >
            <div
              v-if="points[type]"
              class="bloc"
            >
              <h3>
                {{ type === 'pc' ? 'Compétence martiale' : 'Sort' }}
                <small>{{ choisies(type).length }} / {{ points[type] }}</small>
              </h3>
              <div class="choix-grille petit">
                <button
                  v-for="s in type === 'pc' ? OPTIONS_PC : OPTIONS_PM"
                  :key="s.id"
                  type="button"
                  class="option option-bouton framed"
                  :class="{ choisi: b.capacites.includes(s.id) }"
                  :aria-pressed="b.capacites.includes(s.id)"
                  :disabled="!b.capacites.includes(s.id) && choisies(type).length >= points[type]"
                  @click="basculerCapacite(s.id, type)"
                >
                  <span class="option-tete">
                    <strong>{{ s.name }}</strong>
                    <span class="pastille">{{ s.cost }}</span>
                  </span>
                  <span class="option-sous">{{ s.subCategory }} · jet sur {{ ATTR_ECOLE(s) }} · {{ s.range }}</span>
                  <span class="option-texte">{{ s.desc }}</span>
                </button>
              </div>
            </div>
          </template>

          <div class="bloc">
            <h3>Set de départ</h3>
            <div class="choix-grille petit">
              <button
                v-for="s in CREATION.sets_depart"
                :key="s.id"
                type="button"
                class="option option-bouton framed"
                :class="{ choisi: b.set === s.id }"
                :aria-pressed="b.set === s.id"
                @click="
                  setChoisiALaMain = true;
                  choisirSet(s.id)
                "
              >
                <span class="option-tete">
                  <strong>{{ s.nom }}</strong>
                  <span
                    v-if="setConseille?.id === s.id"
                    class="pastille conseil"
                    >Conseillé</span
                  >
                  <span
                    v-else
                    class="pastille"
                    >{{ s.maitrise }}</span
                  >
                </span>
                <span class="option-texte">{{
                  s.objets.map((o) => (o.qte > 1 ? `${o.qte} × ${o.nom}` : o.nom)).join(', ')
                }}</span>
                <span class="option-sous">Valeur : {{ valeurSet(s) }} EC</span>
              </button>
            </div>
          </div>
        </template>

        <!-- IV. Le Corps -->
        <dl
          v-if="acte === 3"
          class="mesures"
        >
          <div>
            <dt>Points de Vie</dt>
            <dd>
              <strong>{{ pvMax(b) }}</strong>
              <small
                >FOR {{ f.for }} + DEX {{ f.agi }} + 10<template v-if="b.dons.includes('Robustesse Épique')">
                  + 10 (Robustesse Épique)</template
                ><template v-if="b.handicaps.includes('Chétif')"> − 10 (Chétif)</template></small
              >
            </dd>
          </div>
          <div>
            <dt>Points d’Alwu</dt>
            <dd>
              <strong>{{ paMax(b) }}</strong>
              <small
                >(INT {{ f.int }} + SAG {{ f.cha }}) × 2<template v-if="b.handicaps.includes('Lent d\'esprit')">
                  − 4 (Lent d’esprit)</template
                ></small
              >
            </dd>
          </div>
          <div>
            <dt>Esquive</dt>
            <dd>
              <strong>{{ esquive }}</strong>
              <small>au seuil de vos attaquants (DEX {{ f.agi }})</small>
            </dd>
          </div>
          <div
            v-for="m in maitrisesActives(b)"
            :key="m.nom"
          >
            <dt>{{ m.nom }} · rang {{ m.rang }}</dt>
            <dd>
              <strong>d20 ≤ {{ f[ATTR_MAITRISE[m.nom] ?? 'for'] + m.touche }}</strong>
              <small
                >{{ LIBELLES[ATTR_MAITRISE[m.nom] ?? 'for'] }} {{ f[ATTR_MAITRISE[m.nom] ?? 'for'] }} + {{ m.touche }}
                de maîtrise<template v-if="m.de"> · dégâts +{{ m.de }}</template></small
              >
            </dd>
          </div>
        </dl>

        <!-- V. La Vie -->
        <template v-if="acte === 4">
          <p class="compteur">
            Dons : <strong>{{ b.dons.length }}</strong> / {{ nbDons(b) }}
          </p>
          <div class="choix-grille petit">
            <button
              v-for="d in CREATION.dons.liste"
              :key="d.nom"
              type="button"
              class="option option-bouton framed"
              :class="{ choisi: b.dons.includes(d.nom), verrouille: manqueDon(b, d.nom).length }"
              :aria-pressed="b.dons.includes(d.nom)"
              :disabled="!b.dons.includes(d.nom) && (manqueDon(b, d.nom).length > 0 || b.dons.length >= nbDons(b))"
              @click="basculerDon(d.nom)"
            >
              <span class="option-tete"
                ><strong>{{ d.nom }}</strong></span
              >
              <span class="option-texte">{{ d.texte }}</span>
              <span
                v-if="manqueDon(b, d.nom).length"
                class="option-sous"
                >Demande {{ manqueDon(b, d.nom).join(', ') }}</span
              >
            </button>
          </div>

          <div class="bloc pacte">
            <h3>Le pacte <small>un défaut contre un talent</small></h3>
            <p class="aide">Chaque handicap accepté donne droit à un don de plus. Rien ne vous y oblige.</p>
            <div class="choix-grille petit">
              <button
                v-for="h in CREATION.handicaps"
                :key="h.nom"
                type="button"
                class="option option-bouton framed"
                :class="{ choisi: b.handicaps.includes(h.nom) }"
                :aria-pressed="b.handicaps.includes(h.nom)"
                @click="basculerHandicap(h.nom)"
              >
                <span class="option-tete"
                  ><strong>{{ h.nom }}</strong></span
                >
                <span class="option-texte">{{ h.texte }}</span>
              </button>
            </div>
          </div>
        </template>

        <!-- VI. Le Passé -->
        <template v-if="acte === 5">
          <div class="choix-grille petit">
            <button
              v-for="m in CREATION.metiers"
              :key="m.nom"
              type="button"
              class="option option-bouton framed"
              :class="{ choisi: b.metier === m.nom }"
              :aria-pressed="b.metier === m.nom"
              @click="
                metierLibre = '';
                b.metier = m.nom
              "
            >
              <span class="option-tete"
                ><strong>{{ m.nom }}</strong></span
              >
              <span class="option-texte">{{ m.texte }}</span>
            </button>
          </div>
          <label class="champ">
            <span>Un autre métier, à négocier avec votre MJ</span>
            <input
              v-model="metierLibre"
              type="text"
              maxlength="80"
              placeholder="Fossoyeur, ménestrel, contrebandier…"
            />
          </label>

          <label class="champ nom">
            <span>Son nom</span>
            <input
              v-model="b.nom"
              type="text"
              maxlength="80"
              autocomplete="off"
            />
          </label>

          <div class="bloc">
            <h3>Quelques questions <small>facultatives</small></h3>
            <label
              v-for="q in QUESTIONS"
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
          </div>
        </template>

        <p
          v-if="scribe"
          class="scribe"
        >
          <span aria-hidden="true">✒</span> {{ scribe }}
        </p>

        <ul
          v-if="erreurs.length"
          class="manque"
          aria-live="polite"
        >
          <li
            v-for="e in erreurs"
            :key="e"
          >
            {{ e }}
          </li>
        </ul>

        <div class="navigation">
          <button
            v-if="acte > 0"
            type="button"
            class="precedent"
            @click="allerA(acte - 1)"
          >
            Acte précédent
          </button>
          <button
            v-if="acte < ACTES.length - 1"
            type="button"
            class="btn-grand primaire"
            :disabled="erreurs.length > 0"
            @click="allerA(acte + 1)"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >{{ ACTES[acte + 1] }}<span
              class="losange"
              aria-hidden="true"
            ></span>
          </button>
          <button
            v-else
            type="button"
            class="btn-grand primaire"
            :disabled="erreurs.length > 0"
            @click="poserLeSceau"
          >
            <span
              class="losange"
              aria-hidden="true"
            ></span
            >Poser le sceau<span
              class="losange"
              aria-hidden="true"
            ></span>
          </button>
        </div>
      </section>

      <ParcheminFiche
        class="parchemin-col"
        :aventurier="b"
      />
    </div>
  </div>
</template>

<style scoped>
  .creation {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-6);
    scroll-margin-top: calc(var(--header-height) + var(--spacing-4));
  }

  /* ---------- Frise ---------- */
  .frise ol {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: var(--spacing-1);
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: none;
  }
  .frise button {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
    width: 100%;
    min-height: 44px;
    padding: var(--spacing-2);
    background: transparent;
    border: 0;
    border-bottom: 2px solid var(--border-default);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  .frise button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
  .frise button:not(:disabled):hover {
    color: var(--text-primary);
  }
  .frise .num {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 24px;
    height: 24px;
    border: 1px solid currentColor;
    border-radius: var(--radius-sm);
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xs);
  }
  .frise .fait {
    color: var(--text-link);
    border-bottom-color: var(--color-secondary-active);
  }
  .frise .courant {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
    border-bottom-color: var(--color-secondary);
  }
  .frise .courant .num {
    background: var(--color-secondary);
    border-color: var(--color-secondary);
    color: var(--color-on-secondary);
  }

  /* ---------- Corps : acte + parchemin ---------- */
  .corps {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--spacing-6);
    align-items: start;
  }
  @media (min-width: 1024px) {
    .corps {
      grid-template-columns: minmax(0, 1fr) 320px;
    }
    .parchemin-col {
      position: sticky;
      top: calc(var(--header-height) + var(--spacing-4));
    }
  }
  .acte {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-4);
    min-width: 0;
  }
  .sur-titre {
    margin: 0;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-sm);
    letter-spacing: var(--letter-spacing-wide);
    color: var(--text-accent);
  }
  .acte h2 {
    margin: 0;
    font-size: var(--font-size-3xl);
  }
  .intro {
    max-width: 60ch;
    margin: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-lg);
  }
  .compteur {
    margin: 0;
    color: var(--text-secondary);
  }
  .compteur strong {
    color: var(--text-primary);
  }
  .bloc {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-3);
    margin-top: var(--spacing-4);
  }
  .bloc h3 {
    display: flex;
    align-items: baseline;
    gap: var(--spacing-2);
    margin: 0;
    font-size: var(--font-size-lg);
    color: var(--text-primary);
  }
  .bloc h3 small,
  .aide {
    color: var(--text-muted);
    font-family: var(--font-family-body);
    font-size: var(--font-size-sm);
    margin: 0;
  }

  /* ---------- Cartes à choisir ---------- */
  .choix-grille {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--spacing-3);
  }
  .choix-grille.petit {
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  }
  .option {
    display: flex;
    flex-direction: column;
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .option-bouton {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    width: 100%;
    padding: var(--spacing-4);
    background: transparent;
    border: 0;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    text-align: left;
    cursor: pointer;
  }
  button.option {
    background: var(--card-bg);
    border: 1px solid var(--card-border);
  }
  .option:hover:not(:has(:disabled)):not(:disabled) {
    background: var(--card-bg-hover);
    border-color: var(--card-border-hover);
  }
  .option.choisi {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
  }
  .option:disabled,
  .option.verrouille {
    cursor: not-allowed;
    opacity: 0.55;
  }
  .option.choisi.verrouille {
    opacity: 1;
  }
  .option-tete {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-2);
    color: var(--text-primary);
  }
  .option-tete strong {
    font-family: var(--font-family-heading);
    font-size: var(--font-size-base);
  }
  .option.choisi .option-tete strong::before {
    content: '';
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: var(--spacing-2);
    background: var(--color-secondary);
    transform: translateY(-2px) rotate(45deg);
  }
  .pastille {
    flex: none;
    padding: 0 var(--spacing-2);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .pastille.conseil {
    border-color: var(--color-secondary);
  }
  .option-sous {
    color: var(--text-muted);
    font-size: var(--font-size-xs);
    font-style: italic;
  }
  .option-texte strong {
    color: var(--text-primary);
  }
  .en-savoir {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 var(--spacing-4) var(--spacing-1);
    margin-top: auto;
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .en-savoir::after {
    content: '↗';
    margin-left: var(--spacing-1);
  }

  .sang-choix {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--spacing-2);
    color: var(--text-secondary);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: transparent;
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    cursor: pointer;
  }
  .chip:hover {
    background: var(--state-hover-overlay);
  }
  .chip[aria-pressed='true'] {
    background: var(--bg-surface-container-high);
    border-color: var(--color-secondary);
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }

  /* ---------- Attributs et maîtrises ---------- */
  .attributs,
  .maitrises {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .attributs li,
  .maitrises li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(7rem, auto);
    align-items: center;
    gap: var(--spacing-3);
    padding: var(--spacing-3) var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .attr-nom {
    color: var(--text-secondary);
  }
  .attr-nom strong,
  .m-nom strong {
    font-family: var(--font-family-heading);
    color: var(--text-primary);
  }
  .attr-nom small {
    display: block;
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
  .m-nom {
    display: flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .rang {
    color: var(--text-link);
    font-size: var(--font-size-xs);
  }
  .pas {
    display: inline-flex;
    align-items: center;
    gap: var(--spacing-2);
  }
  .pas button {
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
  .pas button:hover:not(:disabled) {
    background: var(--state-hover-overlay);
  }
  .pas button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
  .pas output {
    min-width: 4ch;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-xl);
    color: var(--text-primary);
    text-align: center;
  }
  .final {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .final.sang {
    color: var(--text-accent);
  }
  .raccourcis {
    display: flex;
    gap: var(--spacing-1);
  }

  /* ---------- Le Corps ---------- */
  .mesures {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--spacing-3);
    margin: 0;
  }
  .mesures > div {
    padding: var(--spacing-4);
    background: var(--card-bg);
    border: 1px solid var(--card-border);
    border-radius: var(--card-radius);
  }
  .mesures dt {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .mesures dd {
    margin: 0;
  }
  .mesures strong {
    display: block;
    font-family: var(--font-family-heading);
    font-size: var(--font-size-2xl);
    color: var(--text-accent);
  }
  .mesures small {
    color: var(--text-secondary);
    font-size: var(--font-size-xs);
  }

  /* ---------- Champs ---------- */
  .champ {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .champ :is(input, textarea) {
    width: 100%;
    min-height: 44px;
    padding: var(--spacing-2) var(--spacing-3);
    background: var(--input-bg);
    color: var(--input-text);
    border: 1px solid var(--input-border);
    border-radius: var(--input-radius);
    font: inherit;
    font-size: var(--font-size-base);
  }
  .champ.nom input {
    font-family: var(--font-family-decorative);
    font-size: var(--font-size-xl);
  }

  /* ---------- Scribe, manques, navigation ---------- */
  .scribe {
    margin: 0;
    padding-left: var(--spacing-4);
    border-left: 1px solid var(--divider-ornamental);
    color: var(--text-secondary);
    font-style: italic;
  }
  .scribe span {
    color: var(--text-accent);
    font-style: normal;
  }
  .manque {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: 0;
    padding-left: var(--spacing-5);
    color: var(--text-muted);
    font-size: var(--font-size-sm);
  }
  .navigation {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--spacing-3);
    margin-top: var(--spacing-2);
  }
  .navigation .btn-grand {
    margin-left: auto;
  }
  .navigation .btn-grand:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none;
  }
  .precedent {
    min-height: 44px;
    padding: 0 var(--spacing-3);
    background: none;
    border: 0;
    color: var(--text-link);
    cursor: pointer;
  }
  .precedent::before {
    content: '←';
    margin-right: var(--spacing-1);
  }

  @media (max-width: 768px) {
    .frise ol {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
    .frise .nom {
      display: none;
    }
    .frise button {
      justify-content: center;
    }
    .attributs li,
    .maitrises li {
      grid-template-columns: minmax(0, 1fr) auto;
    }
    .final,
    .raccourcis {
      grid-column: 1 / -1;
    }
    .navigation .btn-grand {
      flex: 1 1 calc(100% - 2 * var(--btn-fil));
    }
  }
</style>
