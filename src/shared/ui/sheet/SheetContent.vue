<script setup lang="ts">
  import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { X } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { DialogClose, DialogContent, DialogPortal, useForwardPropsEmits } from 'reka-ui'
  import SheetOverlay from './SheetOverlay.vue'

  interface SheetContentProps extends DialogContentProps {
    class?: HTMLAttributes['class']
    side?: 'top' | 'right' | 'bottom' | 'left'
  }

  defineOptions({
    inheritAttrs: false
  })

  const props = withDefaults(defineProps<SheetContentProps>(), {
    side: 'right'
  })
  const emits = defineEmits<DialogContentEmits>()

  const delegatedProps = reactiveOmit(props, 'class', 'side')

  const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <DialogPortal>
    <SheetOverlay />
    <DialogContent
      data-slot="sheet-content"
      :class="
        cn(
          'tw:bg-(--bg-surface-container-high) tw:text-foreground tw:border-(--border-default) tw:data-[state=open]:animate-in tw:data-[state=closed]:animate-out tw:fixed tw:z-[1500] tw:flex tw:flex-col tw:gap-4 tw:overflow-y-auto tw:shadow-xl tw:transition tw:ease-in-out tw:data-[state=closed]:duration-200 tw:data-[state=open]:duration-300',
          side === 'right' &&
            'tw:data-[state=closed]:slide-out-to-right tw:data-[state=open]:slide-in-from-right tw:inset-y-0 tw:right-0 tw:h-full tw:w-3/4 tw:border-l tw:sm:max-w-sm',
          side === 'left' &&
            'tw:data-[state=closed]:slide-out-to-left tw:data-[state=open]:slide-in-from-left tw:inset-y-0 tw:left-0 tw:h-full tw:w-3/4 tw:border-r tw:sm:max-w-sm',
          side === 'top' &&
            'tw:data-[state=closed]:slide-out-to-top tw:data-[state=open]:slide-in-from-top tw:inset-x-0 tw:top-0 tw:h-auto tw:border-b',
          side === 'bottom' &&
            'tw:data-[state=closed]:slide-out-to-bottom tw:data-[state=open]:slide-in-from-bottom tw:inset-x-0 tw:bottom-0 tw:h-auto tw:border-t',
          props.class
        )
      "
      v-bind="{ ...$attrs, ...forwarded }"
    >
      <slot />

      <DialogClose
        data-slot="sheet-close"
        class="tw:absolute tw:top-2 tw:right-2 tw:grid tw:size-11 tw:place-items-center tw:rounded-sm tw:text-muted-foreground tw:hover:bg-(--state-hover-overlay) tw:hover:text-foreground"
      >
        <X class="tw:size-5" />
        <span class="tw:sr-only">Fermer</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
