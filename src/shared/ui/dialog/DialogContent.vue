<script setup lang="ts">
  import type { DialogContentEmits, DialogContentProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { X } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { DialogClose, DialogContent, DialogPortal, useForwardPropsEmits } from 'reka-ui'
  import DialogOverlay from './DialogOverlay.vue'

  defineOptions({
    inheritAttrs: false
  })

  const props = withDefaults(
    defineProps<
      DialogContentProps & { class?: HTMLAttributes['class']; showCloseButton?: boolean }
    >(),
    {
      showCloseButton: true
    }
  )
  const emits = defineEmits<DialogContentEmits>()

  const delegatedProps = reactiveOmit(props, 'class')

  const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <DialogPortal>
    <DialogOverlay />
    <DialogContent
      data-slot="dialog-content"
      v-bind="{ ...$attrs, ...forwarded }"
      :class="
        cn(
          'tw:bg-(--card-bg) tw:text-foreground tw:data-[state=open]:animate-in tw:data-[state=closed]:animate-out tw:data-[state=closed]:fade-out-0 tw:data-[state=open]:fade-in-0 tw:data-[state=closed]:zoom-out-95 tw:data-[state=open]:zoom-in-95 tw:fixed tw:top-[12vh] tw:left-[50%] tw:z-[1500] tw:grid tw:max-h-[80vh] tw:w-full tw:max-w-[calc(100%-2rem)] tw:translate-x-[-50%] tw:gap-4 tw:overflow-y-auto tw:rounded-(--card-radius) tw:border tw:border-(--card-border) tw:p-6 tw:shadow-xl tw:duration-200 tw:sm:max-w-[560px]',
          props.class
        )
      "
    >
      <slot />

      <DialogClose
        v-if="showCloseButton"
        data-slot="dialog-close"
        class="tw:absolute tw:top-4 tw:right-4 tw:grid tw:size-11 tw:place-items-center tw:rounded-sm tw:border tw:border-border tw:text-muted-foreground tw:hover:bg-(--state-hover-overlay) tw:hover:text-foreground tw:disabled:pointer-events-none tw:[&_svg]:pointer-events-none tw:[&_svg]:shrink-0 tw:[&_svg:not([class*='size-'])]:size-4"
      >
        <X />
        <span class="tw:sr-only">Fermer</span>
      </DialogClose>
    </DialogContent>
  </DialogPortal>
</template>
