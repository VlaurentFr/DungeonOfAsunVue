<script setup lang="ts">
  import type { ListboxFilterProps } from 'reka-ui'
  import type { HTMLAttributes } from 'vue'
  import { Search } from '@lucide/vue'
  import { reactiveOmit } from '@vueuse/core'
  import { cn } from '@/shared/lib/utils'
  import { ListboxFilter, useForwardProps } from 'reka-ui'
  import { useCommand } from '.'

  defineOptions({
    inheritAttrs: false
  })

  const props = defineProps<
    ListboxFilterProps & {
      class?: HTMLAttributes['class']
    }
  >()

  const emits = defineEmits<{ 'update:modelValue': [valeur: string] }>()

  const delegatedProps = reactiveOmit(props, 'class', 'modelValue')

  const forwardedProps = useForwardProps(delegatedProps)

  const { filterState } = useCommand()

  // Avec v-model, le parent filtre lui-même la liste (le filtre intégré ne lit que le texte affiché)
  function saisir(valeur: string) {
    if (props.modelValue !== undefined) emits('update:modelValue', valeur)
    else filterState.search = valeur
  }
</script>

<template>
  <div
    data-slot="command-input-wrapper"
    class="tw:flex tw:min-h-11 tw:items-center tw:gap-2 tw:rounded-(--input-radius) tw:border tw:border-(--input-border) tw:bg-(--input-bg) tw:px-3"
  >
    <Search class="tw:size-4 tw:shrink-0 tw:opacity-50" />
    <ListboxFilter
      v-bind="{ ...forwardedProps, ...$attrs }"
      :model-value="props.modelValue ?? filterState.search"
      @update:model-value="saisir"
      data-slot="command-input"
      auto-focus
      :class="
        cn(
          'tw:placeholder:text-muted-foreground tw:flex tw:h-10 tw:w-full tw:rounded-md tw:bg-transparent tw:py-3 tw:text-sm tw:outline-hidden tw:disabled:cursor-not-allowed tw:disabled:opacity-50',
          props.class
        )
      "
    />
  </div>
</template>
