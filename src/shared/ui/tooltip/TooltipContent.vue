<script setup lang="ts">
  import type { TooltipContentEmits, TooltipContentProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { TooltipContent, TooltipPortal, useForwardPropsEmits } from 'reka-ui'

  defineOptions({
    inheritAttrs: false
  })

  const props = withDefaults(
    defineProps<TooltipContentProps & { class?: HTMLAttributes['class'] }>(),
    {
      sideOffset: 4
    }
  )

  const emits = defineEmits<TooltipContentEmits>()

  const delegatedProps = reactiveOmit(props, 'class')
  const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <TooltipPortal>
    <TooltipContent
      data-slot="tooltip-content"
      v-bind="{ ...forwarded, ...$attrs }"
      :class="
        cn(
          'tw:bg-(--bg-surface-container-high) tw:text-(--text-primary) tw:border tw:border-(--border-default) tw:shadow-lg tw:animate-in tw:fade-in-0 tw:data-[state=closed]:animate-out tw:data-[state=closed]:fade-out-0 tw:motion-reduce:animate-none tw:z-[1600] tw:w-fit tw:max-w-64 tw:rounded-sm tw:px-3 tw:py-1.5 tw:text-xs tw:text-balance',
          props.class
        )
      "
    >
      <slot />
    </TooltipContent>
  </TooltipPortal>
</template>
