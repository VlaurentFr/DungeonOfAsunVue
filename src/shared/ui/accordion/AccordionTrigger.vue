<script setup lang="ts">
  import type { AccordionTriggerProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { ChevronDown } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { AccordionHeader, AccordionTrigger } from 'reka-ui'

  // headerAs : niveau du titre qui enveloppe le bouton (h3 par défaut)
  const props = defineProps<
    AccordionTriggerProps & { class?: HTMLAttributes['class']; headerAs?: string }
  >()

  const delegatedProps = reactiveOmit(props, 'class', 'headerAs')
</script>

<template>
  <AccordionHeader
    :as="headerAs ?? 'h3'"
    class="tw:m-0 tw:flex tw:[font:inherit] tw:text-inherit"
  >
    <AccordionTrigger
      data-slot="accordion-trigger"
      v-bind="delegatedProps"
      :class="
        cn(
          'tw:flex tw:flex-1 tw:items-center tw:border-0 tw:bg-transparent tw:p-0 tw:[font:inherit] tw:text-inherit tw:justify-between tw:gap-3 tw:text-left tw:cursor-pointer tw:disabled:pointer-events-none tw:disabled:opacity-50 tw:[&[data-state=open]>svg]:rotate-180',
          props.class
        )
      "
    >
      <slot />
      <slot name="icon">
        <ChevronDown
          class="tw:text-muted-foreground tw:pointer-events-none tw:size-4 tw:shrink-0 tw:transition-transform tw:duration-200"
        />
      </slot>
    </AccordionTrigger>
  </AccordionHeader>
</template>
