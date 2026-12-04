<script setup>
  import { ref, computed } from 'vue'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import SITREPS from '@/data/rules/sitreps.json'
  import { budgetRencontre, verdict as verdictRencontre } from '@/entities/rencontre'

  const nbPj = ref(4)
  const rangId = ref('B')
  const difficulteId = ref('standard')
  const sitrepId = ref(SITREPS.sitreps[0].id)
  const pressionId = ref('aucune')
  const potionsId = ref('aucune')
  const groupeId = ref('specialistes')

  const sitrep = computed(() => SITREPS.sitreps.find((s) => s.id === sitrepId.value))
  const rang = computed(() => BUILDER.budget.rangs.find((r) => r.id === rangId.value))
  const difficulte = computed(() =>
    BUILDER.budget.difficultes.find((d) => d.id === difficulteId.value)
  )
  const pressionUsage = computed(() =>
    BUILDER.budget.pression_usage.find((p) => p.id === pressionId.value)
  )
  const potionsUsage = computed(() =>
    BUILDER.budget.potions_usage.find((p) => p.id === potionsId.value)
  )
  const groupe = computed(() =>
    BUILDER.budget.composition_groupe.find((g) => g.id === groupeId.value)
  )

  const budgetParPj = computed(() => rang.value.budgets[difficulteId.value])
  const victoireVisee = computed(() =>
    difficulteId.value === 'standard' ? rang.value.victoire_standard : difficulte.value.victoire
  )
  // Même calcul que le générateur de rencontres
  const budget = computed(() =>
    budgetRencontre({
      nbPj: nbPj.value,
      rangId: rangId.value,
      difficulteId: difficulteId.value,
      pressionId: pressionId.value,
      potionsId: potionsId.value,
      groupeId: groupeId.value,
      modif: sitrep.value.modif_budget
    })
  )

  function points(part) {
    return Math.round(part * budget.value * 10) / 10
  }

  // Calculateur de rencontre : coût = Menace x rôle x template x quantité
  const lignes = ref([{ menace: 3, role: 'tireur', template: 'standard', qte: 3 }])

  function coutLigne(l) {
    const base = BUILDER.budget.cout_menace[String(l.menace)] || 0
    const role = BUILDER.roles[l.role]?.cout ?? 1
    const tpl = BUILDER.templates[l.template]?.cout ?? 1
    return Math.round(base * role * tpl * (Number(l.qte) || 0) * 100) / 100
  }

  const total = computed(
    () => Math.round(lignes.value.reduce((s, l) => s + coutLigne(l), 0) * 100) / 100
  )
  const ecart = computed(() => (budget.value > 0 ? (total.value - budget.value) / budget.value : 0))
  const verdict = computed(() => verdictRencontre(total.value, budget.value).texte)

  // Dernière ligne retirée, pour pouvoir l'annuler (oubliée dès qu'on ajoute une ligne)
  const retiree = ref(null)

  function ajouterLigne() {
    retiree.value = null
    lignes.value.push({ menace: 1, role: 'tireur', template: 'pietaille', qte: 1 })
  }
  function retirerLigne(i) {
    retiree.value = { ligne: lignes.value[i], i }
    lignes.value.splice(i, 1)
  }
  function annulerRetrait() {
    lignes.value.splice(retiree.value.i, 0, retiree.value.ligne)
    retiree.value = null
  }

  // Tirages
  const terrainTire = ref(null)
  const twistTire = ref(null)
</script>

