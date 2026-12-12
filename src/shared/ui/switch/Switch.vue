<script setup lang="ts">
  import type { SwitchRootEmits, SwitchRootProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { SwitchRoot, SwitchThumb, useForwardPropsEmits } from 'reka-ui'

  const props = defineProps<SwitchRootProps & { class?: HTMLAttributes['class'] }>()

  const emits = defineEmits<SwitchRootEmits>()

  const delegatedProps = reactiveOmit(props, 'class')

  const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <SwitchRoot
    v-slot="slotProps"
    data-slot="switch"
    v-bind="forwarded"
    :class="
      cn(
        'tw:peer tw:inline-flex tw:h-6 tw:w-11 tw:shrink-0 tw:items-center tw:rounded-full tw:border tw:p-0.5 tw:cursor-pointer tw:data-[state=unchecked]:bg-(--input-bg) tw:data-[state=unchecked]:border-(--input-border) tw:hover:data-[state=unchecked]:border-(--input-border-hover) tw:data-[state=checked]:bg-(--color-secondary) tw:data-[state=checked]:border-(--color-secondary) tw:disabled:cursor-not-allowed tw:disabled:opacity-50',
        props.class
      )
    "
  >
    <SwitchThumb
      data-slot="switch-thumb"
      :class="
        cn(
          'tw:pointer-events-none tw:block tw:size-[1.125rem] tw:rounded-full tw:bg-(--text-secondary) tw:transition-transform tw:data-[state=checked]:translate-x-5 tw:data-[state=checked]:bg-(--text-primary) tw:data-[state=unchecked]:translate-x-0'
        )
      "
    >
      <slot
        name="thumb"
        v-bind="slotProps"
      />
    </SwitchThumb>
  </SwitchRoot>
</template>
