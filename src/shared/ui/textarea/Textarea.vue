<script setup lang="ts">
  // Zone de texte de la charte : même habillage que Input, redimensionnable en hauteur
  import type { HTMLAttributes } from 'vue'
  import { cn } from '@/shared/lib/utils'

  const props = defineProps<{ class?: HTMLAttributes['class'] }>()
  const model = defineModel<string>()
</script>

<template>
  <textarea
    v-model="model"
    data-slot="textarea"
    :class="
      cn(
        'tw:w-full tw:min-h-11 tw:px-3 tw:py-2 tw:rounded-(--input-radius) tw:border tw:border-(--input-border) tw:bg-(--input-bg) tw:text-(--input-text) tw:text-base tw:resize-y tw:placeholder:text-(--input-placeholder) tw:hover:border-(--input-border-hover)',
        props.class
      )
    "
  />
</template>
