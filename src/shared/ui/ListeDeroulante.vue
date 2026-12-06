<script setup lang="ts">
  // Liste déroulante personnalisable (appearance: base-select, styles dans app/styles/tokens.css).
  // Le <button> et <selectedcontent> donnent la main sur l'affichage du choix (ellipse).
  // S'utilise comme un <select> : v-model (et .number), options dans le slot, attributs transmis.
  import { computed } from 'vue'

  const props = defineProps<{ modelValue?: unknown; modelModifiers?: { number?: boolean } }>()
  const emit = defineEmits<{ 'update:modelValue': [valeur: unknown] }>()

  const model = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', props.modelModifiers?.number ? Number(v) : v)
  })
</script>

<template>
  <select v-model="model">
    <button>
      <selectedcontent></selectedcontent>
    </button>
    <slot />
  </select>
</template>
