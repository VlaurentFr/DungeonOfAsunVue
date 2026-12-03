<script setup lang="ts">
  import { RouterLink } from 'vue-router'

  // Grand bouton à pointes (styles .btn-grand dans app/styles/components.css).
  // Lien si « to » est fourni, bouton sinon ; disabled, @click et classes passent tels quels.
  withDefaults(
    defineProps<{ to?: string; variante?: 'primaire' | 'secondaire'; large?: boolean }>(),
    { to: undefined, variante: 'primaire', large: false }
  )
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    class="btn-grand"
    :class="[variante, { large }]"
    ><span
      class="losange"
      aria-hidden="true"
    ></span
    ><slot /><span
      class="losange"
      aria-hidden="true"
    ></span
  ></component>
</template>
