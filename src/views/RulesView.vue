<script setup>
  import AbilitiesTab from '@/components/Rules/AbilitiesTab.vue'
  import MonsterBuilderTab from '@/components/Rules/MonsterBuilderTab.vue'
  import SitrepTab from '@/components/Rules/SitrepTab.vue'
  import PressureTab from '@/components/Rules/PressureTab.vue'
  import RewardsTab from '@/components/Rules/RewardsTab.vue'
  import CombatTab from '@/components/Rules/CombatTab.vue'
  import CreateTab from '@/components/Rules/CreateTab.vue'
  import EcoTab from '@/components/Rules/EcoTab.vue'
  import EngineTab from '@/components/Rules/EngineTab.vue'
  import GearTab from '@/components/Rules/GearTab.vue'

  import { useRoute } from 'vue-router'
  import { ref, computed, onMounted } from 'vue'

  // --- États des Onglets ---
  const activeTab = ref('tab-engine')

  const route = useRoute()

  onMounted(() => {
    const tabParam = route.query.tab
    if (tabParam) {
      activeTab.value = tabParam
    }
  })

  function switchTab(tabId) {
    activeTab.value = tabId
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
  <div class="rules-view-container">
    <!-- En-tête / Hero Bandeau Synthétique -->
    <header class="hero-header">
      <div class="hero-content">
        <div class="badge-group">
          <span class="badge primary-badge">Moteur d20 Roll-Under / Inverse</span>
          <span class="badge surface-badge text-primary">Système v2.0</span>
          <span class="badge surface-badge text-variant">4 Attributs Fondamentaux</span>
          <span class="badge secondary-badge">Gestion Dynamique PV/PE/Corruption</span>
        </div>

        <div class="hero-main">
          <div class="hero-titles">
            <h2>Système de Jeu v2.0 — Codex des Règles &amp; Gestion de Personnage</h2>
            <p>
              Le moteur D20, la création d'aventurier, le combat tactique, la corruption de Neien et
              l'aide-mémoire en jeu pour aventuriers et Maîtres de Donjon.
            </p>
          </div>

          <div class="action-buttons">
            <button
              class="btn btn-primary"
              @click="switchTab('tab-sheet')"
            >
              Fiche Mémo PJ
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Navigation par Onglets Horizontaux Discrets -->
    <nav
      class="tab-nav"
      aria-label="Sections du Manuel de Règles"
    >
      <button
        :class="['tab-btn', activeTab === 'tab-engine' ? 'active' : '']"
        @click="switchTab('tab-engine')"
      >
        <p>I. Moteur de Jeu &amp; Attributs</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-creation' ? 'active' : '']"
        @click="switchTab('tab-creation')"
      >
        <p>II. Création (Étapes 1 à 6)</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-combat' ? 'active' : '']"
        @click="switchTab('tab-combat')"
      >
        <p>III. Combat, Dégâts &amp; Survie</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-corruption' ? 'active' : '']"
        @click="switchTab('tab-corruption')"
      >
        <p>IV. Corruption &amp; Économie</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-gear' ? 'active' : '']"
        @click="switchTab('tab-gear')"
      >
        <p>V. Arsenal &amp; Consommables</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-abilities' ? 'active' : '']"
        @click="switchTab('tab-abilities')"
      >
        <p>VI. Sorts &amp; Compétences</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-monsters' ? 'active' : '']"
        @click="switchTab('tab-monsters')"
      >
        <p>VII. Créer un Monstre (MJ)</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-sitreps' ? 'active' : '']"
        @click="switchTab('tab-sitreps')"
      >
        <p>VIII. Situations de combat (MJ)</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-pressure' ? 'active' : '']"
        @click="switchTab('tab-pressure')"
      >
        <p>IX. La Pression (optionnel)</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-rewards' ? 'active' : '']"
        @click="switchTab('tab-rewards')"
      >
        <p>X. Récompenses &amp; XP (MJ)</p>
      </button>
      <button
        :class="['tab-btn', activeTab === 'tab-sheet' ? 'active' : '']"
        @click="switchTab('tab-sheet')"
      >
        <p>Fiche Récap &amp; Mémento</p>
      </button>
    </nav>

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
        <div class="grid-2 mb-6">
          <div class="card card-container">
            <div class="stack-y">
              <span class="title-md">Points de Vie (PV)</span>
              <div class="code-box">
                <code class="text-primary font-bold"
                  >PV = [FOR + DEX] + 10 + (20 × Rangs &gt; C)</code
                >
              </div>
              <p class="text-sm">
                On prend en compte le <strong>Rang du personnage</strong> (XP totale de toutes ses maîtrises) :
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
              <span class="title-md">Points d'Énergie (PE)</span>
              <div class="code-box">
                <code class="text-secondary font-bold">PE = [INT + SAG] × 2</code>
              </div>
              <p class="text-sm">
                Les PE alimentent les sorts magiques, les techniques de combat martiales et les
                manœuvres extraordinaires. Sans PE, le personnage est épuisé et ne peut plus
                incanter.
              </p>
            </div>
          </div>
        </div>
        <div class="card card-container card-low mb-6">
          <h4 class="title-md text-error mb-2">Tableau de Progression des Maîtrises</h4>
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
      <div class="grid-2 mb-6">
        <div class="card card-container card-low">
          <div class="stack-y">
            <span class="label text-secondary">Défense Passive</span>
            <h3>Seuils d'Esquive &amp; Malus</h3>
            <p class="text-sm">
              Absorption (PR) : L'armure réduit les dégâts fixes contre tout type de dégâts. Une attaque qui touche inflige toujours au moins 1 dégât, quelle que soit la PR. La PR efficace est plafonnée selon le rang du personnage : 3 + palier (E à C : 3, B : 4, A : 5, S : 6, M : 7, H : 8) ; l'excédent n'a aucun effet. Les créatures n'ont pas de PR : leur solidité est dans leurs PV. La
              parade lorsque l’on possède un bouclier est "automatique". Le bouclier augmentant la
              PR du porteur.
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
            <span class="label text-error">Léthale Réalité</span>
            <h3>Soins</h3>
            <p class="text-sm">
              Lorsque vous êtes soigné par un sort, une potion ou tout autres moyens, vous récupérer
              ce montant de point de vie à ceux actuel sans jamais dépassé votre maximum l'excédent
              est juste perdu. Un soin sur une créature morte n'a aucun effet.
            </p>

            <h3>Tomber à 0 PV : L'Agonie</h3>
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
                À 6 Points de Blessure = Mort Définitive
              </div>
            </div>

            <h3>Blessures &amp; Paliers</h3>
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
          <span class="text-xs text-outline mt-3"
            >Récupération : 1 blessure soignée par repos complet en lieu fortifié sécurisé.</span
          >
        </div>
      </div>
      <div class="card card-low mb-6">
        <div class="mb-6">
          <h3 class="title-lg">L'Emprise de Neien : Les 4 Stades de Corruption</h3>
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
              récupération normale de tous les PV et PE.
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
                <span class="text-xs">[FOR+DEX]+10+Rang</span>
              </div>
              <div class="card card-container text-center">
                <span class="text-xs text-outline font-semibold uppercase block"
                  >Énergie Max (PE)</span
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
              Repos court = 1d6 PV + 1d4 PE. Repos long = Totalité (sauf Corruption Sombre 16+).
            </div>
          </div>
        </div>
      </div> -->
    </section>
  </div>
</template>

<style lang="scss" scoped>
  /* --- Design System / Variables CSS du Thème (Material Dark) --- */
  .rules-view-container {
    color: var(--text-main);
    font-family: 'Inter', sans-serif;
    width: 100%;
  }

  :deep() {
    /* Base Typo */
    h2,
    h3,
    h4,
    .title-lg,
    .title-md {
      font-family: 'Epilogue', sans-serif;
      color: var(--text-main);
      margin: 0;
    }

    .title-lg {
      font-size: 1.5rem;
      font-weight: 7rem;
    }
    .title-md {
      font-size: 1.1rem;
      font-weight: 600;
    }
    .text-sm {
      font-size: 0.875rem;
      color: var(--text-variant);
    }
    .text-xs {
      font-size: 0.75rem;
      color: var(--text-variant);
    }
    .text-outline {
      color: var(--text-outline);
    }
    .text-primary {
      color: var(--primary);
    }
    .text-secondary {
      color: var(--secondary);
    }
    .text-error {
      color: var(--error);
    }
    .text-main {
      color: var(--text-main);
    }
    .font-bold {
      font-weight: 700;
    }

    /* Utilities */
    .block {
      display: block;
    }
    .flex-between {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .stack-y > * + * {
      margin-top: 0.75rem;
    }
    .mt-3 {
      margin-top: 0.75rem;
    }
    .mt-8 {
      margin-top: 2rem;
    }
    .mb-2 {
      margin-bottom: 0.5rem;
    }
    .mb-3 {
      margin-bottom: 0.75rem;
    }
    .mb-4 {
      margin-bottom: 1rem;
    }
    .mb-6 {
      margin-bottom: 1.5rem;
    }
    .text-center {
      text-align: center;
    }

    ul {
      list-style-type: none;
      margin-block-start: 0;
      padding-inline-start: 0;
    }
    /* En-tête / Hero */
    .hero-header {
      background-color: var(--surface-container-lowest);
      padding: 1.5rem;
      border-radius: 0.75rem;
      margin-bottom: 2rem;
    }
    @media (min-width: 768px) {
      .hero-header {
        padding: 2.5rem;
      }
    }

    .badge-group {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .badge {
      padding: 0.25rem 0.625rem;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-radius: 0.25rem;
    }
    .primary-badge {
      background: linear-gradient(100deg, rgba(201, 47, 24, 0.42) 0%, rgba(201, 47, 24, 0.12) 100%);
      color: var(--text-main);
    }
    .surface-badge {
      background-color: var(--surface-container);
    }
    .secondary-badge {
      background-color: rgba(183, 35, 1, 0.4);
      color: white;
    }

    .hero-main {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    @media (min-width: 1024px) {
      .hero-main {
        flex-direction: row;
        align-items: flex-end;
        justify-content: space-between;
      }
    }

    .action-buttons {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    /* Buttons */
    .btn {
      padding: 0.625rem 1rem;
      border-radius: 0.25rem;
      font-family: 'Epilogue', sans-serif;
      font-weight: 600;
      border: none;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    .btn-primary {
      background-color: rgba(183, 35, 1, 0.4);
      color: white;
    }
    .btn-primary:hover {
      background-color: var(--secondary-container);
    }
    .btn-surface {
      background-color: var(--surface-container-high);
      color: var(--text-main);
    }
    .btn-surface:hover {
      background-color: var(--surface-container-highest);
    }
    .btn-sm {
      font-size: 0.75rem;
      padding: 0.375rem 0.75rem;
    }

    /* Navigation par Onglets */
    .tab-nav {
      display: flex;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.75rem;
      margin-bottom: 2rem;
    }
    .tab-btn {
      padding: 0.625rem 1rem;
      font-family: 'Epilogue', sans-serif;
      font-size: 0.875rem;
      white-space: nowrap;
      border: none;
      background-color: var(--surface-container-high);
      color: var(--text-main);
      cursor: pointer;
      transition: all 0.2s;
      transform: skewX(16deg);
      border-radius: 4px;
    }
    .tab-btn p {
      transform: skewX(-16deg);
    }
    .tab-btn:hover {
      background-color: var(--surface-container-highest);
    }
    .tab-btn.active {
      background: linear-gradient(100deg, rgba(201, 47, 24, 0.42) 0%, rgba(201, 47, 24, 0.12) 100%);
      color: white;
    }

    /* Grids Layouts */
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
    .grid-4 {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
    }
    .grid-calc {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2rem;
    }

    @media (min-width: 768px) {
      .grid-2 {
        grid-template-columns: repeat(2, 1fr);
      }
      .grid-3 {
        grid-template-columns: repeat(3, 1fr);
      }
      .grid-4 {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    @media (min-width: 1024px) {
      .grid-4 {
        grid-template-columns: repeat(4, 1fr);
      }
      .grid-calc {
        grid-template-columns: 5fr 7fr;
      }
    }

    .grid-5-sm {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }
    @media (min-width: 640px) {
      .grid-5-sm {
        grid-template-columns: repeat(5, 1fr);
      }
    }

    .grid-6 {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 0.5rem;
    }

    .grid-tags {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.5rem;
    }
    @media (min-width: 640px) {
      .grid-tags {
        grid-template-columns: repeat(4, 1fr);
      }
    }
    @media (min-width: 768px) {
      .grid-tags {
        grid-template-columns: repeat(8, 1fr);
      }
    }

    /* Cards & Containers */
    .card {
      padding: 1.25rem;
      border-radius: 0.75rem;
    }
    .card-low {
      background: var(--bg-surface);
    }
    .card-container {
      background-color: var(--surface-container);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .card-lowest {
      background-color: var(--surface-container-lowest);
    }

    .sub-box {
      background-color: var(--surface-container-lowest);
      padding: 0.75rem;
      border-radius: 0.25rem;
    }

    .code-box {
      background-color: var(--surface-container-lowest);
      padding: 0.75rem;
      border-radius: 0.25rem;
      text-align: center;
      margin: 0.5rem 0;
    }

    .tag-footer {
      margin-top: 1rem;
      padding-top: 0.75rem;
      background-color: var(--surface-container-lowest);
      padding: 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      color: var(--text-outline);
    }

    .step-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .step-num {
      width: 2rem;
      height: 2rem;
      border-radius: 0.25rem;
      background-color: var(--primary-container);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
    }

    .tag-box {
      background-color: var(--surface-container);
      padding: 0.75rem;
      border-radius: 0.25rem;
      text-align: center;
      font-family: 'Epilogue', sans-serif;
      font-size: 0.875rem;
    }

    .italic-subtitle {
      font-size: 0.75rem;
      color: var(--text-outline);
      font-style: italic;
    }

    .badge-sm {
      padding: 0.125rem 0.5rem;
      background-color: var(--surface-container-highest);
      color: var(--primary);
      font-size: 0.75rem;
      border-radius: 0.25rem;
    }
    .badge-sm.secondary {
      color: var(--secondary);
    }
    .badge-sm.error {
      background-color: rgba(147, 0, 10, 0.4);
      color: var(--error);
    }
    .badge-sm.primary {
      background-color: var(--primary-container);
      color: var(--text-main);
    }

    /* Table Styles */
    .table-responsive {
      overflow-x: auto;
    }
    .data-table {
      width: 100%;
      text-align: left;
      border-collapse: collapse;
      font-size: 0.875rem;
    }
    .data-table th {
      background-color: var(--surface-container-highest);
      color: var(--primary);
      padding: 0.75rem;
      text-transform: uppercase;
      font-size: 0.75rem;
      border: 1px solid var(--surface-container-low);
    }
    .data-table td {
      padding: 0.75rem;
      border: 1px solid var(--surface-container-low);
    }
    .data-table tr:nth-child(even) {
      background-color: var(--surface-container-high);
    }
    .data-table tr:nth-child(odd) {
      background-color: var(--surface-container);
    }

    /* Interactive Calculator Elements */
    .stat-number {
      font-family: 'Epilogue', sans-serif;
      font-size: 2rem;
      font-weight: 800;
      margin: 0.25rem 0;
    }

    .range-field {
      margin-bottom: 0.75rem;
    }
    .range-input {
      width: 100%;
      accent-color: var(--primary-container);
      background: var(--surface-container-highest);
      height: 0.5rem;
      border-radius: 0.25rem;
      cursor: pointer;
    }

    .select-input {
      width: 100%;
      background-color: var(--surface-container-lowest);
      color: var(--text-main);
      font-size: 0.875rem;
      padding: 0.625rem;
      border: none;
      border-radius: 0.25rem;
    }

    .wound-btn {
      padding: 0.75rem 0;
      background-color: var(--surface-container-lowest);
      color: var(--text-main);
      border: none;
      border-radius: 0.25rem;
      font-weight: bold;
      cursor: pointer;
      transition: background-color 0.2s;
    }
    .wound-btn:hover {
      background-color: var(--surface-container-high);
    }
    .wound-btn.active {
      background-color: var(--primary-container);
      color: white;
    }
  }

  /* AIDE / TABLEAU DES RÈGLES */
  .help-container {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .help-container h3 {
    font-size: 0.95rem;
    margin: 0;
    color: #f3f4f6;
  }
  .help-subtitle {
    font-size: 0.75rem;
    color: #9ca3af;
    margin: 0 0 8px 0;
  }
  .table-wrapper {
    width: 100%;
    overflow-x: auto;
  }
  .rules-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.68rem;
    text-align: center;
  }
  .rules-table th {
    background: var(--surface-container);
    color: var(--primary);
    padding: 6px 4px;
    // border: 1px solid #374151;
    white-space: nowrap;
  }
  // .rules-table td {
  //   background: var(--surface-container);
  //   color: #d1d5db;
  //   padding: 6px 4px;
  //   border: 1px solid #374151;
  //   white-space: nowrap;
  // }
  .rules-table tr:hover td {
    background: var(--surface-container-highest);
  }

  .rank-pill {
    display: inline-block;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: bold;
    font-size: 0.7rem;
  }
  .rank-e {
    background: #374151;
    color: #e5e7eb;
  }
  .rank-d {
    background: #1e3a8a;
    color: #93c5fd;
  }
  .rank-c {
    background: #065f46;
    color: #a7f3d0;
  }
  .rank-b {
    background: #78350f;
    color: #fde68a;
  }
  .rank-a {
    background: #7c2d12;
    color: #fed7aa;
  }
  .rank-s {
    background: #831843;
    color: #fbcfe8;
  }
  .rank-m {
    background: #581c87;
    color: #e9d5ff;
  }
  .rank-h {
    background: #311042;
    color: #f472b6;
    border: 1px solid #ec4899;
  }
</style>