<template>
  <section class="tab-pane">
    <!-- Budget -->
    <div class="grid-2 calc mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-primary">Outil MJ</span>
          <h3>Budget de rencontre</h3>
          <p class="text-sm">
            Le budget se calcule à partir du nombre de PJ, du rang du personnage, de la difficulté
            voulue et de la situation choisie.
          </p>

          <label class="text-xs">Nombre de PJ</label>
          <input
            v-model="nbPj"
            type="number"
            min="1"
            max="8"
            class="sub-box"
          />

          <label class="text-xs">Rang du personnage (le même pour tout le groupe)</label>
          <select
            v-model="rangId"
            class="sub-box"
          >
            <option
              v-for="r in BUILDER.budget.rangs"
              :key="r.id"
              :value="r.id"
            >
              {{ r.label }}
            </option>
          </select>

          <label class="text-xs">Difficulté</label>
          <select
            v-model="difficulteId"
            class="sub-box"
          >
            <option
              v-for="d in BUILDER.budget.difficultes"
              :key="d.id"
              :value="d.id"
            >
              {{ d.label }}
            </option>
          </select>
          <p class="text-sm">Victoire visée : environ {{ victoireVisee }} des combats.</p>

          <label class="text-xs">Usage de la Pression (module optionnel)</label>
          <select
            v-model="pressionId"
            class="sub-box"
          >
            <option
              v-for="u in BUILDER.budget.pression_usage"
              :key="u.id"
              :value="u.id"
            >
              {{ u.label }} (×{{ u.mult }})
            </option>
          </select>

          <label class="text-xs">Potions de soin du groupe</label>
          <select
            v-model="potionsId"
            class="sub-box"
          >
            <option
              v-for="u in BUILDER.budget.potions_usage"
              :key="u.id"
              :value="u.id"
            >
              {{ u.label }} (×{{ u.mult }})
            </option>
          </select>

          <label class="text-xs">Composition du groupe</label>
          <select
            v-model="groupeId"
            class="sub-box"
          >
            <option
              v-for="g in BUILDER.budget.composition_groupe"
              :key="g.id"
              :value="g.id"
            >
              {{ g.label }} (×{{ g.mult }})
            </option>
          </select>

          <label class="text-xs">Situation</label>
          <select
            v-model="sitrepId"
            class="sub-box"
          >
            <option
              v-for="s in SITREPS.sitreps"
              :key="s.id"
              :value="s.id"
            >
              {{ s.nom }}
            </option>
          </select>

          <p class="text-sm text-outline">
            Rangs M et H non calibrés. Le budget repose sur des simulations sans capacités ni soins,
            avec la PR plafonnée selon le rang : en jeu, il est juste à environ 15 % près.
          </p>
        </div>
      </div>

      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Budget de cette rencontre</span>
          <div class="sub-box flex-between">
            <span>Budget total</span>
            <strong class="text-primary">{{ budget }}</strong>
          </div>
          <p class="text-sm">
            = {{ nbPj }} PJ × {{ budgetParPj }} ({{ rang.label }}, {{ difficulte.label }}) ×
            {{ sitrep.modif_budget }} (situation, {{ sitrep.calibrage }}) ×
            {{ pressionUsage.mult }} (Pression) × {{ potionsUsage.mult }} (potions) ×
            {{ groupe.mult }} (groupe)
          </p>
          <span class="label text-secondary">Coût de la Menace</span>
          <div class="grid-2 text-xs">
            <div
              v-for="(c, n) in BUILDER.budget.cout_menace"
              :key="n"
              class="sub-box flex-between"
            >
              <span>Menace {{ n }}</span
              ><strong class="text-primary">{{ c }}</strong>
            </div>
          </div>
          <p class="text-sm">
            Le coût est multiplié par le rôle (Gros Dur ×0,9, Cogneur ×1,3, Cracheur ×0,95,
            Embrouilleur ×0,7, Dorloteur ×0,5) et par le modèle (Menu Fretin ×0,7, Vieux Routier
            ×1,15, Costaud ×2,2, Gros Bonnet ×3, Barbouillé ×1,25).
          </p>
        </div>
      </div>
    </div>

    <!-- Sitrep -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <span class="label text-primary">Situation de combat</span>
        <h3 data-no-index>{{ sitrep.nom }}</h3>
        <p class="text-sm">{{ sitrep.resume }}</p>

        <div class="grid-2 text-xs">
          <div class="sub-box"><strong>Objectif des PJ :</strong> {{ sitrep.objectif_pj }}</div>
          <div class="sub-box"><strong>Défaite :</strong> {{ sitrep.defaite }}</div>
          <div class="sub-box">
            <strong>Durée :</strong>
            {{ sitrep.duree_tours ? sitrep.duree_tours + ' tours' : "Jusqu'à l'objectif" }}
          </div>
          <div class="sub-box">
            <strong>Composition conseillée :</strong> {{ sitrep.composition_conseillee }}
          </div>
        </div>

        <span class="label text-secondary">Règles spéciales</span>
        <ul class="stack-y text-sm">
          <li
            v-for="r in sitrep.regles_speciales"
            :key="r.titre"
            class="sub-box"
          >
            <strong>{{ r.titre }} :</strong> {{ r.texte }}
          </li>
        </ul>

        <template v-if="sitrep.renforts.length">
          <span class="label text-secondary">Renforts (part du budget total)</span>
          <ul class="stack-y text-sm">
            <li
              v-for="r in sitrep.renforts"
              :key="r.tour"
              class="sub-box flex-between"
            >
              <span
                ><strong>Tour {{ r.tour }} :</strong> {{ r.texte }}</span
              >
              <strong class="text-primary">{{ points(r.part) }} pts</strong>
            </li>
          </ul>
        </template>

        <div class="sub-box text-sm">
          <strong class="text-error">Secrets du MJ :</strong> {{ sitrep.secrets_mj }}
        </div>
      </div>
    </div>

    <!-- Calculateur de rencontre -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <div class="flex-between">
          <span class="label text-primary">Composer la rencontre</span>
          <button
            class="btn btn-surface btn-sm"
            @click="ajouterLigne"
          >
            Ajouter une ligne
          </button>
        </div>

        <div
          v-for="(l, i) in lignes"
          :key="i"
          class="sub-box flex-between text-xs"
        >
          <select v-model="l.menace">
            <option
              v-for="n in 5"
              :key="n"
              :value="n"
            >
              Menace {{ n }}
            </option>
          </select>
          <select v-model="l.role">
            <option
              v-for="(r, id) in BUILDER.roles"
              :key="id"
              :value="id"
            >
              {{ r.nom }}
            </option>
          </select>
          <select v-model="l.template">
            <option
              v-for="(t, id) in BUILDER.templates"
              :key="id"
              :value="id"
            >
              {{ t.nom }}
            </option>
          </select>
          <input
            v-model="l.qte"
            type="number"
            min="0"
            max="20"
            style="width: 4rem"
          />
          <strong class="text-primary">{{ coutLigne(l) }}</strong>
          <button
            class="btn btn-surface btn-sm"
            @click="retirerLigne(i)"
          >
            Retirer
          </button>
        </div>

        <p
          class="retrait"
          aria-live="polite"
        >
          <template v-if="retiree">
            Ligne retirée.
            <button
              class="btn btn-surface btn-sm"
              @click="annulerRetrait"
            >
              Annuler
            </button>
          </template>
        </p>

        <div class="sub-box flex-between">
          <span>Coût total / budget</span>
          <strong class="text-primary">{{ total }} / {{ budget }}</strong>
        </div>
        <div class="sub-box text-sm">
          <strong>{{ verdict }}</strong>
          <span v-if="total > 0">
            ({{ ecart >= 0 ? '+' : '' }}{{ Math.round(ecart * 100) }} % par rapport au budget)</span
          >
        </div>
        <p class="text-sm text-outline">
          La difficulté monte très vite au-dessus du budget : au rang B, 3 monstres de Menace 3
          donnent environ 99 % de victoire, 4 monstres environ 65 %, 5 monstres moins de 10 %.
        </p>
      </div>
    </div>

    <!-- Terrain et coups du sort -->
    <div class="grid-2">
      <div class="card card-container card-low">
        <div class="stack-y">
          <div class="flex-between">
            <span class="label text-secondary">Condition de terrain (d6)</span>
            <button
              class="btn btn-surface btn-sm"
              @click="terrainTire = SITREPS.terrain[Math.floor(Math.random() * 6)]"
            >
              Lancer le d6
            </button>
          </div>
          <div
            v-if="terrainTire"
            class="sub-box text-xs"
          >
            <strong>{{ terrainTire.d6 }}. {{ terrainTire.titre }} :</strong> {{ terrainTire.texte }}
          </div>
          <ul class="stack-y text-sm">
            <li
              v-for="t in SITREPS.terrain"
              :key="t.d6"
              class="sub-box"
            >
              <strong>{{ t.d6 }}. {{ t.titre }} :</strong> {{ t.texte }}
            </li>
          </ul>
        </div>
      </div>

      <div class="card card-container card-low">
        <div class="stack-y">
          <div class="flex-between">
            <span class="label text-secondary">Coup du sort (d6)</span>
            <button
              class="btn btn-surface btn-sm"
              @click="twistTire = SITREPS.twists[Math.floor(Math.random() * 6)]"
            >
              Lancer le d6
            </button>
          </div>
          <p class="text-sm">À lancer au début des tours 3 et 5, ou quand le combat s'enlise.</p>
          <div
            v-if="twistTire"
            class="sub-box text-xs"
          >
            <strong>{{ twistTire.d6 }}. {{ twistTire.titre }} :</strong> {{ twistTire.texte }}
          </div>
          <ul class="stack-y text-sm">
            <li
              v-for="t in SITREPS.twists"
              :key="t.d6"
              class="sub-box"
            >
              <strong>{{ t.d6 }}. {{ t.titre }} :</strong> {{ t.texte }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
  /* Zone d'annulation : vide (hauteur nulle) tant qu'aucune ligne n'a été retirée */
  .retrait {
    display: flex;
    align-items: center;
    gap: var(--spacing-3);
    margin: 0;
    color: var(--text-secondary);
  }
</style>
