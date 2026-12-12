<script setup lang="ts">
  import type { HTMLAttributes } from 'vue'
  import { cn } from '@/shared/lib/utils'

  const props = defineProps<{
    class?: HTMLAttributes['class']
  }>()
</script>

<template>
  <div :class="cn('tw:inline-flex tw:items-center tw:gap-2', props.class)">
    <slot />
  </div>
</template>
