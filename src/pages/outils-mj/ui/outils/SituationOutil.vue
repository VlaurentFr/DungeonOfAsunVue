<script setup lang="ts">
  import { ListeDeroulante } from '@/shared/ui'
  // Situation de combat de la séance : elle se choisit avant la rencontre, car elle fixe le budget
  import SITREPS from '@/data/rules/sitreps.json'
  import { useRencontreSeance } from '../../model/rencontre'

  const { reglages: s, sitrep, budget } = useRencontreSeance()

  const points = (part: number) => Math.round(part * budget.value * 10) / 10
</script>

<template>
  <section class="tab-pane">
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <label class="champ-saisie">
          <span>Situation de la séance</span>
          <ListeDeroulante
            id="situation-seance"
            v-model="s.sitrepId.value"
            class="sub-box"
          >
            <option value="">Aucune : un combat ordinaire (×1)</option>
            <option
              v-for="x in SITREPS.sitreps"
              :key="x.id"
              :value="x.id"
            >
              {{ x.nom }} (×{{ x.modif_budget }})
            </option>
          </ListeDeroulante>
        </label>
        <div class="sub-box flex-between">
          <span>Budget de la rencontre</span>
          <strong class="text-primary">{{ budget }}</strong>
        </div>
        <p
          v-if="sitrep"
          class="text-sm"
        >
          Le budget est multiplié par {{ sitrep.modif_budget }} pour cette situation.
        </p>
      </div>
    </div>

    <template v-if="sitrep">
      <!-- Situation -->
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
    </template>
  </section>
</template>
