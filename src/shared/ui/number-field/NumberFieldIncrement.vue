<script setup lang="ts">
  import type { NumberFieldIncrementProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { Plus } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { NumberFieldIncrement, useForwardProps } from 'reka-ui'

  const props = defineProps<NumberFieldIncrementProps & { class?: HTMLAttributes['class'] }>()

  const delegatedProps = reactiveOmit(props, 'class')

  const forwarded = useForwardProps(delegatedProps)
</script>

<template>
  <NumberFieldIncrement
    data-slot="increment"
    v-bind="forwarded"
    :class="
      cn(
        'tw:inline-grid tw:place-items-center tw:size-11 tw:shrink-0 tw:rounded-sm tw:border tw:border-(--border-default) tw:text-(--text-primary) tw:cursor-pointer tw:hover:bg-(--state-hover-overlay) tw:disabled:cursor-not-allowed tw:disabled:opacity-40 tw:disabled:hover:bg-transparent',
        props.class
      )
    "
  >
    <slot>
      <Plus class="tw:h-4 tw:w-4" />
    </slot>
  </NumberFieldIncrement>
</template>
