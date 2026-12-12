<script setup lang="ts">
  import type { SelectContentEmits, SelectContentProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { SelectContent, SelectPortal, SelectViewport, useForwardPropsEmits } from 'reka-ui'
  import { SelectScrollDownButton, SelectScrollUpButton } from '.'

  defineOptions({
    inheritAttrs: false
  })

  const props = withDefaults(
    defineProps<SelectContentProps & { class?: HTMLAttributes['class'] }>(),
    {
      position: 'popper'
    }
  )
  const emits = defineEmits<SelectContentEmits>()

  const delegatedProps = reactiveOmit(props, 'class')

  const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <SelectPortal>
    <SelectContent
      data-slot="select-content"
      v-bind="{ ...$attrs, ...forwarded }"
      :class="
        cn(
          'tw:bg-(--bg-surface-container-low) tw:text-foreground tw:border-(--border-interactive) tw:relative tw:z-[1600] tw:max-h-(--reka-select-content-available-height) tw:max-w-(--reka-select-content-available-width) tw:min-w-[8rem] tw:overflow-x-hidden tw:overflow-y-auto tw:rounded-md tw:border tw:shadow-md',
          position === 'popper' &&
            'tw:data-[side=bottom]:translate-y-1 tw:data-[side=left]:-translate-x-1 tw:data-[side=right]:translate-x-1 tw:data-[side=top]:-translate-y-1',
          props.class
        )
      "
    >
      <SelectScrollUpButton />
      <SelectViewport
        :class="
          cn(
            'tw:p-1',
            position === 'popper' &&
              'tw:h-(--reka-select-trigger-height) tw:w-full tw:min-w-(--reka-select-trigger-width) tw:scroll-my-1'
          )
        "
      >
        <slot />
      </SelectViewport>
      <SelectScrollDownButton />
    </SelectContent>
  </SelectPortal>
</template>
