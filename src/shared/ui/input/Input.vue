<script setup lang="ts">
  // Champ de saisie de la charte ; v-model se comporte comme sur un champ natif :
  // .number, .trim, et conversion en nombre pour type="number"
  import { useAttrs, type HTMLAttributes } from 'vue'
  import { cn } from '@/shared/lib/utils'

  const props = defineProps<{ class?: HTMLAttributes['class'] }>()
  const attrs = useAttrs()
  const [model, modificateurs] = defineModel<string | number>({
    set(v) {
      if (typeof v !== 'string') return v
      if (modificateurs.trim) v = v.trim()
      if (modificateurs.number || attrs.type === 'number') {
        const n = parseFloat(v)
        return isNaN(n) ? v : n
      }
      return v
    }
  })
</script>

<template>
  <input
    v-model="model"
    data-slot="input"
    :class="
      cn(
        'tw:w-full tw:min-w-0 tw:min-h-11 tw:px-3 tw:py-2 tw:rounded-(--input-radius) tw:border tw:border-(--input-border) tw:bg-(--input-bg) tw:text-(--input-text) tw:text-base tw:placeholder:text-(--input-placeholder) tw:hover:border-(--input-border-hover)',
        props.class
      )
    "
  />
</template>
