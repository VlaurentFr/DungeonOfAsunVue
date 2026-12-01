<script setup>
  import AbilitiesTab from '@/components/Rules/AbilitiesTab.vue'
  import MonsterBuilderTab from '@/components/Rules/MonsterBuilderTab.vue'
  import SitrepTab from '@/components/Rules/SitrepTab.vue'
  import EncounterTab from '@/components/Rules/EncounterTab.vue'
  import PressureTab from '@/components/Rules/PressureTab.vue'
  import RewardsTab from '@/components/Rules/RewardsTab.vue'
  import CombatTab from '@/components/Rules/CombatTab.vue'
  import CreateTab from '@/components/Rules/CreateTab.vue'
  import EcoTab from '@/components/Rules/EcoTab.vue'
  import EngineTab from '@/components/Rules/EngineTab.vue'
  import GearTab from '@/components/Rules/GearTab.vue'

  import { useRoute, useRouter } from 'vue-router'
  import { ref, computed, watch } from 'vue'

  // --- Onglets : trois groupes, libellé complet et court (mobile / barre) ---
  const GROUPES = [
    {
      nom: 'Joueurs',
      onglets: [
        { id: 'tab-engine', court: 'I. Moteur', long: 'I. Moteur de jeu et attributs' },
        { id: 'tab-creation', court: 'II. Création', long: 'II. Création (étapes 1 à 6)' },
        { id: 'tab-combat', court: 'III. Combat', long: 'III. Combat, dégâts et survie' },
        { id: 'tab-corruption', court: 'IV. Corruption', long: 'IV. Corruption et économie' },
        { id: 'tab-gear', court: 'V. Arsenal', long: 'V. Arsenal et consommables' },
        { id: 'tab-abilities', court: 'VI. Sorts', long: 'VI. Sorts et compétences' }
      ]
    },
    {
      nom: 'MJ',
      onglets: [
        { id: 'tab-monsters', court: 'VII. Monstres', long: 'VII. Créer un monstre' },
        { id: 'tab-sitreps', court: 'VIII. Situations', long: 'VIII. Situations de combat' },
        { id: 'tab-rencontres', court: 'IX. Rencontres', long: 'IX. Générateur de rencontres' },
        { id: 'tab-pressure', court: 'X. Pression', long: 'X. La Pression (optionnel)' },
        { id: 'tab-rewards', court: 'XI. Récompenses', long: 'XI. Récompenses et XP' }
      ]
    },
    {
      nom: 'Mémo',
      onglets: [{ id: 'tab-sheet', court: 'Fiche récap', long: 'Fiche récap et mémento' }]
    }
  ]
  const IDS = GROUPES.flatMap((g) => g.onglets.map((o) => o.id))
  const ONGLETS = GROUPES.flatMap((g) => g.onglets)

  const route = useRoute()
  const router = useRouter()
  const activeTab = ref('tab-engine')

  // ?tab= dans l adresse : lien partageable, bouton Retour, lien « Sorts » du wiki
  watch(
    () => route.query.tab,
    (tab) => {
      activeTab.value = IDS.includes(tab) ? tab : 'tab-engine'
    },
    { immediate: true }
  )

  const ongletActif = computed(() => ONGLETS.find((o) => o.id === activeTab.value))

  function switchTab(tabId) {
    if (tabId !== activeTab.value) router.push({ query: { ...route.query, tab: tabId } })
  }

  // --- Calculateur Dynamique ---
  const inputFor = ref(6)
  const inputDex = ref(7)
  const inputInt = ref(6)
  const inputSag = ref(6)
  const selectRank = ref(20)

  const calcPv = computed(() => {
    return Number(inputFor.value) + Number(inputDex.value) + 10 + Number(selectRank.value)
  })

  const calcPe = computed(() => {
    return (Number(inputInt.value) + Number(inputSag.value)) * 2
  })

  const calcDodge = computed(() => {
    const d = Number(inputDex.value)
    if (d >= 12) return -4
    if (d >= 10) return -3
    if (d >= 8) return -2
    if (d >= 5) return -1
    return 0
  })

  function resetCalculator() {
    inputFor.value = 6
    inputDex.value = 7
    inputInt.value = 6
    inputSag.value = 6
    selectRank.value = 20
  }

  // --- Compteur de Blessures ---
  const activeWounds = ref(0)

  function toggleWound(index) {
    if (activeWounds.value === index) {
      activeWounds.value = index - 1
    } else {
      activeWounds.value = index
    }
  }

  const woundStatusText = computed(() => {
    const w = activeWounds.value
    if (w === 0) return 'Indemne : aucun malus.'
    if (w <= 2) return `Palier I — Égratigné (${w}) : -1 au seuil de tous les jets.`
    if (w <= 4)
      return `Palier II — Bien abîmé (${w}) : -2 aux seuils, déplacement réduit de moitié.`
    if (w === 5)
      return "Palier III — Plus très frais (5) : -3 aux seuils, jet de FOR à chaque action principale (échec = action perdue)."
    return 'MORT DÉFINITIVE DU PERSONNAGE (6 Blessures atteintes).'
  })

  // --- Jauge de Corruption ---
  const corruptionVal = ref(3)

  const corruptionStatusText = computed(() => {
    const val = Number(corruptionVal.value)
    if (val <= 5)
      return "Statut : <span class='text-primary font-bold'>Pur</span> (0-5) — Aucun effet négatif actif."
    if (val <= 15)
      return "Statut : <span class='text-secondary font-bold'>Entaché</span> (6-15) — Veines sombres, désavantage contre le néant."
    if (val <= 19)
      return "Statut : <span class='text-error font-bold'>Sombre</span> (16-19) — <strong class='text-error'>Repos inopérant : impossible de soigner ses PV !</strong>"
    return "Statut : <span class='text-primary font-extrabold uppercase'>Perdu</span> (20+) — Transformation en monstre PNJ sous le contrôle du MJ."
  })
