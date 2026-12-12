<script setup lang="ts">
  import type { TabsTriggerProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { TabsTrigger, useForwardProps } from 'reka-ui'

  const props = defineProps<TabsTriggerProps & { class?: HTMLAttributes['class'] }>()

  const delegatedProps = reactiveOmit(props, 'class')

  const forwardedProps = useForwardProps(delegatedProps)
</script>

<template>
  <TabsTrigger
    data-slot="tabs-trigger"
    :class="
      cn(
        'tw:inline-flex tw:flex-none tw:items-center tw:gap-1.5 tw:min-h-11 tw:px-4 tw:py-2 tw:whitespace-nowrap tw:text-muted-foreground tw:cursor-pointer tw:hover:text-foreground tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:data-[state=active]:text-foreground tw:data-[state=active]:font-semibold tw:data-[state=active]:shadow-[inset_0_-2px_0_var(--color-secondary)] tw:[&_svg]:shrink-0',
        props.class
      )
    "
    v-bind="forwardedProps"
  >
    <slot />
  </TabsTrigger>
</template>
