<script setup lang="ts">
  import type { NumberFieldDecrementProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { Minus } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { NumberFieldDecrement, useForwardProps } from 'reka-ui'

  const props = defineProps<NumberFieldDecrementProps & { class?: HTMLAttributes['class'] }>()

  const delegatedProps = reactiveOmit(props, 'class')

  const forwarded = useForwardProps(delegatedProps)
</script>

<template>
  <NumberFieldDecrement
    data-slot="decrement"
    v-bind="forwarded"
    :class="
      cn(
        'tw:inline-grid tw:place-items-center tw:size-11 tw:shrink-0 tw:rounded-sm tw:border tw:border-(--border-default) tw:text-(--text-primary) tw:cursor-pointer tw:hover:bg-(--state-hover-overlay) tw:disabled:cursor-not-allowed tw:disabled:opacity-40 tw:disabled:hover:bg-transparent',
        props.class
      )
    "
  >
    <slot>
      <Minus class="tw:h-4 tw:w-4" />
    </slot>
  </NumberFieldDecrement>
</template>
