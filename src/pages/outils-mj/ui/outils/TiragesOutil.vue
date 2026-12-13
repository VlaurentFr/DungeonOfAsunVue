<script setup lang="ts">
  // En jeu : les deux d6 de la séance, et le rappel des règles spéciales de la situation choisie
  import { ref } from 'vue'
  import SITREPS from '@/data/rules/sitreps.json'
  import { useRencontreSeance } from '../../model/rencontre'
  import { Button } from '@/shared/ui/button'

  const { sitrep } = useRencontreSeance()

  const terrainTire = ref<(typeof SITREPS.terrain)[number] | null>(null)
  const twistTire = ref<(typeof SITREPS.twists)[number] | null>(null)
  const d6 = <T,>(table: T[]) => table[Math.floor(Math.random() * table.length)]
</script>

<template>
  <section class="tab-pane">
    <div class="card card-container card-low mb-6">
      <div class="stack-y">
        <template v-if="sitrep">
          <span class="label text-primary">Règles spéciales : {{ sitrep.nom }}</span>
          <ul class="stack-y text-sm">
            <li
              v-for="r in sitrep.regles_speciales"
              :key="r.titre"
              class="sub-box"
            >
              <strong>{{ r.titre }} :</strong> {{ r.texte }}
            </li>
          </ul>
        </template>
        <p
          v-else
          class="text-sm"
        >
          Aucune situation : un combat ordinaire, sans règle spéciale.
          <RouterLink :to="{ query: { outil: 'situation' } }">Choisir une situation</RouterLink>
        </p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card card-container card-low">
        <div class="stack-y">
          <div class="flex-between">
            <span class="label text-secondary">Condition de terrain (d6)</span>
            <Button
              variant="secondary"
              size="sm"
              @click="terrainTire = d6(SITREPS.terrain)"
            >
              Lancer le d6
            </Button>
          </div>
          <div
            v-if="terrainTire"
            class="sub-box text-sm"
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
            <Button
              variant="secondary"
              size="sm"
              @click="twistTire = d6(SITREPS.twists)"
            >
              Lancer le d6
            </Button>
          </div>
          <p class="text-sm">À lancer au début des tours 3 et 5, ou quand le combat s'enlise.</p>
          <div
            v-if="twistTire"
            class="sub-box text-sm"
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
