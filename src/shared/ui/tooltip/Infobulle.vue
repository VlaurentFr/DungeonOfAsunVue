<script setup lang="ts">
  // Infobulle au survol et au focus : enveloppe un seul élément interactif (bouton, lien).
  // Le texte complète le nom accessible de l'élément, il ne le remplace pas.
  import Tooltip from './Tooltip.vue'
  import TooltipContent from './TooltipContent.vue'
  import TooltipTrigger from './TooltipTrigger.vue'

  defineProps<{ texte: string }>()
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child><slot /></TooltipTrigger>
    <TooltipContent>{{ texte }}</TooltipContent>
  </Tooltip>
</template>
