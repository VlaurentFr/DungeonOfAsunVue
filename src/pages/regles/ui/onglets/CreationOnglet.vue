<script setup>
  // Textes et valeurs : data/rules/creation.json, source partagée avec le Builder
  import CREATION from '@/data/rules/creation.json'

  const {
    peuples,
    attributs: A,
    maitrises,
    rangs,
    dons,
    handicaps,
    metiers,
    sets_depart
  } = CREATION
  const LIBELLES = { for: 'FOR', agi: 'DEX', int: 'INT', cha: 'SAG' }
  const bonusSang = (p) =>
    p.bonus_sang === 'choix' ? '+1 au choix' : `+1 ${LIBELLES[p.bonus_sang]}`
  // Même couleur de pastille qu'avant : DEX et SAG en secondaire
  const pastilleSecondaire = (p) => ['agi', 'cha'].includes(p.bonus_sang)
  const requis = (d) =>
    d.requis
      ? Object.entries(d.requis)
          .map(([cle, min]) => `${LIBELLES[cle]} ${min}+`)
          .join(', ')
      : 'Aucun'
  const rangDe = (r) => rangs.find((x) => x.rang === r)
  const rangsBonusPv = rangs.filter((r) => r.bonus_pv > 0)
  const totalSet = (s) => s.objets.reduce((t, o) => t + o.qte * o.prix, 0)
  const liste = (l) => l.join(', ').replace(/, ([^,]*)$/, ' et $1')
</script>

