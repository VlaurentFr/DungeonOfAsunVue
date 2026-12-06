<script setup lang="ts">
  import { RouterLink } from 'vue-router'

  // Grand bouton à pointes (styles .btn-grand dans app/styles/components.css).
  // Lien si « to » est fourni, bouton sinon ; disabled, @click et classes passent tels quels.
  // ornement : fil et nœud des deux côtés (défaut), ou d'un seul ; le côté nu ne réserve pas
  // la place du fil, pour accoler deux boutons reliés par un fil (accueil) ; aucun : l'étiquette seule.
  withDefaults(
    defineProps<{
      to?: string
      variante?: 'primaire' | 'secondaire'
      large?: boolean
      ornement?: 'deux' | 'gauche' | 'droite' | 'aucun'
    }>(),
    { to: undefined, variante: 'primaire', large: false, ornement: 'deux' }
  )
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    class="btn-grand"
    :class="[
      variante,
      {
        large,
        'orn-gauche': ornement === 'gauche',
        'orn-droite': ornement === 'droite',
        'orn-aucun': ornement === 'aucun'
      }
    ]"
    ><span
      v-if="ornement === 'deux' || ornement === 'gauche'"
      class="losange gauche"
      aria-hidden="true"
    ></span
    ><slot /><span
      v-if="ornement === 'deux' || ornement === 'droite'"
      class="losange droite"
      aria-hidden="true"
    ></span
  ></component>
</template>
