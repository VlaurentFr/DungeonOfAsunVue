<script setup>
  import { ref, computed } from 'vue'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import { buildMonster, buildMonsterJson } from '@/composables/useMonsterBuilder.js'

  const nom = ref('')
  const menace = ref(3)
  const role = ref('frappeur')
  const template = ref('standard')
  const copie = ref(false)

  const monstre = computed(() =>
    buildMonster({
      nom: nom.value,
      menace: Number(menace.value),
      role: role.value,
      template: template.value
    })
  )

  // const jsonSquelette = computed(() => JSON.stringify(buildMonsterJson(monstre.value), null, 2))

  const auto = computed(() => monstre.value.seuil >= 20)

  // async function copierJson() {
  //   try {
  //     await navigator.clipboard.writeText(jsonSquelette.value)
  //     copie.value = true
  //     setTimeout(() => (copie.value = false), 2000)
  //   } catch (e) {
  //     copie.value = false
  //   }
  // }
</script>

<template>
  <section class="tab-pane">
    <div class="grid-2 mb-6">
      <!-- Choix -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-primary">Outil MJ</span>
          <h3>Créer un monstre : Menace × Rôle × Template</h3>
          <p class="text-sm">
            Choisis une Menace, un Rôle et un Template : les statistiques se calculent seules. Cet
            outil sert aux créatures originales. Les monstres convertis de D&amp;D gardent leurs
            propres règles de conversion.
          </p>

          <label class="text-xs">Nom (facultatif)</label>
          <input
            v-model="nom"
            type="text"
            class="sub-box"
            placeholder="Ex. : Rôdeur des galeries"
          />

          <label class="text-xs">Menace</label>
          <select
            v-model="menace"
            class="sub-box"
          >
            <option
              v-for="n in 5"
              :key="n"
              :value="n"
            >
              Menace {{ n }}
            </option>
          </select>

          <label class="text-xs">Rôle</label>
          <select
            v-model="role"
            class="sub-box"
          >
            <option
              v-for="(r, id) in BUILDER.roles"
              :key="id"
              :value="id"
            >
              {{ r.nom }} (×{{ r.cout }}) — {{ r.description }}
            </option>
          </select>

          <label class="text-xs">Template</label>
          <select
            v-model="template"
            class="sub-box"
          >
            <option
              v-for="(t, id) in BUILDER.templates"
              :key="id"
              :value="id"
            >
              {{ t.nom }} (×{{ t.cout }}) — {{ t.description }}
            </option>
          </select>
        </div>
      </div>

      <!-- Résultat -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Résultat</span>
          <h3>{{ monstre.nom || 'Bestiole sans nom' }}</h3>
          <p class="text-xs">
            {{ monstre.roleNom }} · {{ monstre.templateNom }} · Menace {{ monstre.menace }}
          </p>

          <div class="grid-2 text-xs">
            <div class="sub-box flex-between">
              <span>PV</span><strong class="text-primary">{{ monstre.pv }}</strong>
            </div>
            <div class="sub-box flex-between">
              <span>Bonus d'attaque</span><strong class="text-primary">+{{ monstre.bonus }}</strong>
            </div>
            <div class="sub-box flex-between">
              <span>Dégâts</span>
              <strong class="text-primary"
                >{{ monstre.degats }} (moy. {{ monstre.degatsMoyens }})</strong
              >
            </div>
            <div class="sub-box flex-between">
              <span>Touche du MJ</span>
              <strong class="text-primary">
                {{ auto ? 'automatique' : 'd20 ≤ ' + monstre.seuil }}
              </strong>
            </div>
            <div class="sub-box flex-between">
              <span>DEX</span>
              <strong class="text-primary">
                {{ monstre.agi }}
                ({{
                  monstre.malusJoueur === 0 ? 'aucun malus' : monstre.malusJoueur + ' pour toucher'
                }})
              </strong>
            </div>
            <div class="sub-box flex-between">
              <span>FOR / INT / SAG</span>
              <strong class="text-primary">
                {{ monstre.attributs.for }} / {{ monstre.attributs.int }} /
                {{ monstre.attributs.cha }}
              </strong>
            </div>
            <div class="sub-box flex-between">
              <span>Coût de rencontre</span>
              <strong class="text-primary">{{ monstre.cout }}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Capacités générées -->
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <span class="label text-primary">Capacités générées</span>
        <ul class="stack-y text-sm">
          <li
            v-for="c in monstre.capacites"
            :key="c.title"
            class="sub-box"
          >
            <strong class="block">{{ c.headline }} — {{ c.title }}</strong>
            <span>{{ c.content }}</span>
          </li>
        </ul>
      </div>
    </div>

    <!-- Tables de référence -->
    <div class="grid-2 mb-6">
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Base par Menace</span>
          <div class="table-responsive">
            <table class="data-table text-xs">
              <thead>
                <tr>
                  <th>Menace</th>
                  <th>PV</th>
                  <th>Bonus</th>
                  <th>Dégâts moy.</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(b, n) in BUILDER.menace"
                  :key="n"
                >
                  <td class="font-bold text-primary">{{ n }}</td>
                  <td>{{ b.pv }}</td>
                  <td>+{{ b.bonus }}</td>
                  <td>{{ b.degats }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Rappels du bestiaire</span>
          <ul class="stack-y text-xs">
            <li class="sub-box">
              <strong>Pas de PR :</strong> les créatures n'ont ni maîtrise ni PR, leur solidité est
              dans leurs PV.
            </li>
            <li class="sub-box">
              <strong>Touche du MJ :</strong> d20 ≤ bonus d'attaque + 10 (20 ou plus = automatique).
              Le bonus généré est plafonné à +{{ BUILDER.plafonds.bonus_attaque_max }}.
            </li>
            <li class="sub-box">
              <strong>Malus du joueur pour toucher :</strong> DEX du monstre 1-5 aucun, 6-8 : −2,
              9-10 : −4.
            </li>
            <li class="sub-box">
              <strong>Coût de rencontre :</strong> coût de la Menace (1, 2, 5, 10, 25 pour les
              Menaces 1 à 5) × facteur du rôle (Gros Dur ×0,9, Cogneur ×1,3, Cracheur ×0,95,
              Embrouilleur ×0,7, Dorloteur ×0,5) × facteur du template (Menu Fretin ×0,7, Vieux
              Routier ×1,15, Costaud ×2,2, Gros Bonnet ×3, Barbouillé ×1,25). Les capacités des
              rôles ne sont pas comptées dans ces facteurs. Le budget se calcule dans l'onglet «
              Situations de combat ».
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Export -->
    <!-- <div class="card card-container card-low">
      <div class="stack-y">
        <div class="flex-between">
          <span class="label text-primary">Squelette de fiche (JSON)</span>
          <button
            class="btn btn-surface btn-sm"
            @click="copierJson"
          >
            {{ copie ? 'Copié !' : 'Copier le JSON' }}
          </button>
        </div>
        <p class="text-xs">
          À coller dans <code>data/articles/monstre/article_N.json</code>, puis à compléter
          (famille, habitat, texte, butin) et à ajouter à <code>articles_index.json</code>.
        </p>
        <pre class="text-xs">{{ jsonSquelette }}</pre>
      </div>
    </div> -->
  </section>
</template>