</script>

<template>
  <div class="rules-view-container rules-ui">
    <!-- En-tête : même structure que les pages du wiki -->
    <header class="rules-head">
      <div class="tags">
        <span class="tag">d20 roll-under</span>
        <span class="tag">Version 2.0</span>
        <span class="tag">4 attributs</span>
        <span class="tag">PV, PA et Corruption</span>
      </div>
      <h1 class="orn-title page-title">Les Règles</h1>
      <p class="page-subtitle">Le codex complet, du premier jet de dé au dernier soupir</p>
      <div class="rules-head-row">
        <p class="page-intro">
          Tout ce qu'il faut pour créer un aventurier, le lancer au combat et le ramener vivant. Ou presque. Avec, en prime, la corruption de Neien et un aide-mémoire pour la table.
          <RouterLink
            to="/premiere-partie"
            class="nouveau"
            >Nouveau ? Commencez par la Première partie</RouterLink
          >
        </p>
        <button
          type="button"
          class="btn-grand secondaire memo-btn"
          @click="switchTab('tab-sheet')"
        >
          <span
            class="losange"
            aria-hidden="true"
          ></span
          >Fiche mémo PJ<span
            class="losange"
            aria-hidden="true"
          ></span>
        </button>
      </div>
    </header>

    <!-- Onglets groupés ; menu déroulant sous 768 px -->
    <nav
      class="tabbar"
      aria-label="Chapitres des règles"
    >
      <div
        v-for="groupe in GROUPES"
        :key="groupe.nom"
        class="tabgroup"
      >
        <span class="tabgroup-name">{{ groupe.nom }}</span>
        <div class="tabgroup-tabs">
          <button
            v-for="onglet in groupe.onglets"
            :key="onglet.id"
            type="button"
            class="tab"
            :aria-current="activeTab === onglet.id ? 'page' : undefined"
            :title="onglet.long"
            @click="switchTab(onglet.id)"
          >
            {{ onglet.court }}
          </button>
        </div>
      </div>
    </nav>
    <label
      class="sr-only"
      for="tab-select"
      >Chapitre des règles</label
    >
    <select
      id="tab-select"
      class="tabselect"
      :value="activeTab"
      @change="switchTab($event.target.value)"
    >
      <optgroup
        v-for="groupe in GROUPES"
        :key="groupe.nom"
        :label="groupe.nom"
      >
        <option
          v-for="onglet in groupe.onglets"
          :key="onglet.id"
          :value="onglet.id"
        >
          {{ onglet.long }}
        </option>
      </optgroup>
    </select>

    <h2 class="orn-title tab-title">{{ ongletActif?.long }}</h2>

    <!-- TAB 1 : MOTEUR DE JEU & ATTRIBUTS -->
    <EngineTab v-show="activeTab === 'tab-engine'"></EngineTab>

    <!-- TAB 2 : CRÉATION DE PERSONNAGE -->
    <CreateTab v-show="activeTab === 'tab-creation'"></CreateTab>

    <!-- TAB 3 : COMBAT, DÉGÂTS & SURVIE -->
    <CombatTab v-show="activeTab === 'tab-combat'"></CombatTab>

    <!-- TAB 4 : CORRUPTION & ÉCONOMIE -->
    <EcoTab v-show="activeTab === 'tab-corruption'"></EcoTab>

    <!-- TAB 5 : ARSENAL & CONSOMMABLES -->
    <GearTab v-show="activeTab === 'tab-gear'"></GearTab>

    <AbilitiesTab v-show="activeTab === 'tab-abilities'"></AbilitiesTab>

    <!-- TAB 7 : CRÉER UN MONSTRE (MJ) -->
    <MonsterBuilderTab v-show="activeTab === 'tab-monsters'"></MonsterBuilderTab>

    <!-- TAB 8 : SITUATIONS DE COMBAT (MJ) -->
    <SitrepTab v-show="activeTab === 'tab-sitreps'"></SitrepTab>

    <!-- TAB 9 : GÉNÉRATEUR DE RENCONTRES (MJ) -->
    <EncounterTab v-show="activeTab === 'tab-rencontres'"></EncounterTab>

    <!-- TAB 9 : LA PRESSION (OPTIONNEL) -->
    <PressureTab v-show="activeTab === 'tab-pressure'"></PressureTab>

    <!-- TAB 10 : RÉCOMPENSES & XP (MJ) -->
    <RewardsTab v-show="activeTab === 'tab-rewards'"></RewardsTab>

    <!-- TAB 6 : FICHE RÉCAP & MÉMENTO -->
    <section
      v-show="activeTab === 'tab-sheet'"
      class="tab-pane"
    >
      <div>
        <div class="grid-2 align-start mb-6">
          <div class="card card-container">
            <div class="stack-y">
              <span class="title-md">Points de Vie (PV)</span>
              <div class="code-box">
                <code class="text-primary font-bold"
                  >PV = [FOR + DEX] + 10 + bonus de Rang</code
                >
              </div>
              <p class="text-sm">
                Le <strong>bonus de Rang</strong> dépend du Rang du personnage (XP totale de toutes ses maîtrises). Il est nul jusqu'au rang C :
              </p>
              <div class="grid-5-sm text-center text-xs">
                <div class="sub-box"><strong>B</strong><br />+20 PV</div>
                <div class="sub-box"><strong>A</strong><br />+40 PV</div>
                <div class="sub-box"><strong>S</strong><br />+60 PV</div>
                <div class="sub-box"><strong>M</strong><br />+80 PV</div>
                <div class="sub-box text-primary"><strong>H</strong><br />+100 PV</div>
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
                Les PA mesurent l'Alwu que le personnage peut canaliser, la force qui alimente ses exploits : sorts,
                techniques de combat martiales et manœuvres extraordinaires. Sans PA, le personnage est épuisé et ne peut plus
                incanter.
              </p>
            </div>
          </div>
        </div>
        <div class="card card-container card-low mb-6">
          <h4 class="title-md text-error mb-2">Les maîtrises, rang par rang</h4>
          <p class="text-sm">
            Récapitulatif des bonus selon le rang. L'XP forme un pot que le joueur dépense immédiatement dans ses maîtrises : le rang d'une maîtrise donne le dé et la touche ; le Rang du personnage (XP totale) donne les PV, le plafond de PR, l'attribut, les dons et le budget.
          </p>

          <div class="table-wrapper">
            <table class="rules-table data-table">
              <thead>
                <tr>
                  <th>Rang</th>
                  <th>XP Cumul.</th>
                  <th>Dé Bonus</th>
                  <th>Bonus Touche</th>
                  <th>Total PV</th>
                  <th>Dons</th>
                  <th>Attr. Bonus</th>
                  <th>Pts Comp./Mag.</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><span class="rank-pill rank-e">E</span></td>
                  <td>0</td>
                  <td>Aucun</td>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-d">D</span></td>
                  <td>8 000</td>
                  <td>1D4</td>
                  <td>1 (+1)</td>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                  <td>0</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-c">C</span></td>
                  <td>20 000</td>
                  <td>1D6</td>
                  <td>1</td>
                  <td>0</td>
                  <td>1 (+1)</td>
                  <td>0</td>
                  <td>1</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-b">B</span></td>
                  <td>40 000</td>
                  <td>1D8</td>
                  <td>2 (+1)</td>
                  <td>20 (+20)</td>
                  <td>1</td>
                  <td>1 (+1)</td>
                  <td>2 (+1)</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-a">A</span></td>
                  <td>62 000</td>
                  <td>1D10</td>
                  <td>2</td>
                  <td>40 (+20)</td>
                  <td>2 (+1)</td>
                  <td>1</td>
                  <td>3 (+1)</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-s">S</span></td>
                  <td>82 000</td>
                  <td>1D12</td>
                  <td>3 (+1)</td>
                  <td>60 (+20)</td>
                  <td>2</td>
                  <td>2 (+1)</td>
                  <td>4 (+1)</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-m">M</span></td>
                  <td>100 000</td>
                  <td>1D20</td>
                  <td>3</td>
                  <td>80 (+20)</td>
                  <td>3 (+1)</td>
                  <td>2</td>
                  <td>6 (+2)</td>
                </tr>
                <tr>
                  <td><span class="rank-pill rank-h">H</span></td>
                  <td>130 000</td>
                  <td>2D12</td>
                  <td>4 (+1)</td>
                  <td>100 (+20)</td>
                  <td>3</td>
                  <td>3 (+1)</td>
                  <td>7 (+1)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div class="grid-2 align-start mb-6">
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">L'art de ne pas être là</span>
            <h3>Esquive et armure</h3>
            <p class="text-sm">
              Absorption (PR) : L'armure réduit les dégâts fixes contre tout type de dégâts. Une attaque qui touche inflige toujours au moins 1 dégât, quelle que soit la PR. La PR efficace est plafonnée selon le rang du personnage : 3 + palier (E à C : 3, B : 4, A : 5, S : 6, M : 7, H : 8) ; l'excédent n'a aucun effet. Les créatures n'ont pas de PR : leur solidité est dans leurs PV. Avec un bouclier, la parade est automatique : le bouclier augmente la PR de son porteur.
            </p>
            <p class="text-sm">
              Un score élevé de DEX rend le personnage insaisissable en imposant un malus direct aux
              attaques adverses :
            </p>
            <div class="stack-y text-xs">
              <div class="sub-box flex-between">
                <span>DEX 1 à 4</span><strong>Malus infligé : 0</strong>
              </div>
              <div class="sub-box flex-between">
                <span>DEX 5 à 7</span><strong class="text-primary">Malus attaquant : -1</strong>
              </div>
              <div class="sub-box flex-between">
                <span>DEX 8 à 9</span><strong class="text-primary">Malus attaquant : -2</strong>
              </div>
              <div class="sub-box flex-between">
                <span>DEX 10 à 11</span
                ><strong class="text-secondary font-bold">Malus attaquant : -3</strong>
              </div>
              <div class="sub-box flex-between">
                <span>DEX 12+</span
                ><strong class="text-secondary font-bold">Malus attaquant : -4</strong>
              </div>
            </div>
          </div>
        </div>
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-error">Ça va laisser des traces</span>
            <h3>Soins</h3>
            <p class="text-sm">
              Un soin (sort, potion ou autre) rend ce nombre de PV, sans jamais dépasser votre maximum : l'excédent est perdu. Soigner un mort ne sert à rien. Ça a été essayé.
            </p>

            <h3>À 0 PV : l'Agonie</h3>
            <p class="text-sm">
              À 0 PV, le personnage est <strong class="text-error">Mourant</strong> au sol. Il subit
              l'état d'Agonie :
            </p>
            <div class="stack-y text-xs">
              <div class="sub-box">
                • Vouloir agir ou ramper exige un <strong>jet de FOR</strong> (échec = +1
                Blessure).
              </div>
              <div class="sub-box">
                • Subir une attaque en agonie = <strong class="text-error">+2 Blessures</strong> (+3
                si Coup Critique).
              </div>
              <div class="sub-box text-error font-bold text-center">
                6 Blessures : mort définitive. Pas de deuxième chance.
              </div>
            </div>

          </div>
        </div>
      </div>

      <!-- Blessures : pleine largeur, causes | paliers -->
      <div class="card card-container card-low mb-6">
        <span class="label text-error">Ça va laisser des traces</span>
        <h3>Blessures et paliers</h3>
        <div class="grid-2 align-start mt-3">
          <div class="stack-y">
            <p class="text-sm">
              Les Blessures ne viennent plus seulement de l'Agonie. Un personnage gagne
              <strong class="text-error">+1 Blessure</strong> quand il subit :
            </p>
            <div class="stack-y text-xs">
              <div class="sub-box">
                • <strong>Un Coup Critique</strong> (1 naturel de l'attaquant).
              </div>
              <div class="sub-box">
                • <strong>Un Coup Grave</strong> : une seule attaque qui lui retire au moins la
                <strong>moitié de ses PV Max</strong> (après PR).
              </div>
              <div class="sub-box">
                Une même attaque ne donne qu'une seule Blessure à ce titre. En Agonie, seules les Blessures
                d'Agonie ci-dessus s'appliquent.
              </div>
            </div>
          </div>
          <div class="stack-y">
            <p class="text-sm">
              Chaque palier atteint retire des points au <strong>seuil</strong> de tous vos jets d'attaque, de
              sort et d'attribut (y compris le jet de FOR de l'Agonie). L'esquive passive n'est pas modifiée.
            </p>
            <div class="stack-y text-xs">
              <div class="sub-box flex-between">
                <span>1 à 2 Blessures — Palier I : Égratigné</span>
                <strong class="text-primary">-1 aux seuils</strong>
              </div>
              <div class="sub-box flex-between">
                <span>3 à 4 Blessures — Palier II : Bien abîmé</span>
                <strong class="text-secondary font-bold">-2 aux seuils, déplacement ÷ 2</strong>
              </div>
              <div class="sub-box flex-between">
                <span>5 Blessures — Palier III : Plus très frais</span>
                <strong class="text-error font-bold">-3 aux seuils</strong>
              </div>
              <div class="sub-box">
                Au Palier III, chaque Action Principale exige d'abord un <strong>jet de FOR</strong> : en cas
                d'échec, l'action est perdue.
              </div>
            </div>
          </div>
        </div>
        <p class="text-xs text-outline mt-3">
          Récupération : 1 Blessure guérie par repos complet, en lieu sûr et fortifié.
        </p>
      </div>
      <div class="card card-low mb-6">
        <div class="mb-6">
          <h3 class="title-lg">L'emprise de Neien : les 4 stades de la Corruption</h3>
          <p class="text-sm">
            Chaque immersion prolongée dans les failles d'Asun ronge la chair et l'esprit.
          </p>
        </div>
        <div class="grid-4">
          <div class="card card-container">
            <div class="flex-between mb-2">
              <span class="stat-value text-sm">0 – 5 pts</span>
              <span class="badge-sm">PUR</span>
            </div>
            <h4 class="title-md mb-2">Aura Intacte</h4>
            <p class="text-sm">
              L'esprit est limpide. Aucun signe d'altération visible. Le repos permet la
              récupération normale de tous les PV et PA.
            </p>
          </div>
          <div class="card card-container">
            <div class="flex-between mb-2">
              <span class="stat-value text-secondary text-sm">6 – 15 pts</span>
              <span class="badge-sm secondary">ENTACHÉ</span>
            </div>
            <h4 class="title-md text-secondary mb-2">Marques Noires</h4>
            <p class="text-sm">
              Veines noircies, cauchemars récurrents, frissons. Désavantage sur les jets de
              résistance mentale contre les créatures du néant.
            </p>
          </div>
          <div class="card card-container">
            <div class="flex-between mb-2">
              <span class="stat-value text-error text-sm">16 – 19 pts</span>
              <span class="badge-sm error">SOMBRE</span>
            </div>
            <h4 class="title-md text-error mb-2">Agonie Psychique</h4>
            <p class="text-sm">
              <strong class="text-error"
                >Impossibilité absolue de soigner ses PV lors des repos.</strong
              >
              Voix lancinantes, paranoïa aiguë, mutation physique partielle.
            </p>
          </div>
          <div class="card card-container">
            <div class="flex-between mb-2">
              <span class="stat-value text-primary font-bold text-sm">20+ pts</span>
              <span class="badge-sm primary font-bold">PERDU</span>
            </div>
            <h4 class="title-md text-primary mb-2">Damnation</h4>
            <p class="text-sm">
              Perte totale de contrôle. L'aventurier se transforme immédiatement en
              <strong class="text-primary">PNJ monstrueux</strong> hostile au groupe sous contrôle
              du MJ.
            </p>
          </div>
        </div>
      </div>
      <!-- <div class="card card-low">
        <div class="flex-between mb-6">
          <div>
            <span class="label text-primary">Outil de Table</span>
            <h3 class="title-lg mt-1">Mémento Interactif &amp; Calculateur Dynamique</h3>
            <p class="text-sm">
              Ajustez vos statistiques pour recalculer instantanément les jauges vitales et seuils
              défensifs de votre héros.
            </p>
          </div>
          <button
            class="btn btn-surface btn-sm"
            @click="resetCalculator"
          >
            Réinitialiser
          </button>
        </div>

        <div class="grid-calc">
          <div class="card card-container stack-y">
            <h4 class="title-md mb-2">Attributs &amp; Maîtrise</h4>

            <div class="range-field">
              <div class="flex-between text-xs font-semibold">
                <span>FORCE (FOR)</span>
                <span class="text-primary font-bold">{{ inputFor }}</span>
              </div>
              <input
                v-model="inputFor"
                type="range"
                min="1"
                max="16"
                class="range-input"
              />
            </div>

            <div class="range-field">
              <div class="flex-between text-xs font-semibold">
                <span>DEXTÉRITÉ (DEX)</span>
                <span class="text-secondary font-bold">{{ inputDex }}</span>
              </div>
              <input
                v-model="inputDex"
                type="range"
                min="1"
                max="16"
                class="range-input"
              />
            </div>

            <div class="range-field">
              <div class="flex-between text-xs font-semibold">
                <span>INTELLIGENCE (INT)</span>
                <span class="text-primary font-bold">{{ inputInt }}</span>
              </div>
              <input
                v-model="inputInt"
                type="range"
                min="1"
                max="16"
                class="range-input"
              />
            </div>

            <div class="range-field">
              <div class="flex-between text-xs font-semibold">
                <span>SAGESSE (SAG)</span>
                <span class="text-secondary font-bold">{{ inputSag }}</span>
              </div>
              <input
                v-model="inputSag"
                type="range"
                min="1"
                max="16"
                class="range-input"
              />
            </div>

            <div class="pt-2">
              <label class="block text-xs font-semibold mb-1">Rang du personnage (XP totale)</label>
              <select
                v-model="selectRank"
                class="select-input"
              >
                <option :value="0">Rang E ou D (+0 PV bonus)</option>
                <option :value="0">Rang C (+0 PV bonus)</option>
                <option :value="20">Rang B (+20 PV bonus)</option>
                <option :value="40">Rang A (+40 PV bonus)</option>
                <option :value="60">Rang S (+60 PV bonus)</option>
                <option :value="80">Rang M (+80 PV bonus)</option>
                <option :value="100">Rang H (+100 PV bonus)</option>
              </select>
            </div>
          </div>

          <div class="stack-y card-container">
            <div class="grid-3">
              <div class="card card-container text-center">
                <span class="text-xs text-outline font-semibold uppercase block"
                  >Points de Vie Max</span
                >
                <p class="stat-number text-primary my-1">{{ calcPv }}</p>
                <span class="text-xs">[FOR+DEX] + 10 + bonus de Rang</span>
              </div>
              <div class="card card-container text-center">
                <span class="text-xs text-outline font-semibold uppercase block"
                  >Alwu Max (PA)</span
                >
                <p class="stat-number text-secondary my-1">{{ calcPe }}</p>
                <span class="text-xs">[INT+SAG] × 2</span>
              </div>
              <div class="card card-container text-center">
                <span class="text-xs text-outline font-semibold uppercase block"
                  >Malus Attaquant</span
                >
                <p class="stat-number my-1">{{ calcDodge === 0 ? '0' : calcDodge }}</p>
                <span class="text-xs">Calculé selon DEX</span>
              </div>
            </div>

            <div class="card card-container stack-y">
              <div class="flex-between">
                <span class="title-md text-error">Compteur de Blessures</span>
                <span class="text-xs text-outline">Mort à 6</span>
              </div>
              <div class="grid-6">
                <button
                  v-for="k in 6"
                  :key="k"
                  :class="['wound-btn', k <= activeWounds ? 'active' : '']"
                  @click="toggleWound(k)"
                >
                  {{ k }}
                </button>
              </div>
              <span class="text-xs block">{{ woundStatusText }}</span>
            </div>

            <div class="card card-container stack-y">
              <div class="flex-between">
                <span class="title-md">Jauge de Corruption en direct</span>
                <span class="stat-value text-primary font-bold">{{ corruptionVal }} / 20</span>
              </div>
              <input
                v-model="corruptionVal"
                type="range"
                min="0"
                max="20"
                class="range-input"
              />
              <div
                class="sub-box text-xs"
                v-html="corruptionStatusText"
              ></div>
            </div>
          </div>
        </div>
        <div class="card card-lowest mt-8 p-4">
          <span class="label text-outline block uppercase mb-2"
            >Aide-Mémoire d'Urgence du MJ &amp; Joueurs</span
          >
          <div class="grid-3 text-xs">
            <div>
              <strong class="block mb-1">Résolution d'Attaque :</strong>
              Lancez d20 ≤ [FOR ou DEX + Maîtrise - Malus Esquive de la Cible - Malus de Palier de Blessures].
            </div>
            <div>
              <strong class="block mb-1">Dégâts Reçus :</strong>
              [Dégâts de l'Arme + Bonus Rang] - [Protection PR de l'Armure, plafonnée selon votre rang], minimum 1 dégât si l'attaque touche. Les créatures n'ont pas de PR.
            </div>
            <div>
              <strong class="block mb-1">Régénération :</strong>
              Repos court = 1d6 PV + 1d4 PA. Repos long = Totalité (sauf Corruption Sombre 16+).
            </div>
          </div>
        </div>
      </div> -->
    </section>

    <div
      class="fleuron"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.2"
      >
        <path d="M12 3l3 9-3 9-3-9z" />
        <path d="M3 12h4M17 12h4" />
        <circle
          cx="12"
          cy="12"
          r="1.5"
          fill="currentColor"
        />
      </svg>
    </div>
  </div>
