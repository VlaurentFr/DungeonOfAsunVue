<script setup>
  import { ListeDeroulante } from '@/shared/ui'
  import { ref, computed } from 'vue'
  import BUILDER from '@/data/rules/monsterBuilder.json'
  import { useRouter } from 'vue-router'
  import { buildMonster } from '@/entities/monstre'
  import { useSeance } from '@/entities/seance'
  import { Button } from '@/shared/ui/button'
  import { Input } from '@/shared/ui/input'

  const nom = ref('')
  const menace = ref(3)
  const role = ref('frappeur')
  const template = ref('standard')

  const monstre = computed(() =>
    buildMonster({
      nom: nom.value,
      menace: Number(menace.value),
      role: role.value,
      template: template.value
    })
  )

  const auto = computed(() => monstre.value.seuil >= 20)

  // Le monstre rejoint la rencontre de la séance comme ligne sur mesure
  const { reglages } = useSeance()
  const router = useRouter()
  function ajouterALaRencontre() {
    reglages.rencontre.value.surMesure.push({
      nom: nom.value.trim(),
      menace: Number(menace.value),
      role: role.value,
      template: template.value,
      qte: 1
    })
    router.push({ query: { outil: 'rencontre' } })
  }
</script>

<template>
  <section class="tab-pane">
    <div class="grid-2 mb-6">
      <!-- Choix -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <h3>Créer un monstre : Menace × Rôle × Modèle</h3>
          <p class="text-sm">
            Choisis une Menace, un Rôle et un Modèle : les statistiques se calculent seules. Cet
            outil sert aux créatures originales. Les monstres convertis de D&amp;D gardent leurs
            propres règles de conversion.
          </p>

          <label class="champ-saisie">
            <span>Nom (facultatif)</span>
            <Input
              v-model="nom"
              type="text"
              placeholder="Ex. : Rôdeur des galeries"
            />
          </label>

          <label class="champ-saisie">
            <span>Menace</span>
            <ListeDeroulante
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
            </ListeDeroulante>
          </label>

          <label class="champ-saisie">
            <span>Rôle</span>
            <ListeDeroulante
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
            </ListeDeroulante>
          </label>

          <label class="champ-saisie">
            <span>Modèle</span>
            <ListeDeroulante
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
            </ListeDeroulante>
          </label>
        </div>
      </div>

      <!-- Résultat -->
      <div class="card card-container card-low">
        <div class="stack-y">
          <span class="label text-secondary">Résultat</span>
          <h3 data-no-index>{{ monstre.nom || 'Bestiole sans nom' }}</h3>
          <p class="text-sm">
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
          <Button
            type="button"
            variant="secondary"
            @click="ajouterALaRencontre"
          >
            Ajouter à la rencontre
          </Button>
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
  </section>
</template>
