<script setup lang="ts">
  import type { SelectTriggerProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { ChevronDown } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { SelectIcon, SelectTrigger, useForwardProps } from 'reka-ui'

  const props = withDefaults(
    defineProps<
      SelectTriggerProps & { class?: HTMLAttributes['class']; size?: 'sm' | 'default' }
    >(),
    { size: 'default' }
  )

  const delegatedProps = reactiveOmit(props, 'class', 'size')
  const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <SelectTrigger
    data-slot="select-trigger"
    :data-size="size"
    v-bind="forwardedProps"
    :class="
      cn(
        `tw:flex tw:w-fit tw:min-w-0 tw:min-h-11 tw:items-center tw:justify-between tw:gap-2 tw:px-3 tw:py-2 tw:rounded-(--input-radius) tw:border tw:border-(--input-border) tw:bg-(--input-bg) tw:text-(--input-text) tw:text-left tw:cursor-pointer tw:hover:border-(--input-border-hover) tw:data-[placeholder]:text-(--input-placeholder) tw:disabled:cursor-not-allowed tw:disabled:opacity-50 tw:*:data-[slot=select-value]:truncate tw:*:data-[slot=select-value]:min-w-0 tw:[&_svg]:pointer-events-none tw:[&_svg]:shrink-0`,
        props.class
      )
    "
  >
    <slot />
    <SelectIcon as-child>
      <ChevronDown class="tw:size-4 tw:opacity-50" />
    </SelectIcon>
  </SelectTrigger>
</template>
