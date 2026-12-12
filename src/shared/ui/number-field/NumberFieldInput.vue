<script setup lang="ts">
  import type { HTMLAttributes } from 'vue'
  import { cn } from '@/shared/lib/utils'
  import { NumberFieldInput } from 'reka-ui'

  const props = defineProps<{
    class?: HTMLAttributes['class']
  }>()
</script>

<template>
  <NumberFieldInput
    data-slot="input"
    :class="
      cn(
        'tw:w-[4ch] tw:min-h-11 tw:bg-transparent tw:text-center tw:text-inherit tw:tabular-nums tw:disabled:cursor-not-allowed tw:disabled:opacity-50',
        props.class
      )
    "
  />
</template>
