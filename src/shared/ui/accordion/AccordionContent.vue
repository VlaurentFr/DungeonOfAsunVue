<script setup lang="ts">
  import type { AccordionContentProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { AccordionContent } from 'reka-ui'

  const props = defineProps<AccordionContentProps & { class?: HTMLAttributes['class'] }>()

  const delegatedProps = reactiveOmit(props, 'class')
</script>

<template>
  <AccordionContent
    data-slot="accordion-content"
    v-bind="delegatedProps"
    class="tw:data-[state=closed]:animate-accordion-up tw:data-[state=open]:animate-accordion-down tw:overflow-hidden tw:motion-reduce:animate-none"
  >
    <div :class="cn(props.class)">
      <slot />
    </div>
  </AccordionContent>
</template>