</template>

<style lang="scss" scoped>
  /* --- Design System / Variables CSS du Thème (Material Dark) --- */
  .rules-view-container {
    width: 100%;
    padding-bottom: var(--spacing-16);
    color: var(--text-primary);
  }

  /* Renvoi vers le guide des nouveaux joueurs */
  .nouveau {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--text-link);
    font-weight: var(--font-weight-medium);
  }
  .nouveau::after {
    content: '→';
    margin-left: var(--spacing-1);
  }
  .nouveau:hover {
    color: var(--text-link-hover);
  }

  /* AIDE / TABLEAU DES RÈGLES */
  .help-container {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2);
  }
  .help-container h3 {
    margin: 0;
    font-size: 0.95rem;
    color: var(--text-primary);
  }
  .help-subtitle {
    margin: 0 0 var(--spacing-2);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
  .table-wrapper {
    width: 100%;
    overflow-x: auto;
  }
  .rules-table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--font-size-xs);
    text-align: center;
  }
  .rules-table th {
    padding: var(--spacing-2) var(--spacing-1);
    background: var(--table-header-bg);
    color: var(--text-accent);
    white-space: nowrap;
  }
  .rules-table tr:hover td {
    background: var(--table-row-hover);
  }

  /* Rangs : progression du neutre au cramoisi */
  .rank-pill {
    display: inline-block;
    min-width: 24px;
    padding: 2px var(--spacing-2);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-bold);
  }
  .rank-e { background: var(--bg-surface-container-highest); color: var(--text-secondary); }
  .rank-d { background: var(--badge-info-bg); color: var(--badge-info-text); }
  .rank-c { background: var(--badge-success-bg); color: var(--badge-success-text); }
  .rank-b { background: var(--badge-warning-bg); color: var(--badge-warning-text); }
  .rank-a { background: var(--badge-secondary-bg); color: var(--badge-secondary-text); }
  .rank-s { background: var(--badge-primary-bg); color: var(--badge-primary-text); }
  .rank-m { background: var(--badge-danger-bg); color: var(--badge-danger-text); border-color: var(--color-primary-active); }
  .rank-h { background: var(--color-primary); color: var(--color-on-primary); border-color: var(--text-accent); }
</style>