<template>
  <section class="tab-pane">
    <!-- Étape 1 : Le Sang -->
    <div class="card card-low">
      <div class="step-header">
        <span class="step-num">1</span>
        <div>
          <h3>Étape 1 : Le Sang (Origines &amp; {{ peuples.length }} Peuples d'Asun)</h3>
          <p class="text-sm">
            Chaque peuple confère un bonus d'Attribut direct et un Trait Inné unique.
          </p>
        </div>
      </div>
      <div class="grid-3">
        <div
          v-for="p in peuples"
          :key="p.id"
          class="card card-container"
        >
          <div class="flex-between">
            <h4 class="title-md">{{ p.nom }}</h4>
            <span
              class="badge-sm"
              :class="{ secondary: pastilleSecondaire(p) }"
              >{{ bonusSang(p) }}</span
            >
          </div>
          <span class="italic-subtitle">« {{ p.devise }} » <br />({{ p.espece }})</span>
          <div class="sub-box mt-3">
            <strong class="text-xs block">Trait : {{ p.trait.nom }}</strong>
            <p class="text-sm">{{ p.trait.texte }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Étape 2 : L'Âme -->
    <div class="card card-low mt-8">
      <div class="step-header">
        <span class="step-num">2</span>
        <div>
          <h3>Étape 2 : L'Âme (Répartition des {{ A.points }} Points)</h3>
          <p class="text-sm">Distribution tactique entre FOR, DEX, INT et SAG.</p>
        </div>
      </div>
      <div class="grid-3">
        <div class="card card-container">
          <span class="label text-primary block mb-1">Comment répartir</span>
          <ul class="stack-y text-sm">
            <li>
              • Répartissez exactement <strong>{{ A.points }} points</strong> entre les 4
              caractéristiques.
            </li>
            <li>• Puis ajoutez votre bonus de Sang (Raciale)</li>
            <li>
              • Score initial minimum : <strong>{{ A.min }}</strong> par attribut.
            </li>
            <li>
              • Score initial maximum à la création : <strong>{{ A.max_creation }}</strong
              >. (hors bonus de Sang)
            </li>
          </ul>
        </div>
        <div class="card card-container">
          <span class="label text-secondary block mb-1">Les plafonds</span>
          <ul class="stack-y text-sm">
            <li>
              • Plafond brut absolu : <strong>{{ A.plafond_brut }}</strong> (sans modificateur
              magique).
            </li>
            <li>
              • Plafond absolu tout bonus confondu : <strong>{{ A.plafond_absolu }}</strong
              >.
            </li>
          </ul>
        </div>
        <div class="card card-container">
          <span class="label block mb-1">En prenant du galon</span>
          <p class="text-sm">
            Vous gagnez <strong class="text-primary">+1 point d'Attribut libre</strong> à chaque
            passage du <strong>Rang du personnage</strong> aux rangs
            <strong>{{ liste(A.point_libre_aux_rangs) }}</strong> (le rang du personnage suit l'XP
            totale de toutes ses maîtrises).
          </p>
        </div>
      </div>
    </div>

    <!-- Étape 3 : L'Acier -->
    <div class="card card-low mt-8">
      <div class="step-header">
        <span class="step-num">3</span>
        <div>
          <h3>Étape 3 : L'Acier (Sélection des Maîtrises)</h3>
          <p class="text-sm">
            À la création, le personnage dispose de
            <strong class="text-primary"
              >{{ maitrises.xp_depart.toLocaleString('fr-FR') }} XP à répartir</strong
            >
            entre ses maîtrises, et doit tout dépenser :
            {{ rangDe('D').xp.toLocaleString('fr-FR') }} XP donnent le Rang D,
            {{ rangDe('C').xp.toLocaleString('fr-FR') }} XP le Rang C. Le personnage démarre au
            <strong class="text-primary">Rang {{ maitrises.rang_max_depart }}</strong> et aucune
            maîtrise ne peut dépasser le Rang {{ maitrises.rang_max_depart }} au départ. Une
            maîtrise sans XP est au Rang E.
          </p>
        </div>
      </div>
      <div class="grid-tags">
        <div
          v-for="m in maitrises.liste"
          :key="m"
          class="tag-box"
        >
          {{ m }}
        </div>
      </div>
      <div class="text-sm mt-8">
        Chaque maîtrise donne
        <strong class="text-primary">1 point par rang atteint à partir du rang C</strong> (2 au rang
        M) : des Points de Compétence (PC) à dépenser dans l'arbre de compétences de votre choix, ou
        des Points de Magie (PM) dans les arbres de magie si la maîtrise est Magie.
      </div>

      <h4 class="title-md text-primary mt-8 mb-4">Les sets de départ</h4>
      <p class="text-sm mb-4">
        Chaque aventurier part avec le set de sa maîtrise principale, environ 100 EC d'équipement.
      </p>
      <div class="grid-4">
        <div
          v-for="s in sets_depart"
          :key="s.id"
          class="card card-container"
        >
          <div class="flex-between">
            <strong class="text-sm">{{ s.nom }}</strong>
            <span class="badge-sm">{{ s.maitrise }}</span>
          </div>
          <ul class="set-objets text-xs">
            <li
              v-for="o in s.objets"
              :key="o.nom"
            >
              {{ o.qte > 1 ? `${o.qte} × ` : '' }}{{ o.nom
              }}<span v-if="o.detail"> ({{ o.detail }})</span>
            </li>
          </ul>
          <span class="text-xs text-outline">Valeur : {{ totalSet(s) }} EC</span>
        </div>
      </div>
    </div>

    <!-- Étape 4 : Le Corps -->
    <div class="card card-low mt-8">
      <div class="step-header">
        <span class="step-num">4</span>
        <div>
          <h3>Étape 4 : Le Corps (Formules des PV &amp; PA)</h3>
          <p class="text-sm">Calcul strict de la résistance physique et de la réserve de sorts.</p>
        </div>
      </div>
      <div class="grid-2">
        <div class="card card-container">
          <div class="stack-y">
            <span class="title-md">Points de Vie (PV)</span>
            <div class="code-box">
              <code class="text-primary font-bold">PV = [FOR + DEX] + 10 + bonus de Rang</code>
            </div>
            <p class="text-sm">
              Le <strong>bonus de Rang</strong> dépend du Rang du personnage (XP totale de toutes
              ses maîtrises). Il est nul jusqu'au rang C :
            </p>
            <div class="grid-5-sm text-center text-xs">
              <div
                v-for="(r, i) in rangsBonusPv"
                :key="r.rang"
                class="sub-box"
                :class="{ 'text-primary': i === rangsBonusPv.length - 1 }"
              >
                <strong>{{ r.rang }}</strong
                ><br />+{{ r.bonus_pv }} PV
              </div>
            </div>
          </div>
        </div>
        <div class="card card-container">
          <div class="stack-y">
            <span class="title-md">Points d'Alwu (PA)</span>
            <div class="code-box">
              <code class="text-secondary font-bold">PA = [INT + SAG] × 2</code>
            </div>
            <p class="text-sm">
              Les PA mesurent l'Alwu que le personnage peut canaliser, la force qui alimente ses
              exploits : sorts, techniques de combat martiales et manœuvres extraordinaires. Sans
              PA, le personnage est épuisé et ne peut plus incanter.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Étape 5 : La Vie -->
    <div class="card card-low mt-8">
      <div class="step-header">
        <span class="step-num">5</span>
        <div>
          <h3>
            Étape 5 : La Vie ({{ dons.liste.length }} Dons &amp; {{ handicaps.length }} Handicaps)
          </h3>
          <p class="text-sm">
            Personnalisez votre aventurier avec {{ dons.initiaux }} Don initial. Choisir un Handicap
            donne droit à un Don supplémentaire. Aux rangs
            {{ liste(dons.sans_handicap_aux_rangs) }} du personnage, vous obtenez 1 Don
            supplémentaire sans Handicap.
          </p>
        </div>
      </div>
      <!-- Dons -->
      <div class="mb-8">
        <h4 class="title-md text-primary mb-4">Les dons majeurs</h4>
        <div class="grid-3 mb-6">
          <div
            v-for="d in dons.liste"
            :key="d.nom"
            class="card card-container"
          >
            <strong class="text-sm block">{{ d.nom }}</strong
            ><span class="text-xs">{{ d.texte }}<br />(Requis : {{ requis(d) }})</span>
          </div>
        </div>
      </div>
      <!-- Handicaps -->
      <div>
        <h4 class="title-md text-error mb-4">Les handicaps (ça arrive)</h4>
        <div class="grid-4">
          <div
            v-for="h in handicaps"
            :key="h.nom"
            class="card card-container"
          >
            <strong class="text-sm block">{{ h.nom }}</strong
            ><span class="text-xs">{{ h.texte }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Étape 6 : Le Passé -->
    <div class="card card-low mt-8">
      <div class="step-header">
        <span class="step-num">6</span>
        <div>
          <h3>Étape 6 : Le Passé (Métiers &amp; Antécédents)</h3>
          <p class="text-sm">
            Chaque métier dote l'aventurier d'une compétence d'expertise.<br />
            Libre à vous de proposer d'autres métiers et de négocier avec votre MJ l'avantage qu'ils
            donnent.
          </p>
        </div>
      </div>
      <div class="grid-5-sm">
        <div
          v-for="m in metiers"
          :key="m.nom"
          class="card card-container"
        >
          <strong class="text-sm block">{{ m.nom }}</strong
          ><span class="text-xs">{{ m.texte }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
  .set-objets {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-1);
    margin: var(--spacing-2) 0;
    padding-left: var(--spacing-4);
  }
</style>
