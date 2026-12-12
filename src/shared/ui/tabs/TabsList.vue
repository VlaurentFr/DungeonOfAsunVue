<script setup lang="ts">
  import type { TabsListProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { TabsList } from 'reka-ui'

  const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>()

  const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <TabsList
    data-slot="tabs-list"
    v-bind="delegatedProps"
    :class="
      cn(
        'tw:flex tw:gap-2 tw:overflow-x-auto tw:border-b tw:border-border tw:[scrollbar-width:none]',
        props.class
      )
    "
  >
    <slot />
  </TabsList>
</template>
