<script setup lang="ts">
  import type { SelectLabelProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { cn } from '@/shared/lib/utils'
  import { SelectLabel } from 'reka-ui'

  const props = defineProps<SelectLabelProps & { class?: HTMLAttributes['class'] }>()
</script>

<template>
  <SelectLabel
    data-slot="select-label"
    :class="cn('tw:px-2 tw:py-1.5 tw:text-center tw:text-xs tw:text-muted-foreground', props.class)"
  >
    <slot />
  </SelectLabel>
</template>
